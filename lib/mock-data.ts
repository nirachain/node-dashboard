export const user = { name: "Alex Morgan", email: "alex@example.com", wallet: "0x1234...ABCD", fullWallet: "0x1234567890abcdef1234567890abcdef1234ABCD", node: "Master Node", nodeId: "NIRA-MN-00842", purchaseId: "PUR-2025-0842", purchaseDate: "Oct 12, 2025", activationDate: "Oct 14, 2025" }
export const balances = { lifetime: 2450, available: 1850, pending: 100, withdrawn: 500 }
export const rewards = [
  { id: "RWD-2026-0428", type: "Daily reward", amount: 25, description: "Node ownership reward · May 28", date: "May 28, 2026", status: "Credited" },
  { id: "RWD-2026-0427", type: "Daily reward", amount: 25, description: "Node ownership reward · May 27", date: "May 27, 2026", status: "Credited" },
  { id: "RWD-2026-0426", type: "Weekly reward", amount: 175, description: "Weekly network participation", date: "May 26, 2026", status: "Pending" },
  { id: "RWD-2026-0425", type: "Daily reward", amount: 25, description: "Node ownership reward · May 25", date: "May 25, 2026", status: "Credited" },
  { id: "RWD-2026-0424", type: "Special reward", amount: 50, description: "Community milestone bonus", date: "May 24, 2026", status: "Credited" },
  { id: "RWD-2026-0423", type: "Daily reward", amount: 25, description: "Node ownership reward · May 23", date: "May 23, 2026", status: "Reversed" },
]
export const withdrawals = [
  { id: "WDR-2026-00128", amount: 250, destination: "0x8f2a...5c91", date: "May 21, 2026", status: "Confirmed", hash: "0xc8a...d21f" },
  { id: "WDR-2026-00112", amount: 250, destination: "0x8f2a...5c91", date: "Apr 08, 2026", status: "Confirmed", hash: "0x21e...ac04" },
]
export const activities = [
  { title: "Daily reward credited", detail: "25 NIRA · Reward reference RWD-2026-0428", date: "May 28, 2026 · 09:42 AM", type: "Reward" },
  { title: "Node status confirmed", detail: "NIRA-MN-00842 · Status verified active", date: "May 27, 2026 · 11:06 AM", type: "Node" },
  { title: "Daily reward credited", detail: "25 NIRA · Reward reference RWD-2026-0427", date: "May 27, 2026 · 09:41 AM", type: "Reward" },
  { title: "Withdrawal confirmed", detail: "250 NIRA · WDR-2026-00128", date: "May 21, 2026 · 03:15 PM", type: "Withdrawal" },
  { title: "Account email verified", detail: "Email ownership confirmed", date: "Oct 14, 2025 · 02:28 PM", type: "Account" },
]
export const blocks = [
  { height: "125,890", hash: "0x7a2f...e91c", transactions: 28, time: "12 sec ago", status: "Finalized" },
  { height: "125,889", hash: "0x3b81...a4d2", transactions: 34, time: "17 sec ago", status: "Finalized" },
  { height: "125,888", hash: "0xc521...f087", transactions: 19, time: "22 sec ago", status: "Finalized" },
  { height: "125,887", hash: "0x91ed...c2b1", transactions: 42, time: "27 sec ago", status: "Finalized" },
  { height: "125,886", hash: "0x0d73...891a", transactions: 16, time: "32 sec ago", status: "Finalized" },
]
export const users = [
  { id: "USR-00482", name: "Alex Morgan", email: "alex@example.com", wallet: "0x1234...ABCD", node: "Master", status: "Active", date: "Oct 12, 2025" },
  { id: "USR-00481", name: "Jordan Lee", email: "jordan@example.com", wallet: "0x7a2f...e91c", node: "Mini", status: "Active", date: "Oct 10, 2025" },
  { id: "USR-00480", name: "Taylor Reed", email: "taylor@example.com", wallet: "0x91ed...c2b1", node: "Master", status: "Active", date: "Oct 09, 2025" },
  { id: "USR-00479", name: "Sam Patel", email: "sam@example.com", wallet: "0x3b81...a4d2", node: "Mini", status: "Suspended", date: "Oct 07, 2025" },
  { id: "USR-00478", name: "Casey Kim", email: "casey@example.com", wallet: "0xc521...f087", node: "Master", status: "Active", date: "Oct 05, 2025" },
]
export const pendingApprovals = [
  { id: "RWD-APR-00124", name: "Jordan Lee", node: "NIRA-MN-00841", amount: 175, creator: "Priya Shah", date: "May 28, 2026" },
  { id: "RWD-APR-00123", name: "Taylor Reed", node: "NIRA-MN-00840", amount: 50, creator: "Priya Shah", date: "May 27, 2026" },
  { id: "RWD-APR-00122", name: "Casey Kim", node: "NIRA-MN-00838", amount: 100, creator: "David Park", date: "May 26, 2026" },
]
export const navGroups = [
  { label: "WORKSPACE", items: [{ title: "Overview", href: "/dashboard", icon: "grid" }, { title: "My Node", href: "/dashboard/nodes", icon: "box" }, { title: "Rewards", href: "/dashboard/rewards", icon: "coins" }, { title: "Withdrawals", href: "/dashboard/withdrawals", icon: "wallet" }] },
  { label: "NETWORK", items: [{ title: "Explorer", href: "/dashboard/network", icon: "globe" }, { title: "Activity", href: "/dashboard/activity", icon: "activity" }] },
  { label: "ACCOUNT", items: [{ title: "Notifications", href: "/dashboard/notifications", icon: "bell" }, { title: "Settings", href: "/dashboard/settings", icon: "settings" }] },
]
export const adminNav = [
  { title: "Overview", href: "/admin", icon: "grid" }, { title: "Users", href: "/admin/users", icon: "users" }, { title: "Purchases", href: "/admin/purchases", icon: "receipt" }, { title: "Nodes", href: "/admin/nodes", icon: "box" }, { title: "Rewards", href: "/admin/rewards", icon: "coins" }, { title: "Reward approvals", href: "/admin/rewards/approvals", icon: "check" }, { title: "Withdrawals", href: "/admin/withdrawals", icon: "wallet" }, { title: "Reports", href: "/admin/reports", icon: "chart" }, { title: "Audit logs", href: "/admin/audit-logs", icon: "activity" }, { title: "Settings", href: "/admin/settings", icon: "settings" },
]
export const rewardSeries = [{ label: "May 01", rewards: 1650 }, { label: "May 05", rewards: 1740 }, { label: "May 09", rewards: 1690 }, { label: "May 13", rewards: 1870 }, { label: "May 17", rewards: 1920 }, { label: "May 21", rewards: 2125 }, { label: "May 25", rewards: 2250 }, { label: "May 29", rewards: 2450 }]
