import { Nav } from '@/components/nav'
import { Hero } from '@/components/hero'
import { WhyBoundaries } from '@/components/why-boundaries'
import { HowItWorks } from '@/components/how-it-works'
import { DemoScenario } from '@/components/demo-scenario'
import { Architecture } from '@/components/architecture'
import { FinalCTA } from '@/components/final-cta'

export default function Page() {
  return (
    <main className="bg-background">
      <Nav />
      <Hero />
      <WhyBoundaries />
      <HowItWorks />
      <DemoScenario />
      <Architecture />
      <FinalCTA />
    </main>
  )
}
