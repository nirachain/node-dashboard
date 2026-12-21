'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDot,
  FlaskConical,
  LayoutDashboard,
  Loader2,
  QrCode,
  ShieldCheck,
  Unplug,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { DemoCredentials } from '@/components/connect/demo-credentials'
import { usePortal } from '@/components/providers/portal-provider'
import { CopyButton } from '@/components/shared/copy-button'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  DEMO_WALLETS,
  VERIFICATION_STAGES,
  WALLET_OPTIONS,
  type DemoCredential,
  type OwnershipError,
  type WalletOption,
} from '@/lib/demo-auth'
import { shortAddress } from '@/lib/format'
import { WALLET_PROVIDER_LABELS } from '@/lib/labels'
import type { WalletProvider } from '@/lib/types'
import { cn } from '@/lib/utils'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const PROVIDER_ICONS: Record<WalletProvider, LucideIcon> = {
  metamask: Wallet,
  walletconnect: QrCode,
  demo: FlaskConical,
}

const STEPS = [
  { label: 'Connect wallet', short: 'Wallet' },
  { label: 'Verify account', short: 'Verify' },
  { label: 'Access dashboard', short: 'Access' },
]

type VerificationState =
  | { status: 'idle'; stage: number }
  | { status: 'verifying'; stage: number }
  | { status: 'success'; stage: number }
  | { status: 'error'; stage: number; error: OwnershipError }

interface FieldErrors {
  username?: string
  email?: string
}

function Stepper({ activeStep, complete }: { activeStep: number; complete: boolean }) {
  return (
    <ol className="flex items-start gap-2 sm:gap-3" aria-label="Verification progress">
      {STEPS.map((step, index) => {
        const done = complete || index < activeStep
        const current = !complete && index === activeStep
        return (
          <li
            key={step.label}
            className="min-w-0 flex-1"
            aria-current={current ? 'step' : undefined}
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold transition-colors',
                  done
                    ? 'border-primary bg-primary text-primary-foreground'
                    : current
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-background text-muted-foreground',
                )}
                aria-hidden="true"
              >
                {done ? <Check className="size-3.5" /> : index + 1}
              </span>
              {index < STEPS.length - 1 ? (
                <span
                  className={cn('h-px flex-1 transition-colors', done ? 'bg-primary' : 'bg-border')}
                  aria-hidden="true"
                />
              ) : null}
            </div>
            <p
              className={cn(
                'mt-2 truncate text-[12px] font-medium',
                done || current ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              <span className="sm:hidden">{step.short}</span>
              <span className="hidden sm:inline">{step.label}</span>
            </p>
          </li>
        )
      })}
    </ol>
  )
}

