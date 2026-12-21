'use client'

import { useMemo, useState } from 'react'
import {
  BadgeCheck,
  CircleDollarSign,
  Clock,
  Coins,
  Cpu,
  History,
  LockKeyhole,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { usePortal } from '@/components/providers/portal-provider'
import { CopyButton } from '@/components/shared/copy-button'
import { InfoRow } from '@/components/shared/info-row'
import { Panel, PanelHeader } from '@/components/shared/panel'
import { Reveal } from '@/components/shared/reveal'
import { StatusBadge } from '@/components/shared/status-badge'
import { addDays } from '@/lib/dates'
import { formatDate, formatNira, formatUsd, shortAddress, shortHash } from '@/lib/format'
import { WALLET_PROVIDER_LABELS } from '@/lib/labels'
import { NODE_TYPES } from '@/lib/node-types'
import type { NodeRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

interface ActivityEvent {
  title: string
  date: string
  description: string
  icon: LucideIcon
}

function buildActivity(
  node: NodeRecord,
  walletAddress: string,
  accruals: { date: string; amount: number; status: string }[],
): ActivityEvent[] {
  const events: ActivityEvent[] = [
    {
      title: 'Node purchased',
      date: node.purchaseDate,
      description: `${node.name} purchased for ${formatUsd(node.purchaseAmount)}. Payment recorded in the demo ledger.`,
      icon: CircleDollarSign,
    },
    {
      title: 'Ownership verified',
      date: addDays(node.purchaseDate, 1),
      description: `Wallet ${shortAddress(walletAddress)} matched to ${node.id}.`,
      icon: ShieldCheck,
    },
    {
      title: 'Node activated',
      date: node.activationDate,
      description: `Reward accrual started at ${formatNira(node.rewardRatePerDay)} per day.`,
      icon: Cpu,
    },
  ]

  const firstReward = accruals[accruals.length - 1]
  const latestReward = accruals[0]

  if (firstReward) {
    events.push({
      title: 'First reward credited',
      date: firstReward.date,
      description: `${formatNira(firstReward.amount)} from the first daily node reward.`,
      icon: Coins,
    })
  }

  if (node.status === 'expired') {
    events.push({
      title: 'Node term ended',
      date: node.expirationDate,
      description: 'The node term ended on this date and daily accrual stopped.',
      icon: Clock,
    })
  } else if (latestReward) {
    events.push({
      title: 'Latest activity',
      date: latestReward.date,
      description:
        latestReward.status === 'pending'
          ? `Today\u2019s reward of ${formatNira(latestReward.amount)} is awaiting the next distribution.`
          : `Latest daily reward credited: ${formatNira(latestReward.amount)}.`,
      icon: History,
    })
  }

  return events.sort((a, b) => a.date.localeCompare(b.date))
}

export function NodeView() {
  const { portalData, wallet } = usePortal()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const node = useMemo(() => {
    if (!portalData) return null
    return (
      portalData.nodes.find((item) => item.id === selectedId) ?? portalData.primaryNode
    )
  }, [portalData, selectedId])

  const events = useMemo(() => {
    if (!portalData || !node) return []
    const accruals = portalData.rewards
      .filter((entry) => entry.kind === 'accrual' && entry.nodeId === node.id)
      .map((entry) => ({ date: entry.date, amount: entry.amount, status: entry.status }))
    return buildActivity(node, portalData.user.walletAddress, accruals)
  }, [portalData, node])

  if (!portalData || !node || !wallet) return null

  const { user, nodes } = portalData
  const nodeType = NODE_TYPES[node.typeId]
  const active = node.status === 'active'

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Node ownership"
        title="My Node"
        description="Verified ownership record, purchase history and activity for your NiraChain node."
        actions={
          <StatusBadge
            tone={active ? 'success' : 'neutral'}
            className="px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase"
          >
            Node {active ? 'Active' : 'Expired'}
          </StatusBadge>
        }
      />

      {nodes.length > 1 ? (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Select a node to inspect"
        >
          {nodes.map((item) => {
            const selected = item.id === node.id
            const itemActive = item.status === 'active'
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                aria-pressed={selected}
                className={cn(
                  'flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40',
                  selected
                    ? 'border-primary bg-primary/[0.06]'
                    : 'border-border bg-card hover:border-primary/40',
                )}
              >
                <span className="min-w-0">
                  <span className="block font-mono text-[11px] text-muted-foreground">
                    {item.id}
                  </span>
                  <span className="block text-[12.5px] font-medium text-foreground">
                    {item.name}
                  </span>
                </span>
                <StatusBadge tone={itemActive ? 'success' : 'neutral'}>
                  {itemActive ? 'Active' : 'Expired'}
                </StatusBadge>
              </button>
            )
          })}
        </div>
      ) : null}

      <Reveal>
        <section
          aria-label={`Node record for ${node.id}`}
          className="relative overflow-hidden rounded-2xl bg-navy p-5 text-on-navy shadow-panel sm:p-7"
        >
          <div
            className="bg-console-grid pointer-events-none absolute inset-0 opacity-60"
            aria-hidden="true"
          />
          <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.2em] text-navy-muted uppercase">
                  Node ID
                </p>
                <p className="mt-1.5 font-mono text-xl font-semibold tracking-tight text-on-navy sm:text-2xl">
                  {node.id}
                </p>
              </div>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase',
                  active
                    ? 'border-cyan/25 bg-cyan/10 text-cyan'
                    : 'border-navy-line bg-navy-soft text-navy-muted',
                )}
              >
                <span
                  className={cn('size-1.5 rounded-full', active ? 'bg-cyan' : 'bg-navy-muted')}
                  aria-hidden="true"
                />
                {active ? 'Active' : 'Expired'}
              </span>
            </div>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-[0.2em] text-navy-muted uppercase">
                  Node type
                </p>
                <p className="mt-1.5 text-2xl font-medium tracking-tight text-on-navy sm:text-[28px]">
                  {node.name}
                </p>
                <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-navy-muted">
                  {nodeType.summary}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="font-mono text-[10px] tracking-[0.2em] text-navy-muted uppercase">
                  Purchase amount
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-on-navy tabular-nums sm:text-[28px]">
                  {formatUsd(node.purchaseAmount)}
                </p>
                <p className="mt-1 text-[11px] text-navy-muted">One-time purchase</p>
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-navy-line pt-5 sm:grid-cols-4">
              {[
                { label: 'Purchase date', value: formatDate(node.purchaseDate) },
                { label: 'Activation date', value: formatDate(node.activationDate) },
                { label: 'Expiration date', value: formatDate(node.expirationDate) },
                { label: 'Daily reward rate', value: formatNira(node.rewardRatePerDay) },
              ].map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-[11px] text-navy-muted">{item.label}</dt>
                  <dd className="mt-1.5 font-mono text-[13px] font-medium text-on-navy tabular-nums">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </Reveal>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel aria-labelledby="ownership-record-title">
          <PanelHeader
            title="Ownership record"
            titleId="ownership-record-title"
            description="Verified association between this node, your account and your wallet."
          />
          <div className="p-4 sm:p-5">
            <dl className="divide-y divide-border">
              <InfoRow label="Node ID">
                <span className="font-mono">{node.id}</span>
              </InfoRow>
              <InfoRow
                label="Associated wallet"
                action={
                  <CopyButton
                    value={wallet.address}
                    label="Copy wallet address"
                    toastMessage="Wallet address copied"
                    className="-my-1"
                  />
                }
              >
                <span className="font-mono text-xs" title={wallet.address}>
                  {shortAddress(wallet.address)}
                </span>
              </InfoRow>
              <InfoRow label="Wallet provider">
                {WALLET_PROVIDER_LABELS[wallet.provider]}
              </InfoRow>
              <InfoRow label="Ownership verification status">
                <StatusBadge tone="info">Verified</StatusBadge>
              </InfoRow>
              <InfoRow
                label="Purchase reference"
                action={
                  <CopyButton
                    value={node.purchaseTxHash}
                    label="Copy purchase reference"
                    toastMessage="Reference copied"
                    className="-my-1"
                  />
                }
              >
                <span className="font-mono text-xs" title={node.purchaseTxHash}>
                  {shortHash(node.purchaseTxHash)}
                </span>
              </InfoRow>
              <InfoRow label="Payment status">
                <StatusBadge tone="success">Completed</StatusBadge>
              </InfoRow>
              <InfoRow label="Reward window">
                <span className="font-mono text-xs">
                  {formatDate(node.activationDate)} → {formatDate(node.expirationDate)}
                </span>
              </InfoRow>
            </dl>

            <p className="mt-4 flex items-start gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
              <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>
                Verified purchase and ownership details are read-only in this demo. Production
                corrections would be handled through NiraChain holder support.
              </span>
            </p>
          </div>
        </Panel>

        <Panel aria-labelledby="node-activity-title">
          <PanelHeader
            title="Node activity"
            titleId="node-activity-title"
            description={`Lifecycle of ${node.id}, from purchase to the latest recorded reward.`}
          />
          <div className="p-4 sm:p-5">
            <ol>
              {events.map((event, index) => {
                const isLast = index === events.length - 1
                const Icon = event.icon
                return (
                  <li key={event.title} className="relative pl-10 not-last:pb-6">
                    {!isLast ? (
                      <span
                        className="absolute top-8 bottom-0 left-3.5 w-px bg-border"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span
                      className={cn(
                        'absolute top-0 left-0 flex size-7 items-center justify-center rounded-full border',
                        isLast
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground',
                      )}
                      aria-hidden="true"
                    >
                      <Icon className="size-3.5" />
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <p className="text-[13.5px] font-medium text-foreground">{event.title}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {formatDate(event.date)}
                      </p>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {event.description}
                    </p>
                  </li>
                )
              })}
            </ol>
          </div>
        </Panel>
      </div>

      <Panel aria-labelledby="purchase-history-title">
        <PanelHeader
          title="Purchase history"
          titleId="purchase-history-title"
          description="Every node purchase recorded on this demo account."
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <caption className="sr-only">Node purchase history</caption>
            <thead>
              <tr className="border-b border-border text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                <th scope="col" className="px-4 py-3 font-medium sm:pl-5">
                  Node ID
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Node type
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Purchase date
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Payment
                </th>
                <th scope="col" className="px-4 py-3 pr-5 text-right font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {nodes.map((item) => (
                <tr
                  key={item.id}
                  className={cn(
                    'transition-colors hover:bg-background/60',
                    item.id === node.id && 'bg-primary/[0.03]',
                  )}
                >
                  <td className="px-4 py-3.5 pl-5 font-mono text-xs whitespace-nowrap text-foreground">
                    {item.id}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-foreground">{item.name}</td>
                  <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(item.purchaseDate)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs whitespace-nowrap text-foreground tabular-nums">
                    {formatUsd(item.purchaseAmount)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <StatusBadge tone="success">Completed</StatusBadge>
                  </td>
                  <td className="px-4 py-3.5 pr-5 text-right">
                    <StatusBadge tone={item.status === 'active' ? 'success' : 'neutral'}>
                      {item.status === 'active' ? 'Active' : 'Expired'}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
          Purchase amounts are shown in USD and represent simulated demo payments.
        </p>
      </Panel>
    </div>
  )
}
