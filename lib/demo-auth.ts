import { DEMO_USERS } from '@/lib/mock-users'
import type { DemoUser, WalletProvider } from '@/lib/types'

/**
 * DEMO authentication only.
 *
 * Ownership is checked in the browser against the local mock dataset. A real
 * NiraChain portal must never trust this flow: it has to request a signed
 * wallet challenge, verify the signature on the server, and match the wallet,
 * account and node purchase through a trusted backend before issuing a session.
 */

export interface WalletOption {
  provider: WalletProvider
  name: string
  description: string
  defaultAddress: string | null
  tag: string
}

export const WALLET_OPTIONS: WalletOption[] = [
  {
    provider: 'metamask',
    name: 'MetaMask',
    description: 'Browser extension · simulated connection',
    defaultAddress: DEMO_USERS[0].walletAddress,
    tag: 'Extension',
  },
  {
    provider: 'walletconnect',
    name: 'WalletConnect',
    description: 'Mobile wallet pairing · simulated connection',
    defaultAddress: DEMO_USERS[1].walletAddress,
    tag: 'Mobile',
  },
  {
    provider: 'demo',
    name: 'Demo Wallet',
    description: 'Choose any of the five demo holder wallets',
    defaultAddress: null,
    tag: '5 accounts',
  },
]

export interface DemoWalletOption {
  address: string
  index: number
  holder: string
  username: string
}

export const DEMO_WALLETS: DemoWalletOption[] = DEMO_USERS.map((user, index) => ({
  address: user.walletAddress,
  index: index + 1,
  holder: user.displayName,
  username: user.username,
}))

export function isDemoWalletAddress(address: string): boolean {
  const normalized = address.trim().toLowerCase()
  return DEMO_WALLETS.some((wallet) => wallet.address.toLowerCase() === normalized)
}

export function getDemoWallet(address: string): DemoWalletOption | undefined {
  const normalized = address.trim().toLowerCase()
  return DEMO_WALLETS.find((wallet) => wallet.address.toLowerCase() === normalized)
}

export function getWalletOption(provider: WalletProvider): WalletOption {
  return WALLET_OPTIONS.find((option) => option.provider === provider) ?? WALLET_OPTIONS[2]
}

export interface DemoCredential {
  username: string
  email: string
  walletAddress: string
  holder: string
  accountId: string
}

export const DEMO_CREDENTIALS: DemoCredential[] = DEMO_USERS.map((user) => ({
  username: user.username,
  email: user.email,
  walletAddress: user.walletAddress,
  holder: user.displayName,
  accountId: user.id,
}))

export type OwnershipErrorCode =
  | 'wallet_not_connected'
  | 'account_not_found'
  | 'invalid_credentials'
  | 'wallet_mismatch'

export interface OwnershipError {
  code: OwnershipErrorCode
  title: string
  message: string
  field?: 'username' | 'email' | 'wallet'
}

export type OwnershipResult = { ok: true; user: DemoUser } | { ok: false; error: OwnershipError }

export interface OwnershipInput {
  walletAddress: string | null
  username: string
  email: string
}

function fail(
  code: OwnershipErrorCode,
  title: string,
  message: string,
  field?: OwnershipError['field'],
): OwnershipResult {
  return { ok: false, error: { code, title, message, field } }
}

/** Validates all three factors: connected wallet, username and registered email. */
export function evaluateOwnership(input: OwnershipInput): OwnershipResult {
  const username = input.username.trim().toLowerCase()
  const email = input.email.trim().toLowerCase()

  if (!input.walletAddress) {
    return fail(
      'wallet_not_connected',
      'Wallet not connected',
      'Connect a wallet before verifying node ownership.',
      'wallet',
    )
  }

  const user = DEMO_USERS.find((candidate) => candidate.username === username)
  if (!user) {
    return fail(
      'account_not_found',
      'Account not found',
      'No node holder account matches that username. Check the spelling or use one of the demo accounts listed on this page.',
      'username',
    )
  }

  if (user.email !== email) {
    return fail(
      'invalid_credentials',
      'Invalid credentials',
      'The registered email address does not match the account for this username.',
      'email',
    )
  }

  if (user.walletAddress.toLowerCase() !== input.walletAddress.trim().toLowerCase()) {
    return fail(
      'wallet_mismatch',
      'Wallet mismatch',
      'The connected wallet is not associated with this account. Connect the wallet used for the node purchase, or switch to the matching demo wallet.',
      'wallet',
    )
  }

  return { ok: true, user }
}

export const VERIFICATION_STAGES = [
  'Checking node holder record',
  'Matching registered email',
  'Verifying wallet association',
] as const

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export interface VerifyOptions {
  onStage?: (stageIndex: number) => void
  stepMs?: number
}

/** Simulated verification with staged progress feedback for the connect flow. */
export async function verifyOwnership(
  input: OwnershipInput,
  options: VerifyOptions = {},
): Promise<OwnershipResult> {
  const stepMs = options.stepMs ?? 480
  for (let stage = 0; stage < VERIFICATION_STAGES.length; stage += 1) {
    options.onStage?.(stage)
    await sleep(stepMs)
  }
  return evaluateOwnership(input)
}
