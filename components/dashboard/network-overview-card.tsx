'use client'

import { useEffect, useState } from 'react'
import { Activity, Boxes, Server, Timer, type LucideIcon } from 'lucide-react'

import { Panel, PanelHeader } from '@/components/shared/panel'
import { formatInteger } from '@/lib/format'
import { DEMO_NETWORK } from '@/lib/mock-network'
import { cn } from '@/lib/utils'

function NetworkCell({
  icon: Icon,
  label,
  value,
  unit,
  live = false,
}: {
  icon: LucideIcon
  label: string
  value: string
  unit?: string
  live?: boolean
}) {
  return (
    <div className="bg-card p-4">
      <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-2 flex flex-wrap items-baseline gap-x-1 gap-y-0.5">
        {live ? (
          <span className="relative mr-0.5 flex size-1.5 self-center" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>
        ) : null}
        <span className="font-mono text-lg leading-none font-semibold tracking-tight text-foreground tabular-nums">
          {value}
        </span>
        {unit ? <span className="text-[11px] text-muted-foreground">{unit}</span> : null}
      </dd>
    </div>
  )
}

export function NetworkOverviewCard() {
  const [latestBlock, setLatestBlock] = useState(DEMO_NETWORK.latestBlock)

  useEffect(() => {
    const interval = window.setInterval(
      () => setLatestBlock((height) => height + 1),
      DEMO_NETWORK.blockTimeSeconds * 1000,
    )
    return () => window.clearInterval(interval)
  }, [])

  return (
    <Panel aria-labelledby="network-overview-title" className="flex flex-col">
      <PanelHeader
        title="Network overview"
        titleId="network-overview-title"
        description="Network-wide demo statistics. These values are not part of your personal account."
        action={
          <span className="rounded-full border border-border bg-background px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
            Network-wide
          </span>
        }
      />

      <dl className="grid flex-1 grid-cols-2 gap-px bg-border">
        <NetworkCell
          icon={Activity}
          label="Network status"
          value={DEMO_NETWORK.status}
          live
        />
        <NetworkCell
          icon={Server}
          label="Active nodes"
          value={formatInteger(DEMO_NETWORK.activeNodes)}
        />
        <NetworkCell icon={Boxes} label="Latest block height" value={formatInteger(latestBlock)} />
        <NetworkCell
          icon={Timer}
          label="Avg. block time"
          value={DEMO_NETWORK.avgBlockTimeSeconds.toFixed(1)}
          unit="sec"
        />
      </dl>

      <p
        className={cn(
          'border-t border-border px-4 py-3 text-[11px] leading-relaxed text-muted-foreground sm:px-5',
        )}
      >
        Simulated network feed · demo data. Personal node and reward figures are shown separately.
      </p>
    </Panel>
  )
}
