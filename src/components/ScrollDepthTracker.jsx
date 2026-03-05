import { useEffect, useRef } from 'react'
import { trackSectionView } from '../lib/analytics'

// The known section IDs as used in LazySection / the main page layout
const SECTION_IDS = [
  'home', 'about', 'skills', 'projects',
  'experience', 'github', 'testimonials',
  'blog', 'achievements', 'resume', 'contact', 'kuberns', 'impact',
]

/**
 * ScrollDepthTracker — mounts once, registers an IntersectionObserver on every
 * known section element as they appear in the DOM.  Fires a `section_view` GA4
 * event (and localStorage entry) the *first time* each section reaches ≥ 50 %
 * visibility — i.e. it was genuinely read, not just blipped past.
 *
 * Renders nothing.
 */
export default function ScrollDepthTracker() {
  const fired = useRef(new Set())   // sections already reported this session

  useEffect(() => {
    const observed = new Map()      // elementRef → sectionId

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
          if (!isIntersecting || intersectionRatio < 0.5) return
          const id = observed.get(target)
          if (!id || fired.current.has(id)) return
          fired.current.add(id)
          trackSectionView(id)
        })
      },
      { threshold: 0.5 },
    )

    // Observe all currently present section elements
    const observe = () => {
      SECTION_IDS.forEach((id) => {
        const el = document.getElementById(id)
        if (el && !observed.has(el)) {
          observed.set(el, id)
          io.observe(el)
        }
      })
    }

    // React.lazy sections may not be in the DOM yet — use a MutationObserver
    // to catch them as they mount
    const mo = new MutationObserver(observe)
    mo.observe(document.body, { childList: true, subtree: true })
    observe()   // catch anything already rendered

    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [])

  return null
}
