import type { ReactNode } from 'react'

export function InfoRow({
  label,
  children,
  action,
  stack = false,
}: {
  label: string
  children: ReactNode
  action?: ReactNode
  stack?: boolean
}) {
  if (stack) {
    return (
      <div className="py-3 first:pt-0 last:pb-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="mt-1.5 flex items-start justify-between gap-2 text-[13px] font-medium break-all text-foreground">
          <span className="min-w-0">{children}</span>
          {action}
        </dd>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0">
      <dt className="text-[12.5px] text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1 text-right text-[13px] font-medium text-foreground">
        {children}
        {action}
      </dd>
    </div>
  )
}
