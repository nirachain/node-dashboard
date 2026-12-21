import type { Metadata } from 'next'

import { NodeView } from '@/components/dashboard/views/node-view'

export const metadata: Metadata = {
  title: 'My Node',
  description:
    'Verified NiraChain node ownership record, purchase history and node activity timeline. Demo data only.',
}

export default function MyNodePage() {
  return <NodeView />
}
