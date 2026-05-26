import { useEffect, useRef } from 'react'

/**
 * useScrollAnimation hook
 * Returns a ref and animation variants for scroll-triggered animations
 * Uses IntersectionObserver for performant detection
 */
export default function useScrollAnimation(options = {}) {
  const ref = useRef(null)
  const {
    threshold = 0.1,
    rootMargin = '0px 0px -50px 0px',
  } = options

  const variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  }

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.setAttribute('data-visible', 'true')
        observer.unobserve(entry.target)
      }
    }, {
      threshold,
      rootMargin,
    })

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current)
      }
    }
  }, [threshold, rootMargin])

  return {
    ref,
    variants,
    containerVariants,
    itemVariants,
  }
}
