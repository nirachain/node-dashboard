export type WalletProvider = 'metamask' | 'walletconnect' | 'demo'

export type NodeTypeId = 'mini' | 'master'

export type NodeStatus = 'active' | 'expired'

export interface NodeType {
  id: NodeTypeId
  name: string
  priceUsd: number
  rewardRatePerDay: number
  termMonths: number
  summary: string
}

export interface NodeRecord {
  id: string
  typeId: NodeTypeId
  name: string
  purchaseAmount: number
  purchaseDate: string
  activationDate: string
  expirationDate: string
  status: NodeStatus
  ownershipVerified: boolean
  purchaseTxHash: string
  rewardRatePerDay: number
}

export type WithdrawalSeedStatus = 'completed' | 'pending' | 'failed'

export interface WithdrawalSeed {
  id: string
  date: string
  amount: number
  status: WithdrawalSeedStatus
}

export interface DemoUser {
  id: string
  username: string
  email: string
  displayName: string
  walletAddress: string
  walletProvider: WalletProvider
  registeredAt: string
  seed: number
  withdrawals: WithdrawalSeed[]
}

export type RewardStatus = 'credited' | 'pending' | 'withdrawn'

export interface RewardEntry {
  id: string
  date: string
  timestamp?: string
  nodeId: string | null
  description: string
  amount: number
  status: RewardStatus
  kind: 'accrual' | 'withdrawal'
  simulated?: boolean
}

export interface RewardSummary {
  lifetime: number
  available: number
  pending: number
  withdrawn: number
}

export type TransactionType =
  | 'node_purchase'
  | 'daily_reward'
  | 'reward_distribution'
  | 'reward_withdrawal'

export type TransactionStatus = 'completed' | 'pending' | 'failed'

export interface TransactionRecord {
  id: string
  timestamp: string
  type: TransactionType
  description: string
  amount: number
  asset: 'USD' | 'NIRA'
  status: TransactionStatus
}

export interface NetworkStats {
  status: string
  activeNodes: number
  blockTimeSeconds: number
  latestBlock: number
  avgBlockTimeSeconds: number
}

export interface SimulatedWithdrawal {
  id: string
  transactionId: string
  rewardId: string
  userId: string
  amount: number
  destination: string
  createdAt: string
}

export interface ConnectedWallet {
  address: string
  provider: WalletProvider
  connectedAt: string
}

export interface DemoSession {
  userId: string
  walletAddress: string
  walletProvider: WalletProvider
  sessionId: string
  verifiedAt: string
  lastLoginAt: string
}

export interface PortalData {
  user: DemoUser
  nodes: NodeRecord[]
  primaryNode: NodeRecord | null
  rewards: RewardEntry[]
  transactions: TransactionRecord[]
  summary: RewardSummary
  totalInvestment: number
  activeNodes: number
  totalNodes: number
  rewardStartDate: string | null
  lastRewardDate: string | null
}
