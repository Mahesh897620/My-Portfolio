import { useEffect, useRef, useCallback, memo } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FaTimes, FaMusic, FaGamepad, FaHeart, FaStar } from 'react-icons/fa'
import { HiSparkles, HiLightningBolt } from 'react-icons/hi'

// ─────────────────────────────────────────────────────────────────────────────
// Confetti — burst from center + two top corners
// ─────────────────────────────────────────────────────────────────────────────
const CONFETTI_COLORS = [
  '#6d28d9', '#8b5cf6', '#a78bfa',  // purples
  '#3b82f6', '#60a5fa', '#93c5fd',  // blues
  '#10b981', '#34d399', '#6ee7b7',  // greens
  '#f59e0b', '#fbbf24', '#fcd34d',  // ambers
  '#ef4444', '#f87171',             // reds
  '#ec4899', '#f472b6', '#f9a8d4',  // pinks
  '#06b6d4', '#22d3ee',             // cyans
]

function spawnBurst(pieces, ox, oy, count, spread) {
  for (let i = 0; i < count; i++) {
    const angle   = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * spread
    const speed   = 4 + Math.random() * 10
    const isRect  = Math.random() > 0.45
    pieces.push({
      x:       ox,
      y:       oy,
      vx:      Math.cos(angle) * speed,
      vy:      Math.sin(angle) * speed - 3,
      r:       3 + Math.random() * 5,
      color:   CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      angle:   Math.random() * Math.PI * 2,
      spin:    (Math.random() - 0.5) * 0.3,
      shape:   isRect ? 'rect' : 'circle',
      w:       6 + Math.random() * 8,
      h:       3 + Math.random() * 5,
      opacity: 1,
      life:    5500 + Math.random() * 1500,
    })
  }
}

function launchKonamiConfetti(canvasEl) {
  const ctx    = canvasEl.getContext('2d')
  canvasEl.width  = window.innerWidth
  canvasEl.height = window.innerHeight
  const W = canvasEl.width, H = canvasEl.height
  const pieces = []

  // Center burst
  spawnBurst(pieces, W / 2, H / 2, 80, 0.6)
  // Two top corners
  spawnBurst(pieces, 0,     0,     40, 0.4)
  spawnBurst(pieces, W,     0,     40, 0.4)
  // Two bottom corners — delayed via extra y
  spawnBurst(pieces, W * 0.25, H * 0.6, 30, 0.8)
  spawnBurst(pieces, W * 0.75, H * 0.6, 30, 0.8)

  let rafId
  let startTime = null

  const draw = (ts) => {
    if (!startTime) startTime = ts
    const elapsed = ts - startTime
    ctx.clearRect(0, 0, W, H)

    let alive = 0
    for (const p of pieces) {
      p.x      += p.vx
      p.y      += p.vy
      p.vy     += 0.12          // gravity
      p.vx     *= 0.99          // air drag
      p.angle  += p.spin
      p.opacity = Math.max(0, 1 - elapsed / p.life)

      if (p.y > H + 20 || p.opacity <= 0) continue
      alive++

      ctx.save()
      ctx.globalAlpha = p.opacity
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color

      if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    if (alive > 0 && elapsed < 7000) {
      rafId = requestAnimationFrame(draw)
    } else {
      ctx.clearRect(0, 0, W, H)
    }
  }

  rafId = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(rafId)
}

// ─────────────────────────────────────────────────────────────────────────────
// Web Audio jingle — 8-bit power-up melody, no external package needed
// ─────────────────────────────────────────────────────────────────────────────
function playKonamiSound() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)()
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.18, ctx.currentTime)
    gain.connect(ctx.destination)

    // Notes: C5, E5, G5, C6, G5, E5, C6 — jubilant power-up arp
    const notes = [523, 659, 784, 1047, 784, 659, 1047, 1319]
    const dur   = 0.10   // seconds per note
    let   t     = ctx.currentTime

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      osc.type      = 'square'
      osc.frequency.setValueAtTime(freq, t)
      // Quick attack + decay swell per note
      const g2 = ctx.createGain()
      g2.gain.setValueAtTime(0, t)
      g2.gain.linearRampToValueAtTime(1, t + 0.02)
      g2.gain.linearRampToValueAtTime(0.7, t + dur - 0.01)
      g2.gain.linearRampToValueAtTime(0, t + dur)
      osc.connect(g2)
      g2.connect(gain)
      osc.start(t)
      osc.stop(t + dur)
      t += dur * 0.75  // slight overlap

      // Final chord bloom on last note
      if (i === notes.length - 1) {
        const osc2 = ctx.createOscillator()
        osc2.type  = 'sine'
        osc2.frequency.setValueAtTime(freq * 1.5, t)
        const g3 = ctx.createGain()
        g3.gain.setValueAtTime(0.4, t)
        g3.gain.exponentialRampToValueAtTime(0.001, t + 0.6)
        osc2.connect(g3)
        g3.connect(gain)
        osc2.start(t)
        osc2.stop(t + 0.6)
      }
    })

    // Fade out master gain
    gain.gain.setValueAtTime(0.18, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7)
    setTimeout(() => ctx.close(), (t - ctx.currentTime + 1) * 1000)
  } catch (_e) {
    // AudioContext blocked or unavailable — silently skip
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Content — personalise these!
// ─────────────────────────────────────────────────────────────────────────────
const FUN_FACTS = [
  { emoji: '☕', fact: 'I debug faster after my third coffee — scientifically unverified.' },
  { emoji: '🌙', fact: 'Most of my best code was written between midnight and 3 AM.' },
  { emoji: '🤖', fact: 'I once spent 6 hours debugging a missing semicolon. Still haunts me.' },
  { emoji: '🎯', fact: 'I read documentation for fun. Yes, really. No, I\'m not okay.' },
  { emoji: '🚀', fact: 'My commit messages are sometimes more creative than the code itself.' },
  { emoji: '🧩', fact: 'I see every bug as a puzzle and every terminal as a story.' },
]

const HOBBIES = [
  { emoji: '🎮', label: 'Gaming' },
  { emoji: '📚', label: 'Reading' },
  { emoji: '🎵', label: 'Music' },
  { emoji: '🏃', label: 'Running' },
  { emoji: '🌍', label: 'Travel' },
  { emoji: '🍕', label: 'Cooking' },
]

const FAVE_MUSIC = [
  { emoji: '🎸', genre: 'Lo-fi Hip Hop', desc: 'Brain.fm for the soul' },
  { emoji: '🎹', genre: 'Indie Electronic', desc: 'When the algorithm needs vibes' },
  { emoji: '🥁', genre: 'Post-rock', desc: 'Writing code to Explosions in the Sky' },
  { emoji: '🎺', genre: 'Jazz', desc: 'Late nights, hot coffee, cool chords' },
]

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components (memo'd for render stability)
// ─────────────────────────────────────────────────────────────────────────────
const FactCard = memo(function FactCard({ emoji, fact, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35 + index * 0.07, duration: 0.4, ease: 'easeOut' }}
      className="flex gap-3 items-start p-3 rounded-xl bg-white/5 dark:bg-white/5
                 border border-white/10 hover:border-primary-400/40 transition-colors"
    >
      <span className="text-xl shrink-0 mt-0.5">{emoji}</span>
      <p className="text-sm text-slate-300 leading-relaxed">{fact}</p>
    </motion.div>
  )
})

