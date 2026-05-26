import { motion } from 'framer-motion'

/**
 * NeonDivider
 * Styled divider with neon glow and optional pulse animation
 */
export default function NeonDivider({ pulse = false, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, scaleX: 0 }}
      whileInView={{ opacity: 1, scaleX: 1 }}
      transition={{ duration: 0.8 }}
      className={`my-16 mx-auto max-w-2xl ${pulse ? 'neon-divider-pulse' : 'neon-divider'} ${className}`}
    />
  )
}
