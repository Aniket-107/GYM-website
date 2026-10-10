import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    // If there is no hash, scroll to top on route change
    if (!hash) {
      window.scrollTo(0, 0)
    } else {
      // If there is a hash, wait for the DOM to render then scroll to it
      setTimeout(() => {
        const id = hash.replace('#', '')
        const element = document.getElementById(id)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' })
        }
      }, 0)
    }
  }, [pathname, hash])

  return null
}
