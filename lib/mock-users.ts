import { daysAgo } from '@/lib/dates'
import { buildWalletAddress, seededHex } from '@/lib/seed'
import type { DemoUser, WalletProvider, WithdrawalSeed, WithdrawalSeedStatus } from '@/lib/types'

interface WithdrawalSeedDef {
  daysAgo: number
  amount: number
  status: WithdrawalSeedStatus
}

interface DemoUserDef {
  key: string
  id: string
  username: string
  email: string
  displayName: string
  walletPrefix: string
  walletSuffix: string
  walletProvider: WalletProvider
  registeredDaysAgo: number
  seed: number
  withdrawals: WithdrawalSeedDef[]
}

const USER_DEFS: DemoUserDef[] = [
  {
    key: 'user01',
    id: 'NIRA-ACC-1042',
    username: 'nirauser01',
    email: 'user01@nira.com',
    displayName: 'Nira User',
    walletPrefix: '7A3F',
    walletSuffix: '92B1',
    walletProvider: 'metamask',
    registeredDaysAgo: 132,
    seed: 11,
    withdrawals: [
      { daysAgo: 64, amount: 25, status: 'completed' },
      { daysAgo: 31, amount: 15, status: 'completed' },
    ],
  },
  {
    key: 'user02',
    id: 'NIRA-ACC-1087',
    username: 'nirauser02',
    email: 'user02@nira.com',
    displayName: 'Meera Kapoor',
    walletPrefix: '4C8E',
    walletSuffix: 'A0D7',
    walletProvider: 'walletconnect',
    registeredDaysAgo: 171,
    seed: 23,
    withdrawals: [
      { daysAgo: 96, amount: 250, status: 'completed' },
      { daysAgo: 41, amount: 100, status: 'completed' },
      { daysAgo: 9, amount: 120, status: 'failed' },
    ],
  },
  {
    key: 'user03',
    id: 'NIRA-ACC-1136',
    username: 'nirauser03',
    email: 'user03@nira.com',
    displayName: 'Rohan Iyer',
    walletPrefix: '9B21',
    walletSuffix: '4E6A',
    walletProvider: 'demo',
    registeredDaysAgo: 226,
    seed: 37,
    withdrawals: [
      { daysAgo: 140, amount: 800, status: 'completed' },
      { daysAgo: 75, amount: 500, status: 'completed' },
      { daysAgo: 22, amount: 400, status: 'completed' },
    ],
  },
  {
    key: 'user04',
    id: 'NIRA-ACC-1204',
    username: 'nirauser04',
    email: 'user04@nira.com',
    displayName: 'Anika Sharma',
    walletPrefix: 'D5F0',
    walletSuffix: '7C3B',
    walletProvider: 'demo',
    registeredDaysAgo: 86,
    seed: 41,
    withdrawals: [{ daysAgo: 1, amount: 25, status: 'pending' }],
  },
  {
    key: 'user05',
    id: 'NIRA-ACC-1009',
    username: 'nirauser05',
    email: 'user05@nira.com',
    displayName: 'Dev Malhotra',
    walletPrefix: 'E1A9',
    walletSuffix: 'B85F',
    walletProvider: 'demo',
    registeredDaysAgo: 348,
    seed: 53,
    withdrawals: [
      { daysAgo: 240, amount: 5000, status: 'completed' },
      { daysAgo: 120, amount: 2500, status: 'completed' },
      { daysAgo: 45, amount: 1500, status: 'completed' },
    ],
  },
]

function buildWithdrawals(def: DemoUserDef): WithdrawalSeed[] {
  return def.withdrawals.map((withdrawal, index) => ({
    id: `WDR-${seededHex(`${def.key}-withdrawal-${index}`, 8)}`,
    date: daysAgo(withdrawal.daysAgo),
    amount: withdrawal.amount,
    status: withdrawal.status,
  }))
}

export const DEMO_USERS: DemoUser[] = USER_DEFS.map((def) => ({
  id: def.id,
  username: def.username,
  email: def.email,
  displayName: def.displayName,
  walletAddress: buildWalletAddress(def.walletPrefix, def.walletSuffix, def.key),
  walletProvider: def.walletProvider,
  registeredAt: daysAgo(def.registeredDaysAgo),
  seed: def.seed,
  withdrawals: buildWithdrawals(def),
}))

export function getDemoUserById(userId: string): DemoUser | undefined {
  return DEMO_USERS.find((user) => user.id === userId)
}

export function getDemoUserByUsername(username: string): DemoUser | undefined {
  const normalized = username.trim().toLowerCase()
  return DEMO_USERS.find((user) => user.username === normalized)
}

export function getDemoUserByWallet(address: string): DemoUser | undefined {
  const normalized = address.trim().toLowerCase()
  return DEMO_USERS.find((user) => user.walletAddress.toLowerCase() === normalized)
}
