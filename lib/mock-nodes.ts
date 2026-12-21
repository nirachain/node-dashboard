import { addMonths, daysAgo, TODAY_KEY } from '@/lib/dates'
import { NODE_TYPES } from '@/lib/node-types'
import { buildTxHash } from '@/lib/seed'
import type { NodeRecord, NodeTypeId } from '@/lib/types'

interface NodeSeed {
  userId: string
  id: string
  typeId: NodeTypeId
  purchaseDaysAgo: number
  activationDaysAgo: number
  expiredDaysAgo?: number
  termMonths?: number
}

const NODE_SEEDS: NodeSeed[] = [
  {
    userId: 'NIRA-ACC-1042',
    id: 'NIRA-NODE-00124',
    typeId: 'mini',
    purchaseDaysAgo: 127,
    activationDaysAgo: 125,
  },
  {
    userId: 'NIRA-ACC-1087',
    id: 'NIRA-NODE-00208',
    typeId: 'master',
    purchaseDaysAgo: 170,
    activationDaysAgo: 168,
  },
  {
    userId: 'NIRA-ACC-1136',
    id: 'NIRA-NODE-00317',
    typeId: 'master',
    purchaseDaysAgo: 224,
    activationDaysAgo: 221,
  },
  {
    userId: 'NIRA-ACC-1204',
    id: 'NIRA-NODE-00402',
    typeId: 'mini',
    purchaseDaysAgo: 83,
    activationDaysAgo: 81,
  },
  {
    userId: 'NIRA-ACC-1009',
    id: 'NIRA-NODE-00142',
    typeId: 'mini',
    purchaseDaysAgo: 343,
    activationDaysAgo: 340,
    expiredDaysAgo: 97,
  },
  {
    userId: 'NIRA-ACC-1009',
    id: 'NIRA-NODE-00510',
    typeId: 'master',
    purchaseDaysAgo: 276,
    activationDaysAgo: 273,
  },
]

function createNode(seed: NodeSeed): NodeRecord {
  const nodeType = NODE_TYPES[seed.typeId]
  const purchaseDate = daysAgo(seed.purchaseDaysAgo)
  const activationDate = daysAgo(seed.activationDaysAgo)
  const expirationDate =
    seed.expiredDaysAgo !== undefined
      ? daysAgo(seed.expiredDaysAgo)
      : addMonths(activationDate, seed.termMonths ?? nodeType.termMonths)

  return {
    id: seed.id,
    typeId: nodeType.id,
    name: nodeType.name,
    purchaseAmount: nodeType.priceUsd,
    purchaseDate,
    activationDate,
    expirationDate,
    status: expirationDate < TODAY_KEY ? 'expired' : 'active',
    ownershipVerified: true,
    purchaseTxHash: buildTxHash(`node-purchase-${seed.id}`),
    rewardRatePerDay: nodeType.rewardRatePerDay,
  }
}

export const NODES_BY_USER: Record<string, NodeRecord[]> = NODE_SEEDS.reduce<Record<string, NodeRecord[]>>(
  (accumulator, seed) => {
    const node = createNode(seed)
    accumulator[seed.userId] = [...(accumulator[seed.userId] ?? []), node]
    return accumulator
  },
  {},
)

export function getNodesForUser(userId: string): NodeRecord[] {
  return NODES_BY_USER[userId] ?? []
}

export function getPrimaryNode(nodes: NodeRecord[]): NodeRecord | null {
  if (nodes.length === 0) return null
  const byActivation = [...nodes].sort((a, b) => b.activationDate.localeCompare(a.activationDate))
  return byActivation.find((node) => node.status === 'active') ?? byActivation[0]
}
