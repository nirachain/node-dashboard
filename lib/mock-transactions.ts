import { addDays, isoAt, startOfWeek, TODAY_KEY } from '@/lib/dates'
import { round2 } from '@/lib/format'
import { NODE_TYPES } from '@/lib/node-types'
import { hashString, seededTxId } from '@/lib/seed'
import type { DemoUser, NodeRecord, RewardEntry, TransactionRecord } from '@/lib/types'

const RECENT_DAILY_WINDOW_DAYS = 30

/**
 * Converts the reward ledger into a transaction tape: the last 30 days appear
 * as individual daily rewards, older accruals are grouped into weekly reward
 * distributions, and node purchases and withdrawals are added alongside.
 */
export function buildTransactions(
  user: DemoUser,
  nodes: NodeRecord[],
  rewards: RewardEntry[],
): TransactionRecord[] {
  const transactions: TransactionRecord[] = []

  for (const node of nodes) {
    const nodeType = NODE_TYPES[node.typeId]
    const timeSeed = hashString(`purchase-time-${node.id}`)
    transactions.push({
      id: seededTxId(`purchase-${user.id}-${node.id}`),
      timestamp: isoAt(node.purchaseDate, 9 + (timeSeed % 8), timeSeed % 60, (timeSeed >>> 4) % 60),
      type: 'node_purchase',
      description: `${nodeType.name} purchase — ${node.id}`,
      amount: node.purchaseAmount,
      asset: 'USD',
      status: 'completed',
    })
  }

  const cutoff = addDays(TODAY_KEY, -(RECENT_DAILY_WINDOW_DAYS - 1))
  const weeklyTotals = new Map<string, { total: number; count: number }>()

  for (const entry of rewards) {
    if (entry.kind !== 'accrual') continue

    if (entry.date >= cutoff) {
      const timeSeed = hashString(`daily-time-${entry.id}`)
      const pending = entry.status === 'pending'
      transactions.push({
        id: seededTxId(`daily-${user.id}-${entry.nodeId ?? 'node'}-${entry.date}`),
        timestamp: isoAt(entry.date, 6, timeSeed % 50, (timeSeed >>> 5) % 60),
        type: 'daily_reward',
        description: pending ? 'Daily Node Reward — awaiting distribution' : 'Daily Node Reward',
        amount: entry.amount,
        asset: 'NIRA',
        status: pending ? 'pending' : 'completed',
      })
      continue
    }

    const weekStart = startOfWeek(entry.date)
    const current = weeklyTotals.get(weekStart) ?? { total: 0, count: 0 }
    current.total += entry.amount
    current.count += 1
    weeklyTotals.set(weekStart, current)
  }

  for (const [weekStart, week] of weeklyTotals) {
    const timeSeed = hashString(`weekly-time-${user.id}-${weekStart}`)
    const weekEnd = addDays(weekStart, 6)
    const creditDate = weekEnd > TODAY_KEY ? TODAY_KEY : weekEnd
    transactions.push({
      id: seededTxId(`weekly-${user.id}-${weekStart}`),
      timestamp: isoAt(creditDate, 6, 20 + (timeSeed % 39), timeSeed % 60),
      type: 'reward_distribution',
      description: `Weekly reward distribution — ${week.count} daily rewards`,
      amount: round2(week.total),
      asset: 'NIRA',
      status: 'completed',
    })
  }

  for (const entry of rewards) {
    if (entry.kind !== 'withdrawal') continue
    const pending = entry.status === 'pending'
    const timeSeed = hashString(`withdrawal-time-${entry.id}`)
    const fallbackTimestamp = isoAt(entry.date, 10 + (timeSeed % 6), timeSeed % 60, (timeSeed >>> 4) % 60)
    const idSeed = entry.simulated ? `simulated-${user.id}-${entry.id}` : `withdrawal-${user.id}-${entry.id}`

    transactions.push({
      id: seededTxId(idSeed),
      timestamp: entry.timestamp ?? fallbackTimestamp,
      type: 'reward_withdrawal',
      description: entry.simulated
        ? 'Reward withdrawal — simulated'
        : pending
          ? 'Reward withdrawal request — awaiting confirmation'
          : 'Reward withdrawal — destination wallet',
      amount: entry.amount,
      asset: 'NIRA',
      status: pending ? 'pending' : 'completed',
    })
  }

  for (const withdrawal of user.withdrawals) {
    if (withdrawal.status !== 'failed') continue
    const timeSeed = hashString(`failed-time-${withdrawal.id}`)
    transactions.push({
      id: seededTxId(`failed-${user.id}-${withdrawal.id}`),
      timestamp: isoAt(withdrawal.date, 10 + (timeSeed % 5), timeSeed % 60, (timeSeed >>> 3) % 60),
      type: 'reward_withdrawal',
      description: 'Reward withdrawal — failed destination verification',
      amount: withdrawal.amount,
      asset: 'NIRA',
      status: 'failed',
    })
  }

  return transactions.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
}
