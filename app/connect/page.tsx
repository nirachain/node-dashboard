import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { NiraLogo } from '@/components/brand/nira-logo'
import { ConnectFlow } from '@/components/connect/connect-flow'
import { DemoBadge } from '@/components/shared/demo-badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Connect Wallet & Verify Ownership',
  description:
    'Connect a simulated wallet and verify your NiraChain node ownership with your username and registered email address. Demo authentication only.',
}

export default function ConnectPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <NiraLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            <DemoBadge className="hidden sm:inline-flex" />
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                'h-9 px-3 text-[13px] text-muted-foreground hover:text-foreground',
              )}
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to portal</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <ConnectFlow />
      </main>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-1.5 px-5 py-4 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>© 2026 NiraChain · Node Holder Portal</p>
          <p>Demonstration environment · simulated wallet connection and demo authentication only</p>
        </div>
      </footer>
    </div>
  )
}
