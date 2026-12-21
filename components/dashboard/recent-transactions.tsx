import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { TransactionAmount } from '@/components/dashboard/transaction-amount'
import { Panel, PanelHeader } from '@/components/shared/panel'
import { TransactionStatusBadge } from '@/components/shared/status-badge'
import { buttonVariants } from '@/components/ui/button'
import { formatDate, formatDateTime } from '@/lib/format'
import { TRANSACTION_TYPE_LABELS } from '@/lib/labels'
import type { TransactionRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

export function RecentTransactions({ transactions }: { transactions: TransactionRecord[] }) {
  const recent = transactions.slice(0, 5)

  return (
    <Panel aria-labelledby="recent-transactions-title">
      <PanelHeader
        title="Recent transactions"
        titleId="recent-transactions-title"
        description="The latest activity across your purchases, rewards and withdrawals."
        action={
          <Link
            href="/dashboard/transactions"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 gap-1.5')}
          >
            View All Transactions
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        }
      />

      {recent.length === 0 ? (
        <p className="px-4 py-10 text-center text-[13px] text-muted-foreground sm:px-5">
          No transactions recorded yet.
        </p>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-left text-[13px]">
              <caption className="sr-only">Recent transactions</caption>
              <thead>
                <tr className="border-b border-border text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-3 font-medium sm:pl-5">
                    Transaction ID
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Date
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Type
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Amount
                  </th>
                  <th scope="col" className="px-4 py-3 pr-5 text-right font-medium sm:pr-5">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((transaction) => (
                  <tr key={transaction.id} className="transition-colors hover:bg-background/60">
                    <td className="px-4 py-3.5 pl-5 font-mono text-xs whitespace-nowrap text-foreground">
                      {transaction.id}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                      {formatDate(transaction.timestamp)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-foreground">
                      {TRANSACTION_TYPE_LABELS[transaction.type]}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <TransactionAmount transaction={transaction} />
                    </td>
                    <td className="px-4 py-3.5 pr-5 text-right">
                      <TransactionStatusBadge status={transaction.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border md:hidden">
            {recent.map((transaction) => (
              <li key={transaction.id} className="px-4 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-foreground">
                      {TRANSACTION_TYPE_LABELS[transaction.type]}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                      {transaction.id}
                    </p>
                  </div>
                  <TransactionAmount transaction={transaction} className="shrink-0" />
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {formatDateTime(transaction.timestamp)}
                  </p>
                  <TransactionStatusBadge status={transaction.status} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="border-t border-border px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
        Amounts in NIRA are simulated reward units. Node purchases are shown in USD.
      </p>
    </Panel>
  )
}
