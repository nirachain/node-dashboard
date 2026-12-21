import { round2 } from '@/lib/format'
import { getNodesForUser, getPrimaryNode } from '@/lib/mock-nodes'
import { buildRewardHistory, summarizeRewards } from '@/lib/mock-rewards'
import { buildTransactions } from '@/lib/mock-transactions'
import { getDemoUserById } from '@/lib/mock-users'
import type { PortalData, SimulatedWithdrawal } from '@/lib/types'

/**
 * Single read model for a holder's portal. Swapping this function for API
 * calls (node ownership, reward ledger, transaction tape) is the intended
 * path to production.
 */
export function getPortalData(
  userId: string,
  simulatedWithdrawals: SimulatedWithdrawal[] = [],
): PortalData | null {
  const user = getDemoUserById(userId)
  if (!user) return null

  const nodes = getNodesForUser(user.id)
  const userWithdrawals = simulatedWithdrawals.filter((withdrawal) => withdrawal.userId === user.id)
  const rewards = buildRewardHistory(user, nodes, userWithdrawals)
  const transactions = buildTransactions(user, nodes, rewards)
  const summary = summarizeRewards(rewards)

  const accrualDates = rewards
    .filter((entry) => entry.kind === 'accrual')
    .map((entry) => entry.date)
    .sort()

  return {
    user,
    nodes,
    primaryNode: getPrimaryNode(nodes),
    rewards,
    transactions,
    summary,
    totalInvestment: round2(nodes.reduce((total, node) => total + node.purchaseAmount, 0)),
    activeNodes: nodes.filter((node) => node.status === 'active').length,
    totalNodes: nodes.length,
    rewardStartDate: accrualDates[0] ?? null,
    lastRewardDate: accrualDates[accrualDates.length - 1] ?? null,
  }
}
