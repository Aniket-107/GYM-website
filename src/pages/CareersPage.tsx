import { useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { images } from '../data/images'
import { Briefcase, MapPin, Send, Mail, Phone, ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '../lib/cn'

const jobs = [
  {
    id: 'personal-trainer',
    title: 'Personal Trainer',
    type: 'Full-time / Part-time',
    location: 'On-site',
    description: 'Guide members through personalized fitness routines, ensuring proper form and motivation.',
    reqs: ['ACE/NASM Certification', '1+ years experience', 'Excellent communication skills'],
  },
  {
    id: 'strength-coach',
    title: 'Strength & Conditioning Coach',
    type: 'Full-time',
    location: 'On-site',
    description: 'Design and implement advanced strength programs for athletes and experienced lifters.',
    reqs: ['CSCS Certification', '3+ years experience', 'Programming expertise'],
  },
  {
    id: 'group-instructor',
    title: 'Group Fitness Instructor',
    type: 'Part-time',
    location: 'On-site',
    description: 'Lead high-energy group classes focusing on HIIT, metabolic conditioning, and endurance.',
    reqs: ['Group Fitness Certification', 'High energy', 'Ability to scale exercises'],
  },
  {
    id: 'yoga-instructor',
    title: 'Yoga & Mobility Instructor',
    type: 'Part-time',
    location: 'On-site',
    description: 'Lead classes designed to improve flexibility, mobility, and recovery for our strength athletes.',
    reqs: ['RYT 200+', 'Understanding of anatomy', 'Experience with athletes'],
  },
  {
    id: 'front-desk',
    title: 'Front Desk Executive / Receptionist',
    type: 'Full-time',
    location: 'On-site',
    description: 'Be the first point of contact. Manage check-ins, memberships, and facility inquiries.',
    reqs: ['Customer service experience', 'Basic computer skills', 'Friendly demeanor'],
  },
  {
    id: 'gym-ops',
    title: 'Gym Operations Assistant',
    type: 'Full-time',
    location: 'On-site',
    description: 'Ensure the gym floor runs smoothly, equipment is maintained, and safety protocols are followed.',
    reqs: ['Attention to detail', 'Mechanical aptitude', 'Team player'],
  },
  {
    id: 'sales-exec',
    title: 'Membership Sales Executive',
    type: 'Full-time',
    location: 'On-site',
    description: 'Drive membership growth through outreach, tours, and consultative selling.',
    reqs: ['Sales experience', 'Passion for fitness', 'Goal-oriented'],
  },
  {
    id: 'housekeeping',
    title: 'Housekeeping & Facility Support Staff',
    type: 'Full-time',
    location: 'On-site',
    description: 'Maintain the highest standards of cleanliness and hygiene across the gym floor and locker rooms.',
    reqs: ['Prior cleaning experience', 'Reliability', 'High standards'],
  },
]

export default function CareersPage() {
  const [selectedJob, setSelectedJob] = useState<string>('')
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success'>('idle')
  const [isExiting, setIsExiting] = useState(false)
  const navigate = useNavigate()

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsExiting(true)
    setTimeout(() => {
      navigate('/#footer')
    }, 500)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormStatus('submitting')
    // Simulate network request
    setTimeout(() => {
      setFormStatus('success')
    }, 1500)
  }

  return (
    <article className={cn("pb-20 min-h-screen transition-opacity duration-500", isExiting ? "opacity-0" : "opacity-100")}>
      {/* Hero */}
      <section className="relative h-[50vh] min-h-[400px] w-full overflow-hidden bg-navy">
        <img
          src={images.hero}
          alt="Gym Careers"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
        <div className="container-site relative flex h-full flex-col justify-end pb-16">
          <a href="/#footer" onClick={handleBack} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-cream/70 transition-colors hover:text-white w-fit cursor-pointer">
            <ArrowLeft size={16} /> Back to Home
          </a>
          <FadeIn>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)] font-bold tracking-tight text-white uppercase leading-[1.1]">
              Build Stronger People.<br />
              <span className="text-[#e60000]">Build Your Career.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-cream/90 font-light leading-relaxed">
              We're looking for motivated professionals passionate about fitness, customer service, and helping members achieve their goals.
            </p>
          </FadeIn>
        </div>
      </section>

      <div className="container-site mt-16 md:mt-24">
        {/* Why Work With Us */}
        <FadeIn>
          <div className="mb-16 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-navy/5 md:p-12">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy mb-6">Why Work With Us?</h2>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <h3 className="font-bold text-navy mb-2">Professional Growth</h3>
                <p className="text-sm text-muted">We invest in our team through continuous education, certification sponsorships, and career advancement opportunities.</p>
              </div>
              <div>
                <h3 className="font-bold text-navy mb-2">Elite Environment</h3>
                <p className="text-sm text-muted">Work in a state-of-the-art facility alongside some of the most dedicated professionals and members in the industry.</p>
              </div>
              <div>
                <h3 className="font-bold text-navy mb-2">Team Culture</h3>
                <p className="text-sm text-muted">We believe in a supportive, high-energy environment where everyone works together to drive results.</p>
              </div>
            </div>
          </div>
        </FadeIn>

        <div className="grid gap-12 lg:grid-cols-[1fr_400px]">
          {/* Job Listings */}
          <div>
            <FadeIn>
              <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-navy mb-6">Open Positions</h2>
              <div className="space-y-6">
                {jobs.map((job) => (
                  <div key={job.id} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/5 transition-all hover:shadow-md">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl font-bold uppercase text-navy">{job.title}</h3>
                        <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-muted">
                          <span className="flex items-center gap-1"><Briefcase size={14} /> {job.type} (Demo Listing)</span>
                          <span className="flex items-center gap-1"><MapPin size={14} /> {job.location}</span>
                        </div>
                        <p className="mt-4 text-sm text-muted">{job.description}</p>
                        <div className="mt-4">
                          <span className="text-xs font-bold text-navy uppercase">Requirements:</span>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {job.reqs.map((req, j) => (
                              <li key={j} className="rounded-md bg-cream px-2 py-1 text-xs text-navy/80">{req}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedJob(job.id)
                          document.getElementById('application-form')?.scrollIntoView({ behavior: 'smooth' })
                        }}
                        className="shrink-0 rounded-full bg-navy px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </FadeIn>
          </div>

          {/* Application Form Sidebar */}
          <div className="relative">
            <div id="application-form" className="sticky top-24 rounded-2xl bg-white p-8 shadow-xl ring-1 ring-navy/5">
              <h3 className="font-display text-xl font-bold uppercase tracking-tight text-navy mb-6">Submit Application</h3>
              
              {formStatus === 'success' ? (
                <div className="rounded-xl bg-green-50 p-6 text-center text-green-800 ring-1 ring-green-200">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                    <Send size={24} />
                  </div>
                  <h4 className="font-bold">Application Received!</h4>
                  <p className="mt-2 text-sm">Thank you for your interest. (Note: This is a demo. No real application was submitted).</p>
                  <button 
                    onClick={() => { setFormStatus('idle'); setSelectedJob('') }}
                    className="mt-6 text-sm font-medium underline"
                  >
                    Submit another application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Position Applying For *</label>
                    <select 
                      required
                      value={selectedJob}
                      onChange={(e) => setSelectedJob(e.target.value)}
                      className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal"
                    >
                      <option value="">Select a position...</option>
                      {jobs.map(job => (
                        <option key={job.id} value={job.id}>{job.title}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Full Name *</label>
                    <input type="text" required className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal" placeholder="Jane Doe" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Email Address *</label>
                    <input type="email" required className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal" placeholder="jane@example.com" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Phone Number *</label>
                    <input type="tel" required className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal" placeholder="+91 90000 00000" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Relevant Experience</label>
                    <input type="text" className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal" placeholder="e.g. 3 years as a PT" />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-navy">Short Cover Message</label>
                    <textarea rows={4} className="w-full rounded-lg border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-teal resize-none" placeholder="Tell us why you'd be a great fit..."></textarea>
                  </div>
                  <button
                    type="submit"
                    disabled={formStatus === 'submitting'}
                    className="btn-shine w-full rounded-full bg-[#e60000] py-3 text-sm font-semibold text-white transition-all hover:bg-red-700 disabled:opacity-70"
                  >
                    {formStatus === 'submitting' ? 'Submitting...' : 'Submit Application'}
                  </button>
                  <p className="text-center text-xs text-muted mt-2">
                    Note: This form is for demo purposes. Real integration required.
                  </p>
                </form>
              )}
            </div>
            
            {/* Contact Info */}
            <div className="mt-8 rounded-2xl bg-cream p-6 border border-navy/5">
              <h3 className="font-display text-lg font-bold uppercase text-navy mb-4">Contact Us About Careers</h3>
              <p className="text-xs text-muted mb-4">(Demo contact information - must be replaced before launch)</p>
              <div className="space-y-3 text-sm text-navy font-medium">
                <a href="mailto:careers@example.com?subject=Career%20Application" className="flex items-center gap-3 hover:text-teal transition-colors">
                  <Mail size={16} className="text-teal" /> careers@example.com
                </a>
                <a href="tel:+919000000000" className="flex items-center gap-3 hover:text-teal transition-colors">
                  <Phone size={16} className="text-teal" /> +91 90000 00000
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
