import {
  ArrowLeftRight,
  Coins,
  Cpu,
  LayoutDashboard,
  LifeBuoy,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface DashboardNavItem {
  href: string
  label: string
  title: string
  icon: LucideIcon
  exact?: boolean
}

export const NAV_SECTIONS: { label: string; items: DashboardNavItem[] }[] = [
  {
    label: 'Portal',
    items: [
      { href: '/dashboard', label: 'Overview', title: 'Overview', icon: LayoutDashboard, exact: true },
      { href: '/dashboard/node', label: 'My Node', title: 'My Node', icon: Cpu },
      { href: '/dashboard/rewards', label: 'Rewards', title: 'Rewards', icon: Coins },
      {
        href: '/dashboard/transactions',
        label: 'Transactions',
        title: 'Transactions',
        icon: ArrowLeftRight,
      },
      {
        href: '/dashboard/settings',
        label: 'Account Settings',
        title: 'Account Settings',
        icon: Settings,
      },
    ],
  },
  {
    label: 'Support',
    items: [
      { href: '/dashboard/support', label: 'Help & Support', title: 'Help & Support', icon: LifeBuoy },
    ],
  },
]

const ALL_ITEMS = NAV_SECTIONS.flatMap((section) => section.items)

export function isNavItemActive(pathname: string, item: DashboardNavItem): boolean {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function getDashboardTitle(pathname: string): string {
  const matches = ALL_ITEMS.filter((item) => isNavItemActive(pathname, item)).sort(
    (a, b) => b.href.length - a.href.length,
  )
  return matches[0]?.title ?? 'Node Holder Portal'
}
