import type { Metadata } from 'next'

import { SupportView } from '@/components/dashboard/views/support-view'

export const metadata: Metadata = {
  title: 'Help & Support',
  description:
    'Answers about NiraChain Node Holder Portal demo authentication, reward tracking, simulated withdrawals and production security requirements.',
}

export default function HelpSupportPage() {
  return <SupportView />
}
