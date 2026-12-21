'use client'

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { DEMO_NETWORK } from '@/lib/mock-network'

interface NetworkFeedValue {
  latestBlock: number
}

const NetworkFeedContext = createContext<NetworkFeedValue>({
  latestBlock: DEMO_NETWORK.latestBlock,
})

/**
 * Demo block feed: starts from the documented snapshot height and advances one
 * block every block interval while the landing page is open.
 */
export function NetworkFeedProvider({ children }: { children: ReactNode }) {
  const [latestBlock, setLatestBlock] = useState(DEMO_NETWORK.latestBlock)

  useEffect(() => {
    const interval = window.setInterval(
      () => setLatestBlock((height) => height + 1),
      DEMO_NETWORK.blockTimeSeconds * 1000,
    )
    return () => window.clearInterval(interval)
  }, [])

  const value = useMemo(() => ({ latestBlock }), [latestBlock])
  return <NetworkFeedContext.Provider value={value}>{children}</NetworkFeedContext.Provider>
}

export function useNetworkFeed(): NetworkFeedValue {
  return useContext(NetworkFeedContext)
}
