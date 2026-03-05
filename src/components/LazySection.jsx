import { useState, useEffect, useRef } from 'react'

/**
 * LazySection
 *
 * A <section> wrapper that defers rendering its children until the section
 * is within `rootMargin` pixels of the viewport (default 400px).  This means:
 *
 * - Off-screen sections have zero DOM weight (no components mounted, no
 *   layout recalculations, no animation hooks running).
 * - Children mount ~400px before they enter view, so there is no visible
 *   flash when the user scrolls to them.
 * - The section element itself is always present (so id-based scroll
 *   navigation still works), but holds a lightweight invisible placeholder
 *   until render is triggered.
 * - All useInView / IntersectionObserver animation hooks inside the children
 *   run after mount, precisely when the section is about to enter the
 *   viewport — animations never fire while content is off-screen.
 *
 * Usage:
 *   <LazySection id="about">
 *     <About />
 *   </LazySection>
 */
export default function LazySection({
  id,
  children,
  className = '',
  // Minimum height of the placeholder so page height / scroll distance is
  // preserved before the children render.
  placeholderHeight = '100vh',
  // How far outside the viewport the IntersectionObserver starts rendering.
  preloadMargin = '400px',
}) {
  const sentinelRef = useRef(null)
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true)
          observer.disconnect()
        }
      },
      {
        // Large symmetric margin: start rendering well before the section
        // enters the visible area in any scroll direction.
        rootMargin: `${preloadMargin} 0px ${preloadMargin} 0px`,
        threshold: 0,
      },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [preloadMargin])

  return (
    <section id={id} className={className}>
      {/* Tiny sentinel that the observer watches — always in the DOM */}
      <div ref={sentinelRef} aria-hidden="true" />

      {shouldRender ? (
        children
      ) : (
        /* Placeholder holds the approximate section height so layout / scroll
           positions don't shift when children eventually mount. */
        <div style={{ minHeight: placeholderHeight }} aria-hidden="true" />
      )}
    </section>
  )
}
