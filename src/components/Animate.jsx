/**
 * Animate.jsx — Reusable Framer Motion wrapper components
 *
 * Drop these around any JSX to give it entrance / stagger animations
 * that fire when the element scrolls into view.
 *
 * Usage:
 *   <FadeUp>  <h2>Heading</h2>  </FadeUp>
 *   <SlideIn direction="left" delay={0.2}>  <Card />  </SlideIn>
 *   <StaggerList>
 *     <StaggerItem>item 1</StaggerItem>
 *     <StaggerItem>item 2</StaggerItem>
 *   </StaggerList>
 */

import { forwardRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import {
  fadeUp, fadeIn, slideLeft, slideRight,
  scaleIn, staggerContainer, cardItem, staggerItem, headingReveal,
} from '../utils/motion'

// ── Shared hook ──────────────────────────────────────────────────────────
function useScrollReveal(once = true) {
  const ref  = useRef(null)
  const inView = useInView(ref, { once, margin: '0px 0px -80px 0px' })
  return [ref, inView]
}

// ── FadeUp ────────────────────────────────────────────────────────────────
export function FadeUp({ children, delay = 0, className = '', as = 'div' }) {
  const [ref, inView] = useScrollReveal()
  const Tag = motion[as] || motion.div
  return (
    <Tag
      ref={ref}
      className={className}
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </Tag>
  )
}

// ── FadeIn ────────────────────────────────────────────────────────────────
export function FadeIn({ children, delay = 0, className = '' }) {
  const [ref, inView] = useScrollReveal()
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={fadeIn}
      custom={delay}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </motion.div>
  )
}

// ── SlideIn ───────────────────────────────────────────────────────────────
export function SlideIn({ children, direction = 'left', delay = 0, className = '' }) {
  const [ref, inView] = useScrollReveal()
  const variant = direction === 'right' ? slideRight : slideLeft
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variant}
      custom={delay}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </motion.div>
  )
}

// ── ScaleIn ───────────────────────────────────────────────────────────────
export function ScaleIn({ children, delay = 0, className = '' }) {
  const [ref, inView] = useScrollReveal()
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={scaleIn}
      custom={delay}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </motion.div>
  )
}

// ── HeadingReveal ─────────────────────────────────────────────────────────
export function HeadingReveal({ children, delay = 0, className = '', as = 'div' }) {
  const [ref, inView] = useScrollReveal()
  const Tag = motion[as] || motion.div
  return (
    <Tag
      ref={ref}
      className={className}
      variants={headingReveal}
      custom={delay}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </Tag>
  )
}

// ── StaggerList (parent) ─────────────────────────────────────────────────
export function StaggerList({
  children,
  className    = '',
  stagger      = 0.1,
  delayStart   = 0.05,
  as           = 'div',
}) {
  const [ref, inView] = useScrollReveal()
  const Tag = motion[as] || motion.div
  return (
    <Tag
      ref={ref}
      className={className}
      variants={staggerContainer(stagger, delayStart)}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      {children}
    </Tag>
  )
}

// ── StaggerItem (child of StaggerList) ────────────────────────────────────
export function StaggerItem({ children, className = '', isCard = false }) {
  const variant = isCard ? cardItem : staggerItem
  return (
    <motion.div className={className} variants={variant}>
      {children}
    </motion.div>
  )
}

// ── AnimatedButton — scale on hover / tap ────────────────────────────────
export const AnimatedButton = forwardRef(function AnimatedButton(
  { children, className = '', onClick, ...rest },
  ref
) {
  return (
    <motion.button
      ref={ref}
      className={className}
      onClick={onClick}
      whileHover={{ scale: 1.04, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
      whileTap={{ scale: 0.96 }}
      {...rest}
    >
      {children}
    </motion.button>
  )
})

// ── AnimatedLink — same but for <a> ──────────────────────────────────────
export const AnimatedLink = forwardRef(function AnimatedLink(
  { children, className = '', href, ...rest },
  ref
) {
  return (
    <motion.a
      ref={ref}
      className={className}
      href={href}
      whileHover={{ scale: 1.04, transition: { type: 'spring', stiffness: 400, damping: 17 } }}
      whileTap={{ scale: 0.96 }}
      {...rest}
    >
      {children}
    </motion.a>
  )
})
