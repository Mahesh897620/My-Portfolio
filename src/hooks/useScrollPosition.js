import { useState, useEffect } from 'react'

/**
 * useScrollPosition - returns the current vertical scroll position (window.scrollY).
 *
 * Usage:
 *   const scrollY = useScrollPosition()
 */
export default function useScrollPosition() {
  const [scrollY, setScrollY] = useState(
    typeof window !== 'undefined' ? window.scrollY : 0
  )

  useEffect(() => {
    let ticking = false

    function handleScroll() {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY)
          ticking = false
        })
        ticking = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return scrollY
}
