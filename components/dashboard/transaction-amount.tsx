import { formatNira, formatUsd } from '@/lib/format'
import type { TransactionRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

export function isOutflow(transaction: Pick<TransactionRecord, 'type'>): boolean {
  return transaction.type === 'node_purchase' || transaction.type === 'reward_withdrawal'
}

export function formatTransactionAmount(transaction: TransactionRecord): string {
  const absolute =
    transaction.asset === 'USD' ? formatUsd(transaction.amount) : formatNira(transaction.amount)
  return `${isOutflow(transaction) ? '\u2212' : '+'}${absolute}`
}

export function TransactionAmount({
  transaction,
  className,
}: {
  transaction: TransactionRecord
  className?: string
}) {
  const outflow = isOutflow(transaction)
  return (
    <span
      className={cn(
        'font-mono text-[13px] font-medium whitespace-nowrap tabular-nums',
        outflow
          ? 'text-foreground'
          : transaction.status === 'completed'
            ? 'text-success'
            : 'text-foreground',
        transaction.status === 'failed' && 'text-muted-foreground',
        className,
      )}
    >
      {formatTransactionAmount(transaction)}
    </span>
  )
}
