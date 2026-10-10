import { ArrowRight } from 'lucide-react'
import { Logo } from './Logo'
import { Link } from 'react-router-dom'

const columns = [
  {
    title: 'Programs',
    links: [
      { label: 'Fat Loss', href: '/#programs' },
      { label: 'Muscle Gain', href: '/#programs' },
      { label: 'Strength Training', href: '/#programs' },
      { label: 'Yoga & Mobility', href: '/#programs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Our Coaches', href: '/#coaches' },
      { label: 'Success Stories', href: '/#stories' },
      { label: 'Careers', href: '/careers' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog & Articles', href: '/blog' },
      { label: 'Nutrition Guides', href: '/nutrition-guides' },
      { label: 'FAQ', href: '/help-center' },
      { label: 'Help Center', href: '/help-center' },
    ],
  },
] as const

const socials = [
  {
    label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.6" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M14.2 21v-7.1h2.4l.36-2.8h-2.76V9.3c0-.8.22-1.35 1.37-1.35H17V5.45c-.24-.03-.96-.1-1.9-.1-1.88 0-3.17 1.15-3.17 3.26v1.49H9.4v2.8h2.53V21h2.27z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M21.6 8.2a2.6 2.6 0 0 0-1.83-1.84C18.1 6 12 6 12 6s-6.1 0-7.77.36A2.6 2.6 0 0 0 2.4 8.2 27.2 27.2 0 0 0 2 12a27.2 27.2 0 0 0 .4 3.8 2.6 2.6 0 0 0 1.83 1.84C5.9 18 12 18 12 18s6.1 0 7.77-.36A2.6 2.6 0 0 0 21.6 15.8 27.2 27.2 0 0 0 22 12a27.2 27.2 0 0 0-.4-3.8zM10.2 15.05V8.95L15.4 12l-5.2 3.05z" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M6.7 9.2H4.1V20h2.6V9.2zM5.4 4C4.5 4 3.8 4.7 3.8 5.6S4.5 7.2 5.4 7.2 7 6.5 7 5.6 6.3 4 5.4 4zM20 20h-2.6v-5.25c0-1.25-.02-2.86-1.74-2.86-1.75 0-2.02 1.36-2.02 2.77V20H11v-10.8h2.5v1.47h.04c.35-.66 1.2-1.35 2.47-1.35 2.64 0 3.13 1.74 3.13 4V20z" />
      </svg>
    ),
  },
]

export function Footer() {
  return (
    <footer id="footer" className="mt-8 border-t border-navy/8 bg-white overflow-hidden relative">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-teal/5 blur-[80px]" />
      
      <div className="container-site pt-14 pb-10">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          {/* Brand & Newsletter */}
          <div className="flex flex-col gap-8">
            <div>
              <Logo />
              <p className="mt-4 max-w-sm text-sm text-muted leading-relaxed">
                Premium coaching, personalized training, and smart nutrition designed to build a stronger, healthier you.
              </p>
            </div>

            <div className="rounded-2xl bg-cream p-5 border border-line/50">
              <p className="text-sm font-semibold text-navy mb-2">Subscribe to our newsletter</p>
              <p className="text-xs text-muted mb-4">Get weekly workout tips and nutrition advice.</p>
              <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-teal transition-colors"
                  required
                />
                <button 
                  type="submit" 
                  className="grid place-items-center rounded-lg bg-navy px-3 text-white transition-colors hover:bg-teal"
                  aria-label="Subscribe"
                >
                  <ArrowRight size={16} />
                </button>
              </form>
            </div>
          </div>

          {/* Links Grid */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="text-[0.95rem] font-bold tracking-wide text-navy uppercase font-display">{column.title}</p>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link 
                        to={link.href} 
                        className="inline-block text-sm text-muted transition-colors hover:text-teal animated-underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 flex flex-col-reverse items-center justify-between gap-6 border-t border-navy/8 pt-8 md:flex-row">
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} Diamond Pro gym. All rights reserved.
          </p>
          
          <div className="flex gap-4 text-sm text-muted">
            <a href="#" className="hover:text-navy transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-navy transition-colors">Terms of Service</a>
          </div>

          <div className="flex gap-3">
            {socials.map((social) => (
              <a
                key={social.label}
                href="#top"
                aria-label={social.label}
                title={social.label}
                className="grid h-10 w-10 place-items-center rounded-full bg-cream text-navy transition-all duration-200 hover:bg-teal hover:text-white hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
