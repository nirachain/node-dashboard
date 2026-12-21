import type { ReactNode } from 'react'

import { REWARD_STATUS_LABELS, TRANSACTION_STATUS_LABELS } from '@/lib/labels'
import type { RewardStatus, TransactionStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'border-success/20 bg-success/10 text-success',
  warning: 'border-warning/20 bg-warning/10 text-warning',
  danger: 'border-destructive/20 bg-destructive/10 text-destructive',
  info: 'border-primary/20 bg-primary/10 text-primary',
  neutral: 'border-border bg-muted text-muted-foreground',
}

export const TRANSACTION_STATUS_TONE: Record<TransactionStatus, BadgeTone> = {
  completed: 'success',
  pending: 'warning',
  failed: 'danger',
}

export const REWARD_STATUS_TONE: Record<RewardStatus, BadgeTone> = {
  credited: 'success',
  pending: 'warning',
  withdrawn: 'info',
}

export function StatusBadge({
  tone,
  children,
  dot = true,
  className,
}: {
  tone: BadgeTone
  children: ReactNode
  dot?: boolean
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot ? <span className="size-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  return <StatusBadge tone={TRANSACTION_STATUS_TONE[status]}>{TRANSACTION_STATUS_LABELS[status]}</StatusBadge>
}

export function RewardStatusBadge({ status }: { status: RewardStatus }) {
  return <StatusBadge tone={REWARD_STATUS_TONE[status]}>{REWARD_STATUS_LABELS[status]}</StatusBadge>
}
