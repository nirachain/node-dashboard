'use client'

import { useId, useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Panel, PanelHeader } from '@/components/shared/panel'
import { formatDate, formatNira } from '@/lib/format'
import {
  REWARD_RANGES,
  buildRewardSeries,
  summarizeSeries,
  type RewardRange,
  type RewardSeriesPoint,
} from '@/lib/mock-rewards'
import type { RewardEntry } from '@/lib/types'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface RewardTooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: RewardSeriesPoint }>
}

function RewardTooltip({ active, payload }: RewardTooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-card">
      <p className="text-[11px] font-medium text-muted-foreground">{formatDate(point.date)}</p>
      <p className="mt-1 font-mono text-sm font-semibold text-foreground tabular-nums">
        {formatNira(point.amount)}
      </p>
    </div>
  )
}

function formatAxisTick(value: number): string {
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function tickInterval(seriesLength: number): number | 'preserveStartEnd' {
  if (seriesLength <= 8) return 0
  return 'preserveStartEnd'
}

export function RewardsChart({
  entries,
  title = 'Rewards performance',
  description = 'Daily NIRA rewards accrued across your nodes for the selected period.',
  defaultRange = '30d',
}: {
  entries: RewardEntry[]
  title?: string
  description?: string
  defaultRange?: RewardRange
}) {
  const [range, setRange] = useState<RewardRange>(defaultRange)
  const gradientId = `reward-fill-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`

  const series = useMemo(() => buildRewardSeries(entries, range), [entries, range])
  const totals = useMemo(() => summarizeSeries(series), [series])
  const rangeLabel = REWARD_RANGES.find((item) => item.value === range)?.label.toLowerCase() ?? ''

  const hasRewards = totals.total > 0

  return (
    <Panel aria-labelledby="rewards-chart-title">
      <PanelHeader
        title={title}
        titleId="rewards-chart-title"
        description={description}
        action={
          <Tabs value={range} onValueChange={(value) => setRange(value as RewardRange)}>
            <TabsList aria-label="Reward chart range">
              {REWARD_RANGES.map((item) => (
                <TabsTrigger key={item.value} value={item.value} className="px-2.5 text-xs">
                  {item.short}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        }
      />

      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 pt-4 sm:px-5">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatNira(totals.total)}
          </span>
          <span className="text-xs text-muted-foreground">
            earned · {range === 'all' ? 'all time' : `last ${rangeLabel}`}
          </span>
        </p>
        <p className="font-mono text-[11px] text-muted-foreground">
          avg {formatNira(totals.average)} / day
        </p>
      </div>

      <div className="h-[240px] w-full px-1 pt-3 pb-2 sm:h-[280px] sm:px-2">
        {hasRewards ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={28}
                interval={tickInterval(series.length)}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
              />
              <YAxis
                width={44}
                tickLine={false}
                axisLine={false}
                tickMargin={4}
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                tickFormatter={(value: number) => formatAxisTick(Number(value))}
              />
              <Tooltip
                cursor={{ stroke: 'var(--border)', strokeDasharray: '3 3' }}
                wrapperStyle={{ outline: 'none' }}
                content={<RewardTooltip />}
              />
              <Area
                type="monotone"
                dataKey="amount"
                name="Daily rewards"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--card)' }}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-center">
            <p className="text-[13px] font-medium text-foreground">No rewards in this period</p>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Choose a wider range to see rewards accrued before this window.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border px-4 py-3 text-[11px] text-muted-foreground sm:px-5">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          Daily node rewards (NIRA)
        </span>
        <span>
          {series.length} day{series.length === 1 ? '' : 's'} · today&apos;s entry stays pending until
          the next distribution
        </span>
      </div>
    </Panel>
  )
}
