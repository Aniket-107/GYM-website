import { useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { images } from '../data/images'
import { Search, ChevronDown, MessageSquare, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'

const faqs = [
  {
    id: 1,
    category: 'Membership & Pricing',
    question: 'How does the 14-day free trial work?',
    answer: 'The Starter plan gives you full access to our guided starter programs and habit tracker for 14 days without any charge. No credit card is required to sign up. If you wish to continue or upgrade to Pro/Elite after 14 days, you can choose a paid plan.',
  },
  {
    id: 2,
    category: 'Membership & Pricing',
    question: 'Can I switch from Monthly to Annual billing later?',
    answer: 'Yes! You can upgrade to Annual billing at any time from your account settings to take advantage of the 20% discount. The remaining time on your monthly cycle will be prorated.',
  },
  {
    id: 3,
    category: 'Programs & Training',
    question: 'Are the programs suitable for complete beginners?',
    answer: 'Absolutely. Every program, whether it is Fat Loss, Muscle Gain, or Yoga, has beginner-friendly scaling options. Our coaches emphasize proper form and foundational strength before moving you to advanced movements.',
  },
  {
    id: 4,
    category: 'Programs & Training',
    question: 'How often do the training programs change?',
    answer: 'Our core programs run in 4-to-12 week mesocycles to ensure you have enough time to achieve progressive overload. After a cycle, you can choose to advance to the next phase or switch focuses.',
  },
  {
    id: 5,
    category: 'Account & Booking',
    question: 'Do I need to book gym slots in advance?',
    answer: 'No, open gym access is available to all members during operating hours. However, if you are on the Elite plan and scheduling a 1:1 session with your coach, you will need to book that in advance via our app.',
  },
  {
    id: 6,
    category: 'Payments',
    question: 'What is your refund policy?',
    answer: '(Demo Policy) We offer a 30-day money-back guarantee for all paid plans. If you are not satisfied within your first 30 days of a Pro or Elite subscription, you can request a full refund, no questions asked.',
  },
  {
    id: 7,
    category: 'Payments',
    question: 'How do I cancel my subscription?',
    answer: 'You can cancel anytime directly from your billing dashboard. There are no cancellation fees or hidden charges. You will retain access until the end of your current billing period.',
  },
  {
    id: 8,
    category: 'Gym Information',
    question: 'What are your operating hours?',
    answer: '(Demo Policy) Our facility is open 24/7 for Pro and Elite members. Starter members and guests are welcome during staffed hours: Monday to Friday, 6:00 AM – 10:00 PM, and weekends 8:00 AM – 8:00 PM.',
  },
  {
    id: 9,
    category: 'Gym Information',
    question: 'Do you have locker rooms and showers?',
    answer: 'Yes, we provide premium locker rooms, private showers, fresh towels, and grooming amenities for all members.',
  },
  {
    id: 10,
    category: 'Programs & Training',
    question: 'Does the Elite plan include in-person or online coaching?',
    answer: 'The Elite plan provides a hybrid model. You get full in-person gym access, plus 1:1 digital check-ins, custom meal design, and priority support through our platform.',
  },
]

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#footer')
    }, 500)
  }

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const categories = Array.from(new Set(filteredFaqs.map(f => f.category)))

  return (
    <article className={cn("pb-20 min-h-screen bg-cream transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[40vh] min-h-[300px] w-full overflow-hidden bg-navy">
        <img
          src={images.yoga}
          alt="Help Center"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-navy/80 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-12">
          <a href="/#footer" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Home
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              How can we <span className="text-teal">Help?</span>
            </h1>
            <div className="mt-6 max-w-xl relative">
              <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input 
                type="text" 
                placeholder="Search for answers..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl border-none bg-white py-4 pl-12 pr-4 text-navy shadow-lg outline-none ring-2 ring-transparent focus:ring-teal transition-shadow"
              />
            </div>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-12 grid gap-12 lg:grid-cols-[1fr_350px]">
        {/* FAQs */}
        <div>
          {filteredFaqs.length > 0 ? (
            <div className="space-y-10">
              {categories.map(category => (
                <div key={category}>
                  <h2 className="font-display text-xl font-bold uppercase tracking-wide text-navy mb-4 pb-2 border-b border-navy/10">{category}</h2>
                  <div className="space-y-3">
                    {filteredFaqs.filter(f => f.category === category).map((faq, i) => (
                      <FadeIn key={faq.id} delay={i * 50}>
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-navy/5">
                          <button
                            onClick={() => setOpenFaq(openFaq === faq.id ? null : faq.id)}
                            className="flex w-full items-center justify-between p-5 text-left font-semibold text-navy transition-colors hover:bg-cream"
                          >
                            <span className="pr-4">{faq.question}</span>
                            <ChevronDown 
                              size={18} 
                              className={cn("shrink-0 text-teal transition-transform duration-300", openFaq === faq.id ? "rotate-180" : "")} 
                            />
                          </button>
                          <div 
                            className={cn(
                              "grid transition-all duration-300 ease-in-out",
                              openFaq === faq.id ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                            )}
                          >
                            <div className="overflow-hidden">
                              <p className="px-5 pb-5 text-sm text-muted leading-relaxed">
                                {faq.answer}
                              </p>
                            </div>
                          </div>
                        </div>
                      </FadeIn>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <p className="text-lg text-muted">No results found for "{searchQuery}".</p>
              <button onClick={() => setSearchQuery('')} className="mt-4 text-teal hover:underline font-medium">
                Clear search
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="relative">
          <div className="sticky top-24 rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5">
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-teal/10 text-teal">
              <MessageSquare size={24} />
            </div>
            <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy mb-2">Still need help?</h3>
            <p className="text-sm text-muted mb-6 leading-relaxed">
              Can't find the answer you're looking for? Our support team is ready to help you with any questions.
            </p>
            
            <div className="space-y-4">
              <button onClick={() => alert('Demo: Support chat not integrated.')} className="btn-shine flex w-full h-12 items-center justify-center rounded-full bg-navy font-semibold text-white transition-all hover:bg-navy-soft">
                Start Live Chat
              </button>
              <a href="mailto:support@example.com" className="flex w-full h-12 items-center justify-center rounded-full border-2 border-navy text-navy font-semibold transition-all hover:bg-cream">
                Email Support
              </a>
            </div>
            
            <p className="mt-6 text-xs text-center text-muted">
              Average response time: Under 2 hours during business hours.
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
