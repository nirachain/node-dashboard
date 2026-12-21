import type { Metadata } from 'next'

import { SettingsView } from '@/components/dashboard/views/settings-view'

export const metadata: Metadata = {
  title: 'Account Settings',
  description:
    'Profile information, wallet association, security and session details for your NiraChain node holder demo account.',
}

export default function AccountSettingsPage() {
  return <SettingsView />
}
