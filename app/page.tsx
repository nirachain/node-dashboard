import { AccessSteps } from '@/components/landing/access-steps'
import { Features } from '@/components/landing/features'
import { Hero } from '@/components/landing/hero'
import { LandingFooter } from '@/components/landing/landing-footer'
import { LandingNav } from '@/components/landing/landing-nav'
import { NetworkFeedProvider } from '@/components/landing/network-feed'
import { NetworkOverview } from '@/components/landing/network-overview'

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <NetworkFeedProvider>
        <div className="bg-navy">
          <LandingNav />
          <Hero />
        </div>
        <NetworkOverview />
      </NetworkFeedProvider>
      <Features />
      <AccessSteps />
      <LandingFooter />
    </div>
  )
}
