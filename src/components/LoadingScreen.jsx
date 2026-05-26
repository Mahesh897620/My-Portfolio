import { useEffect, useState } from 'react'

/**
 * LoadingScreen
 * Displays for `holdMs` (default 2000ms), then fades out over `fadeMs` (700ms),
 * then calls onDone() so the parent can unmount it entirely.
 * Stores "hasVisited" in sessionStorage — skips on subsequent page navigations.
 */
export default function LoadingScreen({ onDone, holdMs = 2000, fadeMs = 700 }) {
  const [fading,   setFading]   = useState(false)
  const [progress, setProgress] = useState(0)
  const [shouldShow, setShouldShow] = useState(true)

  useEffect(() => {
    // Check if user has visited before (this session)
    const hasVisited = sessionStorage.getItem('hasVisited')
    if (hasVisited) {
      setShouldShow(false)
      onDone?.()
      return
    }

    // Mark as visited for future navigations
    sessionStorage.setItem('hasVisited', 'true')

    // Kick off the progress bar on the next frame so CSS transition fires
    const rafId = requestAnimationFrame(() => setProgress(100))

    // Start fade-out after holdMs
    const fadeTimer = setTimeout(() => setFading(true), holdMs)

    // Unmount after hold + fade
    const doneTimer = setTimeout(() => onDone?.(), holdMs + fadeMs)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [holdMs, fadeMs, onDone])

  return (
    !shouldShow ? null :
    <div
      aria-hidden="true"
      style={{ transition: `opacity ${fadeMs}ms ease` }}
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center
                  bg-white dark:bg-slate-950 overflow-hidden
                  ${fading ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
    >
      {/* ── Decorative blobs (match hero) ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px]
                        bg-gradient-to-br from-primary-600/20 to-primary-400/10
                        dark:from-primary-600/25 dark:to-primary-400/15
                        rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px]
                        bg-gradient-to-tl from-accent/20 to-violet-600/10
                        dark:from-accent/25 dark:to-violet-600/15
                        rounded-full blur-3xl animate-float-slow" />
      </div>

      {/* ── Spinning conic ring + logo ── */}
      <div className="relative z-10 flex flex-col items-center gap-8">

        <div className="relative flex items-center justify-center">
          {/* Outer spinning gradient ring */}
          <div
            className="rounded-full animate-[spin_2s_linear_infinite]"
            style={{
              width: '140px',
              height: '140px',
              padding: '3px',
              background: 'conic-gradient(from 0deg, #3b82f6, #6366f1, #a78bfa, #38bdf8, #3b82f6)',
            }}
          >
            {/* Inner fill that matches page bg */}
            <div className="w-full h-full rounded-full bg-white dark:bg-slate-950
                            flex items-center justify-center" />
          </div>

          {/* Logo text — centred over ring */}
          <span className="absolute text-4xl font-extrabold font-mono text-gradient select-none
                           animate-pulse-slow">
            &lt;MT /&gt;
          </span>

          {/* Blurred glow ring behind */}
          <div
            className="absolute -inset-1 rounded-full blur-xl opacity-40
                       animate-[spin_2s_linear_infinite]"
            style={{
              background: 'conic-gradient(from 0deg, #3b82f6, #6366f1, #a78bfa, #38bdf8, transparent)',
            }}
          />
        </div>

        {/* Name + title */}
        <div className="text-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <p className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">
            Mahesh Thatiparthi
          </p>
          <p className="text-xs font-mono text-slate-400 dark:text-slate-500 mt-1 tracking-widest uppercase">
            Full Stack Developer
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-48 h-0.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 via-accent to-violet-400"
            style={{
              width:      `${progress}%`,
              transition: `width ${holdMs}ms cubic-bezier(0.4, 0, 0.2, 1)`,
            }}
          />
        </div>

        {/* Status text */}
        <p
          className="text-[10px] font-mono text-slate-400 dark:text-slate-600
                     tracking-widest uppercase animate-fade-in"
          style={{ animationDelay: '0.5s' }}
        >
          Loading portfolio…
        </p>
      </div>
    </div>
    )
}