function RedirectPanel({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-md flex-col items-center rounded-2xl border border-border bg-card px-6 py-10 text-center shadow-card">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-lg font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export function ConnectFlow() {
  const router = useRouter()
  const {
    hydrated,
    wallet,
    session,
    connectWallet,
    disconnectWallet,
    switchWallet,
    verifyAndLogin,
  } = usePortal()

  const [connecting, setConnecting] = useState<{ provider: WalletProvider; address?: string } | null>(
    null,
  )
  const [pickerOpen, setPickerOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [verification, setVerification] = useState<VerificationState>({ status: 'idle', stage: 0 })
  const [justVerified, setJustVerified] = useState(false)

  const timersRef = useRef<number[]>([])
  const sessionCheckedRef = useRef(false)

  useEffect(() => {
    const timers = timersRef
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  useEffect(() => {
    if (!hydrated || sessionCheckedRef.current) return
    sessionCheckedRef.current = true
    if (session) router.replace('/dashboard')
  }, [hydrated, session, router])

  function later(callback: () => void, delay: number) {
    const timer = window.setTimeout(callback, delay)
    timersRef.current.push(timer)
  }

  function resetVerification() {
    setVerification({ status: 'idle', stage: 0 })
  }

  function simulateConnection(
    provider: WalletProvider,
    address: string,
    delay: number,
    filled?: { username: string; email: string },
  ) {
    setConnecting({ provider, address })
    later(() => {
      connectWallet(provider, address)
      setConnecting(null)
      setPickerOpen(false)
      if (filled) {
        setUsername(filled.username)
        setEmail(filled.email)
      }
      toast.success('Wallet connected', { description: shortAddress(address) })
    }, delay)
  }

  function handleProviderClick(option: WalletOption) {
    if (connecting) return
    resetVerification()
    setFieldErrors({})
    if (option.provider === 'demo') {
      setPickerOpen((open) => !open)
      return
    }
    if (!option.defaultAddress) return
    simulateConnection(option.provider, option.defaultAddress, 1100)
  }

  function handleDemoWalletSelect(address: string) {
    if (connecting) return
    resetVerification()
    setFieldErrors({})
    simulateConnection('demo', address, 700)
  }

  function handleUseAccount(credential: DemoCredential) {
    if (connecting) return
    resetVerification()
    setFieldErrors({})
    setPickerOpen(false)
    simulateConnection('demo', credential.walletAddress, 450, {
      username: credential.username,
      email: credential.email,
    })
  }

  function handleDisconnect() {
    setConnecting(null)
    setPickerOpen(false)
    setFieldErrors({})
    resetVerification()
    disconnectWallet()
    toast('Wallet disconnected', { description: 'Connect a wallet to verify ownership again.' })
  }

  function handleSwitchWallet(address: string) {
    if (
      connecting ||
      verification.status === 'verifying' ||
      verification.status === 'success'
    ) {
      return
    }
    setFieldErrors({})
    resetVerification()
    switchWallet(address)
    toast.success('Switched demo wallet', { description: shortAddress(address) })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (verification.status === 'verifying' || verification.status === 'success') return

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()
    const nextErrors: FieldErrors = {}

    if (!trimmedUsername) nextErrors.username = 'Enter your NIRA node holder username.'
    if (!trimmedEmail) nextErrors.email = 'Enter your registered email address.'
    else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address, like user01@nira.com.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      resetVerification()
      return
    }

    setFieldErrors({})
    setVerification({ status: 'verifying', stage: 0 })

    const result = await verifyAndLogin(
      { username: trimmedUsername, email: trimmedEmail },
      { onStage: (stage) => setVerification({ status: 'verifying', stage }) },
    )

    if (result.ok) {
      setJustVerified(true)
      setVerification({ status: 'success', stage: VERIFICATION_STAGES.length })
      toast.success('Ownership verified', { description: `Welcome back, ${result.user.displayName}.` })
      later(() => router.replace('/dashboard'), 1300)
      return
    }

    setVerification({ status: 'error', stage: 0, error: result.error })
    toast.error(result.error.title, { description: result.error.message })
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <div className="h-6 w-48 animate-pulse rounded-md bg-muted" />
        <div className="mt-4 h-72 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    )
  }

  if (session && !justVerified) {
    return (
      <RedirectPanel
        title="You're already verified"
        description="Opening your node holder dashboard…"
      />
    )
  }

  const busy = verification.status === 'verifying' || verification.status === 'success'
  const activeStep = verification.status === 'success' ? 2 : wallet ? 1 : 0
  const errorField = verification.status === 'error' ? verification.error.field : undefined
  const usernameInvalid = Boolean(fieldErrors.username) || errorField === 'username'
  const emailInvalid = Boolean(fieldErrors.email) || errorField === 'email'

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-primary uppercase">
          Portal access
        </p>
        <h1 className="mt-2 text-balance text-2xl font-medium tracking-tight text-foreground sm:text-[32px]">
          Connect a wallet and verify your node.
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Three details have to match the same node holder record: the connected wallet address,
          your username and your registered email address.
        </p>

        <section
          aria-label="Ownership verification"
          className="mt-6 rounded-2xl border border-border bg-card p-5 shadow-card sm:p-7"
        >
          <Stepper activeStep={activeStep} complete={verification.status === 'success'} />

          <div className="mt-7 border-t border-border pt-6">
            <AnimatePresence mode="wait" initial={false}>
              {!wallet ? (
                <motion.div
                  key="wallet-step"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Connect your wallet
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    Select a wallet to begin. The connection is simulated for this demo — no
                    extension, private key or signature is requested.
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {WALLET_OPTIONS.map((option) => {
                      const Icon = PROVIDER_ICONS[option.provider]
                      const isConnecting = connecting?.provider === option.provider && !connecting.address
                      const dimmed = Boolean(connecting) && !isConnecting
                      return (
                        <li key={option.provider}>
                          <button
                            type="button"
                            onClick={() => handleProviderClick(option)}
                            disabled={Boolean(connecting) || busy}
                            aria-expanded={option.provider === 'demo' ? pickerOpen : undefined}
                            className={cn(
                              'group flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left transition-all outline-none hover:border-primary/40 hover:bg-primary/[0.03] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed',
                              dimmed && 'opacity-50',
                              option.provider === 'demo' && pickerOpen && 'border-primary/40 bg-primary/[0.03]',
                            )}
                          >
                            <span
                              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground"
                              aria-hidden="true"
                            >
                              <Icon className="size-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-medium text-foreground">
                                  {option.name}
                                </span>
                                <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                                  {option.tag}
                                </span>
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                                {isConnecting ? 'Waiting for wallet approval…' : option.description}
                              </span>
                            </span>
                            {isConnecting ? (
                              <Loader2
                                className="size-4 shrink-0 animate-spin text-primary"
                                aria-hidden="true"
                              />
                            ) : (
                              <ChevronRight
                                className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            )}
                          </button>

                          {option.provider === 'demo' && pickerOpen ? (
                            <div className="mt-2.5 rounded-xl border border-primary/20 bg-primary/[0.03] p-3">
                              <div className="flex items-center justify-between gap-2 px-1">
                                <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                                  Choose a demo wallet
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setPickerOpen(false)}
                                  aria-label="Close demo wallet list"
                                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                  <X className="size-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                                {DEMO_WALLETS.map((demoWallet) => {
                                  const walletConnecting =
                                    connecting?.provider === 'demo' &&
                                    connecting.address === demoWallet.address
                                  return (
                                    <li key={demoWallet.address}>
                                      <button
                                        type="button"
                                        onClick={() => handleDemoWalletSelect(demoWallet.address)}
                                        disabled={Boolean(connecting)}
                                        className="flex w-full items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-left transition-colors outline-none hover:border-primary/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
                                      >
                                        <span className="min-w-0">
                                          <span className="block truncate text-xs font-medium text-foreground">
                                            Demo account{' '}
                                            {String(demoWallet.index).padStart(2, '0')}
                                          </span>
                                          <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">
                                            {shortAddress(demoWallet.address)}
                                          </span>
                                        </span>
                                        {walletConnecting ? (
                                          <Loader2
                                            className="size-3.5 shrink-0 animate-spin text-primary"
                                            aria-hidden="true"
                                          />
                                        ) : (
                                          <ChevronRight
                                            className="size-3.5 shrink-0 text-muted-foreground"
                                            aria-hidden="true"
                                          />
                                        )}
                                      </button>
                                    </li>
                                  )
                                })}
                              </ul>
                            </div>
                          ) : null}
                        </li>
                      )
                    })}
                  </ul>

                  <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
                    MetaMask connects to demo wallet 01 and WalletConnect to demo wallet 02. Use the
                    Demo Wallet option or the credentials list to reach the other accounts.
                  </p>
                </motion.div>
              ) : verification.status === 'success' ? (
                <motion.div
                  key="success-step"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center rounded-xl border border-success/20 bg-success/[0.05] px-5 py-10 text-center"
                  role="status"
                >
                  <span
                    className="flex size-14 items-center justify-center rounded-full bg-success/10 text-success"
                    aria-hidden="true"
                  >
                    <CircleCheck className="size-7" />
                  </span>
                  <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                    Ownership verified
                  </h2>
                  <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
                    The wallet, username and registered email matched the same node holder record.
                    Opening your dashboard now…
                  </p>
                  <div className="mt-5 flex w-full max-w-xs flex-col gap-2">
                    <Link
                      href="/dashboard"
                      className={cn(buttonVariants(), 'h-11 w-full px-5 text-sm font-medium')}
                    >
                      Open dashboard now
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      Demo authentication · no session token issued
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="verify-step"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    Verify account information
                  </h2>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    Confirm the username and registered email address on your node holder account.
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy text-on-navy"
                        aria-hidden="true"
                      >
                        <Wallet className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[13px] font-medium text-foreground">
                          {shortAddress(wallet.address)}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5 font-medium text-success">
                            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                            Connected
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{WALLET_PROVIDER_LABELS[wallet.provider]}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <CopyButton
                        value={wallet.address}
                        label="Copy wallet address"
                        toastMessage="Wallet address copied"
                      />
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={busy}
                              className="h-8 gap-1.5"
                            />
                          }
                        >
                          Manage
                          <ChevronDown className="size-3.5" aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-60">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>Demo wallet controls</DropdownMenuLabel>
                          </DropdownMenuGroup>
                          {DEMO_WALLETS.map((demoWallet) => {
                            const isActive =
                              demoWallet.address.toLowerCase() === wallet.address.toLowerCase()
                            return (
                              <DropdownMenuItem
                                key={demoWallet.address}
                                onClick={() => handleSwitchWallet(demoWallet.address)}
                                className="gap-2 font-mono text-xs"
                              >
                                <Check
                                  className={cn(
                                    'size-3.5 shrink-0',
                                    isActive ? 'text-primary' : 'opacity-0',
                                  )}
                                  aria-hidden="true"
                                />
                                Demo {String(demoWallet.index).padStart(2, '0')} ·{' '}
                                {shortAddress(demoWallet.address)}
                              </DropdownMenuItem>
                            )
                          })}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={handleDisconnect}
                            className="gap-2"
                          >
                            <Unplug className="size-3.5" aria-hidden="true" />
                            Disconnect wallet
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-[13px]">
                        Username
                      </Label>
                      <Input
                        id="username"
                        name="username"
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="nirauser01"
                        value={username}
                        disabled={busy}
                        onChange={(event) => {
                          setUsername(event.target.value)
                          if (fieldErrors.username) {
                            setFieldErrors((previous) => ({ ...previous, username: undefined }))
                          }
                          if (verification.status === 'error') resetVerification()
                        }}
                        aria-invalid={usernameInvalid || undefined}
                        aria-describedby="username-hint"
                        className="h-11 rounded-lg bg-card px-3 font-mono text-sm md:text-sm"
                      />
                      <p
                        id="username-hint"
                        className={cn(
                          'text-xs leading-relaxed',
                          fieldErrors.username || errorField === 'username'
                            ? 'text-destructive'
                            : 'text-muted-foreground',
                        )}
                      >
                        {fieldErrors.username ??
                          (errorField === 'username' && verification.status === 'error'
                            ? verification.error.title
                            : 'The username registered to your node purchase.')}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-[13px]">
                        Registered email address
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        inputMode="email"
                        placeholder="user01@nira.com"
                        value={email}
                        disabled={busy}
                        onChange={(event) => {
                          setEmail(event.target.value)
                          if (fieldErrors.email) {
                            setFieldErrors((previous) => ({ ...previous, email: undefined }))
                          }
                          if (verification.status === 'error') resetVerification()
                        }}
                        aria-invalid={emailInvalid || undefined}
                        aria-describedby="email-hint"
                        className="h-11 rounded-lg bg-card px-3 font-mono text-sm md:text-sm"
                      />
                      <p
                        id="email-hint"
                        className={cn(
                          'text-xs leading-relaxed',
                          fieldErrors.email || errorField === 'email'
                            ? 'text-destructive'
                            : 'text-muted-foreground',
                        )}
                      >
                        {fieldErrors.email ??
                          (errorField === 'email' && verification.status === 'error'
                            ? 'Doesn\u2019t match the registered email for this username.'
                            : 'The email address on file for this node holder account.')}
                      </p>
                    </div>

                    {verification.status === 'error' ? (
                      <div
                        role="alert"
                        className="flex gap-3 rounded-xl border border-destructive/25 bg-destructive/[0.05] p-3.5"
                      >
                        <CircleAlert
                          className="mt-0.5 size-4 shrink-0 text-destructive"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-foreground">
                            {verification.error.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {verification.error.message}
                          </p>
                          <p className="mt-2 font-mono text-[10px] tracking-[0.12em] text-muted-foreground/80 uppercase">
                            Error · {verification.error.code.replaceAll('_', ' ')}
                          </p>
                        </div>
                      </div>
                    ) : null}

                    <Button
                      type="submit"
                      disabled={busy}
                      className="h-11 w-full text-sm font-medium"
                    >
                      {busy ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          Verifying ownership…
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="size-4" aria-hidden="true" />
                          Verify Ownership
                        </>
                      )}
                    </Button>

                    <div aria-live="polite">
                      {verification.status === 'verifying' ? (
                        <ol className="space-y-2.5 rounded-xl border border-border bg-background p-4">
                          {VERIFICATION_STAGES.map((stageLabel, index) => (
                            <li key={stageLabel} className="flex items-center gap-2.5 text-[13px]">
                              {index < verification.stage ? (
                                <CircleCheck
                                  className="size-4 shrink-0 text-success"
                                  aria-hidden="true"
                                />
                              ) : index === verification.stage ? (
                                <Loader2
                                  className="size-4 shrink-0 animate-spin text-primary"
                                  aria-hidden="true"
                                />
                              ) : (
                                <CircleDot
                                  className="size-4 shrink-0 text-muted-foreground/50"
                                  aria-hidden="true"
                                />
                              )}
                              <span
                                className={cn(
                                  index <= verification.stage
                                    ? 'text-foreground'
                                    : 'text-muted-foreground',
                                )}
                              >
                                {stageLabel}
                              </span>
                            </li>
                          ))}
                        </ol>
                      ) : null}
                    </div>
                  </form>

                  <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                    <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>
                      All three details are checked in your browser against the local demo dataset.
                      Production access requires a server-verified wallet signature.
                    </span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: 'ghost' }),
            'mt-4 -ml-2 h-9 px-3 text-[13px] text-muted-foreground hover:text-foreground',
          )}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to portal overview
        </Link>
      </div>

      <DemoCredentials
        activeAddress={wallet?.address ?? null}
        onUseAccount={handleUseAccount}
        disabled={Boolean(connecting) || busy}
      />
    </div>
  )
}
