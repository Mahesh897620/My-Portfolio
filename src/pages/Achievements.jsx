/**
 * Achievements — masonry flip-card grid with category filter.
 *
 * Layout:
 *   • Category filter tabs (All / Certifications / Hackathons / Awards)
 *   • CSS-columns masonry (1 → 2 → 3 cols)   — varied card heights = organic feel
 *   • Each card: click to flip
 *       Front  — gradient bg, emoji icon, category badge, title
 *       Back   — issuer, date, skills learnt chips, Verify credential button
 *
 * Animation:
 *   • Framer Motion rotateY flip with preserve-3d / backface-visibility
 *   • AnimatePresence popLayout for filter add/remove
 *   • whileInView entry animation per card
 */
import { useState, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import {
  FaCertificate, FaTrophy, FaMedal, FaExternalLinkAlt,
  FaShieldAlt, FaUndoAlt,
} from 'react-icons/fa'
import { HeadingReveal, FadeUp } from '../components/Animate'
import { achievements } from '../constants/data'

// ── Category meta ─────────────────────────────────────────────────────────────
const CATEGORIES = [
  { key: 'All',           label: 'All',             Icon: FaShieldAlt  },
  { key: 'Certification', label: 'Certifications',  Icon: FaCertificate },
  { key: 'Hackathon',     label: 'Hackathons',      Icon: FaTrophy     },
  { key: 'Award',         label: 'Awards',          Icon: FaMedal      },
]

const CATEGORY_BADGE = {
  Certification: 'bg-blue-500/90   text-white',
  Hackathon:     'bg-amber-500/90  text-white',
  Award:         'bg-emerald-500/90 text-white',
}

// ── Flip card ──────────────────────────────────────────────────────────────────
function FlipCard({ item, entryDelay }) {
  const [flipped, setFlipped] = useState(false)
  const ref     = useRef(null)
  const inView  = useInView(ref, { once: true, margin: '0px 0px -60px 0px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: entryDelay, ease: [0.16, 1, 0.3, 1] }}
      // perspective wrapper
      style={{ perspective: '1200px', height: item.height ?? 280 }}
      className="w-full cursor-pointer focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-primary-500 rounded-2xl"
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => e.key === 'Enter' && setFlipped((f) => !f)}
      tabIndex={0}
      role="button"
      aria-label={`${item.title} — press Enter to flip`}
    >
      {/* ── Spinning inner ── */}
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative w-full h-full"
      >

        {/* ── FRONT ── */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className={`
            absolute inset-0 rounded-2xl overflow-hidden
            bg-gradient-to-br ${item.gradient}
            flex flex-col justify-between p-5
            shadow-lg
          `}
        >
          {/* Top row — category badge + flip hint */}
          <div className="flex items-start justify-between">
            <span className={`
              inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
              text-[10px] font-bold uppercase tracking-wider
              backdrop-blur-sm ${CATEGORY_BADGE[item.category]}
            `}>
              {item.category === 'Certification' && <FaCertificate size={9} />}
              {item.category === 'Hackathon'     && <FaTrophy      size={9} />}
              {item.category === 'Award'         && <FaMedal       size={9} />}
              {item.category}
            </span>
            <span className="text-[9px] font-mono text-white/50 mt-1">
              tap to flip →
            </span>
          </div>

          {/* Centre — emoji icon */}
          <div className="flex-1 flex items-center justify-center">
            <span
              className="text-6xl drop-shadow-[0_4px_16px_rgba(0,0,0,0.3)]
                         select-none"
              aria-hidden="true"
            >
              {item.icon}
            </span>
          </div>

          {/* Bottom — title */}
          <div>
            {/* subtle gradient scrim */}
            <div className="absolute bottom-0 inset-x-0 h-24
                            bg-gradient-to-t from-black/40 to-transparent
                            pointer-events-none rounded-b-2xl" />
            <h3 className="relative z-10 font-bold text-white text-sm leading-snug
                           drop-shadow-md line-clamp-3">
              {item.title}
            </h3>
            <p className="relative z-10 mt-1 text-[10px] text-white/70 font-mono">
              {item.date}
            </p>
          </div>
        </div>

        {/* ── BACK ── */}
        <div
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          className="
            absolute inset-0 rounded-2xl overflow-hidden
            bg-white dark:bg-slate-800
            border border-slate-200/70 dark:border-slate-700/50
            shadow-xl
            flex flex-col p-5 gap-3
          "
        >
          {/* Header row */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-mono uppercase tracking-widest
                            text-primary-600 dark:text-primary-400 mb-0.5">
                {item.category}
              </p>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm
                             leading-snug line-clamp-2">
                {item.title}
              </h3>
            </div>
            <span className="text-2xl flex-shrink-0 mt-0.5" aria-hidden="true">
              {item.icon}
            </span>
          </div>

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-primary-400/40
                          via-violet-400/30 to-transparent" />

          {/* Issuer + Date */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs">
              <FaCertificate size={11} className="text-primary-500 flex-shrink-0" />
              <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                {item.issuer}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="ml-[19px]">📅 {item.date}</span>
            </div>
          </div>

          {/* Skills learnt */}
          <div className="flex-1">
            <p className="text-[9px] font-mono uppercase tracking-widest
                          text-slate-400 dark:text-slate-500 mb-1.5">
              Skills learnt
            </p>
            <div className="flex flex-wrap gap-1.5">
              {item.skills.map((s) => (
                <span
                  key={s}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full
                             bg-slate-100 dark:bg-slate-700/70
                             text-slate-600 dark:text-slate-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* Action row */}
          <div className="flex items-center gap-2 mt-auto pt-1
                          border-t border-slate-100 dark:border-slate-700/50">
            {item.verifyUrl ? (
              <a
                href={item.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex-1 inline-flex items-center justify-center gap-1.5
                           px-3 py-1.5 rounded-lg text-xs font-semibold
                           bg-primary-600 hover:bg-primary-700 text-white
                           transition-colors duration-200 shadow-md
                           focus-visible:outline-none focus-visible:ring-2
                           focus-visible:ring-primary-500"
              >
                <FaExternalLinkAlt size={9} />
                Verify Credential
              </a>
            ) : (
              <span className="flex-1 text-center text-[10px]
                               text-slate-400 dark:text-slate-500 italic">
                No public credential link
              </span>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); setFlipped(false) }}
              title="Flip back"
              className="w-8 h-8 rounded-lg flex items-center justify-center
                         bg-slate-100 dark:bg-slate-700/60
                         text-slate-500 dark:text-slate-400
                         hover:bg-slate-200 dark:hover:bg-slate-700
                         transition-colors duration-200"
            >
              <FaUndoAlt size={11} />
            </button>
          </div>
        </div>

      </motion.div>
    </motion.div>
  )
}

// ── Filter tab pill ────────────────────────────────────────────────────────────
function FilterTab({ category, active, count, onClick }) {
  const { Icon, label } = category
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      className={`
        relative inline-flex items-center gap-2 px-4 py-2 rounded-xl
        text-sm font-semibold transition-colors duration-200
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
        ${active
          ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
          : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/60'
        }
      `}
    >
      <Icon size={13} className={active ? 'text-white' : 'text-primary-500'} />
      {label}
      <span className={`
        text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-0.5
        ${active
          ? 'bg-white/25 text-white'
          : 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-300'
        }
      `}>
        {count}
      </span>
      {active && (
        <motion.span
          layoutId="filter-pill"
          className="absolute inset-0 rounded-xl bg-primary-600 -z-10"
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      )}
    </motion.button>
  )
}

// ── Stats strip ───────────────────────────────────────────────────────────────
function StatsStrip() {
  const certs    = achievements.filter((a) => a.category === 'Certification').length
  const hacks    = achievements.filter((a) => a.category === 'Hackathon').length
  const awards   = achievements.filter((a) => a.category === 'Award').length
  const stats = [
    { icon: '🏅', value: achievements.length, label: 'Total'          },
    { icon: '📜', value: certs,               label: 'Certifications' },
    { icon: '🚀', value: hacks,               label: 'Hackathons'     },
    { icon: '🏆', value: awards,              label: 'Awards'         },
  ]
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
      {stats.map(({ icon, value, label }) => (
        <FadeUp key={label}>
          <div className="card px-5 py-4 flex items-center gap-3">
            <span className="text-2xl" aria-hidden="true">{icon}</span>
            <div>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {value}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            </div>
          </div>
        </FadeUp>
      ))}
    </div>
  )
}

// ── Main section ──────────────────────────────────────────────────────────────
export default function Achievements() {
  const [activeFilter, setActiveFilter] = useState('All')

  const filtered = activeFilter === 'All'
    ? achievements
    : achievements.filter((a) => a.category === activeFilter)

  const countFor = (key) =>
    key === 'All' ? achievements.length
    : achievements.filter((a) => a.category === key).length

  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-dark overflow-hidden">

      {/* ── Decorative blobs ── */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r
                        from-transparent via-primary-500/30 to-transparent" />
        <div className="absolute -top-28 right-1/4 w-96 h-96 rounded-full
                        bg-amber-400/8 dark:bg-amber-400/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full
                        bg-primary-400/8 dark:bg-primary-400/10 blur-3xl" />
        <div className="absolute top-1/2 right-0 w-64 h-64 rounded-full
                        bg-violet-400/6 dark:bg-violet-400/8 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-12">
          <span className="inline-block text-xs font-mono uppercase tracking-widest
                           text-primary-600 dark:text-primary-400 mb-3">
            Recognition
          </span>
          <h2 className="section-heading justify-center">
            Achievements &amp;{' '}
            <span className="text-gradient">Certifications</span>
          </h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full
                          bg-gradient-to-r from-primary-500 to-accent" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400
                        max-w-lg mx-auto leading-relaxed">
            Credentials, competition placements and recognitions earned along
            the way.{' '}
            <span className="italic text-slate-400 dark:text-slate-500">
              Click any card to reveal details.
            </span>
          </p>
        </HeadingReveal>

        {/* ── Summary stats ── */}
        <StatsStrip />

        {/* ── Filter tabs ── */}
        <FadeUp className="mb-8">
          <div className="flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((cat) => (
              <FilterTab
                key={cat.key}
                category={cat}
                active={activeFilter === cat.key}
                count={countFor(cat.key)}
                onClick={() => setActiveFilter(cat.key)}
              />
            ))}
          </div>

          {/* Result count */}
          <p className="mt-4 text-center text-[10px] font-mono
                        text-slate-400 dark:text-slate-600 tracking-wider">
            {filtered.length} / {achievements.length} items
          </p>
        </FadeUp>

        {/* ── Masonry grid ── */}
        {/*
          CSS columns give true masonry without JS layout.
          break-inside-avoid keeps each card intact.
          AnimatePresence + motion.div handles filter transitions.
        */}
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{
                  duration: 0.38,
                  delay: i * 0.04,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="break-inside-avoid mb-5"
                style={{ height: item.height ?? 280 }}
              >
                <FlipCard item={item} entryDelay={i * 0.045} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Empty state (defensive — should never appear with current data) */}
        {filtered.length === 0 && (
          <FadeUp className="text-center py-16">
            <p className="text-slate-400 dark:text-slate-500 text-sm">
              No items in this category yet.
            </p>
          </FadeUp>
        )}

      </div>
    </section>
  )
}
