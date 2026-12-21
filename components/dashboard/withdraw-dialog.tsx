'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { CircleCheck, FlaskConical, HandCoins, Loader2, Wallet } from 'lucide-react'
import { toast } from 'sonner'

import { usePortal } from '@/components/providers/portal-provider'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatNira, round2, shortAddress } from '@/lib/format'
import type { SimulatedWithdrawal } from '@/lib/types'
import { cn } from '@/lib/utils'

const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/
const MINIMUM_WITHDRAWAL = 1

export function WithdrawDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { portalData, wallet, requestWithdrawal } = usePortal()
  const [amountInput, setAmountInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [receipt, setReceipt] = useState<SimulatedWithdrawal | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setAmountInput('')
      setError(null)
      setSubmitting(false)
      setReceipt(null)
    }
  }, [open])

  if (!portalData || !wallet) return null
  const { summary } = portalData
  const available = summary.available

  function handleOpenChange(next: boolean) {
    if (submitting) return
    onOpenChange(next)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !portalData) return

    const trimmed = amountInput.trim().replace(/,/g, '')
    if (!trimmed) {
      setError('Enter a withdrawal amount in NIRA.')
      return
    }
    if (!AMOUNT_PATTERN.test(trimmed)) {
      setError('Use numbers only, with up to two decimal places.')
      return
    }

    const value = round2(Number.parseFloat(trimmed))
    if (!Number.isFinite(value) || value <= 0) {
      setError('Enter a withdrawal amount greater than 0 NIRA.')
      return
    }
    if (value < MINIMUM_WITHDRAWAL) {
      setError(`The minimum simulated withdrawal is ${formatNira(MINIMUM_WITHDRAWAL)}.`)
      return
    }
    if (value > available) {
      setError(`Amount exceeds your available balance of ${formatNira(available)}.`)
      return
    }

    setError(null)
    setSubmitting(true)
    timerRef.current = window.setTimeout(() => {
      try {
        const record = requestWithdrawal(value)
        setReceipt(record)
        toast.success('Simulated withdrawal recorded', {
          description: `${formatNira(record.amount)} was deducted from your demo balance.`,
        })
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : 'The simulated withdrawal could not be recorded. Try again.',
        )
      } finally {
        setSubmitting(false)
      }
    }, 1100)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        {receipt ? (
          <div className="flex flex-col items-center pt-2 text-center" role="status">
            <span
              className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success"
              aria-hidden="true"
            >
              <CircleCheck className="size-6" />
            </span>
            <DialogHeader className="mt-3 items-center gap-1.5">
              <DialogTitle className="text-lg font-semibold tracking-tight">
                Withdrawal simulated
              </DialogTitle>
              <DialogDescription className="text-[13px] leading-relaxed">
                The amount was deducted from your available rewards and recorded in your history.
                Nothing was sent on-chain.
              </DialogDescription>
            </DialogHeader>

            <dl className="mt-5 w-full space-y-2.5 rounded-xl border border-border bg-background p-4 text-left">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">Amount</dt>
                <dd className="font-mono text-sm font-semibold text-foreground tabular-nums">
                  {formatNira(receipt.amount)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">Destination wallet</dt>
                <dd className="font-mono text-xs text-foreground">{shortAddress(receipt.destination)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs text-muted-foreground">Reference</dt>
                <dd className="font-mono text-xs text-foreground">{receipt.transactionId}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
                <dt className="text-xs text-muted-foreground">Remaining available</dt>
                <dd className="font-mono text-sm font-semibold text-foreground tabular-nums">
                  {formatNira(summary.available)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              Simulated · no blockchain transaction
            </p>

            <div className="mt-5 flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Done
              </Button>
              <Link
                href="/dashboard/transactions"
                onClick={() => onOpenChange(false)}
                className={cn(buttonVariants(), 'h-8 px-3')}
              >
                View transactions
              </Link>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-base font-semibold tracking-tight">
                <HandCoins className="size-4 text-primary" aria-hidden="true" />
                Request withdrawal
              </DialogTitle>
              <DialogDescription className="text-[13px] leading-relaxed">
                Move available NIRA rewards to your connected wallet. This is a simulated request —
                nothing is submitted to a blockchain.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="rounded-xl border border-border bg-background p-3.5">
                <p className="text-xs text-muted-foreground">Available reward balance</p>
                <p className="mt-1 font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {formatNira(available)}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {formatNira(summary.pending)} pending · not yet withdrawable
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="withdraw-amount" className="text-[13px]">
                    Withdrawal amount
                  </Label>
                  <button
                    type="button"
                    onClick={() => {
                      setAmountInput(available.toFixed(2))
                      setError(null)
                    }}
                    disabled={submitting || available <= 0}
                    className="rounded text-xs font-medium text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                  >
                    Use max
                  </button>
                </div>
                <div className="relative">
                  <Input
                    id="withdraw-amount"
                    name="withdraw-amount"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0.00"
                    value={amountInput}
                    disabled={submitting || available <= 0}
                    onChange={(event) => {
                      setAmountInput(event.target.value)
                      if (error) setError(null)
                    }}
                    aria-invalid={Boolean(error) || undefined}
                    aria-describedby="withdraw-amount-hint"
                    className="h-11 rounded-lg bg-card pr-14 pl-3 font-mono text-sm md:text-sm"
                  />
                  <span
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground"
                    aria-hidden="true"
                  >
                    NIRA
                  </span>
                </div>
                <p
                  id="withdraw-amount-hint"
                  role={error ? 'alert' : undefined}
                  className={cn(
                    'text-xs leading-relaxed',
                    error ? 'text-destructive' : 'text-muted-foreground',
                  )}
                >
                  {error ??
                    `Minimum ${formatNira(MINIMUM_WITHDRAWAL)} · maximum ${formatNira(available)}`}
                </p>
              </div>

              <div>
                <p className="text-[13px] font-medium text-foreground">Destination wallet</p>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5">
                  <Wallet className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1 font-mono text-[11px] leading-relaxed break-all text-foreground">
                    {wallet.address}
                  </span>
                  <span className="shrink-0 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Connected
                  </span>
                </div>
              </div>

              <div className="flex gap-2.5 rounded-xl border border-warning/20 bg-warning/[0.05] p-3 text-xs leading-relaxed text-muted-foreground">
                <FlaskConical className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden="true" />
                <span>
                  Simulated withdrawal. Your balances update in this demo only — no tokens move and
                  no network fee applies.
                </span>
              </div>

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOpenChange(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting || available <= 0}>
                  {submitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      Simulating withdrawal…
                    </>
                  ) : (
                    'Confirm simulated withdrawal'
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
