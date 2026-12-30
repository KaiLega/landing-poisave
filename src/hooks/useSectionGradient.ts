import { useEffect, useRef } from 'react'

export default function useSectionGradient() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || typeof IntersectionObserver === 'undefined' || typeof window.matchMedia !== 'function') return

    const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)')
    const stop = (event: AnimationEvent) => {
      if (event.target === section && event.animationName === 'section-gradient-sweep') {
        delete section.dataset.gradientSweep
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.1) return
      observer.disconnect()
      if (motion.matches && document.documentElement.dataset.contrast === 'standard') {
        section.dataset.gradientSweep = 'true'
      }
    }, { threshold: 0.1 })

    section.addEventListener('animationend', stop)
    section.addEventListener('animationcancel', stop)
    observer.observe(section)
    return () => {
      observer.disconnect()
      section.removeEventListener('animationend', stop)
      section.removeEventListener('animationcancel', stop)
      delete section.dataset.gradientSweep
    }
  }, [])

  return sectionRef
}