const HobbyBadge = memo(function HobbyBadge({ emoji, label, index }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.7 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.55 + index * 0.06, type: 'spring', stiffness: 480, damping: 20 }}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                 bg-primary-500/20 border border-primary-400/30 text-primary-200
                 hover:bg-primary-500/35 transition-colors cursor-default"
    >
      {emoji} {label}
    </motion.span>
  )
})

const MusicRow = memo(function MusicRow({ emoji, genre, desc, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.65 + index * 0.08, duration: 0.35, ease: 'easeOut' }}
      className="flex items-center gap-3 p-2.5 rounded-lg bg-white/5 border border-white/10"
    >
      <span className="text-xl">{emoji}</span>
      <div>
        <p className="text-sm font-semibold text-white">{genre}</p>
        <p className="text-xs text-slate-400">{desc}</p>
      </div>
    </motion.div>
  )
})

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export default function KonamiEasterEgg({ open, onClose }) {
  const canvasRef     = useRef(null)
  const confettiStop  = useRef(null)

  // Launch confetti + sound once when opened
  useEffect(() => {
    if (!open) return
    if (canvasRef.current) {
      if (confettiStop.current) confettiStop.current()
      confettiStop.current = launchKonamiConfetti(canvasRef.current)
    }
    playKonamiSound()
    return () => {
      if (confettiStop.current) { confettiStop.current(); confettiStop.current = null }
    }
  }, [open])

  // Escape key dismiss
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Body scroll lock
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handleBackdrop = useCallback((e) => {
    if (e.target === e.currentTarget) onClose()
  }, [onClose])

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Confetti canvas — sits above everything except the modal card */}
          <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none"
            style={{ zIndex: 1060 }}
            aria-hidden="true"
          />

          {/* Backdrop */}
          <motion.div
            key="konami-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            style={{ zIndex: 1061 }}
            onClick={handleBackdrop}
            aria-hidden="true"
          />

          {/* Modal card */}
          <motion.div
            key="konami-modal"
            initial={{ opacity: 0, scale: 0.72, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            role="dialog"
            aria-modal="true"
            aria-label="Secret easter egg"
            className="fixed inset-x-4 top-[3vh] bottom-[3vh] sm:inset-[5vh_auto]
                       sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-2xl
                       overflow-y-auto overflow-x-hidden
                       bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950
                       border border-white/10 rounded-2xl shadow-2xl"
            style={{ zIndex: 1062 }}
          >
            {/* Close button */}
            <button
              onClick={onClose}
              aria-label="Close easter egg"
              className="absolute top-4 right-4 z-10 p-2 rounded-full
                         bg-white/10 hover:bg-white/20 transition-colors
                         text-slate-300 hover:text-white"
            >
              <FaTimes className="w-4 h-4" />
            </button>

            {/* ── Header ── */}
            <div className="px-6 pt-8 pb-4 text-center">
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 400, damping: 16 }}
                className="inline-flex items-center justify-center w-16 h-16 rounded-2xl
                           bg-gradient-to-br from-primary-500 to-accent text-white
                           text-3xl mb-4 shadow-lg"
              >
                <FaGamepad />
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18, duration: 0.4 }}
                className="text-2xl sm:text-3xl font-bold text-white mb-1"
              >
                🎉 You unlocked the secret!
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.28 }}
                className="text-slate-400 text-sm"
              >
                ↑ ↑ ↓ ↓ ← → ← → B A — a true gamer detected 🕹️
              </motion.p>
            </div>

            {/* ── Personal message ── */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mx-6 mb-5 p-4 rounded-xl
                         bg-gradient-to-r from-primary-500/15 to-accent/15
                         border border-primary-400/25"
            >
              <div className="flex gap-2 items-start">
                <HiSparkles className="w-5 h-5 text-primary-400 shrink-0 mt-0.5" />
                <p className="text-slate-200 text-sm leading-relaxed">
                  Hey! You clearly have great taste — and unmatched keyboard stamina.
                  Since you put in the effort, here's a glimpse behind the code:
                  the caffeine-fueled, music-obsessed, bug-whisperer who built all of this. 👋
                </p>
              </div>
            </motion.div>

            {/* ── Fun facts ── */}
            <section className="px-6 mb-5">
              <motion.h3
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.33 }}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest
                           text-primary-400 mb-3"
              >
                <HiLightningBolt className="w-3.5 h-3.5" />
                Fun Facts About Me
              </motion.h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FUN_FACTS.map((f, i) => (
                  <FactCard key={f.emoji} index={i} {...f} />
                ))}
              </div>
            </section>

            {/* ── Hobbies ── */}
            <section className="px-6 mb-5">
              <motion.h3
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.52 }}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest
                           text-primary-400 mb-3"
              >
                <FaHeart className="w-3.5 h-3.5" />
                Things I Love
              </motion.h3>
              <div className="flex flex-wrap gap-2">
                {HOBBIES.map((h, i) => (
                  <HobbyBadge key={h.label} index={i} {...h} />
                ))}
              </div>
            </section>

            {/* ── Favorite music ── */}
            <section className="px-6 mb-5">
              <motion.h3
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.62 }}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest
                           text-primary-400 mb-3"
              >
                <FaMusic className="w-3.5 h-3.5" />
                Currently Vibing To
              </motion.h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {FAVE_MUSIC.map((m, i) => (
                  <MusicRow key={m.genre} index={i} {...m} />
                ))}
              </div>
            </section>

            {/* ── Closing note ── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.85 }}
              className="mx-6 mb-8 p-4 rounded-xl bg-white/5 border border-white/10 text-center"
            >
              <FaStar className="w-4 h-4 text-amber-400 mx-auto mb-2" />
              <p className="text-xs text-slate-400 leading-relaxed">
                If you're reading this, you're exactly the kind of curious,
                detail-oriented person I'd love to work with. 
                <br />
                <span className="text-primary-400 font-medium">
                  Let's build something amazing together. ✨
                </span>
              </p>
            </motion.div>

            {/* ── Close footer ── */}
            <div className="sticky bottom-0 px-6 py-4 bg-gradient-to-t from-slate-950 to-transparent">
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-semibold text-sm
                           bg-gradient-to-r from-primary-600 to-accent
                           hover:from-primary-500 hover:to-primary-600
                           text-white transition-all duration-200
                           shadow-lg hover:shadow-primary-500/25"
              >
                Back to the portfolio 🚀
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}
