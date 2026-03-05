import { useMemo, lazy, Suspense, useState, useEffect } from 'react'
import useTypewriter from '../hooks/useTypewriter'
import { personalInfo } from '../constants/data'
import { scrollToSection } from '../utils/helpers'
import { useTheme } from '../context/ThemeContext'
import { AnimatedButton, AnimatedLink } from '../components/Animate'
import { trackResumeDownload } from '../lib/analytics'
import HireMeModal from '../components/HireMeModal'

// Lazy-load the heavy Three.js canvas — keeps initial bundle small
const HeroScene = lazy(() => import('../components/HeroScene'))

// Lazy-load tsParticles — only ships when first unmuted
const ParticleNetwork = lazy(() => import('../components/ParticleNetwork'))

const STORAGE_KEY = 'portfolio-particles-enabled'

/** Returns true if the device is NOT a touch/mobile device */
function isDesktop() {
  return typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

// Lightweight placeholder while Three.js loads
function ScenePlaceholder() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-40 h-40 rounded-full border-2 border-primary-500/30 animate-pulse" />
    </div>
  )
}

// Roles cycling in the typewriter
const ROLES = [
  'Full Stack Developer',
  'AI Enthusiast',
  'Open Source Contributor',
  'UI / UX Craftsman',
  'Problem Solver',
]

// Deterministic particle generator (no random on each render)
function useParticles(count = 22) {
  return useMemo(() => {
    const colors = ['bg-primary-400', 'bg-accent', 'bg-violet-400', 'bg-sky-400', 'bg-emerald-400']
    return Array.from({ length: count }, (_, i) => ({
      id:       i,
      top:      `${4 + ((i * 41 + 13) % 88)}%`,
      left:     `${4 + ((i * 61 + 7)  % 88)}%`,
      size:     1 + (i % 3),                      // 1–3 px
      color:    colors[i % colors.length],
      duration: `${7 + (i % 8)}s`,
      delay:    `${-(i * 0.65).toFixed(2)}s`,      // pre-started so no delay gap
      opacity:  0.15 + (i % 5) * 0.1,
    }))
  }, [count])
}

// ── Icons ──────────────────────────────────────────────────────────────────
function DownloadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function ArrowRightIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M5 12h14M12 5l7 7-7 7" />
    </svg>
  )
}

function GitHubIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path fillRule="evenodd" clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483
           0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466
           -.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832
           .092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688
           -.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844
           c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027
           .546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688
           0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855
           0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482
           A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136
               1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85
               3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065
               2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771
               C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227
               24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  )
}

