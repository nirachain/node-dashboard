import type { RewardStatus, TransactionStatus, TransactionType, WalletProvider } from '@/lib/types'

export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  node_purchase: 'Node Purchase',
  daily_reward: 'Daily Reward',
  reward_distribution: 'Reward Distribution',
  reward_withdrawal: 'Reward Withdrawal',
}

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  completed: 'Completed',
  pending: 'Pending',
  failed: 'Failed',
}

export const REWARD_STATUS_LABELS: Record<RewardStatus, string> = {
  credited: 'Credited',
  pending: 'Pending',
  withdrawn: 'Withdrawn',
}

export const WALLET_PROVIDER_LABELS: Record<WalletProvider, string> = {
  metamask: 'MetaMask',
  walletconnect: 'WalletConnect',
  demo: 'Demo Wallet',
}
