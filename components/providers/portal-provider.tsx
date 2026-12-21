'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import {
  DEMO_WALLETS,
  getDemoWallet,
  isDemoWalletAddress,
  verifyOwnership,
  type OwnershipResult,
  type VerifyOptions,
} from '@/lib/demo-auth'
import { formatNira, round2 } from '@/lib/format'
import { getDemoUserById } from '@/lib/mock-users'
import { getPortalData } from '@/lib/portal-data'
import { randomHex } from '@/lib/seed'
import type {
  ConnectedWallet,
  DemoSession,
  DemoUser,
  PortalData,
  SimulatedWithdrawal,
  WalletProvider,
} from '@/lib/types'

const STORAGE_KEY = 'nira.portal.demo.v1'

interface PersistedState {
  version: 1
  wallet: ConnectedWallet | null
  session: DemoSession | null
  withdrawals: SimulatedWithdrawal[]
}

const EMPTY_STATE: PersistedState = {
  version: 1,
  wallet: null,
  session: null,
  withdrawals: [],
}

const WALLET_PROVIDERS: WalletProvider[] = ['metamask', 'walletconnect', 'demo']

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null
}

function parseWithdrawal(value: unknown): SimulatedWithdrawal | null {
  if (!value || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  const id = asString(record.id)
  const transactionId = asString(record.transactionId)
  const rewardId = asString(record.rewardId)
  const userId = asString(record.userId)
  const destination = asString(record.destination)
  const createdAt = asString(record.createdAt)
  const amount = typeof record.amount === 'number' && Number.isFinite(record.amount) ? record.amount : null

  if (!id || !transactionId || !rewardId || !userId || !destination || !createdAt || amount === null) {
    return null
  }
  if (!getDemoUserById(userId) || amount <= 0) return null

  return { id, transactionId, rewardId, userId, amount: round2(amount), destination, createdAt }
}

function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') return EMPTY_STATE
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw) as Partial<PersistedState>

    const walletCandidate = parsed.wallet
    const wallet: ConnectedWallet | null =
      walletCandidate &&
      asString(walletCandidate.address) &&
      isDemoWalletAddress(walletCandidate.address) &&
      WALLET_PROVIDERS.includes(walletCandidate.provider)
        ? {
            address: getDemoWallet(walletCandidate.address)?.address ?? walletCandidate.address,
            provider: walletCandidate.provider,
            connectedAt: asString(walletCandidate.connectedAt) ?? new Date().toISOString(),
          }
        : null

    const sessionCandidate = parsed.session
    const session: DemoSession | null =
      wallet &&
      sessionCandidate &&
      asString(sessionCandidate.userId) &&
      asString(sessionCandidate.sessionId) &&
      asString(sessionCandidate.verifiedAt) &&
      getDemoUserById(sessionCandidate.userId)?.walletAddress === wallet.address
        ? {
            userId: sessionCandidate.userId,
            walletAddress: wallet.address,
            walletProvider: WALLET_PROVIDERS.includes(sessionCandidate.walletProvider)
              ? sessionCandidate.walletProvider
              : wallet.provider,
            sessionId: sessionCandidate.sessionId,
            verifiedAt: sessionCandidate.verifiedAt,
            lastLoginAt: asString(sessionCandidate.lastLoginAt) ?? sessionCandidate.verifiedAt,
          }
        : null

    const withdrawals = Array.isArray(parsed.withdrawals)
      ? parsed.withdrawals
          .map(parseWithdrawal)
          .filter((withdrawal): withdrawal is SimulatedWithdrawal => withdrawal !== null)
      : []

    return { version: 1, wallet, session, withdrawals }
  } catch {
    return EMPTY_STATE
  }
}

export interface PortalContextValue {
  hydrated: boolean
  wallet: ConnectedWallet | null
  session: DemoSession | null
  user: DemoUser | null
  portalData: PortalData | null
  withdrawals: SimulatedWithdrawal[]
  connectWallet: (provider: WalletProvider, address: string) => void
  disconnectWallet: () => void
  switchWallet: (address: string) => void
  logout: () => void
  verifyAndLogin: (
    input: { username: string; email: string },
    options?: VerifyOptions,
  ) => Promise<OwnershipResult>
  requestWithdrawal: (amount: number) => SimulatedWithdrawal
  resetDemoData: () => void
}

const PortalContext = createContext<PortalContextValue | null>(null)

