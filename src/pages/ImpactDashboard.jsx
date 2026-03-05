import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Star,
  Users,
  Code2,
  Brain,
  Trophy,
  GitBranch,
  Zap,
  TrendingUp,
} from 'lucide-react'
import useInView from '../hooks/useInView'

// ── Count-up hook ─────────────────────────────────────────────────────────────
function useCountUp(target, duration = 2000, isActive = false) {
  const [count, setCount] = useState(0)
  const rafRef = useRef(null)
  const startTimeRef = useRef(null)
  const hasStarted = useRef(false)

  useEffect(() => {
    if (!isActive || hasStarted.current) return
    hasStarted.current = true

    const animate = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp
      const elapsed = timestamp - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [isActive, target, duration])

  return count
}

// ── Metric definitions ────────────────────────────────────────────────────────
const METRICS = [
  {
    icon: Star,
    label: 'GitHub Stars',
    value: 47,
    suffix: '+',
    description: 'Stars earned across all public repos',
    color: 'from-yellow-400 to-orange-500',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/20',
    iconColor: 'text-yellow-400',
    duration: 1800,
  },
  {
    icon: Users,
    label: 'Users Reached',
    value: 5000,
    suffix: '+',
    description: 'People who have used my applications',
    color: 'from-cyan-400 to-blue-500',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    iconColor: 'text-cyan-400',
    duration: 2200,
  },
  {
    icon: Code2,
    label: 'Lines of Code',
    value: 120000,
    suffix: '+',
    description: 'Estimated lines written across all projects',
    color: 'from-violet-400 to-purple-600',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    iconColor: 'text-violet-400',
    duration: 2500,
  },
  {
    icon: Brain,
    label: 'LeetCode Problems',
    value: 200,
    suffix: '+',
    description: 'Algorithmic problems solved on LeetCode',
    color: 'from-green-400 to-emerald-500',
    bg: 'bg-green-500/10',
    border: 'border-green-500/20',
    iconColor: 'text-green-400',
    duration: 1600,
  },
  {
    icon: Trophy,
    label: 'Hackathons',
    value: 6,
    suffix: '',
    description: 'Hackathons participated in & shipped projects',
    color: 'from-pink-400 to-rose-500',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
    iconColor: 'text-pink-400',
    duration: 1200,
  },
  {
    icon: GitBranch,
    label: 'Commits This Year',
    value: 830,
    suffix: '+',
    description: 'Git commits pushed in the last 12 months',
    color: 'from-indigo-400 to-blue-600',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    iconColor: 'text-indigo-400',
    duration: 2000,
  },
]

// ── Format large numbers with commas ─────────────────────────────────────────
function formatNumber(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
  if (n >= 1_000) return n.toLocaleString()
  return String(n)
}

// ── Individual metric card ────────────────────────────────────────────────────
function MetricCard({ metric, index, isVisible }) {
  const count = useCountUp(metric.value, metric.duration, isVisible)
  const { icon: Icon, label, suffix, description, color, bg, border, iconColor } = metric

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={isVisible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl border ${border} ${bg}
        backdrop-blur-sm p-6 flex flex-col gap-4 group
        hover:scale-105 transition-transform duration-300`}
    >
      {/* Gradient glow orb */}
      <div
        className={`absolute -top-6 -right-6 w-28 h-28 rounded-full bg-gradient-to-br ${color}
          opacity-10 blur-2xl group-hover:opacity-20 transition-opacity duration-500`}
      />

      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl ${bg} border ${border} flex items-center justify-center`}>
        <Icon size={24} className={iconColor} strokeWidth={1.75} />
      </div>

      {/* Count */}
      <div className="flex items-end gap-1">
        <span
          className={`text-5xl font-black leading-none bg-gradient-to-r ${color}
            bg-clip-text text-transparent tabular-nums`}
        >
          {formatNumber(count)}
        </span>
        {suffix && (
          <span className={`text-3xl font-black leading-none mb-0.5 bg-gradient-to-r ${color} bg-clip-text text-transparent`}>
            {suffix}
          </span>
        )}
      </div>

      {/* Label + Description */}
      <div>
        <p className="text-base font-bold text-[var(--text-primary)]">{label}</p>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5 leading-relaxed">{description}</p>
      </div>
    </motion.div>
  )
}

// ── Section header badge ──────────────────────────────────────────────────────
function SectionBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
        border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10
        text-[var(--accent-primary)] text-sm font-semibold mb-4"
    >
      <TrendingUp size={14} />
      Measurable Impact
    </motion.div>
  )
}

// ── Main section ──────────────────────────────────────────────────────────────
export default function ImpactDashboard() {
  const [sectionRef, isVisible] = useInView({ threshold: 0.1 })

  return (
    <section
      id="impact"
      ref={sectionRef}
      className="relative py-24 overflow-hidden bg-[var(--bg-primary)]"
    >
      {/* Background decoration */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px]
          bg-gradient-to-b from-[var(--accent-primary)]/6 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px]
          bg-gradient-to-tl from-violet-500/5 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-14">
          <SectionBadge />
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl font-black text-[var(--text-primary)] leading-tight"
          >
            Impact by the{' '}
            <span className="text-gradient">Numbers</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={isVisible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-4 text-lg text-[var(--text-secondary)] max-w-xl mx-auto"
          >
            Real metrics from shipped projects, open-source contributions, and
            continuous learning.
          </motion.p>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {METRICS.map((metric, index) => (
            <MetricCard
              key={metric.label}
              metric={metric}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </div>

        {/* Bottom CTA strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm">
            <Zap size={16} className="text-[var(--accent-primary)]" />
            <span>These numbers grow every day — check back soon!</span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
