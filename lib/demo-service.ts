export type DemoWithdrawal = {
  id: string
  amount: number
  destination: string
  createdAt: string
  status: "SIMULATED · PROCESSING" | "SIMULATED · CONFIRMED" | "SIMULATED · REJECTED"
  reference: string
}

const withdrawalKey = "nira-demo-withdrawals-v1"
const walletCookie = "nira_demo_wallet"

export function getDemoWallet() {
  if (typeof document === "undefined") return ""
  const entry = document.cookie.split("; ").find((part) => part.startsWith(`${walletCookie}=`))
  const address = entry?.slice(walletCookie.length + 1) || ""
  return /^0x[a-fA-F0-9]{40}$/.test(address) ? address : ""
}

export function readDemoWithdrawals(): DemoWithdrawal[] {
  if (typeof window === "undefined") return []
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(withdrawalKey) || "[]")
    if (!Array.isArray(stored)) return []
    return stored.filter((item): item is DemoWithdrawal => item && typeof item.id === "string" && typeof item.amount === "number" && typeof item.destination === "string" && typeof item.createdAt === "string" && typeof item.reference === "string" && typeof item.status === "string")
  } catch {
    return []
  }
}

function saveDemoWithdrawals(items: DemoWithdrawal[]) {
  window.sessionStorage.setItem(withdrawalKey, JSON.stringify(items))
}

export function createDemoWithdrawal(input: { amount: number; destination: string }): DemoWithdrawal {
  const item: DemoWithdrawal = {
    id: `DEMO-WDR-${Date.now().toString().slice(-8)}`,
    amount: input.amount,
    destination: `${input.destination.slice(0, 6)}…${input.destination.slice(-4)}`,
    createdAt: new Date().toLocaleString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
    status: "SIMULATED · PROCESSING",
    reference: `DEMO-TX-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
  }
  saveDemoWithdrawals([item, ...readDemoWithdrawals()])
  return item
}

export function completeDemoWithdrawal(id: string): DemoWithdrawal {
  const items = readDemoWithdrawals().map((item) => item.id === id ? { ...item, status: "SIMULATED · CONFIRMED" as const } : item)
  saveDemoWithdrawals(items)
  return items.find((item) => item.id === id) || items[0]
}
