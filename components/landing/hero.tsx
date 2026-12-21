'use client'

import Link from 'next/link'
import { ArrowRight, ArrowUpRight, FlaskConical, ShieldCheck } from 'lucide-react'

import { NetworkConsole } from '@/components/landing/network-console'
import { DemoBadge } from '@/components/shared/demo-badge'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy text-on-navy">
      <div
        className="bg-console-grid pointer-events-none absolute inset-0 opacity-80"
        style={{
          maskImage: 'linear-gradient(to bottom, black, transparent 92%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 92%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:pt-20 lg:pb-24">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-cyan uppercase">
            NiraChain · Node Holder Portal
          </p>

          <h1 className="mt-5 text-balance text-[42px] leading-[1.02] font-medium tracking-[-0.04em] text-on-navy sm:text-6xl lg:text-[64px]">
            Your Node.
            <br />
            Your Network.
            <br />
            <span className="text-cyan">Your Rewards.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-navy-muted sm:text-base">
            Access your NiraChain node ownership, track reward distributions, and manage your
            node holder account from one secure dashboard.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/connect"
              className={cn(buttonVariants(), 'h-11 px-5 text-sm font-medium')}
            >
              Access Node Portal
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href="https://nirachain.com"
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-11 border-navy-line bg-transparent px-5 text-sm font-medium text-on-navy hover:bg-navy-soft hover:text-on-navy',
              )}
            >
              Explore NiraChain
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-navy-muted">
            <li>
              <DemoBadge tone="dark" />
            </li>
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-cyan" aria-hidden="true" />
              Simulated wallet verification
            </li>
            <li className="inline-flex items-center gap-1.5">
              <FlaskConical className="size-3.5 text-cyan" aria-hidden="true" />
              No real assets involved
            </li>
          </ul>
        </div>

        <div className="min-w-0 lg:pl-2">
          <NetworkConsole />
        </div>
      </div>
    </section>
  )
}