// ── Hero ───────────────────────────────────────────────────────────────────
export default function Home() {
  const [hireMeOpen, setHireMeOpen] = useState(false)
  const { isDark }  = useTheme()
  const role        = useTypewriter(ROLES, { typeSpeed: 70, deleteSpeed: 40, pauseMs: 2000 })
  const particles   = useParticles(18)

  // Particle network toggle — default ON for desktop, OFF for mobile/touch
  // Persisted in localStorage so the preference survives navigation
  const [particlesOn, setParticlesOn] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved !== null) return saved === 'true'
    } catch { /* private / restricted browsing — ignore */ }
    return isDesktop()
  })

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, String(particlesOn)) } catch { /* noop */ }
  }, [particlesOn])

  return (
    <section className="relative min-h-screen flex flex-col lg:flex-row
                        items-center justify-center lg:justify-between
                        overflow-hidden pt-20 pb-12">

      {/* ── Animated background ── */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">

        {/* Primary blob — top-left */}
        <div className="blob absolute -top-32 -left-32 w-[600px] h-[600px]
                        bg-gradient-to-br from-primary-600/25 to-primary-400/10
                        dark:from-primary-600/30 dark:to-primary-400/15
                        blur-3xl animate-float" />

        {/* Accent blob — bottom-right */}
        <div className="blob-2 absolute -bottom-40 -right-40 w-[700px] h-[700px]
                        bg-gradient-to-tl from-accent/20 to-violet-600/10
                        dark:from-accent/25 dark:to-violet-600/15
                        blur-3xl animate-float-slow" />

        {/* Sky blob — center */}
        <div className="blob-3 absolute top-1/3 left-1/3 w-[350px] h-[350px]
                        bg-gradient-to-bl from-sky-400/12 to-emerald-400/8
                        dark:from-sky-400/18 dark:to-emerald-400/12
                        blur-3xl animate-float-reverse" />

        {/* Subtle grid overlay */}
        <div className="absolute inset-0 opacity-[0.025] dark:opacity-[0.04]"
             style={{
               backgroundImage: `linear-gradient(rgba(99,102,241,1) 1px, transparent 1px),
                                  linear-gradient(90deg, rgba(99,102,241,1) 1px, transparent 1px)`,
               backgroundSize: '60px 60px',
             }} />

        {/* ── tsParticles network (lazy, toggleable) ── */}
        {particlesOn && (
          <Suspense fallback={null}>
            <ParticleNetwork isDark={isDark} visible />
          </Suspense>
        )}

        {/* Floating CSS particles */}
        {particles.map(({ id, top, left, size, color, duration, delay, opacity }) => (
          <span
            key={id}
            className={`absolute rounded-full ${color}`}
            style={{
              top, left,
              width:  `${size * 3}px`,
              height: `${size * 3}px`,
              opacity,
              animation: `particle ${duration} ease-in-out ${delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* ══ LEFT — text content ══════════════════════════════════════════════ */}
      <div className="relative z-10 w-full lg:w-1/2 xl:w-[52%]
                      flex flex-col items-center lg:items-start
                      text-center lg:text-left
                      px-6 sm:px-10 lg:px-14 xl:px-20
                      pt-4 lg:pt-0">

        {/* Greeting badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                     bg-primary-50 dark:bg-primary-600/10
                     border border-primary-200 dark:border-primary-600/30
                     text-primary-600 dark:text-primary-400
                     text-xs font-mono tracking-widest uppercase mb-8
                     animate-slide-down"
          style={{ animationDelay: '0.1s' }}
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500" />
          </span>
          Available for opportunities
        </div>

        {/* ── Particle network toggle ── */}
        <button
          onClick={() => setParticlesOn(v => !v)}
          title={particlesOn ? 'Disable particle network' : 'Enable particle network'}
          aria-label={particlesOn ? 'Disable particle network' : 'Enable particle network'}
          className={`absolute top-4 right-4 lg:top-6 lg:right-6 z-20
                     flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg
                     text-[10px] font-mono font-semibold tracking-wider uppercase
                     border transition-all duration-200 select-none
                     ${
                       particlesOn
                         ? 'bg-primary-500/10 border-primary-500/30 text-primary-500 hover:bg-primary-500/20 dark:bg-primary-400/10 dark:border-primary-400/30 dark:text-primary-400'
                         : 'bg-slate-100 border-slate-300 text-slate-400 hover:bg-slate-200 dark:bg-slate-800/60 dark:border-slate-700 dark:text-slate-500 dark:hover:bg-slate-700/60'
                     }`}
        >
          {/* Grid icon */}
          <svg
            viewBox="0 0 14 14"
            className={`w-3 h-3 transition-opacity ${
              particlesOn ? 'opacity-100' : 'opacity-40'
            }`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
          >
            <circle cx="2.5" cy="2.5" r="1.5" />
            <circle cx="11.5" cy="2.5" r="1.5" />
            <circle cx="2.5" cy="11.5" r="1.5" />
            <circle cx="11.5" cy="11.5" r="1.5" />
            <circle cx="7" cy="7" r="1.5" />
            <line x1="4" y1="2.5" x2="10" y2="2.5" strokeDasharray="2 1.5" />
            <line x1="7" y1="4" x2="7" y2="10" strokeDasharray="2 1.5" />
            <line x1="4" y1="7" x2="5.5" y2="7" />
            <line x1="8.5" y1="7" x2="10" y2="7" />
          </svg>
          {particlesOn ? 'particles on' : 'particles off'}
        </button>

        {/* Name */}
        <h1
          className="text-5xl sm:text-6xl md:text-[5.5rem] lg:text-[4.2rem] xl:text-[5rem]
                     leading-[1.05] font-extrabold tracking-tight mb-5 animate-slide-up"
          style={{ animationDelay: '0.2s' }}
        >
          <span className="block text-slate-800 dark:text-slate-100">
            Hi, I&apos;m
          </span>
          <span className="block text-gradient-hero mt-1">
            {personalInfo.name}
          </span>
        </h1>

        {/* Typewriter role */}
        <div
          className="h-10 flex items-center justify-center lg:justify-start gap-0 mb-6
                     animate-slide-up"
          style={{ animationDelay: '0.35s' }}
        >
          <span className="text-xl sm:text-2xl font-semibold text-slate-600 dark:text-slate-300 font-mono">
            {role}
          </span>
          <span
            className="ml-0.5 inline-block w-[3px] h-7 rounded-full
                       bg-primary-500 dark:bg-primary-400 animate-blink"
          />
        </div>

        {/* Bio */}
        <p
          className="text-base sm:text-lg text-slate-600 dark:text-slate-400
                     max-w-xl leading-relaxed mb-10 animate-slide-up"
          style={{ animationDelay: '0.5s' }}
        >
          {personalInfo.bio[0]}
        </p>

        {/* CTA buttons */}
        <div
          className="flex flex-col sm:flex-row items-center justify-center lg:justify-start
                     gap-4 mb-12 animate-slide-up"
          style={{ animationDelay: '0.65s' }}
        >
          {/* Download Resume */}
          <AnimatedLink
            href={personalInfo.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackResumeDownload()}
            className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl
                       bg-gradient-to-r from-primary-600 to-accent text-white font-semibold text-sm
                       shadow-lg shadow-primary-600/30 dark:shadow-primary-600/20
                       hover:shadow-xl hover:shadow-primary-600/40
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                       transition-all duration-200 overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent
                             -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <DownloadIcon />
            Download Resume
          </AnimatedLink>

          {/* Contact Me */}
          <AnimatedButton
            onClick={() => scrollToSection('contact')}
            className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl
                       border-2 border-primary-500/60 dark:border-primary-500/50
                       text-primary-600 dark:text-primary-400 font-semibold text-sm
                       hover:bg-primary-600 hover:border-primary-600 hover:text-white
                       hover:shadow-lg hover:shadow-primary-600/20
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                       transition-all duration-200"
          >
            Contact Me
            <ArrowRightIcon />
          </AnimatedButton>

          {/* ✨ Hire Me with AI */}
          <AnimatedButton
            onClick={() => setHireMeOpen(true)}
            className="group relative inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl
                       bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-semibold text-sm
                       shadow-lg shadow-violet-500/30
                       hover:from-violet-700 hover:to-fuchsia-600
                       hover:shadow-xl hover:shadow-violet-500/40
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2
                       transition-all duration-200 overflow-hidden"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent
                             -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            ✨ Hire Me with AI
          </AnimatedButton>
        </div>

        {/* Social links row */}
        <div
          className="flex items-center justify-center lg:justify-start gap-4 animate-slide-up"
          style={{ animationDelay: '0.8s' }}
        >
          <span className="text-xs text-slate-400 dark:text-slate-600 font-mono">find me on</span>
          <div className="h-px w-8 bg-slate-300 dark:bg-slate-700" />
          <a
            href={personalInfo.social.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400
                       hover:text-slate-900 dark:hover:text-white
                       hover:bg-slate-100 dark:hover:bg-slate-700/60
                       transition-all duration-200"
          >
            <GitHubIcon />
          </a>
          <a
            href={personalInfo.social.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400
                       hover:text-[#0077b5] hover:bg-[#0077b5]/10
                       transition-all duration-200"
          >
            <LinkedInIcon />
          </a>
        </div>
      </div>

      {/* ══ RIGHT — 3D scene ═════════════════════════════════════════════════ */}
      <div
        className="relative z-10 w-full lg:w-1/2 xl:w-[48%]
                   h-[320px] sm:h-[400px] lg:h-[620px]
                   flex-shrink-0 mt-8 lg:mt-0"
        aria-hidden="true"
      >
        {/* Glow halo behind the canvas */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-64 h-64 lg:w-[380px] lg:h-[380px] rounded-full
                          bg-primary-500/10 dark:bg-primary-500/18
                          blur-[90px]" />
        </div>

        <Suspense fallback={<ScenePlaceholder />}>
          <HeroScene isDark={isDark} />
        </Suspense>
      </div>

      {/* ── Scroll indicator ── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2
                      flex flex-col items-center gap-1.5
                      text-slate-400 dark:text-slate-600 animate-bounce z-10">
        <span className="text-[10px] font-mono tracking-widest uppercase">scroll</span>
        <div className="w-5 h-8 rounded-full border-2 border-current flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 rounded-full bg-current animate-float" />
        </div>
      </div>

      {/* ── Hire Me with AI Modal ── */}
      <HireMeModal isOpen={hireMeOpen} onClose={() => setHireMeOpen(false)} />
    </section>
  )
}
