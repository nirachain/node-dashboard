'use client'

import { useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  Bell,
  Check,
  ChevronDown,
  Copy,
  LifeBuoy,
  LogOut,
  Menu,
  Settings,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'

import { getDashboardTitle } from '@/components/dashboard/nav-config'
import { usePortal } from '@/components/providers/portal-provider'
import { NetworkStatus } from '@/components/shared/network-status'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { copyText } from '@/lib/clipboard'
import { formatDate, formatNira, initials, shortAddress } from '@/lib/format'
import { WALLET_PROVIDER_LABELS } from '@/lib/labels'

function WalletMenu({ compact = false }: { compact?: boolean }) {
  const router = useRouter()
  const { wallet } = usePortal()
  if (!wallet) return null

  async function handleCopy() {
    const copied = await copyText(wallet!.address)
    if (copied) toast.success('Wallet address copied')
    else toast.error('Clipboard access is unavailable in this browser context.')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2 rounded-full border-border bg-card px-3 font-mono text-xs font-medium"
          />
        }
      >
        <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
        <span>{shortAddress(wallet.address)}</span>
        {compact ? null : (
          <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            Connected wallet · {WALLET_PROVIDER_LABELS[wallet.provider]}
          </DropdownMenuLabel>
          <div className="px-2 py-1.5">
            <p className="flex items-start gap-1.5 font-mono text-[11px] break-all text-muted-foreground">
              <Wallet className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              {wallet.address}
            </p>
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleCopy} className="gap-2">
          <Copy className="size-3.5" aria-hidden="true" />
          Copy address
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push('/dashboard/settings')}
          className="gap-2"
        >
          <Settings className="size-3.5" aria-hidden="true" />
          Wallet &amp; account settings
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface NotificationItem {
  title: string
  description: string
  time: string
}

function NotificationsMenu() {
  const { portalData } = usePortal()
  const [unread, setUnread] = useState(true)

  const notifications = useMemo<NotificationItem[]>(() => {
    if (!portalData) return []
    const { summary, rewards, primaryNode, user } = portalData
    const items: NotificationItem[] = []

    if (summary.pending > 0) {
      items.push({
        title: 'Reward distribution pending',
        description: `${formatNira(summary.pending)} from today's reward is awaiting the next distribution.`,
        time: 'Today',
      })
    }

    const latestCredited = rewards.find((entry) => entry.kind === 'accrual' && entry.status === 'credited')
    if (latestCredited) {
      items.push({
        title: 'Daily reward credited',
        description: `${formatNira(latestCredited.amount)} was added to your available balance.`,
        time: formatDate(latestCredited.date),
      })
    }

    const latestWithdrawal = rewards.find(
      (entry) => entry.kind === 'withdrawal' && entry.status === 'withdrawn',
    )
    if (latestWithdrawal) {
      items.push({
        title: 'Withdrawal recorded',
        description: `${formatNira(latestWithdrawal.amount)} was marked as withdrawn.`,
        time: formatDate(latestWithdrawal.date),
      })
    }

    if (primaryNode) {
      items.push({
        title: 'Node ownership verified',
        description: `${primaryNode.id} · ${primaryNode.name} is ${primaryNode.status}.`,
        time: formatDate(primaryNode.activationDate),
      })
    }

    if (items.length === 0) {
      items.push({
        title: 'Welcome to the demo portal',
        description: `${user.displayName}, your holder record is ready to explore.`,
        time: 'Now',
      })
    }

    return items.slice(0, 4)
  }, [portalData])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={unread ? 'Notifications, unread' : 'Notifications'}
            className="relative text-muted-foreground hover:text-foreground"
          />
        }
      >
        <Bell className="size-[18px]" aria-hidden="true" />
        {unread ? (
          <span
            className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-primary ring-2 ring-card"
            aria-hidden="true"
          />
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 min-w-80">
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <p className="text-xs font-semibold text-foreground">Notifications</p>
          <span className="font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
            Demo feed
          </span>
        </div>
        <DropdownMenuSeparator />
        <ul className="max-h-80 overflow-y-auto">
          {notifications.map((notification) => (
            <li key={notification.title} className="px-2 py-2.5">
              <div className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[13px] font-medium text-foreground">{notification.title}</p>
                    <p className="shrink-0 whitespace-nowrap font-mono text-[10px] text-muted-foreground">
                      {notification.time}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {notification.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <DropdownMenuSeparator />
        <div className="p-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!unread}
            onClick={() => {
              setUnread(false)
              toast.success('All notifications marked as read')
            }}
            className="h-8 w-full justify-center gap-1.5 text-xs text-muted-foreground"
          >
            {unread ? (
              <>
                <Check className="size-3.5" aria-hidden="true" />
                Mark all as read
              </>
            ) : (
              'You\u2019re all caught up'
            )}
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserMenu() {
  const router = useRouter()
  const { user, logout } = usePortal()
  if (!user) return null

  function handleSignOut() {
    logout()
    toast('Signed out', { description: 'Your demo wallet stays connected for the next sign-in.' })
    router.push('/connect')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Account menu for ${user.displayName}`}
            className="rounded-full"
          />
        }
      >
        <span
          className="flex size-8 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-on-navy"
          aria-hidden="true"
        >
          {initials(user.displayName)}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-0.5 font-normal">
            <span className="block text-[13px] font-medium text-foreground">{user.displayName}</span>
            <span className="block font-mono text-[11px] break-all text-muted-foreground">
              {user.email}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push('/dashboard/settings')}
          className="gap-2"
        >
          <Settings className="size-3.5" aria-hidden="true" />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => router.push('/dashboard/support')} className="gap-2">
          <LifeBuoy className="size-3.5" aria-hidden="true" />
          Help &amp; support
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={handleSignOut} className="gap-2">
          <LogOut className="size-3.5" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function Topbar({ onOpenNav }: { onOpenNav: () => void }) {
  const pathname = usePathname()
  const title = getDashboardTitle(pathname)

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onOpenNav}
          aria-label="Open navigation"
          className="lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>

        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Node Holder Portal
          </p>
          <p className="truncate text-sm font-semibold tracking-tight text-foreground">{title}</p>
        </div>

        <div className="hidden items-center gap-2.5 md:flex">
          <NetworkStatus />
          <WalletMenu />
        </div>

        <NotificationsMenu />
        <UserMenu />
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2 md:hidden">
        <NetworkStatus compact />
        <WalletMenu compact />
      </div>
    </header>
  )
}
