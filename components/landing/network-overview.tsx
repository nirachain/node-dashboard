'use client'

import { Activity, Boxes, Info, Server, Timer } from 'lucide-react'

import { useNetworkFeed } from '@/components/landing/network-feed'
import { formatInteger } from '@/lib/format'
import { DEMO_NETWORK } from '@/lib/mock-network'

export function NetworkOverview() {
  const { latestBlock } = useNetworkFeed()

  const stats = [
    {
      label: 'Network Status',
      value: DEMO_NETWORK.status,
      icon: Activity,
      live: true,
    },
    {
      label: 'Active Nodes',
      value: formatInteger(DEMO_NETWORK.activeNodes),
      icon: Server,
    },
    {
      label: 'Block Time',
      value: `${DEMO_NETWORK.blockTimeSeconds}`,
      unit: 'seconds',
      icon: Timer,
    },
    {
      label: 'Latest Block',
      value: formatInteger(latestBlock),
      icon: Boxes,
      live: true,
    },
  ]

  return (
    <section id="network" className="scroll-mt-6 border-b border-border bg-background py-14 sm:py-18">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-primary uppercase">
              Network overview
            </p>
            <h2 className="mt-2 text-balance text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
              The NiraChain network at a glance.
            </h2>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
            <Info className="size-3.5" aria-hidden="true" />
            Network-wide demo data
          </p>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-card p-5 sm:p-6">
              <dt className="flex items-center gap-2 text-[12px] font-medium text-muted-foreground">
                <stat.icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                {stat.label}
              </dt>
              <dd className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                {stat.live ? (
                  <span className="relative mr-1 flex size-2 self-center" aria-hidden="true">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-success" />
                  </span>
                ) : null}
                <span className="font-mono text-xl leading-none font-semibold tracking-tight text-foreground tabular-nums sm:text-2xl">
                  {stat.value}
                </span>
                {stat.unit ? (
                  <span className="text-xs font-medium text-muted-foreground">{stat.unit}</span>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          These figures describe the network as a whole and are separate from your personal node
          holdings and reward balances.
        </p>
      </div>
    </section>
  )
}
