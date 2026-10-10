import { useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { images } from '../data/images'
import { Search, Download, FileText, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'

const categories = ['All', 'Muscle Gain', 'Fat Loss', 'Protein Basics', 'Meal Planning', 'Hydration', 'Workout Nutrition']

const guides = [
  {
    id: 1,
    title: 'The Ultimate Muscle Building Grocery List',
    description: 'A complete checklist of high-quality proteins, complex carbs, and healthy fats you need to fuel hypertrophy.',
    category: 'Muscle Gain',
    type: 'PDF Guide',
  },
  {
    id: 2,
    title: 'Calculating Your Caloric Deficit',
    description: 'Step-by-step instructions for finding your maintenance calories and setting a sustainable deficit for fat loss.',
    category: 'Fat Loss',
    type: 'Calculator & Guide',
  },
  {
    id: 3,
    title: 'Protein Timing & Quality',
    description: 'Does the anabolic window exist? Learn when to consume protein and which sources provide the best amino acid profiles.',
    category: 'Protein Basics',
    type: 'Article',
  },
  {
    id: 4,
    title: 'Pre and Post-Workout Nutrition Protocol',
    description: 'What to eat before you lift for maximum energy, and what to consume afterward to kickstart recovery.',
    category: 'Workout Nutrition',
    type: 'Quick Reference',
  },
  {
    id: 5,
    title: 'Batch Cooking & Meal Prep 101',
    description: 'Save hours every week with our streamlined approach to preparing healthy meals in bulk.',
    category: 'Meal Planning',
    type: 'PDF Guide',
  },
  {
    id: 6,
    title: 'Hydration Guidelines for Athletes',
    description: 'Beyond 8 glasses a day. Learn how to properly hydrate for intense training sessions and optimize electrolyte balance.',
    category: 'Hydration',
    type: 'Reference Sheet',
  },
]

export default function NutritionGuidesPage() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#footer')
    }, 500)
  }

  const filteredGuides = guides.filter(guide => {
    const matchesCategory = activeCategory === 'All' || guide.category === activeCategory
    const matchesSearch = guide.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          guide.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <article className={cn("pb-20 min-h-screen bg-cream transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[45vh] min-h-[350px] w-full overflow-hidden bg-navy">
        <img
          src={images.nutrition}
          alt="Nutrition Guides"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-navy/50 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-12">
          <a href="/#footer" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Home
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Fuel Your <span className="text-teal">Results.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Practical, science-backed nutrition education. Because you can't out-train a bad diet.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-8">
        <div className="mb-12 rounded-2xl bg-white p-6 shadow-sm border border-line text-sm text-muted">
          <strong className="text-navy uppercase tracking-wider font-bold">Disclaimer:</strong> The content provided in these guides is for general educational purposes only. Individual nutrition needs vary. Please consult a qualified healthcare professional or registered dietitian before making significant changes to your diet, especially if you have existing medical conditions.
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  activeCategory === cat 
                    ? "bg-[#e60000] text-white shadow-sm" 
                    : "bg-white text-muted hover:bg-red-50 border border-line"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72 shrink-0">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input 
              type="text" 
              placeholder="Search guides..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-line bg-white pl-10 pr-4 py-2 text-sm outline-none focus:border-[#e60000] focus:ring-1 focus:ring-[#e60000]"
            />
          </div>
        </div>

        {/* Guides Grid */}
        {filteredGuides.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredGuides.map((guide, i) => (
              <FadeIn key={guide.id} delay={i * 50}>
                <div className="group h-full flex flex-col rounded-2xl bg-white p-6 shadow-sm border border-navy/5 hover:-translate-y-1 hover:shadow-md transition-all">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-md bg-teal/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-teal">
                      {guide.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-muted">
                      <FileText size={14} /> {guide.type}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase text-navy mb-3">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed mb-8 flex-1">
                    {guide.description}
                  </p>
                  
                  <button onClick={() => alert('Demo: File download/view not implemented.')} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cream py-3 text-sm font-bold uppercase text-navy transition-colors hover:bg-navy hover:text-white">
                    <Download size={16} /> Access Guide
                  </button>
                </div>
              </FadeIn>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-lg text-muted">No guides found matching your criteria.</p>
            <button onClick={() => {setSearchQuery(''); setActiveCategory('All')}} className="mt-4 text-[#e60000] hover:underline">
              Clear filters
            </button>
          </div>
        )}

        <FadeIn delay={200}>
          <div className="mt-20 rounded-3xl bg-navy p-10 text-center text-white">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight mb-4">Want a Personalized Nutrition Plan?</h2>
            <p className="text-cream/80 mb-8 max-w-2xl mx-auto">
              Generic advice only goes so far. Upgrade to our Elite plan to get custom meal designs and one-on-one nutrition coaching tailored to your specific goals and lifestyle.
            </p>
            <Link to="/#pricing" className="btn-shine inline-flex h-12 items-center justify-center rounded-full bg-teal px-8 font-semibold text-white transition-all hover:bg-teal-dark hover:shadow-[0_0_20px_rgba(0,170,160,0.4)]">
              View Coaching Plans
            </Link>
          </div>
        </FadeIn>
      </div>
    </article>
  )
}
