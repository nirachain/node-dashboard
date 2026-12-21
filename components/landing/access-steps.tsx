import Link from 'next/link'
import { ArrowRight, FlaskConical } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const STEPS = [
  {
    title: 'Connect a wallet',
    description:
      'Choose MetaMask, WalletConnect or the Demo Wallet. The connection is simulated — no browser extension or private key is involved.',
  },
  {
    title: 'Verify account details',
    description:
      'Enter your username and registered email address. The wallet, username and email must all belong to the same node holder record.',
  },
  {
    title: 'Open your dashboard',
    description:
      'Review node ownership, reward performance, transaction history and account security from a single workspace.',
  },
]

export function AccessSteps() {
  return (
    <section id="access" className="scroll-mt-6 border-t border-border bg-card py-16 sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-primary uppercase">
            Portal access
          </p>
          <h2 className="mt-2 text-balance text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            From wallet to dashboard in three steps.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            The demo follows the same shape as the production verification flow. Every factor is
            checked against one holder record before a session is created.
          </p>
          <Link
            href="/connect"
            className={cn(buttonVariants(), 'mt-7 h-11 px-5 text-sm font-medium')}
          >
            Access Node Portal
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div>
          <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-background">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 p-5 sm:gap-5 sm:p-6">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy font-mono text-xs font-semibold text-on-navy"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <FlaskConical className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Demo authentication only — checks run in your browser against local mock data. A
              production portal must verify a signed wallet challenge on the server.
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
