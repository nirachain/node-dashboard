import { DEMO_NETWORK } from '@/lib/mock-network'
import { cn } from '@/lib/utils'

export function NetworkStatus({
  compact = false,
  tone = 'light',
  className,
}: {
  compact?: boolean
  tone?: 'light' | 'dark'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap',
        tone === 'dark'
          ? 'border-cyan/25 bg-cyan/10 text-cyan'
          : 'border-success/20 bg-success/10 text-success',
        className,
      )}
    >
      <span className="relative flex size-1.5" aria-hidden="true">
        <span
          className={cn(
            'absolute inline-flex size-full animate-ping rounded-full opacity-70',
            tone === 'dark' ? 'bg-cyan' : 'bg-success',
          )}
        />
        <span
          className={cn(
            'relative inline-flex size-1.5 rounded-full',
            tone === 'dark' ? 'bg-cyan' : 'bg-success',
          )}
        />
      </span>
      <span>{compact ? DEMO_NETWORK.status : `Network ${DEMO_NETWORK.status}`}</span>
    </span>
  )
}
