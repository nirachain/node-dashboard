import type { Metadata } from 'next'

import { OverviewView } from '@/components/dashboard/views/overview-view'

export const metadata: Metadata = {
  title: 'Overview',
  description:
    'Personalized NiraChain node holder overview: node ownership, reward balances, performance and recent transactions. Demo data only.',
}

export default function DashboardOverviewPage() {
  return <OverviewView />
}
