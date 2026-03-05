import { useState, useEffect } from 'react'

/**
 * useActiveSection — tracks which section ID is currently visible in the viewport.
 * Uses IntersectionObserver for efficiency (no scroll listener).
 *
 * @param {string[]} sectionIds - Ordered list of section element IDs to observe.
 * @returns {string} The id of the currently active section.
 */
export default function useActiveSection(sectionIds) {
  const [activeSection, setActiveSection] = useState(sectionIds[0] ?? '')

  useEffect(() => {
    if (!sectionIds.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      // Trigger when a section crosses the middle band of the viewport
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [sectionIds.join(',')])   // eslint-disable-line react-hooks/exhaustive-deps

  return activeSection
}
