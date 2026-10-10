import { ApproachSection } from '../components/ApproachSection'
import { CoachesSection } from '../components/CoachesSection'
import { FAQSection } from '../components/FAQSection'
import { FinalCTA } from '../components/FinalCTA'
import { Hero } from '../components/Hero'
import { PricingSection } from '../components/PricingSection'
import { ProgramsSection } from '../components/ProgramsSection'
import { StatsSection } from '../components/StatsSection'
import { TestimonialsSection } from '../components/TestimonialsSection'

export default function HomePage() {
  return (
    <>
      <Hero />
      <ApproachSection />
      <ProgramsSection />
      <StatsSection />
      <CoachesSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <FinalCTA />
    </>
  )
}
