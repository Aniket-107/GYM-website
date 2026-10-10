import { useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { images } from '../data/images'
import { Link, useNavigate } from 'react-router-dom'
import { Target, Users, Zap, ShieldCheck, ArrowLeft } from 'lucide-react'
import { cn } from '../lib/cn'

export default function AboutPage() {
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#footer')
    }, 500)
  }
  return (
    <article className={cn("pb-20 min-h-screen transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden bg-navy">
        <img
          src={images.promo}
          alt="Diamond Pro Gym"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#footer" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Home
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              About <span className="text-[#e60000]">Us</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-cream/90 font-light leading-relaxed">
              We believe in discipline, consistency, and the relentless pursuit of progress. Welcome to Diamond Pro Gym.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24">
        {/* Mission & Vision */}
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <FadeIn>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-navy">Our Mission</h2>
            <p className="mt-4 text-muted leading-relaxed">
              At Diamond Pro Gym, our mission is to build stronger people. We provide an elite training environment, expert coaching, and the educational tools necessary for individuals to achieve sustainable, lifelong fitness. We cut through the noise of fad diets and quick fixes, focusing instead on proven methodologies and hard work.
            </p>
          </FadeIn>
          <FadeIn delay={200}>
            <div className="aspect-video overflow-hidden rounded-2xl bg-navy/5">
              <img src={images.hero} alt="Gym environment" className="h-full w-full object-cover" />
            </div>
          </FadeIn>
        </div>

        {/* Core Values */}
        <div className="mt-24">
          <FadeIn>
            <div className="text-center mb-12">
              <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-navy">Core Values</h2>
            </div>
          </FadeIn>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Target, title: 'Discipline', desc: 'Doing what needs to be done, even when you don\'t want to.' },
              { icon: Zap, title: 'Progress', desc: 'Focusing on incremental, sustainable improvements every day.' },
              { icon: Users, title: 'Community', desc: 'Supporting and pushing each other to reach new heights.' },
              { icon: ShieldCheck, title: 'Integrity', desc: 'Honest coaching, science-backed methods, and transparent pricing.' },
            ].map((value, i) => (
              <FadeIn key={value.title} delay={i * 100}>
                <div className="h-full rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                    <value.icon size={24} />
                  </div>
                  <h3 className="font-display text-xl font-bold uppercase text-navy">{value.title}</h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{value.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>

        {/* Approach */}
        <div className="mt-24 rounded-3xl bg-navy p-8 md:p-12 text-white">
          <div className="grid gap-12 lg:grid-cols-2">
            <FadeIn>
              <h2 className="font-display text-3xl font-bold uppercase tracking-tight">Our Approach</h2>
              <p className="mt-4 text-cream/80 leading-relaxed">
                We bridge the gap between strength training, optimal nutrition, and recovery. Whether you're an athlete looking to enhance performance or a beginner stepping into a gym for the first time, our structured programs meet you where you are and take you where you want to be.
              </p>
              <div className="mt-8">
                <Link
                  to="/#pricing"
                  className="btn-shine inline-flex h-12 items-center justify-center rounded-full bg-[#e60000] px-8 font-semibold text-white transition-all hover:bg-red-700 hover:shadow-[0_0_20px_rgba(230,0,0,0.3)]"
                >
                  Join Us Today
                </Link>
              </div>
            </FadeIn>
            <FadeIn delay={200}>
              <ul className="space-y-6">
                <li className="border-l-2 border-teal pl-6">
                  <h4 className="font-display text-lg font-bold uppercase">Expert Coaching</h4>
                  <p className="mt-1 text-sm text-cream/70">Certified professionals who prioritize form, safety, and progressive overload.</p>
                </li>
                <li className="border-l-2 border-teal pl-6">
                  <h4 className="font-display text-lg font-bold uppercase">Holistic Wellness</h4>
                  <p className="mt-1 text-sm text-cream/70">Combining mobility, cardiovascular health, and muscle hypertrophy.</p>
                </li>
                <li className="border-l-2 border-teal pl-6">
                  <h4 className="font-display text-lg font-bold uppercase">Unmatched Environment</h4>
                  <p className="mt-1 text-sm text-cream/70">Premium equipment in a space designed to motivate and inspire.</p>
                </li>
              </ul>
            </FadeIn>
          </div>
        </div>
      </div>
    </article>
  )
}
