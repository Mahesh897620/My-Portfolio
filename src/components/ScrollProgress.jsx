import { useEffect, useState } from 'react'

/**
 * ScrollProgress — a thin bar pinned to the very top of the viewport
 * that fills left-to-right as the user scrolls down the page.
 *
 * Uses a blue→indigo gradient that works in both light and dark mode.
 * Fades out when scroll is at 0% or 100%.
 */
export default function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = document.documentElement
      const max = scrollHeight - clientHeight
      setProgress(max > 0 ? (scrollTop / max) * 100 : 0)
    }

    // rAF throttle for silky 60fps updates
    let rafId = null
    const handler = () => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        onScroll()
        rafId = null
      })
    }

    window.addEventListener('scroll', handler, { passive: true })
    onScroll() // set initial value

    return () => {
      window.removeEventListener('scroll', handler)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{
        position:   'fixed',
        top:        0,
        left:       0,
        right:      0,
        height:     '3px',
        zIndex:     99997,
        pointerEvents: 'none',
        // Background track — subtle in both modes
        background: 'transparent',
      }}
    >
      <div
        style={{
          height:     '100%',
          width:      `${progress}%`,
          // Gradient: primary-500 → accent → violet-400
          background: 'linear-gradient(90deg, #3b82f6 0%, #6366f1 50%, #a78bfa 100%)',
          boxShadow:  progress > 1 ? '0 0 8px 1px #6366f180' : 'none',
          opacity:    progress > 0.5 && progress < 99.5 ? 1 : 0,
          transition: 'width 0.1s linear, opacity 0.4s ease',
          borderRadius: '0 2px 2px 0',
        }}
      />
    </div>
  )
}
