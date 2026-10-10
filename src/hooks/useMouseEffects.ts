import { useEffect, useRef } from 'react'

export function useMouseEffects<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (window.matchMedia('(hover: none)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId: number
    let targetX = 50
    let targetY = 50
    let targetNx = 0
    let targetNy = 0
    let currentX = 50
    let currentY = 50
    let currentNx = 0
    let currentNy = 0

    const onMouseMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      // Clamp x and y between 0 and 1
      const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
      const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
      
      targetX = x * 100
      targetY = y * 100
      targetNx = (x - 0.5) * 2
      targetNy = (y - 0.5) * 2
    }

    const onMouseLeave = () => {
      targetX = 50
      targetY = 50
      targetNx = 0
      targetNy = 0
    }

    const animate = () => {
      // Spring-like interpolation for smooth tracking
      currentX += (targetX - currentX) * 0.08
      currentY += (targetY - currentY) * 0.08
      currentNx += (targetNx - currentNx) * 0.08
      currentNy += (targetNy - currentNy) * 0.08

      el.style.setProperty('--mouse-x', `${currentX}%`)
      el.style.setProperty('--mouse-y', `${currentY}%`)
      el.style.setProperty('--mouse-nx', currentNx.toString())
      el.style.setProperty('--mouse-ny', currentNy.toString())

      rafId = requestAnimationFrame(animate)
    }

    el.addEventListener('mousemove', onMouseMove)
    el.addEventListener('mouseleave', onMouseLeave)
    
    // Initial setup
    el.style.setProperty('--mouse-x', '50%')
    el.style.setProperty('--mouse-y', '50%')
    el.style.setProperty('--mouse-nx', '0')
    el.style.setProperty('--mouse-ny', '0')
    rafId = requestAnimationFrame(animate)

    return () => {
      el.removeEventListener('mousemove', onMouseMove)
      el.removeEventListener('mouseleave', onMouseLeave)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return ref
}
