import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Toaster } from 'sonner'

import { PortalProvider } from '@/components/providers/portal-provider'
import './globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

const description =
  'Access your NiraChain node ownership, track reward distributions, and manage your node holder account from one secure dashboard. Demonstration environment with simulated data.'

export const metadata: Metadata = {
  title: {
    default: 'NiraChain — Node Holder Portal',
    template: '%s · NiraChain Node Holder Portal',
  },
  description,
  applicationName: 'NiraChain Node Holder Portal',
  openGraph: {
    title: 'NiraChain — Node Holder Portal',
    description,
    type: 'website',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'light',
  themeColor: '#071120',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} bg-background`}
    >
      <body className="min-h-svh font-sans antialiased">
        <PortalProvider>
          {children}
          <Toaster
            position="bottom-right"
            closeButton
            toastOptions={{
              style: {
                borderRadius: '0.75rem',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-card)',
              },
            }}
          />
        </PortalProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
