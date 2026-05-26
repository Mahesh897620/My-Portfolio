import { motion } from 'framer-motion'

/**
 * LoadingSpinner
 * Fallback component displayed while lazy-loaded components load
 * Shows neon-styled spinning visual
 */
export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center w-full h-screen bg-bg-primary">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        className="relative w-16 h-16"
      >
        {/* Outer spinning ring */}
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-neon-cyan border-r-neon-cyan"
             style={{
               background: 'conic-gradient(from 0deg, var(--neon-cyan), var(--neon-purple))',
               WebkitMaskImage: 'conic-gradient(from 0deg, transparent 30%, black)',
             }}
        />
        {/* Inner pulsing dot */}
        <motion.div
          animate={{ scale: [1, 1.5, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-2 h-2 rounded-full bg-neon-cyan shadow-lg shadow-neon-cyan/50"
        />
      </motion.div>
    </div>
  )
}
