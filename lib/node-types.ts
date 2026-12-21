import type { NodeType, NodeTypeId } from '@/lib/types'

export const NODE_TYPES: Record<NodeTypeId, NodeType> = {
  mini: {
    id: 'mini',
    name: 'Mini Node',
    priceUsd: 100,
    rewardRatePerDay: 1,
    termMonths: 24,
    summary: 'Entry-level node for holders taking their first position in the NiraChain network.',
  },
  master: {
    id: 'master',
    name: 'Master Node',
    priceUsd: 1000,
    rewardRatePerDay: 62.5,
    termMonths: 36,
    summary: 'High-capacity node with the largest daily reward share and the longest active term.',
  },
}
