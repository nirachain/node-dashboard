import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { NiraLogo } from '@/components/brand/nira-logo'
import { DemoBadge } from '@/components/shared/demo-badge'

const PORTAL_LINKS = [
  { href: '/connect', label: 'Access Node Portal' },
  { href: '#network', label: 'Network overview' },
  { href: '#features', label: 'Holder features' },
]

const NIRA_LINKS = [
  { href: 'https://nirachain.com', label: 'nirachain.com', external: true },
  { href: 'https://explorer-testnet.nirachain.com', label: 'Testnet Explorer', external: true },
]

export function LandingFooter() {
  return (
    <footer className="bg-navy text-on-navy">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <NiraLogo tone="dark" />
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-navy-muted">
              The NiraChain Node Holder Portal gives node owners one place to review ownership
              records, reward distributions and account security.
            </p>
            <DemoBadge tone="dark" className="mt-5" />
          </div>

          <nav aria-label="Portal" className="text-sm">
            <h2 className="font-mono text-[10px] font-medium tracking-[0.2em] text-navy-muted uppercase">
              Portal
            </h2>
            <ul className="mt-4 space-y-2.5">
              {PORTAL_LINKS.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith('#') ? (
                    <a
                      href={link.href}
                      className="text-[13px] text-navy-muted transition-colors hover:text-on-navy"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-[13px] text-navy-muted transition-colors hover:text-on-navy"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="NiraChain" className="text-sm">
            <h2 className="font-mono text-[10px] font-medium tracking-[0.2em] text-navy-muted uppercase">
              NiraChain
            </h2>
            <ul className="mt-4 space-y-2.5">
              {NIRA_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] text-navy-muted transition-colors hover:text-on-navy"
                  >
                    {link.label}
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
              <li className="text-[13px] text-navy-muted">Node Holder Portal</li>
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-navy-line pt-6 text-xs leading-relaxed text-navy-muted sm:flex-row sm:items-start sm:justify-between">
          <p className="whitespace-nowrap">© 2026 NiraChain · Node Holder Portal</p>
          <p className="max-w-2xl sm:text-right">
            Demonstration environment. No blockchain connection, payment, reward or withdrawal is
            processed. Every account, node, balance and transaction shown is simulated demo data.
          </p>
        </div>
      </div>
    </footer>
  )
}
