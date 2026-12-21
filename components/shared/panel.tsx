import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return (
    <section
      className={cn(
        'min-w-0 overflow-hidden rounded-xl border border-border bg-card shadow-card',
        className,
      )}
      {...props}
    />
  )
}

export function PanelHeader({
  title,
  description,
  action,
  className,
  titleId,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
  titleId?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-start justify-between gap-x-4 gap-y-3 border-b border-border px-4 py-4 sm:px-5',
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <h2 id={titleId} className="text-[15px] leading-snug font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="max-w-2xl text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? (
        <div className="ml-auto flex shrink-0 flex-wrap items-center gap-2">{action}</div>
      ) : null}
    </div>
  )
}
