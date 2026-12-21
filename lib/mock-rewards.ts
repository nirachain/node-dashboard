import { addDays, TODAY_KEY } from '@/lib/dates'
import { formatDayMonth, round2 } from '@/lib/format'
import { seededHex } from '@/lib/seed'
import type { DemoUser, NodeRecord, RewardEntry, RewardStatus, RewardSummary, SimulatedWithdrawal } from '@/lib/types'

function dailyRewardAmount(ratePerDay: number, dayIndex: number, seed: number): number {
  const wave =
    Math.sin((dayIndex + seed) * 1.618) * 0.06 + Math.sin((dayIndex + seed * 0.7) * 0.721) * 0.035
  return round2(ratePerDay * (1 + wave))
}

/**
 * Builds the full reward ledger for a holder: daily accruals per node (today's
 * entry is still pending), seeded withdrawal records, plus any withdrawals the
 * holder simulated during this browser session.
 */
export function buildRewardHistory(
  user: DemoUser,
  nodes: NodeRecord[],
  simulatedWithdrawals: SimulatedWithdrawal[],
): RewardEntry[] {
  const entries: RewardEntry[] = []

  nodes.forEach((node, nodeIndex) => {
    const lastAccrualDate =
      node.expirationDate && node.expirationDate < TODAY_KEY ? node.expirationDate : TODAY_KEY
    if (node.activationDate > lastAccrualDate) return

    let dayIndex = 0
    for (let date = node.activationDate; date <= lastAccrualDate; date = addDays(date, 1)) {
      entries.push({
        id: `RWD-${seededHex(`accrual-${user.id}-${node.id}-${date}`, 8)}`,
        date,
        nodeId: node.id,
        description: 'Daily Node Reward',
        amount: dailyRewardAmount(node.rewardRatePerDay, dayIndex, user.seed + nodeIndex * 17),
        status: date === TODAY_KEY ? 'pending' : 'credited',
        kind: 'accrual',
      })
      dayIndex += 1
    }
  })

  for (const withdrawal of user.withdrawals) {
    if (withdrawal.status === 'failed') continue
    const isPending = withdrawal.status === 'pending'
    entries.push({
      id: `RWD-${seededHex(`withdrawal-${withdrawal.id}`, 8)}`,
      date: withdrawal.date,
      nodeId: null,
      description: isPending ? 'Reward Withdrawal Request' : 'Reward Withdrawal',
      amount: withdrawal.amount,
      status: isPending ? 'pending' : 'withdrawn',
      kind: 'withdrawal',
    })
  }

  for (const withdrawal of simulatedWithdrawals) {
    entries.push({
      id: withdrawal.rewardId,
      date: withdrawal.createdAt.slice(0, 10),
      timestamp: withdrawal.createdAt,
      nodeId: null,
      description: 'Reward Withdrawal · Simulated',
      amount: withdrawal.amount,
      status: 'withdrawn',
      kind: 'withdrawal',
      simulated: true,
    })
  }

  return entries.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date)
    if (a.kind !== b.kind) return a.kind === 'withdrawal' ? -1 : 1
    return b.id.localeCompare(a.id)
  })
}

export function summarizeRewards(entries: RewardEntry[]): RewardSummary {
  let credited = 0
  let pending = 0
  let withdrawn = 0

  for (const entry of entries) {
    if (entry.kind === 'accrual') {
      if (entry.status === 'pending') pending += entry.amount
      else credited += entry.amount
    } else if (entry.status === 'withdrawn') {
      withdrawn += entry.amount
    }
  }

  return {
    lifetime: round2(credited + pending),
    available: Math.max(0, round2(credited - withdrawn)),
    pending: round2(pending),
    withdrawn: round2(withdrawn),
  }
}

export function filterRewards(entries: RewardEntry[], filter: 'all' | RewardStatus): RewardEntry[] {
  if (filter === 'all') return entries
  return entries.filter((entry) => entry.status === filter)
}

export type RewardRange = '7d' | '30d' | '90d' | 'all'

export const REWARD_RANGES: {
  value: RewardRange
  label: string
  short: string
  days: number | null
}[] = [
  { value: '7d', label: '7 Days', short: '7D', days: 7 },
  { value: '30d', label: '30 Days', short: '30D', days: 30 },
  { value: '90d', label: '90 Days', short: '90D', days: 90 },
  { value: 'all', label: 'All Time', short: 'All', days: null },
]

export interface RewardSeriesPoint {
  date: string
  label: string
  amount: number
}

/** Daily reward totals for the selected range, one point per calendar day. */
export function buildRewardSeries(entries: RewardEntry[], range: RewardRange): RewardSeriesPoint[] {
  const accruals = entries.filter((entry) => entry.kind === 'accrual')
  const config = REWARD_RANGES.find((item) => item.value === range) ?? REWARD_RANGES[1]

  let startDate = addDays(TODAY_KEY, -((config.days ?? 30) - 1))
  if (config.days === null) {
    const oldest = accruals.reduce<string | null>(
      (earliest, entry) => (earliest === null || entry.date < earliest ? entry.date : earliest),
      null,
    )
    startDate = oldest ?? TODAY_KEY
  }

  const totals = new Map<string, number>()
  for (const entry of accruals) {
    if (entry.date >= startDate && entry.date <= TODAY_KEY) {
      totals.set(entry.date, round2((totals.get(entry.date) ?? 0) + entry.amount))
    }
  }

  const series: RewardSeriesPoint[] = []
  for (let date = startDate; date <= TODAY_KEY; date = addDays(date, 1)) {
    series.push({ date, label: formatDayMonth(date), amount: totals.get(date) ?? 0 })
  }
  return series
}

export function summarizeSeries(series: RewardSeriesPoint[]): { total: number; average: number } {
  const total = round2(series.reduce((sum, point) => sum + point.amount, 0))
  return { total, average: series.length ? round2(total / series.length) : 0 }
}
