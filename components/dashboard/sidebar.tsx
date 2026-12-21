'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FlaskConical, LogOut, X } from 'lucide-react'
import { toast } from 'sonner'

import { NiraLogo } from '@/components/brand/nira-logo'
import { NAV_SECTIONS, isNavItemActive } from '@/components/dashboard/nav-config'
import { usePortal } from '@/components/providers/portal-provider'
import { Button } from '@/components/ui/button'
import { initials } from '@/lib/format'
import { cn } from '@/lib/utils'

export function Sidebar({
  className,
  onNavigate,
  onClose,
}: {
  className?: string
  onNavigate?: () => void
  onClose?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = usePortal()

  function handleLogout() {
    onNavigate?.()
    logout()
    toast('Signed out', { description: 'Your demo wallet stays connected for the next sign-in.' })
    router.push('/connect')
  }

  return (
    <aside className={cn('flex-col bg-navy text-on-navy', className)}>
      <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-4">
        <NiraLogo tone="dark" href="/dashboard" subtitle="Node Holder Portal" />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="rounded-lg p-1.5 text-navy-muted transition-colors hover:bg-navy-soft hover:text-on-navy focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="px-4 pb-5">
        <div className="flex items-center justify-between gap-2 rounded-lg border border-warning-bright/20 bg-warning-bright/[0.06] px-3 py-2">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold tracking-[0.16em] text-warning-bright uppercase">
              Demo Mode
            </p>
            <p className="mt-0.5 truncate text-[11px] text-navy-muted">Simulated data only</p>
          </div>
          <FlaskConical className="size-4 shrink-0 text-warning-bright" aria-hidden="true" />
        </div>
      </div>

      <nav aria-label="Portal navigation" className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-5 last:mb-0">
            <p className="px-3 pb-2 font-mono text-[10px] font-medium tracking-[0.2em] text-navy-muted/70 uppercase">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = isNavItemActive(pathname, item)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none',
                        active
                          ? 'bg-navy-soft text-on-navy'
                          : 'text-navy-muted hover:bg-navy-soft/60 hover:text-on-navy',
                      )}
                    >
                      {active ? (
                        <span
                          className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-cyan"
                          aria-hidden="true"
                        />
                      ) : null}
                      <item.icon
                        className={cn(
                          'size-4 shrink-0',
                          active ? 'text-cyan' : 'text-navy-muted group-hover:text-on-navy',
                        )}
                        aria-hidden="true"
                      />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-navy-line p-3">
        {user ? (
          <div className="flex items-center gap-3 px-2 py-2">
            <span
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-line text-[11px] font-semibold text-on-navy"
              aria-hidden="true"
            >
              {initials(user.displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-on-navy">{user.displayName}</p>
              <p className="truncate font-mono text-[11px] text-navy-muted">@{user.username}</p>
            </div>
          </div>
        ) : null}
        <Button
          type="button"
          variant="ghost"
          onClick={handleLogout}
          className="mt-1 h-9 w-full justify-start gap-2.5 px-3 text-[13px] text-navy-muted hover:bg-navy-soft hover:text-on-navy"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Logout
        </Button>
      </div>
    </aside>
  )
}
