/**
 * LanguageDonutChart
 *
 * Recharts-powered donut chart showing most used programming languages
 * computed from a user's public GitHub repositories.
 *
 * Props:
 *   data    — [{ name, count, color, percentage }] (from useGitHubStats)
 *   isDark  — boolean (for theme-aware tooltip styling)
 */
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { motion } from 'framer-motion'

// ── Custom tooltip ────────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, isDark }) {
  if (!active || !payload?.length) return null
  const { name, count, color, percentage } = payload[0].payload
  return (
    <div
      className="rounded-xl px-3.5 py-2.5 text-xs shadow-xl border"
      style={{
        background: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        color: isDark ? '#e2e8f0' : '#1e293b',
      }}
    >
      <div className="flex items-center gap-2 font-semibold mb-1">
        <span
          className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
          style={{ background: color }}
        />
        {name}
      </div>
      <div className="text-slate-400 dark:text-slate-400">
        {count} repo{count !== 1 ? 's' : ''} &middot; {percentage}%
      </div>
    </div>
  )
}

// ── Custom legend item ────────────────────────────────────────────────────────
function CustomLegend({ payload }) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4">
      {payload.map((entry) => (
        <li key={entry.value} className="flex items-center gap-1.5 text-xs">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ background: entry.color }}
          />
          <span className="text-slate-600 dark:text-slate-300 font-medium">
            {entry.value}
          </span>
          <span className="text-slate-400 dark:text-slate-500">
            {entry.payload.percentage}%
          </span>
        </li>
      ))}
    </ul>
  )
}

// ── Shimmer skeleton ──────────────────────────────────────────────────────────
function DonutSkeleton() {
  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="w-48 h-48 rounded-full bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
      <div className="flex flex-wrap justify-center gap-3">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="w-20 h-4 rounded bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
        ))}
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LanguageDonutChart({ data, isDark, loading }) {
  if (loading || !data?.length) return <DonutSkeleton />

  // Centre label text
  const total = data.reduce((n, d) => n + d.count, 0)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -80px 0px' }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="relative"
    >
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={72}
            outerRadius={110}
            paddingAngle={3}
            dataKey="count"
            strokeWidth={0}
            animationBegin={100}
            animationDuration={900}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={<CustomTooltip isDark={isDark} />}
            cursor={false}
          />
          <Legend content={<CustomLegend />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Centre label — absolute over chart */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        style={{ top: 0, bottom: '52px' }}   /* nudge up past legend */
      >
        <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {total}
        </p>
        <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5">
          repos
        </p>
      </div>
    </motion.div>
  )
}
