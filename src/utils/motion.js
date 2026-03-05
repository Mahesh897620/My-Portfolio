/**
 * motion.js — Centralized Framer Motion animation variants
 *
 * All animation presets for the portfolio. Import and use with
 * the <Animate> wrapper components or directly with motion.*
 */

// ── Timing curves ──────────────────────────────────────────────────────────
export const ease = {
  out:    [0.16, 1, 0.3, 1],   // snappy deceleration
  in:     [0.7,  0, 1, 0.4],
  inOut:  [0.65, 0, 0.35, 1],
  spring: { type: 'spring', stiffness: 260, damping: 24 },
  bounce: { type: 'spring', stiffness: 400, damping: 18 },
}

// ── Core entrance variants ─────────────────────────────────────────────────

/** Fade + slide up — most common entrance */
export const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show:   (delay = 0) => ({
    opacity: 1,
    y:       0,
    transition: { duration: 0.6, delay, ease: ease.out },
  }),
}

/** Pure fade — no movement */
export const fadeIn = {
  hidden: { opacity: 0 },
  show:   (delay = 0) => ({
    opacity: 1,
    transition: { duration: 0.5, delay, ease: ease.out },
  }),
}

/** Slide in from left */
export const slideLeft = {
  hidden: { opacity: 0, x: -60 },
  show:   (delay = 0) => ({
    opacity: 1,
    x:       0,
    transition: { duration: 0.65, delay, ease: ease.out },
  }),
}

/** Slide in from right */
export const slideRight = {
  hidden: { opacity: 0, x: 60 },
  show:   (delay = 0) => ({
    opacity: 1,
    x:       0,
    transition: { duration: 0.65, delay, ease: ease.out },
  }),
}

/** Scale up from slightly smaller */
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.82 },
  show:   (delay = 0) => ({
    opacity: 1,
    scale:   1,
    transition: { duration: 0.5, delay, ...ease.spring },
  }),
}

/** Scale on hover — apply to motion elements */
export const tapScale = {
  whileHover: { scale: 1.04 },
  whileTap:   { scale: 0.96 },
  transition: ease.bounce,
}

// ── Stagger container ──────────────────────────────────────────────────────

/**
 * Parent variants for stagger groups.
 * Children inherit coordinated stagger timing.
 */
export const staggerContainer = (staggerChildren = 0.1, delayChildren = 0.1) => ({
  hidden: {},
  show:   {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
})

/** Child variants for use inside staggerContainer */
export const staggerItem = {
  hidden: { opacity: 0, y: 30 },
  show:   {
    opacity: 1,
    y:       0,
    transition: { duration: 0.55, ease: ease.out },
  },
}

/** Card lift — stagger child for cards */
export const cardItem = {
  hidden: { opacity: 0, y: 40, scale: 0.95 },
  show:   {
    opacity: 1,
    y:       0,
    scale:   1,
    transition: { duration: 0.55, ease: ease.out },
  },
}

// ── Page transition (wrap entire page content) ─────────────────────────────
export const pageTransition = {
  hidden: { opacity: 0, y: 16 },
  show:   {
    opacity: 1,
    y:       0,
    transition: { duration: 0.55, ease: ease.out },
  },
  exit:   {
    opacity: 0,
    y:       -12,
    transition: { duration: 0.3, ease: ease.in },
  },
}

// ── Section heading ────────────────────────────────────────────────────────
export const headingReveal = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  show:   (delay = 0) => ({
    opacity:    1,
    y:          0,
    filter:     'blur(0px)',
    transition: { duration: 0.7, delay, ease: ease.out },
  }),
}
