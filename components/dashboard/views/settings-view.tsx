'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Clock,
  FlaskConical,
  LockKeyhole,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Unplug,
  UserRound,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'

import { ConfirmDialog } from '@/components/dashboard/confirm-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { usePortal } from '@/components/providers/portal-provider'
import { CopyButton } from '@/components/shared/copy-button'
import { InfoRow } from '@/components/shared/info-row'
import { Panel, PanelHeader } from '@/components/shared/panel'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { formatDate, formatDateTime, shortAddress } from '@/lib/format'
import { WALLET_PROVIDER_LABELS } from '@/lib/labels'

export function SettingsView() {
  const router = useRouter()
  const { portalData, wallet, session, logout, disconnectWallet, resetDemoData } = usePortal()
  const [disconnectOpen, setDisconnectOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  if (!portalData || !wallet || !session) return null

  const { user, rewards, summary } = portalData
  const simulatedWithdrawals = rewards.filter((entry) => entry.simulated).length

  function handleDisconnect() {
    disconnectWallet()
    toast('Wallet disconnected', { description: 'Connect a wallet again to verify node ownership.' })
    router.replace('/connect')
  }

  function handleSignOut() {
    logout()
    toast('Signed out', { description: 'Your demo wallet stays connected for the next sign-in.' })
    router.push('/connect')
  }

  function handleReset() {
    resetDemoData()
    window.location.replace('/')
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Account"
        title="Account Settings"
        description="Profile, wallet association and session details for your demo node holder account."
        actions={
          <StatusBadge
            tone="success"
            className="px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
          >
            Account verified
          </StatusBadge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel aria-labelledby="profile-title" className="flex flex-col">
          <PanelHeader
            title="Profile information"
            titleId="profile-title"
            description="The holder record used to verify your portal access."
            action={
              <span
                className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                aria-hidden="true"
              >
                <UserRound className="size-4" />
              </span>
            }
          />
          <div className="p-4 sm:p-5">
            <dl className="divide-y divide-border">
              <InfoRow label="Username">
                <span className="font-mono">{user.username}</span>
              </InfoRow>
              <InfoRow label="Registered email">
                <span className="font-mono text-xs break-all">{user.email}</span>
              </InfoRow>
              <InfoRow label="Account ID">
                <span className="font-mono">{user.id}</span>
              </InfoRow>
              <InfoRow label="Registration date">
                <span className="font-mono">{formatDate(user.registeredAt)}</span>
              </InfoRow>
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Profile details and verified purchase ownership information can&apos;t be edited in
                this demo. In production, ownership corrections would be handled through NiraChain
                holder support.
              </span>
            </p>
          </div>
        </Panel>

        <Panel aria-labelledby="wallet-info-title" className="flex flex-col">
          <PanelHeader
            title="Wallet information"
            titleId="wallet-info-title"
            description="The wallet associated with your verified node ownership."
            action={
              <span
                className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                aria-hidden="true"
              >
                <Wallet className="size-4" />
              </span>
            }
          />
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <dl className="divide-y divide-border">
              <InfoRow
                label="Connected wallet address"
                stack
                action={
                  <CopyButton
                    value={wallet.address}
                    label="Copy wallet address"
                    toastMessage="Wallet address copied"
                  />
                }
              >
                <span className="font-mono text-xs leading-relaxed text-foreground">
                  {wallet.address}
                </span>
              </InfoRow>
              <InfoRow label="Wallet connection status">
                <StatusBadge tone="success">Connected</StatusBadge>
              </InfoRow>
              <InfoRow label="Ownership verification status">
                <StatusBadge tone="info">Verified</StatusBadge>
              </InfoRow>
              <InfoRow label="Wallet provider">
                {WALLET_PROVIDER_LABELS[wallet.provider]}
                <span className="ml-1 font-normal text-muted-foreground">· simulated</span>
              </InfoRow>
              <InfoRow label="Connected since">
                <span className="font-mono text-xs">{formatDateTime(wallet.connectedAt)}</span>
              </InfoRow>
            </dl>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Disconnecting ends your verified session and returns you to the login flow.
              </p>
              <Button
                type="button"
                variant="destructive"
                onClick={() => setDisconnectOpen(true)}
                className="h-9 shrink-0 gap-1.5 px-3 text-[13px]"
              >
                <Unplug className="size-3.5" aria-hidden="true" />
                Disconnect wallet
              </Button>
            </div>
          </div>
        </Panel>

        <Panel aria-labelledby="security-title" className="flex flex-col">
          <PanelHeader
            title="Security"
            titleId="security-title"
            description="Verification state and session details for this browser."
            action={
              <span
                className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                aria-hidden="true"
              >
                <ShieldCheck className="size-4" />
              </span>
            }
          />
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <dl className="divide-y divide-border">
              <InfoRow label="Account verification status">
                <StatusBadge tone="success">Verified</StatusBadge>
              </InfoRow>
              <InfoRow label="Authentication method">
                Demo wallet + account details
                <span className="ml-1 font-normal text-muted-foreground">· simulated</span>
              </InfoRow>
              <InfoRow label="Last login">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                  <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  {formatDateTime(session.lastLoginAt)}
                </span>
              </InfoRow>
              <InfoRow label="Session started">
                <span className="font-mono text-xs">{formatDateTime(session.verifiedAt)}</span>
              </InfoRow>
              <InfoRow label="Session ID">
                <span className="font-mono text-xs">{session.sessionId}</span>
              </InfoRow>
            </dl>

            <div className="mt-auto space-y-3 border-t border-border pt-4">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Demo session stored in this browser only — no real credentials are held. Production
                sessions would be issued by a backend after server-side wallet signature
                verification.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleSignOut}
                className="h-9 gap-1.5 px-3 text-[13px]"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                Sign out
              </Button>
            </div>
          </div>
        </Panel>

        <Panel aria-labelledby="demo-data-title" className="flex flex-col">
          <PanelHeader
            title="Demo data"
            titleId="demo-data-title"
            description="Everything this demo stores lives in your browser's local storage."
            action={
              <span
                className="flex size-8 items-center justify-center rounded-lg bg-warning/10 text-warning"
                aria-hidden="true"
              >
                <FlaskConical className="size-4" />
              </span>
            }
          />
          <div className="flex flex-1 flex-col p-4 sm:p-5">
            <dl className="divide-y divide-border">
              <InfoRow label="Simulated withdrawals recorded">
                <span className="font-mono">{simulatedWithdrawals}</span>
              </InfoRow>
              <InfoRow label="Withdrawn balance">
                <span className="font-mono text-xs">{summary.withdrawn.toFixed(2)} NIRA</span>
              </InfoRow>
              <InfoRow label="Connected demo wallet">
                <span className="font-mono text-xs">{shortAddress(wallet.address)}</span>
              </InfoRow>
              <InfoRow label="Storage location">This browser (localStorage)</InfoRow>
            </dl>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="max-w-xs text-[11px] leading-relaxed text-muted-foreground">
                Reset demo data to clear the session, wallet connection and simulated withdrawals,
                restoring the original demo dataset.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setResetOpen(true)}
                className="h-9 shrink-0 gap-1.5 px-3 text-[13px]"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Reset demo data
              </Button>
            </div>
          </div>
        </Panel>
      </div>

      <ConfirmDialog
        open={disconnectOpen}
        onOpenChange={setDisconnectOpen}
        title="Disconnect wallet?"
        description="Your verified session will end and you'll return to the wallet connection step. You can reconnect the same demo wallet at any time."
        confirmLabel="Disconnect wallet"
        tone="destructive"
        onConfirm={handleDisconnect}
      />

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset demo data?"
        description="This clears the demo session, wallet connection and every withdrawal you simulated in this browser, then restores the original demo dataset."
        confirmLabel="Reset demo data"
        tone="destructive"
        onConfirm={handleReset}
      />
    </div>
  )
}
