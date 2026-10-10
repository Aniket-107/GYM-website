import { useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { images } from '../data/images'
import { Search, Clock, ChevronRight, ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'

const categories = ['All', 'Strength Training', 'Muscle Building', 'Fat Loss', 'Recovery', 'Beginner Fitness', 'Gym Lifestyle']

const articles = [
  {
    id: 1,
    title: 'The Fundamentals of Progressive Overload',
    excerpt: 'To build muscle and get stronger, you must continuously challenge your body. Learn how to safely implement progressive overload.',
    category: 'Strength Training',
    readTime: '5 min read',
    image: images.muscleGain,
    date: 'Oct 12, 2026',
  },
  {
    id: 2,
    title: '5 Biggest Mistakes Beginners Make in the Gym',
    excerpt: 'Starting your fitness journey can be intimidating. Avoid these common pitfalls to ensure consistent, injury-free progress.',
    category: 'Beginner Fitness',
    readTime: '4 min read',
    image: images.hero,
    date: 'Oct 05, 2026',
  },
  {
    id: 3,
    title: 'Building a Consistent Workout Routine You Won\'t Quit',
    excerpt: 'Motivation fades, but discipline remains. Discover strategies for building fitness habits that integrate seamlessly into a busy life.',
    category: 'Gym Lifestyle',
    readTime: '6 min read',
    image: images.promo,
    date: 'Sep 28, 2026',
  },
  {
    id: 4,
    title: 'Sleep and Recovery: The Silent Muscle Builders',
    excerpt: 'You break down muscle in the gym, but you build it in bed. Why prioritizing sleep is just as important as your training program.',
    category: 'Recovery',
    readTime: '7 min read',
    image: images.yoga,
    date: 'Sep 21, 2026',
  },
  {
    id: 5,
    title: 'Realistic Fat Loss Habits (No Extreme Diets)',
    excerpt: 'Forget the crash diets. Here are the core, sustainable habits required to drop body fat and maintain your new physique.',
    category: 'Fat Loss',
    readTime: '5 min read',
    image: images.fatLoss,
    date: 'Sep 15, 2026',
  },
  {
    id: 6,
    title: 'Hypertrophy 101: Training for Muscle Size',
    excerpt: 'Decoding the science of muscle growth. How many reps, sets, and days per week do you really need to build serious mass?',
    category: 'Muscle Building',
    readTime: '8 min read',
    image: images.cta,
    date: 'Sep 02, 2026',
  },
]

export default function BlogPage() {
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

  const filteredArticles = articles.filter(article => {
    const matchesCategory = activeCategory === 'All' || article.category === activeCategory
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          article.excerpt.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <article className={cn("pb-20 min-h-screen transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[45vh] min-h-[350px] w-full overflow-hidden bg-navy">
        <img
          src={images.cta}
          alt="Blog & Articles"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-50 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cream via-navy/60 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-12">
          <a href="/#footer" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Home
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Knowledge is <span className="text-teal">Power.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-cream/90 font-light leading-relaxed">
              Expert insights on training, recovery, and building a stronger body.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-8">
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
                    ? "bg-navy text-white shadow-sm" 
                    : "bg-white text-muted hover:bg-navy/5 border border-line"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64 shrink-0">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input 
              type="text" 
              placeholder="Search articles..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-line bg-white pl-10 pr-4 py-2 text-sm outline-none focus:border-teal focus:ring-1 focus:ring-teal"
            />
          </div>
        </div>

        {/* Article Grid */}
        {filteredArticles.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article, i) => (
              <FadeIn key={article.id} delay={i * 50}>
                <article className="group h-full flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm border border-navy/5 hover:shadow-md transition-shadow">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img 
                      src={article.image} 
                      alt={article.title} 
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy backdrop-blur-sm shadow-sm">
                      {article.category}
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-muted mb-3">
                      <span>{article.date}</span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1"><Clock size={12}/> {article.readTime}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold uppercase leading-snug text-navy group-hover:text-teal transition-colors">
                      {article.title}
                    </h3>
                    <p className="mt-3 text-sm text-muted line-clamp-3 mb-6">
                      {article.excerpt}
                    </p>
                    {/* Note: In a real app this would route to /blog/:slug */}
                    <div className="mt-auto">
                      <Link to="#" onClick={(e) => { e.preventDefault(); alert('Demo: Article view route not yet implemented.') }} className="inline-flex items-center gap-2 text-sm font-bold uppercase text-navy hover:text-teal transition-colors group/btn">
                        Read Article <ChevronRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-lg text-muted">No articles found matching your criteria.</p>
            <button onClick={() => {setSearchQuery(''); setActiveCategory('All')}} className="mt-4 text-teal hover:underline">
              Clear filters
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
