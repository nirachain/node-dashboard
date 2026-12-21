import { FlaskConical, ShieldAlert } from 'lucide-react'

import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { DEMO_CREDENTIALS, type DemoCredential } from '@/lib/demo-auth'
import { shortAddress } from '@/lib/format'

export function DemoCredentials({
  activeAddress,
  disabled,
  onUseAccount,
}: {
  activeAddress: string | null
  disabled: boolean
  onUseAccount: (credential: DemoCredential) => void
}) {
  const active = activeAddress?.toLowerCase() ?? null

  return (
    <aside className="min-w-0 space-y-4" aria-label="Demo credentials">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
        <div className="border-b border-border px-5 py-4">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-foreground">
            <FlaskConical className="size-4 text-primary" aria-hidden="true" />
            Demo credentials
          </h2>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            Five test accounts with different node types and reward balances. Pick one to connect
            its wallet and fill in the form.
          </p>
        </div>

        <ul className="divide-y divide-border">
          {DEMO_CREDENTIALS.map((credential) => {
            const isActive = active === credential.walletAddress.toLowerCase()
            return (
              <li key={credential.username} className="px-5 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-x-2 text-[13px] font-medium text-foreground">
                      {credential.holder}
                      <span className="font-mono text-[10px] font-normal tracking-[0.08em] text-muted-foreground">
                        {credential.accountId}
                      </span>
                    </p>
                    <dl className="mt-2 space-y-1 font-mono text-[11px] leading-none">
                      <div className="flex gap-2">
                        <dt className="w-14 shrink-0 text-muted-foreground/80">username</dt>
                        <dd className="break-all text-foreground/85 select-all">{credential.username}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-14 shrink-0 text-muted-foreground/80">email</dt>
                        <dd className="break-all text-foreground/85 select-all">{credential.email}</dd>
                      </div>
                      <div className="flex gap-2">
                        <dt className="w-14 shrink-0 text-muted-foreground/80">wallet</dt>
                        <dd className="text-foreground/85">{shortAddress(credential.walletAddress)}</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="shrink-0 pt-0.5">
                    {isActive ? (
                      <StatusBadge tone="success">Connected</StatusBadge>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onUseAccount(credential)}
                        disabled={disabled}
                        aria-label={`Use the demo account ${credential.username}`}
                      >
                        Use account
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <p className="border-t border-border bg-background/60 px-5 py-3 text-xs leading-relaxed text-muted-foreground">
          Using an account connects its demo wallet and fills the username and email. Switch wallets
          afterwards to test a mismatch.
        </p>
      </div>

      <div className="rounded-2xl border border-warning/20 bg-warning/[0.04] p-4">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
          <ShieldAlert className="size-4 text-warning" aria-hidden="true" />
          Demo environment
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Authentication is simulated in your browser against local mock data. Never enter a real
          seed phrase or private key — this portal never asks for one, and nothing leaves this
          browser.
        </p>
      </div>
    </aside>
  )
}
