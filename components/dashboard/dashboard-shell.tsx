'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

import { NiraMark } from '@/components/brand/nira-logo'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Topbar } from '@/components/dashboard/topbar'
import { usePortal } from '@/components/providers/portal-provider'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { hydrated, session, portalData } = usePortal()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  useEffect(() => {
    if (hydrated && !session) router.replace('/connect')
  }, [hydrated, session, router])

  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  if (!hydrated || !session || !portalData) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background px-5">
        <div className="flex flex-col items-center gap-3 text-center">
          <NiraMark className="size-10 animate-pulse" />
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            Loading your node portal…
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Sidebar className="fixed inset-y-0 left-0 z-40 hidden w-[264px] lg:flex" />

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[280px] border-navy-line bg-navy p-0 text-on-navy sm:max-w-[280px]"
        >
          <SheetTitle className="sr-only">Portal navigation</SheetTitle>
          <Sidebar
            className="flex h-full w-full"
            onNavigate={() => setMobileNavOpen(false)}
            onClose={() => setMobileNavOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-h-svh flex-col lg:pl-[264px]">
        <Topbar onOpenNav={() => setMobileNavOpen(true)} />
        <main id="main-content" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1200px]">{children}</div>
        </main>
        <footer className="border-t border-border px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-1 text-[11px] leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>NiraChain Node Holder Portal · Demo Mode</p>
            <p>Demonstration environment — all nodes, rewards and transactions are simulated.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
