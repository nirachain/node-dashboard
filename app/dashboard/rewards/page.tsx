import type { Metadata } from 'next'

import { RewardsView } from '@/components/dashboard/views/rewards-view'

export const metadata: Metadata = {
  title: 'Rewards',
  description:
    'Track lifetime, available, pending and withdrawn NIRA rewards, filter reward history and simulate a withdrawal request. Demo data only.',
}

export default function RewardsPage() {
  return <RewardsView />
}
