'use client'

import { Radio, Server } from 'lucide-react'

import { useNetworkFeed } from '@/components/landing/network-feed'
import { formatInteger } from '@/lib/format'
import { BLOCK_INTERVAL_SAMPLES, DEMO_NETWORK } from '@/lib/mock-network'
import { cn } from '@/lib/utils'

const MIN_SAMPLE = Math.min(...BLOCK_INTERVAL_SAMPLES)
const MAX_SAMPLE = Math.max(...BLOCK_INTERVAL_SAMPLES)
const SPREAD = MAX_SAMPLE - MIN_SAMPLE || 1

export function NetworkConsole() {
  const { latestBlock } = useNetworkFeed()

  return (
    <div className="relative rounded-2xl border border-navy-line bg-navy-soft/95 p-5 shadow-panel sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] font-medium tracking-[0.22em] text-navy-muted uppercase">
          Network console
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan/25 bg-cyan/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.14em] text-cyan uppercase">
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-cyan opacity-70" />
            <span className="relative inline-flex size-1.5 rounded-full bg-cyan" />
          </span>
          {DEMO_NETWORK.status}
        </span>
      </div>

      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-[0.2em] text-navy-muted uppercase">
            Latest block
          </p>
          <p className="mt-2 font-mono text-[38px] leading-none font-semibold tracking-tight text-on-navy tabular-nums sm:text-[44px]">
            {formatInteger(latestBlock)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="font-mono text-[10px] tracking-[0.2em] text-navy-muted uppercase">
            Block time
          </p>
          <p className="mt-2 font-mono text-lg leading-none font-medium text-on-navy sm:text-xl">
            {DEMO_NETWORK.avgBlockTimeSeconds.toFixed(1)}
            <span className="ml-1 font-sans text-[11px] font-normal text-navy-muted">sec</span>
          </p>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex h-12 items-end gap-[3px]" aria-hidden="true">
          {BLOCK_INTERVAL_SAMPLES.map((sample, index) => (
            <span
              key={index}
              style={{ height: `${26 + ((sample - MIN_SAMPLE) / SPREAD) * 74}%` }}
              className={cn(
                'min-w-px flex-1 rounded-[1px]',
                index === BLOCK_INTERVAL_SAMPLES.length - 1 ? 'bg-cyan' : 'bg-navy-line',
              )}
            />
          ))}
        </div>
        <p className="mt-2.5 font-mono text-[10px] tracking-[0.14em] text-navy-muted uppercase">
          Last 36 block intervals
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-navy-line pt-4">
        <span className="inline-flex items-center gap-2 text-xs text-navy-muted">
          <Server className="size-3.5 text-cyan" aria-hidden="true" />
          <span>
            <span className="font-mono text-on-navy tabular-nums">{DEMO_NETWORK.activeNodes}</span>{' '}
            active nodes
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-navy-muted uppercase">
          <Radio className="size-3 text-cyan" aria-hidden="true" />
          Simulated feed · demo data
        </span>
      </div>
    </div>
  )
}
