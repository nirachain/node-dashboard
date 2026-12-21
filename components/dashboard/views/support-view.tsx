'use client'

import { ArrowUpRight } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { usePortal } from '@/components/providers/portal-provider'
import { Panel, PanelHeader } from '@/components/shared/panel'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { shortAddress } from '@/lib/format'
import { WALLET_PROVIDER_LABELS } from '@/lib/labels'

const FAQ_ITEMS = [
  {
    id: 'verification',
    question: 'How does ownership verification work in this demo?',
    answer:
      'Connect a simulated wallet, then enter a username and registered email from the demo credentials list. The wallet, username and email must all belong to the same holder record before a demo session is created and the dashboard unlocks.',
  },
  {
    id: 'real-data',
    question: 'Is any of this data real?',
    answer:
      'No. Node records, reward balances, transactions and network statistics are generated demo data. Nothing connects to NiraChain, a wallet extension or a backend, and no rewards or withdrawals have any value.',
  },
  {
    id: 'withdrawals',
    question: 'What happens when I request a withdrawal?',
    answer:
      'The portal records a simulated withdrawal, reduces your available balance, increases the withdrawn total and adds a matching transaction. No blockchain transaction is submitted and no fee applies. Use "Reset demo data" in Account Settings to start over.',
  },
  {
    id: 'mismatch',
    question: 'Why does verification say "Wallet mismatch"?',
    answer:
      'The connected wallet does not belong to the account you entered. Use Manage → Switch demo wallet on the verification screen, or pick the matching account from the demo credentials panel. The same applies if you see "Account not found" or "Invalid credentials".',
  },
  {
    id: 'multi-node',
    question: 'Why does one demo account show two nodes?',
    answer:
      'The mock data model supports several nodes per holder. The nirauser05 demo account owns an active Master Node and an expired Mini Node, so you can explore the node selector, combined rewards and per-node activity.',
  },
  {
    id: 'production',
    question: 'What would production-grade verification require?',
    answer:
      'A server-issued nonce signed by the wallet, server-side signature verification, and a trusted backend matching the wallet, account and node purchase before a session is issued. Username and email alone can never authenticate a holder, and private keys or seed phrases must never be requested.',
  },
]

const WALKTHROUGH = [
  'Open the demo credentials panel on the login screen.',
  'Choose "Use account" to connect that demo wallet and fill in the form.',
  'Submit "Verify Ownership" to unlock the personalized dashboard.',
  'Explore My Node, Rewards and Transactions, then request a simulated withdrawal.',
]

export function SupportView() {
  const { portalData, wallet, session } = usePortal()
  if (!portalData || !wallet || !session) return null

  const { user, nodes, primaryNode } = portalData

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Support"
        title="Help & Support"
        description="Answers about demo authentication, rewards and withdrawals, plus a quick walkthrough of the portal."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
        <Panel aria-labelledby="faq-title">
          <PanelHeader
            title="Frequently asked questions"
            titleId="faq-title"
            description="How the NiraChain Node Holder Portal demo behaves."
          />
          <div className="px-4 py-1 sm:px-5">
            <Accordion className="divide-y divide-border">
              {FAQ_ITEMS.map((item) => (
                <AccordionItem key={item.id} value={item.id} className="border-b-0">
                  <AccordionTrigger className="py-4 text-left text-[13.5px] font-medium text-foreground hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-[13px] leading-relaxed text-muted-foreground">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Panel>

        <div className="space-y-4">
          <Panel aria-labelledby="walkthrough-title">
            <PanelHeader
              title="Demo walkthrough"
              titleId="walkthrough-title"
              description="A short route through everything the portal can do."
            />
            <ol className="space-y-3 p-4 sm:p-5">
              {WALKTHROUGH.map((step, index) => (
                <li key={step} className="flex gap-3 text-[13px] leading-relaxed">
                  <span
                    className="flex size-6 shrink-0 items-center justify-center rounded-md bg-navy font-mono text-[11px] font-semibold text-on-navy"
                    aria-hidden="true"
                  >
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground">{step}</span>
                </li>
              ))}
            </ol>
            <div className="border-t border-border px-4 py-3.5 text-[11px] leading-relaxed text-muted-foreground sm:px-5">
              Signed in as{' '}
              <span className="font-mono text-foreground">@{user.username}</span> ·{' '}
              {WALLET_PROVIDER_LABELS[wallet.provider]}{' '}
              <span className="font-mono text-foreground">{shortAddress(wallet.address)}</span> ·{' '}
              {nodes.length} node{nodes.length === 1 ? '' : 's'}
              {primaryNode ? ` · primary ${primaryNode.id}` : ''}
            </div>
          </Panel>

          <Panel aria-labelledby="resources-title">
            <PanelHeader
              title="NiraChain resources"
              titleId="resources-title"
              description="Official destinations for the wider network."
            />
            <ul className="divide-y divide-border">
              <li>
                <a
                  href="https://nirachain.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-background/60 sm:px-5"
                >
                  <span>
                    <span className="block text-[13px] font-medium text-foreground">
                      NiraChain website
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      nirachain.com — network, products and developer tools
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="https://explorer-testnet.nirachain.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-background/60 sm:px-5"
                >
                  <span>
                    <span className="block text-[13px] font-medium text-foreground">
                      Testnet Explorer
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      explorer-testnet.nirachain.com — public testnet activity
                    </span>
                  </span>
                  <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            </ul>
            <p className="border-t border-border px-4 py-3 text-[11px] leading-relaxed text-muted-foreground sm:px-5">
              External links open official NiraChain destinations. Data in this portal remains
              simulated and is not loaded from those sites.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
