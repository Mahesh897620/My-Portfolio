import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Home, ArrowRight } from 'lucide-react'

const GlitchText = ({ text }) => {
  const [glitch, setGlitch] = useState(false)

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(prev => !prev)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative">
      <motion.h1
        animate={{
          textShadow: glitch
            ? ['0 0 20px #00f5ff, 2px 2px 0 #ff006e, -2px -2px 0 #00f5ff',
               '0 0 20px #00f5ff, -2px -2px 0 #ff006e, 2px 2px 0 #00f5ff',
               '0 0 20px #00f5ff']
            : '0 0 20px #00f5ff',
        }}
        transition={{ duration: 0.3 }}
        className="text-8xl md:text-9xl font-black text-cyan-500 dark:text-cyan-400 font-mono tracking-wider"
      >
        404
      </motion.h1>
      {glitch && (
        <>
          <motion.div
            className="absolute inset-0 text-8xl md:text-9xl font-black font-mono tracking-wider text-purple-500 opacity-50"
            animate={{ x: [0, -2, 2, 0], y: [0, 2, -2, 0] }}
            transition={{ duration: 0.15 }}
          >
            404
          </motion.div>
          <motion.div
            className="absolute inset-0 text-8xl md:text-9xl font-black font-mono tracking-wider text-green-500 opacity-50"
            animate={{ x: [0, 2, -2, 0], y: [0, -2, 2, 0] }}
            transition={{ duration: 0.15 }}
          >
            404
          </motion.div>
        </>
      )}
    </div>
  )
}

export default function NotFound() {
  const navigate = useNavigate()
  const [particles, setParticles] = useState([])

  useEffect(() => {
    const newParticles = Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      duration: 3 + Math.random() * 4,
      delay: Math.random() * 0.5,
    }))
    setParticles(newParticles)
  }, [])

  return (
    <section className="relative min-h-screen w-full bg-gradient-to-b from-slate-950 to-black overflow-hidden flex items-center justify-center">
      {/* Particle background */}
      <div className="absolute inset-0">
        {particles.map(particle => (
          <motion.div
            key={particle.id}
            className="absolute w-1 h-1 bg-cyan-500 rounded-full"
            initial={{
              x: `${particle.x}%`,
              y: `${particle.y}%`,
              opacity: 0,
            }}
            animate={{
              y: `-${particle.y + 100}%`,
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Content */}
      <div className="relative z-10 text-center px-4 space-y-8">
        {/* Glitch 404 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
        >
          <GlitchText text="404" />
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            You've Entered the Void
          </h2>
          <p className="text-lg text-slate-400 max-w-lg mx-auto">
            This page doesn't exist in my universe. Let me help you find your way back.
          </p>
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
        >
          <motion.button
            onClick={() => navigate('/')}
            whileHover={{ scale: 1.05, x: -5 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-bold font-mono text-sm uppercase tracking-wide hover:shadow-lg hover:shadow-cyan-500/50 transition-all flex items-center justify-center gap-2 group"
          >
            <Home size={18} />
            Return to Base
          </motion.button>

          <motion.button
            onClick={() => window.history.back()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 rounded-lg border-2 border-cyan-500/50 text-cyan-400 font-bold font-mono text-sm uppercase tracking-wide hover:shadow-lg hover:shadow-cyan-500/30 hover:border-cyan-500 transition-all flex items-center justify-center gap-2"
          >
            Go Back
            <ArrowRight size={18} />
          </motion.button>
        </motion.div>

        {/* Easter egg hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-xs text-slate-500 font-mono tracking-widest"
        >
          [404] PAGE_NOT_FOUND | Type 'sudo' for secret access...
        </motion.p>
      </div>
    </section>
  )
}
