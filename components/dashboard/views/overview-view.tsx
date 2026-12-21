'use client'

import { ArrowUpRight, Coins, HandCoins, Landmark } from 'lucide-react'

import { NetworkOverviewCard } from '@/components/dashboard/network-overview-card'
import { NodeOverviewCard } from '@/components/dashboard/node-overview-card'
import { RecentTransactions } from '@/components/dashboard/recent-transactions'
import { RewardsChart } from '@/components/dashboard/rewards-chart'
import { usePortal } from '@/components/providers/portal-provider'
import { Panel } from '@/components/shared/panel'
import { Reveal } from '@/components/shared/reveal'
import { StatCard } from '@/components/shared/stat-card'
import { StatusBadge } from '@/components/shared/status-badge'
import { formatDate, formatNira, formatUsdWhole } from '@/lib/format'

export function OverviewView() {
  const { portalData } = usePortal()
  if (!portalData) return null

  const {
    user,
    nodes,
    primaryNode,
    summary,
    rewards,
    transactions,
    totalInvestment,
    activeNodes,
    totalNodes,
    rewardStartDate,
  } = portalData

  const completedWithdrawals = rewards.filter(
    (entry) => entry.kind === 'withdrawal' && entry.status === 'withdrawn',
  ).length
  const allActive = totalNodes > 0 && activeNodes === totalNodes
  const statusLabel = allActive
    ? 'Active'
    : activeNodes > 0
      ? 'Partially active'
      : 'Inactive'

  return (
    <div className="space-y-4 sm:space-y-5">
      <Reveal>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-medium tracking-[0.2em] text-primary uppercase">
              Overview
            </p>
            <h1 className="mt-1.5 text-balance text-[24px] leading-tight font-semibold tracking-tight text-foreground sm:text-[28px]">
              Welcome back, {user.displayName}!
            </h1>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
              Here&apos;s an overview of your NiraChain node and rewards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              tone={allActive ? 'success' : 'warning'}
              className="px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
              dot
            >
              Node status · {statusLabel}
            </StatusBadge>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
              {user.id}
            </span>
          </div>
        </div>
      </Reveal>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Total Node Investment"
          value={formatUsdWhole(totalInvestment)}
          icon={Landmark}
          hint={`${totalNodes} node${totalNodes === 1 ? '' : 's'} · ${activeNodes} active`}
        />
        <StatCard
          label="Total Rewards Earned"
          value={formatNira(summary.lifetime, { unit: false })}
          unit="NIRA"
          icon={Coins}
          hint={rewardStartDate ? `Since ${formatDate(rewardStartDate)}` : 'No rewards accrued yet'}
          delay={0.04}
        />
        <StatCard
          label="Available Rewards"
          value={formatNira(summary.available, { unit: false })}
          unit="NIRA"
          icon={HandCoins}
          accent="primary"
          hint="Eligible for withdrawal"
          delay={0.08}
        />
        <StatCard
          label="Total Withdrawn"
          value={formatNira(summary.withdrawn, { unit: false })}
          unit="NIRA"
          icon={ArrowUpRight}
          hint={`${completedWithdrawals} withdrawal${completedWithdrawals === 1 ? '' : 's'} completed`}
          delay={0.12}
        />
      </div>

      {primaryNode ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
          <NodeOverviewCard
            node={primaryNode}
            walletAddress={user.walletAddress}
            totalNodes={nodes.length}
          />
          <NetworkOverviewCard />
        </div>
      ) : (
        <Panel className="p-6 text-center">
          <p className="text-[13px] font-medium text-foreground">No node found on this account</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Node ownership records will appear here once a purchase is linked to your account.
          </p>
        </Panel>
      )}

      <RewardsChart entries={rewards} />

      <RecentTransactions transactions={transactions} />
    </div>
  )
}
