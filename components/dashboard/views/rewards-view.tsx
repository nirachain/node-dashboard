'use client'

import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  HandCoins,
  ReceiptText,
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { RewardsChart } from '@/components/dashboard/rewards-chart'
import { WithdrawDialog } from '@/components/dashboard/withdraw-dialog'
import { usePortal } from '@/components/providers/portal-provider'
import { Panel, PanelHeader } from '@/components/shared/panel'
import { StatCard } from '@/components/shared/stat-card'
import { RewardStatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatNira } from '@/lib/format'
import { filterRewards } from '@/lib/mock-rewards'
import type { RewardEntry, RewardStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

type RewardFilter = 'all' | RewardStatus

const FILTERS: { value: RewardFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'credited', label: 'Credited' },
  { value: 'pending', label: 'Pending' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const PAGE_SIZE = 8

function RewardAmount({ entry, className }: { entry: RewardEntry; className?: string }) {
  const outflow = entry.kind === 'withdrawal'
  const tone = outflow
    ? 'text-foreground'
    : entry.status === 'credited'
      ? 'text-success'
      : 'text-foreground'
  return (
    <span
      className={cn(
        'font-mono text-[13px] font-medium whitespace-nowrap tabular-nums',
        tone,
        className,
      )}
    >
      {`${outflow ? '\u2212' : '+'}${formatNira(entry.amount)}`}
    </span>
  )
}

export function RewardsView() {
  const { portalData } = usePortal()
  const [filter, setFilter] = useState<RewardFilter>('all')
  const [page, setPage] = useState(1)
  const [withdrawOpen, setWithdrawOpen] = useState(false)

  const rewards = portalData?.rewards ?? []

  const filtered = useMemo(() => filterRewards(rewards, filter), [rewards, filter])

  if (!portalData) return null

  const { summary, rewards: allRewards } = portalData
  const completedWithdrawals = allRewards.filter(
    (entry) => entry.kind === 'withdrawal' && entry.status === 'withdrawn',
  ).length

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE)
  const endIndex = startIndex + pageItems.length

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Reward ledger"
        title="Rewards"
        description="Track accrued, pending and withdrawn NIRA rewards for your nodes. All balances and withdrawals are simulated demo data."
        actions={
          <Button
            type="button"
            onClick={() => setWithdrawOpen(true)}
            disabled={summary.available <= 0}
            className="h-10 gap-2 px-4 text-[13px] font-medium"
          >
            <HandCoins className="size-4" aria-hidden="true" />
            Request Withdrawal
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Lifetime Rewards"
          value={formatNira(summary.lifetime, { unit: false })}
          unit="NIRA"
          icon={Coins}
          hint="All rewards accrued to date"
        />
        <StatCard
          label="Available Rewards"
          value={formatNira(summary.available, { unit: false })}
          unit="NIRA"
          icon={HandCoins}
          accent="primary"
          hint="Eligible for simulated withdrawal"
          delay={0.04}
        />
        <StatCard
          label="Pending Rewards"
          value={formatNira(summary.pending, { unit: false })}
          unit="NIRA"
          icon={Clock}
          hint="Clears on the next daily distribution"
          delay={0.08}
        />
        <StatCard
          label="Withdrawn Rewards"
          value={formatNira(summary.withdrawn, { unit: false })}
          unit="NIRA"
          icon={ArrowUpRight}
          hint={`${completedWithdrawals} withdrawal${completedWithdrawals === 1 ? '' : 's'} completed`}
          delay={0.12}
        />
      </div>

      <RewardsChart
        entries={rewards}
        title="Reward performance"
        description="Daily NIRA rewards accrued across your nodes for the selected period."
      />

      <Panel aria-labelledby="reward-history-title">
        <PanelHeader
          title="Reward history"
          titleId="reward-history-title"
          description="Daily node rewards and withdrawal records, newest first."
          action={
            <Tabs
              value={filter}
              onValueChange={(value) => {
                setFilter(value as RewardFilter)
                setPage(1)
              }}
            >
              <TabsList aria-label="Filter reward history">
                {FILTERS.map((item) => (
                  <TabsTrigger key={item.value} value={item.value} className="px-2.5 text-xs">
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          }
        />

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <ReceiptText className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-[13px] font-medium text-foreground">
              No {filter === 'all' ? '' : filter} reward entries
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Nothing in your reward ledger matches this filter yet.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-1"
              onClick={() => {
                setFilter('all')
                setPage(1)
              }}
            >
              Show all rewards
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <caption className="sr-only">Reward history</caption>
                <thead>
                  <tr className="border-b border-border text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3 font-medium sm:pl-5">
                      Date
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Description
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3 pr-5 text-right font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageItems.map((entry) => (
                    <tr key={entry.id} className="transition-colors hover:bg-background/60">
                      <td className="px-4 py-3.5 pl-5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-foreground">{entry.description}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          {entry.nodeId ?? entry.id}
                          {entry.simulated ? ' · simulated' : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <RewardAmount entry={entry} />
                      </td>
                      <td className="px-4 py-3.5 pr-5 text-right">
                        <RewardStatusBadge status={entry.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-border sm:hidden">
              {pageItems.map((entry) => (
                <li key={entry.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-foreground">
                        {entry.description}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                        {entry.nodeId ?? entry.id}
                        {entry.simulated ? ' · simulated' : ''}
                      </p>
                    </div>
                    <RewardAmount entry={entry} className="shrink-0" />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {formatDate(entry.date)}
                    </p>
                    <RewardStatusBadge status={entry.status} />
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
              <p className="text-[11px] text-muted-foreground">
                Showing{' '}
                <span className="font-mono text-foreground">
                  {startIndex + 1}–{endIndex}
                </span>{' '}
                of <span className="font-mono text-foreground">{filtered.length}</span> entries
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage <= 1}
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  Previous
                </Button>
                <span className="px-2 font-mono text-[11px] text-muted-foreground">
                  Page {safePage} / {pageCount}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage >= pageCount}
                >
                  Next
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Panel>

      <WithdrawDialog open={withdrawOpen} onOpenChange={setWithdrawOpen} />
    </div>
  )
}
