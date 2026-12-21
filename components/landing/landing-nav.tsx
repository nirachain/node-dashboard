import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { NiraLogo } from '@/components/brand/nira-logo'
import { DemoBadge } from '@/components/shared/demo-badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { href: '#network', label: 'Network' },
  { href: '#features', label: 'Features' },
  { href: '#access', label: 'How it works' },
]

export function LandingNav() {
  return (
    <header className="relative z-20 border-b border-navy-line/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <NiraLogo tone="dark" />

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-navy-muted transition-colors hover:text-on-navy"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <DemoBadge tone="dark" className="hidden lg:inline-flex" />
          <Link href="/connect" className={cn(buttonVariants(), 'h-9 px-3.5 text-[13px]')}>
            Access portal
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  )
}
