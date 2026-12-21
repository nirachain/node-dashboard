import { round2 } from '@/lib/format'
import type { NetworkStats } from '@/lib/types'

export const DEMO_NETWORK: NetworkStats = {
  status: 'Operational',
  activeNodes: 42,
  blockTimeSeconds: 5,
  latestBlock: 125890,
  avgBlockTimeSeconds: 5,
}

/** Recent block intervals (seconds) used by the console sparkline. */
export const BLOCK_INTERVAL_SAMPLES: number[] = Array.from({ length: 36 }, (_, index) =>
  round2(
    DEMO_NETWORK.avgBlockTimeSeconds +
      Math.sin(index * 1.71) * 0.055 +
      Math.sin(index * 0.53 + 1.3) * 0.035,
  ),
)

export const NETWORK_FEED_LABEL = 'Simulated network feed · demo data'
