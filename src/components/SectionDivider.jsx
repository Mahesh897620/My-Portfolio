/**
 * SectionDivider.jsx
 *
 * An animated SVG wave / morphing shape placed between sections.
 * The path morphs between two forms in a loop, creating a subtle
 * organic breathing effect.
 *
 * Props:
 *  flip   — mirror the wave vertically (true for alternating sections)
 *  accent — colour variant: 'blue' | 'indigo' | 'violet' (default 'blue')
 */

import { memo } from 'react'
import { motion } from 'framer-motion'

const PATHS = {
  a: 'M0,64 C180,120 360,0 540,64 C720,128 900,0 1080,64 C1260,128 1440,48 1440,48 L1440,128 L0,128 Z',
  b: 'M0,80 C160,20  380,120 560,56 C740,-8  960,112 1140,60 C1260,28 1380,88 1440,72 L1440,128 L0,128 Z',
}

const COLORS = {
  blue:   { fill: 'fill-blue-500/[0.04] dark:fill-blue-500/[0.07]', glow: '#3b82f6' },
  indigo: { fill: 'fill-indigo-500/[0.05] dark:fill-indigo-500/[0.08]', glow: '#6366f1' },
  violet: { fill: 'fill-violet-500/[0.04] dark:fill-violet-500/[0.07]', glow: '#7c3aed' },
}

const SectionDivider = memo(function SectionDivider({ flip = false, accent = 'blue' }) {
  const { fill } = COLORS[accent] ?? COLORS.blue

  return (
    <div
      className="relative w-full h-16 sm:h-20 -my-px overflow-hidden pointer-events-none"
      aria-hidden="true"
      style={{ transform: flip ? 'scaleY(-1)' : undefined }}
    >
      <svg
        viewBox="0 0 1440 128"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className={`absolute inset-0 w-full h-full ${fill}`}
      >
        <motion.path
          d={PATHS.a}
          animate={{ d: [PATHS.a, PATHS.b, PATHS.a] }}
          transition={{
            duration:   8,
            ease:       'easeInOut',
            repeat:     Infinity,
            repeatType: 'loop',
          }}
        />
      </svg>

      {/* Glowing centre line */}
      <motion.div
        className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${COLORS[accent]?.glow ?? '#3b82f6'}26 30%, ${COLORS[accent]?.glow ?? '#3b82f6'}40 50%, ${COLORS[accent]?.glow ?? '#3b82f6'}26 70%, transparent 100%)`,
        }}
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 4, ease: 'easeInOut', repeat: Infinity }}
      />
    </div>
  )
})

export default SectionDivider
