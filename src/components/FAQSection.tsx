import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { FadeIn } from './FadeIn'
import { cn } from '../lib/cn'

const faqs = [
  {
    question: "Do I need gym equipment to start?",
    answer: "No! While we have programs for fully equipped gyms, we also offer extensive bodyweight and minimal-equipment (like dumbbells or resistance bands) programs that you can do anywhere."
  },
  {
    question: "Is nutrition coaching included in the free trial?",
    answer: "Yes, the 14-day free trial gives you full access to all Pro features, including personalized meal plans, macro tracking, and nutritional guidance."
  },
  {
    question: "How do you match me with a coach?",
    answer: "During onboarding, we ask about your goals, training style preferences, and schedule. Our algorithm then suggests 2-3 coaches, and you can choose the one you feel best connects with your vibe."
  },
  {
    question: "Can I switch programs halfway through?",
    answer: "Absolutely. Life happens and goals change. You can switch your primary program at any time, and our system will adapt your schedule and tracking without losing your historical data."
  },
  {
    question: "How long are the typical workouts?",
    answer: "Programs are highly customizable. You can choose from 'Express' sessions (20-30 mins) to 'Full Training' blocks (45-60+ mins) depending on how much time you have on a given day."
  }
]

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="container-site py-12 md:py-16 scroll-mt-20">
      <div className="mx-auto max-w-3xl">
        <FadeIn>
          <div className="text-center mb-10">
            <div className="section-label mb-3 mx-auto w-fit">Got Questions?</div>
            <h2 className="font-display text-[clamp(1.9rem,4vw,2.4rem)] tracking-[0.14em] text-navy uppercase">
              Frequently Asked <span className="gradient-text">Questions</span>
            </h2>
          </div>
        </FadeIn>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index

            return (
              <FadeIn key={index} delay={index * 50}>
                <div 
                  className={cn(
                    "rounded-2xl border transition-all duration-300",
                    isOpen 
                      ? "border-teal/30 bg-white shadow-md" 
                      : "border-navy/10 bg-white/50 hover:bg-white hover:border-navy/20"
                  )}
                >
                  <button
                    className="flex w-full items-center justify-between px-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 rounded-2xl"
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                  >
                    <span className="font-semibold text-navy pr-4">{faq.question}</span>
                    <span className={cn(
                      "flex shrink-0 items-center justify-center rounded-full h-8 w-8 transition-transform duration-300",
                      isOpen ? "bg-teal/10 text-teal rotate-180" : "bg-cream text-navy/50"
                    )}>
                      <ChevronDown size={18} />
                    </span>
                  </button>
                  
                  <div className={cn("faq-answer px-6", isOpen ? "open pb-5" : "")}>
                    <div className="pt-2 border-t border-line/50 text-muted text-sm leading-relaxed">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              </FadeIn>
            )
          })}
        </div>

        <FadeIn delay={300}>
          <div className="mt-10 text-center">
            <p className="text-sm text-muted">
              Still have questions? <a href="#cta" className="font-semibold text-teal hover:text-teal-dark animated-underline inline-block">Contact our support team</a>
            </p>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
