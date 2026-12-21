'use client'

import type { LucideIcon } from 'lucide-react'

import { Reveal } from '@/components/shared/reveal'
import { cn } from '@/lib/utils'

export interface StatCardProps {
  label: string
  value: string
  unit?: string
  hint?: string
  icon: LucideIcon
  accent?: 'default' | 'primary'
  delay?: number
  className?: string
}

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  accent = 'default',
  delay = 0,
  className,
}: StatCardProps) {
  return (
    <Reveal delay={delay} className="min-w-0">
      <div
        className={cn(
          'flex h-full flex-col rounded-xl border border-border bg-card p-4 shadow-card sm:p-5',
          className,
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-[12px] leading-snug font-medium text-muted-foreground sm:text-[13px]">
            {label}
          </p>
          <span
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-lg',
              accent === 'primary'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground',
            )}
            aria-hidden="true"
          >
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="font-mono text-[22px] leading-none font-semibold tracking-tight text-foreground tabular-nums sm:text-[26px]">
            {value}
          </span>
          {unit ? <span className="text-xs font-medium text-muted-foreground">{unit}</span> : null}
        </p>
        {hint ? (
          <p className="mt-auto pt-3 text-xs leading-relaxed text-muted-foreground">{hint}</p>
        ) : null}
      </div>
    </Reveal>
  )
}
