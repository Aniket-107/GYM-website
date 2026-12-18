import { Menu, X } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

const navLinks = [
  { label: 'Programs', href: '/#programs' },
  { label: 'Approach', href: '/#coaching' },
  { label: 'Coaches', href: '/#coaches' },
  { label: 'Stories', href: '/#stories' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'FAQ', href: '/#faq' },
] as const

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up')

  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 })
  const navRef = useRef<HTMLElement>(null)
  const isNavigating = useRef(false)
  const scrollTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleNavClick = (href: string) => {
    const section = href.split('#')[1]
    if (section) {
      setActiveSection(section)
      isNavigating.current = true
      if (scrollTimeout.current) clearTimeout(scrollTimeout.current)
      scrollTimeout.current = setTimeout(() => {
        isNavigating.current = false
      }, 1000)
    }
  }

  useEffect(() => {
    const updateIndicator = () => {
      if (!navRef.current) return
      const activeLink = navRef.current.querySelector(`a[data-section="${activeSection}"]`) as HTMLElement
      if (activeLink) {
        setIndicatorStyle({
          left: activeLink.offsetLeft,
          width: activeLink.offsetWidth,
          opacity: 1
        })
      } else {
        setIndicatorStyle(prev => ({ ...prev, opacity: 0 }))
      }
    }
    updateIndicator()
    window.addEventListener('resize', updateIndicator)
    return () => window.removeEventListener('resize', updateIndicator)
  }, [activeSection, scrolled])

  // Handle scroll detection and active section highlighting
  useEffect(() => {
    let lastScrollY = window.scrollY
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setScrolled(currentScrollY > 10)

      if (currentScrollY > lastScrollY && currentScrollY > 60) {
        setScrollDirection('down')
      } else if (currentScrollY < lastScrollY) {
        setScrollDirection('up')
      }
      lastScrollY = currentScrollY

      if (isNavigating.current) return

      // Section highlighting logic
      const sections = navLinks.map(link => link.href.split('#')[1]).filter(Boolean)
      
      let current = ''
      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const rect = element.getBoundingClientRect()
          // If section top is above middle of screen and bottom is below middle
          if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
            current = section
            break
          }
        }
      }
      setActiveSection(current)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Close mobile menu on desktop resize
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false)
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? 'glass-dark shadow-[0_8px_30px_-18px_rgb(12_31_43/0.4)] py-2'
          : 'bg-navy py-4'
      } ${
        scrollDirection === 'down' && !open ? '-translate-y-full lg:translate-y-0' : 'translate-y-0'
      }`}
    >
      <div className="container-site flex items-center justify-between gap-4">
        <Logo inverted={true} />

        {/* Desktop Nav */}
        <nav ref={navRef} className="hidden relative items-center gap-1 lg:flex" aria-label="Primary">
          {/* Floating Indicator */}
          <div 
            className="absolute bottom-1 h-[3px] transition-all duration-300 ease-out pointer-events-none flex justify-center"
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              opacity: indicatorStyle.opacity,
            }}
          >
            <div className="h-full w-4 rounded-t-md bg-[#e60000]" />
          </div>

          {navLinks.map((link) => {
            const isActive = activeSection === link.href.split('#')[1]
            return (
              <a
                key={link.href}
                href={link.href}
                data-section={link.href.split('#')[1]}
                onClick={() => handleNavClick(link.href)}
                className={`group relative px-4 py-2 text-[0.92rem] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal rounded-full overflow-hidden ${
                  isActive ? 'text-teal' : 'text-cream/80 hover:text-white hover:bg-white/5 hover:shadow-[0_0_10px_rgba(255,255,255,0.05)]'
                }`}
              >
                <span className="relative z-10 transition-transform duration-300 group-hover:-translate-y-0.5 block">{link.label}</span>
                {/* Hover indicator only */}
                <span className={`absolute bottom-1 left-1/2 h-[3px] -translate-x-1/2 rounded-t-md bg-teal transition-all duration-300 ease-out w-0 opacity-0 group-hover:w-full group-hover:opacity-20`} />
              </a>
            )
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            className="btn-shine inline-flex min-h-10 items-center justify-center rounded-full bg-[#e60000] px-3.5 sm:px-5 text-xs sm:text-sm font-semibold text-white transition-all duration-300 hover:bg-[#b30000] hover:scale-105 hover:shadow-[0_0_20px_rgba(230,0,0,0.45)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e60000]"
          >
            Login
          </Link>

          <a
            href="/#pricing"
            className="btn-shine inline-flex min-h-10 items-center rounded-full bg-teal px-3.5 sm:px-5 text-xs sm:text-sm font-semibold text-navy transition-all duration-300 hover:bg-teal-light hover:scale-105 hover:shadow-[0_0_20px_rgba(18,184,168,0.4)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            <span className="sm:hidden">Start</span>
            <span className="hidden sm:inline">Start Free Trial</span>
          </a>
          
          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white lg:hidden transition-all duration-300 active:scale-90 ${
              open ? 'bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'hover:bg-white/10 hover:shadow-[0_0_10px_rgba(255,255,255,0.05)]'
            }`}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((value) => !value)}
          >
            <div className={`transition-transform duration-300 ${open ? 'rotate-90 scale-110' : 'rotate-0'}`}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Nav Overlay */}
      <div
        id="mobile-nav"
        className={`absolute top-full left-0 right-0 overflow-hidden border-t border-white/10 bg-navy/95 backdrop-blur-xl transition-all duration-300 ease-in-out lg:hidden shadow-xl ${
          open ? 'max-h-[80vh] opacity-100 border-b' : 'max-h-0 opacity-0 border-b-0'
        }`}
      >
        <nav className="container-site flex flex-col gap-2 py-6" aria-label="Mobile">
          {navLinks.map((link, index) => {
            const isActive = activeSection === link.href.split('#')[1]
            return (
              <a
                key={link.href}
                href={link.href}
                style={{ transitionDelay: open ? `${index * 40}ms` : '0ms' }}
                className={`rounded-xl px-4 py-3.5 text-[1.05rem] font-semibold transition-all duration-300 active:scale-95 transform ${
                  open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                } ${
                  isActive ? 'bg-teal/20 text-teal shadow-[0_0_15px_rgba(18,184,168,0.15)] pl-6' : 'text-cream hover:bg-white/10 hover:pl-6'
                }`}
                onClick={() => { setOpen(false); handleNavClick(link.href); }}
              >
                {link.label}
              </a>
            )
          })}
          <Link
            to="/login"
            onClick={() => setOpen(false)}
            className={`mt-2 rounded-xl bg-[#e60000] px-4 py-3.5 text-center text-[1.05rem] font-semibold text-white transition-all duration-300 hover:bg-[#b30000] active:scale-95 transform ${
              open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            Member Login
          </Link>
        </nav>
      </div>
    </header>
  )
}
