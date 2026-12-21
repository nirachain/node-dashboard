import type { Metadata } from 'next'

import { TransactionsView } from '@/components/dashboard/views/transactions-view'

export const metadata: Metadata = {
  title: 'Transactions',
  description:
    'Complete NiraChain node holder transaction history with search, type, status and date range filters. Demo data only.',
}

export default function TransactionsPage() {
  return <TransactionsView />
}
