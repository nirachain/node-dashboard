import { BadgeCheck, Coins, Cpu, ShieldCheck, Wallet } from 'lucide-react'

import { StatusBadge } from '@/components/shared/status-badge'
import { formatUsd } from '@/lib/format'
import { NODE_TYPES } from '@/lib/node-types'

function PreviewFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-xl border border-border bg-background p-4">
      <span className="absolute top-3 right-3 font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
        Sample
      </span>
      {children}
    </div>
  )
}

function NodeOwnershipPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3 pr-14">
          <div>
            <p className="font-mono text-[11px] text-muted-foreground">NIRA-NODE-00124</p>
            <p className="mt-1 text-sm font-semibold text-foreground">Mini Node</p>
          </div>
          <StatusBadge tone="success" className="mt-0.5">
            Active
          </StatusBadge>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Purchased</dt>
            <dd className="mt-0.5 font-mono text-foreground">15 Aug 2026</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Purchase amount</dt>
            <dd className="mt-0.5 font-mono text-foreground">{formatUsd(NODE_TYPES.mini.priceUsd)}</dd>
          </div>
        </dl>
        <p className="mt-auto inline-flex items-center gap-1.5 text-xs font-medium text-success">
          <BadgeCheck className="size-3.5" aria-hidden="true" />
          Ownership verified
        </p>
      </div>
    </PreviewFrame>
  )
}

function RewardTrackingPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-full flex-col gap-4">
        <dl className="grid grid-cols-3 gap-2 pr-12">
          {[
            { label: 'Available', value: '85.00' },
            { label: 'Pending', value: '1.04' },
            { label: 'Withdrawn', value: '40.00' },
          ].map((item) => (
            <div key={item.label}>
              <dt className="text-[11px] text-muted-foreground">{item.label}</dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-foreground tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
        <div>
          <div className="flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
            <span className="basis-[66%] rounded-full bg-primary" />
            <span className="basis-[2%] rounded-full bg-warning" />
            <span className="basis-[31%] rounded-full bg-navy-line" />
          </div>
          <div className="mt-3 flex items-end gap-[3px]" aria-hidden="true">
            {[34, 48, 40, 62, 54, 70, 58, 76, 66, 84, 72, 92].map((height, index) => (
              <span
                key={index}
                style={{ height: `${height * 0.32}px` }}
                className={index === 11 ? 'flex-1 rounded-[1px] bg-primary' : 'flex-1 rounded-[1px] bg-primary/25'}
              />
            ))}
          </div>
        </div>
        <p className="mt-auto text-xs text-muted-foreground">
          Credited, pending and withdrawn balances in one ledger.
        </p>
      </div>
    </PreviewFrame>
  )
}

function AccountPreview() {
  return (
    <PreviewFrame>
      <div className="flex h-full flex-col justify-center gap-3">
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
            <Wallet className="size-3.5 text-muted-foreground" aria-hidden="true" />
            <span className="font-mono">0x7A3F…92B1</span>
          </span>
          <StatusBadge tone="success">Connected</StatusBadge>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
            <ShieldCheck className="size-3.5 text-muted-foreground" aria-hidden="true" />
            Ownership status
          </span>
          <StatusBadge tone="info">Verified</StatusBadge>
        </div>
        <p className="mt-1 px-1 font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
          Demo authentication
        </p>
      </div>
    </PreviewFrame>
  )
}

const FEATURES = [
  {
    title: 'Node Ownership',
    description: 'View your verified node purchase and ownership information.',
    icon: Cpu,
    preview: <NodeOwnershipPreview />,
  },
  {
    title: 'Reward Tracking',
    description: 'Monitor accumulated, pending, and withdrawn rewards.',
    icon: Coins,
    preview: <RewardTrackingPreview />,
  },
  {
    title: 'Account Management',
    description: 'Manage your wallet association and account information.',
    icon: ShieldCheck,
    preview: <AccountPreview />,
  },
]

export function Features() {
  return (
    <section id="features" className="scroll-mt-6 bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-primary uppercase">
            Holder tools
          </p>
          <h2 className="mt-2 text-balance text-2xl font-medium tracking-tight text-foreground sm:text-3xl">
            Everything your node needs. Nothing it doesn&apos;t.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Follow your Mini Node or Master Node, understand how rewards accrue, and keep your
            wallet association in order — this portal tracks ownership and rewards, it does not
            operate your node.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {FEATURES.map((feature) => (
            <article
              key={feature.title}
              className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card"
            >
              {feature.preview}
              <div className="mt-5 flex items-center gap-2.5">
                <span
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy text-on-navy"
                  aria-hidden="true"
                >
                  <feature.icon className="size-4" />
                </span>
                <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
