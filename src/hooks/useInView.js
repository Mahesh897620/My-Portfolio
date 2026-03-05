import { useState, useEffect, useRef } from 'react'

/**
 * useInView — returns [ref, isVisible].
 * Attach `ref` to any DOM element; `isVisible` becomes true once
 * it enters the viewport. Stays true after first trigger (one-shot).
 *
 * @param {{ threshold?: number, rootMargin?: string, once?: boolean }} options
 */
export default function useInView({
  threshold  = 0.15,
  rootMargin = '0px 0px -60px 0px',
  once       = true,
} = {}) {
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          if (once) observer.unobserve(el)
        } else if (!once) {
          setIsVisible(false)
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin, once])

  return [ref, isVisible]
}
