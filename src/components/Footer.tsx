import { Logo } from './Logo'

const columns = [
  {
    title: 'Programs',
    links: [
      { label: 'Fat Loss', href: '#programs' },
      { label: 'Muscle Gain', href: '#programs' },
      { label: 'Strength', href: '#programs' },
      { label: 'Mobility', href: '#programs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#coaching' },
      { label: 'Coaches', href: '#coaching' },
      { label: 'Success Stories', href: '#stories' },
      { label: 'Contact', href: '#cta' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', href: '#stories' },
      { label: 'Nutrition', href: '#nutrition' },
      { label: 'FAQ', href: '#pricing' },
      { label: 'Help Center', href: '#cta' },
    ],
  },
] as const

const socials = [
  {
    label: 'Vitalize on Instagram',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="3.6" />
        <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: 'Vitalize on Facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M14.2 21v-7.1h2.4l.36-2.8h-2.76V9.3c0-.8.22-1.35 1.37-1.35H17V5.45c-.24-.03-.96-.1-1.9-.1-1.88 0-3.17 1.15-3.17 3.26v1.49H9.4v2.8h2.53V21h2.27z" />
      </svg>
    ),
  },
  {
    label: 'Vitalize on YouTube',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M21.6 8.2a2.6 2.6 0 0 0-1.83-1.84C18.1 6 12 6 12 6s-6.1 0-7.77.36A2.6 2.6 0 0 0 2.4 8.2 27.2 27.2 0 0 0 2 12a27.2 27.2 0 0 0 .4 3.8 2.6 2.6 0 0 0 1.83 1.84C5.9 18 12 18 12 18s6.1 0 7.77-.36A2.6 2.6 0 0 0 21.6 15.8 27.2 27.2 0 0 0 22 12a27.2 27.2 0 0 0-.4-3.8zM10.2 15.05V8.95L15.4 12l-5.2 3.05z" />
      </svg>
    ),
  },
  {
    label: 'Vitalize on LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
        <path d="M6.7 9.2H4.1V20h2.6V9.2zM5.4 4C4.5 4 3.8 4.7 3.8 5.6S4.5 7.2 5.4 7.2 7 6.5 7 5.6 6.3 4 5.4 4zM20 20h-2.6v-5.25c0-1.25-.02-2.86-1.74-2.86-1.75 0-2.02 1.36-2.02 2.77V20H11v-10.8h2.5v1.47h.04c.35-.66 1.2-1.35 2.47-1.35 2.64 0 3.13 1.74 3.13 4V20z" />
      </svg>
    ),
  },
]

export function Footer() {
  return (
    <footer className="mt-4 border-t border-navy/8 bg-white">
      <div className="container-site grid gap-10 py-12 md:grid-cols-[1.1fr_2fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Training smarter. Living stronger.</p>
          <div className="mt-5 flex gap-3">
            {socials.map((social) => (
              <a
                key={social.label}
                href="#top"
                aria-label={social.label}
                className="grid h-9 w-9 place-items-center rounded-full bg-cream text-navy transition-colors hover:bg-navy hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold tracking-wide text-navy">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="text-sm text-muted transition-colors hover:text-navy">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-navy/8">
        <p className="container-site py-5 text-sm text-muted">© 2026 Vitalize. All rights reserved.</p>
      </div>
    </footer>
  )
}
