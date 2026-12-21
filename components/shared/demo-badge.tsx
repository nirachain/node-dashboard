import { cn } from '@/lib/utils'

export function DemoBadge({
  className,
  tone = 'light',
  label = 'Demo Mode',
}: {
  className?: string
  tone?: 'light' | 'dark'
  label?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] uppercase',
        tone === 'dark'
          ? 'border-warning-bright/25 bg-warning-bright/10 text-warning-bright'
          : 'border-warning/25 bg-warning/10 text-warning',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  )
}
