/**
 * Testimonials — Auto-playing carousel of peer/mentor reviews.
 *
 * Features:
 *  • Frosted-glass card with animated gradient border
 *  • Framer Motion directional slide transitions (AnimatePresence)
 *  • Auto-advance every 4 s (pauses on hover / focus)
 *  • Dot indicators + Prev / Next arrow buttons
 *  • Swipe-friendly (pointer drag / touch)
 *  • Star rating renderer
 *  • Avatar with graceful initials fallback
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaChevronLeft, FaChevronRight, FaQuoteLeft, FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa'
import { HeadingReveal, FadeUp } from '../components/Animate'
import { testimonials } from '../constants/data'

const AUTO_INTERVAL = 4000   // ms between slides

// ── Directional slide variants ────────────────────────────────────────────────
const variants = {
  enter: (dir) => ({
    x: dir > 0 ? '100%' : '-100%',
    opacity: 0,
    scale: 0.97,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
  exit: (dir) => ({
    x: dir > 0 ? '-100%' : '100%',
    opacity: 0,
    scale: 0.97,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  }),
}

// ── Star renderer ─────────────────────────────────────────────────────────────
function Stars({ rating = 5 }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const Icon = n <= Math.floor(rating)
          ? FaStar
          : rating >= n - 0.5
            ? FaStarHalfAlt
            : FaRegStar
        return (
          <Icon
            key={n}
            size={14}
            className="text-amber-400 drop-shadow-[0_0_4px_rgba(251,191,36,0.6)]"
          />
        )
      })}
    </div>
  )
}

// ── Avatar with initials fallback ─────────────────────────────────────────────
function Avatar({ src, name, size = 64 }) {
  const [failed, setFailed] = useState(false)
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  // Deterministic colour from name
  const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360

  if (!src || failed) {
    return (
      <div
        className="rounded-full flex items-center justify-center flex-shrink-0
                   font-bold text-white select-none ring-2 ring-white/30"
        style={{
          width: size,
          height: size,
          fontSize: size * 0.35,
          background: `hsl(${hue}deg 60% 45%)`,
        }}
      >
        {initials}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="rounded-full object-cover flex-shrink-0 ring-2 ring-white/30"
      style={{ width: size, height: size }}
    />
  )
}

// ── Gradient-border frosted-glass card wrapper ────────────────────────────────
// Uses a 1-px gradient border via a gradient background + inner bg fill.
function GlassCard({ children, active }) {
  return (
    <div
      className={`
        relative rounded-2xl transition-all duration-500
        bg-gradient-to-br
        ${active
          ? 'from-primary-500/70 via-violet-500/50 to-accent/70 shadow-2xl shadow-primary-500/20 dark:shadow-primary-500/30'
          : 'from-primary-400/30 via-violet-400/20 to-accent/30 shadow-lg'}
        p-[1.5px]
      `}
    >
      <div
        className="
          h-full rounded-[14px]
          backdrop-blur-xl
          bg-white/70 dark:bg-slate-900/70
          border border-white/40 dark:border-slate-700/40
          flex flex-col gap-6 px-8 py-9
          sm:px-10 sm:py-10
        "
      >
        {children}
      </div>
    </div>
  )
}

// ── Navigation dot ────────────────────────────────────────────────────────────
function Dot({ active, onClick, index }) {
  return (
    <button
      onClick={onClick}
      aria-label={`Go to testimonial ${index + 1}`}
      className="group relative flex items-center justify-center w-8 h-8"
    >
      <motion.span
        animate={
          active
            ? { width: 24, height: 8, opacity: 1, background: '#6366f1' }
            : { width: 8,  height: 8, opacity: 0.4, background: '#94a3b8' }
        }
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="block rounded-full"
      />
    </button>
  )
}

// ── Arrow button ──────────────────────────────────────────────────────────────
function ArrowBtn({ onClick, dir }) {
  const Icon = dir === 'prev' ? FaChevronLeft : FaChevronRight
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.92 }}
      aria-label={dir === 'prev' ? 'Previous' : 'Next'}
      className="
        w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
        bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm
        border border-slate-200/70 dark:border-slate-700/60
        text-slate-600 dark:text-slate-300
        shadow-md hover:shadow-lg
        hover:bg-primary-50 dark:hover:bg-primary-900/30
        hover:text-primary-600 dark:hover:text-primary-400
        hover:border-primary-300 dark:hover:border-primary-700/60
        transition-colors duration-200 focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-primary-500
      "
    >
      <Icon size={13} />
    </motion.button>
  )
}

// ── Mini decorative card previews (blurred sides) ─────────────────────────────
function PreviewPill({ t }) {
  return (
    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl
                   bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm
                   border border-white/30 dark:border-slate-700/30
                   select-none">
      <Avatar src={t.avatar} name={t.name} size={28} />
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[100px]">
        {t.name}
      </span>
    </div>
  )
}

// ── Main Section ──────────────────────────────────────────────────────────────
export default function Testimonials() {
  const [index, setIndex]       = useState(0)
  const [dir, setDir]           = useState(1)        // 1 = forward, -1 = backward
  const [paused, setPaused]     = useState(false)
  const timerRef                = useRef(null)
  const total                   = testimonials.length

  const goTo = useCallback((next, direction) => {
    setDir(direction)
    setIndex(next)
  }, [])

  const next = useCallback(() => {
    goTo((index + 1) % total, 1)
  }, [index, total, goTo])

  const prev = useCallback(() => {
    goTo((index - 1 + total) % total, -1)
  }, [index, total, goTo])

  // Auto-advance
  useEffect(() => {
    if (paused) return
    timerRef.current = setInterval(next, AUTO_INTERVAL)
    return () => clearInterval(timerRef.current)
  }, [paused, next])

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft')  prev()
      if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  // Drag / swipe detection (pointer events)
  const dragStartX = useRef(null)
  const onPointerDown = (e) => { dragStartX.current = e.clientX }
  const onPointerUp   = (e) => {
    if (dragStartX.current === null) return
    const delta = e.clientX - dragStartX.current
    if (Math.abs(delta) > 40) delta < 0 ? next() : prev()
    dragStartX.current = null
  }

  const t = testimonials[index]
  const prevIdx = (index - 1 + total) % total
  const nextIdx = (index + 1) % total

  return (
    <section
      className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-dark overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* ── Decorative blobs ── */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
        <div className="absolute -top-32 left-1/4 w-96 h-96 rounded-full
                        bg-primary-400/10 dark:bg-primary-400/12 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full
                        bg-accent/10 dark:bg-accent/12 blur-3xl" />
        <div className="absolute top-1/2 left-0 w-64 h-64 rounded-full
                        bg-violet-400/8 dark:bg-violet-400/10 blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-16">
          <span className="inline-block text-xs font-mono uppercase tracking-widest
                           text-primary-600 dark:text-primary-400 mb-3">
            Kind Words
          </span>
          <h2 className="section-heading justify-center">
            What People <span className="text-gradient">Say</span>
          </h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full
                          bg-gradient-to-r from-primary-500 to-accent" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Feedback from teammates, professors, and mentors I've had the privilege to work with.
          </p>
        </HeadingReveal>

        {/* ── Carousel ── */}
        <FadeUp delay={0.1}>
          <div
            className="relative"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            style={{ cursor: 'grab', userSelect: 'none' }}
          >

            {/* ── Side preview pills ── */}
            <div className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2
                            -translate-x-[calc(100%+12px)] flex-col gap-2 opacity-50
                            hover:opacity-80 transition-opacity cursor-default">
              <PreviewPill t={testimonials[prevIdx]} />
            </div>
            <div className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2
                            translate-x-[calc(100%+12px)] flex-col gap-2 opacity-50
                            hover:opacity-80 transition-opacity cursor-default">
              <PreviewPill t={testimonials[nextIdx]} />
            </div>

            {/* ── Slide area (overflow hidden clips the animation) ── */}
            <div className="overflow-hidden rounded-2xl">
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={index}
                  custom={dir}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <GlassCard active>

                    {/* Top row — avatar + meta + stars */}
                    <div className="flex items-start gap-5">
                      {/* Avatar with gradient ring */}
                      <div className="relative flex-shrink-0">
                        <div className="absolute inset-[-2px] rounded-full
                                        bg-gradient-to-br from-primary-500 via-violet-500 to-accent
                                        -z-10 blur-[1px]" />
                        <Avatar src={t.avatar} name={t.name} size={64} />
                      </div>

                      {/* Name / designation / company */}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                          {t.name}
                        </p>
                        <p className="text-xs font-medium text-primary-600 dark:text-primary-400 mt-0.5">
                          {t.designation}
                        </p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                          {t.company}
                        </p>
                      </div>

                      {/* Star rating (top right) */}
                      <div className="flex-shrink-0 pt-0.5">
                        <Stars rating={t.rating} />
                      </div>
                    </div>

                    {/* Large decorative quote icon */}
                    <div className="relative">
                      <FaQuoteLeft
                        size={36}
                        className="absolute -top-2 -left-1 text-primary-200 dark:text-primary-900/60
                                   select-none pointer-events-none"
                        aria-hidden="true"
                      />
                      <blockquote
                        className="relative z-10 text-slate-600 dark:text-slate-300
                                   text-[15px] leading-[1.8] font-medium pl-9"
                      >
                        &ldquo;{t.quote}&rdquo;
                      </blockquote>
                    </div>

                    {/* Gradient rule at bottom */}
                    <div className="h-px rounded-full bg-gradient-to-r
                                    from-transparent via-primary-400/40 to-transparent" />

                    {/* Progress bar — shows how long until next slide */}
                    {!paused && (
                      <motion.div
                        key={`progress-${index}`}
                        className="absolute bottom-0 left-0 h-[3px] rounded-full
                                   bg-gradient-to-r from-primary-500 via-violet-500 to-accent"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: AUTO_INTERVAL / 1000, ease: 'linear' }}
                        style={{ borderRadius: '0 0 14px 14px' }}
                      />
                    )}

                  </GlassCard>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ── Controls row ── */}
          <div className="mt-8 flex items-center justify-center gap-3">

            <ArrowBtn dir="prev" onClick={prev} />

            {/* Dot indicators */}
            <div className="flex items-center">
              {testimonials.map((_, i) => (
                <Dot
                  key={i}
                  index={i}
                  active={i === index}
                  onClick={() => goTo(i, i > index ? 1 : -1)}
                />
              ))}
            </div>

            <ArrowBtn dir="next" onClick={next} />
          </div>

          {/* ── Counter ── */}
          <p className="mt-4 text-center text-[10px] font-mono text-slate-400 dark:text-slate-600 tracking-widest select-none">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </p>
        </FadeUp>

        {/* ── Bottom thumbnail strip ── */}
        <FadeUp delay={0.2} className="mt-12">
          <div className="flex justify-center gap-3 flex-wrap">
            {testimonials.map((t, i) => (
              <motion.button
                key={t.id}
                onClick={() => goTo(i, i > index ? 1 : -1)}
                whileHover={{ scale: 1.12 }}
                whileTap={{ scale: 0.95 }}
                aria-label={`View ${t.name}'s testimonial`}
                className="relative focus-visible:outline-none focus-visible:ring-2
                           focus-visible:ring-primary-500 rounded-full"
              >
                <div
                  className={`
                    rounded-full transition-all duration-300
                    ${i === index
                      ? 'p-[2px] bg-gradient-to-br from-primary-500 via-violet-500 to-accent shadow-lg shadow-primary-500/30'
                      : 'p-[2px] bg-transparent hover:bg-slate-200/60 dark:hover:bg-slate-700/40'
                    }
                  `}
                >
                  <Avatar src={t.avatar} name={t.name} size={40} />
                </div>

                {/* Active indicator dot */}
                {i === index && (
                  <motion.span
                    layoutId="active-dot"
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2
                               w-1.5 h-1.5 rounded-full bg-primary-500"
                  />
                )}
              </motion.button>
            ))}
          </div>
        </FadeUp>

      </div>
    </section>
  )
}
