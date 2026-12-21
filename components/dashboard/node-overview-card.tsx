import Link from 'next/link'
import { ArrowRight, BadgeCheck, Cpu, Server } from 'lucide-react'

import { Panel, PanelHeader } from '@/components/shared/panel'
import { StatusBadge } from '@/components/shared/status-badge'
import { buttonVariants } from '@/components/ui/button'
import { formatDate, formatNira, formatUsd, shortAddress } from '@/lib/format'
import type { NodeRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

function Detail({
  label,
  children,
  mono = false,
}: {
  label: string
  children: React.ReactNode
  mono?: boolean
}) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'mt-1 text-[13px] font-medium text-foreground',
          mono && 'font-mono tabular-nums',
        )}
      >
        {children}
      </dd>
    </div>
  )
}

export function NodeOverviewCard({
  node,
  walletAddress,
  totalNodes,
}: {
  node: NodeRecord
  walletAddress: string
  totalNodes: number
}) {
  const active = node.status === 'active'
  const TypeIcon = node.typeId === 'master' ? Server : Cpu

  return (
    <Panel aria-labelledby="node-overview-title" className="flex flex-col">
      <PanelHeader
        title="Node overview"
        titleId="node-overview-title"
        description={
          totalNodes > 1
            ? `Showing ${node.id} · ${totalNodes} nodes on this account`
            : 'Your primary node allocation and ownership record.'
        }
        action={
          <Link
            href="/dashboard/node"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 gap-1.5')}
          >
            View Node Details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        }
      />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-navy text-on-navy"
              aria-hidden="true"
            >
              <TypeIcon className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] text-muted-foreground">{node.id}</p>
              <p className="truncate text-[15px] font-semibold tracking-tight text-foreground">
                {node.name}
              </p>
            </div>
          </div>
          <StatusBadge
            tone={active ? 'success' : 'neutral'}
            className="px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
          >
            {active ? 'Active' : 'Expired'}
          </StatusBadge>
        </div>

        <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <Detail label="Node type">{node.name}</Detail>
          <Detail label="Purchase date" mono>
            {formatDate(node.purchaseDate)}
          </Detail>
          <Detail label="Purchase amount" mono>
            {formatUsd(node.purchaseAmount)}
          </Detail>
          <Detail label="Wallet address" mono>
            <span title={walletAddress}>{shortAddress(walletAddress)}</span>
          </Detail>
          <Detail label="Activation date" mono>
            {formatDate(node.activationDate)}
          </Detail>
          <Detail label="Expiration date" mono>
            {formatDate(node.expirationDate)}
          </Detail>
          <Detail label="Daily reward rate" mono>
            {formatNira(node.rewardRatePerDay)}
          </Detail>
          <Detail label="Ownership verification">
            <span className="inline-flex items-center gap-1.5 text-success">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              Verified
            </span>
          </Detail>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
          <BadgeCheck className="size-3.5 text-success" aria-hidden="true" />
          <span className="font-medium text-foreground">Ownership verified</span>
          <span aria-hidden="true">·</span>
          <span>Verified purchase records are read-only in this demo.</span>
        </div>
      </div>
    </Panel>
  )
}