export function PortalProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY_STATE)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setState(loadPersistedState())
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can be unavailable (private mode, quota); the demo keeps working in memory.
    }
  }, [state, hydrated])

  const connectWallet = useCallback((provider: WalletProvider, address: string) => {
    const demoWallet = getDemoWallet(address)
    if (!demoWallet) return
    setState((previous) => ({
      ...previous,
      wallet: {
        address: demoWallet.address,
        provider,
        connectedAt: new Date().toISOString(),
      },
      session: null,
    }))
  }, [])

  const disconnectWallet = useCallback(() => {
    setState((previous) => ({ ...previous, wallet: null, session: null }))
  }, [])

  const switchWallet = useCallback((address: string) => {
    const demoWallet = getDemoWallet(address)
    if (!demoWallet) return
    setState((previous) => ({
      ...previous,
      wallet: {
        address: demoWallet.address,
        provider: 'demo',
        connectedAt: new Date().toISOString(),
      },
      session: null,
    }))
  }, [])

  const logout = useCallback(() => {
    setState((previous) => ({ ...previous, session: null }))
  }, [])

  const verifyAndLogin = useCallback<PortalContextValue['verifyAndLogin']>(
    async (input, options) => {
      const wallet = state.wallet
      const result = await verifyOwnership(
        {
          walletAddress: wallet?.address ?? null,
          username: input.username,
          email: input.email,
        },
        options,
      )

      if (result.ok && wallet) {
        const now = new Date().toISOString()
        setState((previous) => ({
          ...previous,
          session: {
            userId: result.user.id,
            walletAddress: wallet.address,
            walletProvider: wallet.provider,
            sessionId: `ses_${randomHex(12)}`,
            verifiedAt: now,
            lastLoginAt: now,
          },
        }))
      }

      return result
    },
    [state.wallet],
  )

  const requestWithdrawal = useCallback<PortalContextValue['requestWithdrawal']>(
    (amount) => {
      const { session, wallet, withdrawals } = state
      const user = session ? getDemoUserById(session.userId) : undefined
      if (!session || !wallet || !user) {
        throw new Error('Your demo session has ended. Verify your ownership again to continue.')
      }

      const data = getPortalData(user.id, withdrawals)
      if (!data) throw new Error('Node holder record not found.')

      const value = round2(amount)
      if (!Number.isFinite(value) || value <= 0) {
        throw new Error('Enter a withdrawal amount greater than 0 NIRA.')
      }
      if (value > data.summary.available) {
        throw new Error(
          `Amount exceeds your available balance of ${formatNira(data.summary.available)}.`,
        )
      }

      const record: SimulatedWithdrawal = {
        id: `SIM-${randomHex(10)}`,
        transactionId: `TXN-${randomHex(8)}`,
        rewardId: `RWD-${randomHex(8)}`,
        userId: user.id,
        amount: value,
        destination: wallet.address,
        createdAt: new Date().toISOString(),
      }

      setState((previous) => ({ ...previous, withdrawals: [...previous.withdrawals, record] }))
      return record
    },
    [state],
  )

  const resetDemoData = useCallback(() => {
    setState(EMPTY_STATE)
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors during reset.
    }
  }, [])

  const user = useMemo(
    () => (state.session ? (getDemoUserById(state.session.userId) ?? null) : null),
    [state.session],
  )

  const portalData = useMemo(
    () => (user ? getPortalData(user.id, state.withdrawals) : null),
    [user, state.withdrawals],
  )

  const value = useMemo<PortalContextValue>(
    () => ({
      hydrated,
      wallet: state.wallet,
      session: state.session,
      user,
      portalData,
      withdrawals: state.withdrawals,
      connectWallet,
      disconnectWallet,
      switchWallet,
      logout,
      verifyAndLogin,
      requestWithdrawal,
      resetDemoData,
    }),
    [
      hydrated,
      state.wallet,
      state.session,
      state.withdrawals,
      user,
      portalData,
      connectWallet,
      disconnectWallet,
      switchWallet,
      logout,
      verifyAndLogin,
      requestWithdrawal,
      resetDemoData,
    ],
  )

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}

export function usePortal(): PortalContextValue {
  const context = useContext(PortalContext)
  if (!context) {
    throw new Error('usePortal must be used inside <PortalProvider>.')
  }
  return context
}

export { DEMO_WALLETS }
