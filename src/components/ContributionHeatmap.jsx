/**
 * ContributionHeatmap
 *
 * Renders a 52-week × 7-day GitHub-style contribution grid.
 * • GitHub-palette colour intensity (0→10+ contributions)
 * • Hover tooltip → date + contribution count
 * • Footer stats: total contributions, current streak, longest streak
 * • Month labels on top, weekday labels on left
 * • Horizontally scrollable on narrow screens
 */

import { useMemo, useState, useRef, useCallback } from 'react'
import useContributionData, { buildDayGrid, computeStreaks } from '../hooks/useContributionData'
import { FaFire, FaCalendarAlt, FaSync } from 'react-icons/fa'
import { FaCodeCommit } from 'react-icons/fa6'

const GH_USER = 'Mahesh897620'

const DAYS_SHORT  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

// ── Contribution level → colour ───────────────────────────────────────────────
// Levels: 0 = empty, 1 = 1–3, 2 = 4–6, 3 = 7–9, 4 = 10+
function level(count) {
  if (!count || count === 0) return 0
  if (count <= 3)  return 1
  if (count <= 6)  return 2
  if (count <= 9)  return 3
  return 4
}

// GitHub-faithful palette — light and dark variants
const CELL_COLORS = [
  // level 0 (empty)
  { light: '#ebedf0', dark: '#161b22', label: 'No contributions' },
  // level 1
  { light: '#9be9a8', dark: '#0e4429', label: '1–3 contributions' },
  // level 2
  { light: '#40c463', dark: '#006d32', label: '4–6 contributions' },
  // level 3
  { light: '#30a14e', dark: '#26a641', label: '7–9 contributions' },
  // level 4
  { light: '#216e39', dark: '#39d353', label: '10+ contributions' },
]

function cellColor(count, isDark) {
  const l = level(count)
  return isDark ? CELL_COLORS[l].dark : CELL_COLORS[l].light
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function HeatmapSkeleton() {
  return (
    <div className="animate-pulse space-y-2">
      <div className="flex gap-1">
        {Array.from({ length: 52 }).map((_, w) => (
          <div key={w} className="flex flex-col gap-1">
            {Array.from({ length: 7 }).map((_, d) => (
              <div
                key={d}
                className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-700/60"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stat pill ─────────────────────────────────────────────────────────────────
function StatPill({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-3 px-5 py-3.5 rounded-2xl
                    bg-white dark:bg-slate-800/80
                    border border-slate-200 dark:border-slate-700/60
                    shadow-sm flex-1 min-w-[140px]">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={16} className="text-white" />
      </div>
      <div>
        <p className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums leading-none">
          {value}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{label}</p>
      </div>
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function ContributionHeatmap({ isDark }) {
  const { countMap, loading, error, refresh } = useContributionData(GH_USER)

  // Tooltip state
  const [tooltip,    setTooltip]    = useState(null) // { x, y, date, count }
  const wrapperRef = useRef(null)

  // Build date grid + group into weeks
  const { days, weeks, monthLabels } = useMemo(() => {
    const { days: d } = buildDayGrid()

    // Group into columns of 7
    const ws = []
    for (let i = 0; i < d.length; i += 7) {
      ws.push(d.slice(i, i + 7))
    }

    // Determine where each month label should appear
    // Label goes on the first week that starts in a new month
    const labels = []
    let lastMonth = -1
    ws.forEach((week, wi) => {
      const m = parseInt(week[0].slice(5, 7), 10) - 1
      if (m !== lastMonth) {
        labels.push({ weekIdx: wi, label: MONTHS_SHORT[m] })
        lastMonth = m
      }
    })

    return { days: d, weeks: ws, monthLabels: labels }
  }, [])

  // Derived stats
  const { total, current, longest } = useMemo(() => {
    if (!countMap) return { total: 0, current: 0, longest: 0 }
    const total = days.reduce((s, k) => s + (countMap[k] || 0), 0)
    const { current, longest } = computeStreaks(countMap, days)
    return { total, current, longest }
  }, [countMap, days])

  // ── Tooltip handlers ────────────────────────────────────────────────────────
  const handleCellEnter = useCallback((e, dateKey, count) => {
    const wRect = wrapperRef.current?.getBoundingClientRect()
    const cRect = e.currentTarget.getBoundingClientRect()
    if (!wRect) return
    setTooltip({
      x: cRect.left - wRect.left + cRect.width / 2,
      y: cRect.top  - wRect.top,
      date: dateKey,
      count,
    })
  }, [])

  const handleCellLeave = useCallback(() => setTooltip(null), [])

  // ── Format date for tooltip ─────────────────────────────────────────────────
  function formatDate(key) {
    const d = new Date(key + 'T12:00:00')
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="card p-5 sm:p-7 overflow-hidden">

      {/* Header */}
      <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Contribution Activity
          </h3>
          {!loading && !error && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Last 52 weeks · public events
            </p>
          )}
        </div>
        <button
          onClick={refresh}
          disabled={loading}
          title="Refresh"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                     text-primary-600 dark:text-primary-400
                     border border-primary-300/60 dark:border-primary-700/50
                     hover:bg-primary-50 dark:hover:bg-primary-900/20
                     disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all duration-200"
        >
          <FaSync size={10} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Grid area */}
      {loading && <HeatmapSkeleton />}

      {error && (
        <div className="text-center py-8 text-slate-400 dark:text-slate-500">
          <p className="text-sm">Couldn't load contribution data — API rate-limited?</p>
          <button onClick={refresh} className="mt-2 text-xs text-primary-500 hover:underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && countMap && (
        <div ref={wrapperRef} className="relative">

          {/* Scrollable grid wrapper */}
          <div className="overflow-x-auto pb-2 -mx-1 px-1">
            <div className="inline-flex flex-col gap-0 min-w-max">

              {/* Month labels row */}
              <div className="flex mb-1.5 ml-8">
                {weeks.map((_, wi) => {
                  const ml = monthLabels.find((l) => l.weekIdx === wi)
                  return (
                    <div
                      key={wi}
                      className="text-[9px] font-semibold text-slate-400 dark:text-slate-500"
                      style={{ width: '14px', marginRight: '2px', textAlign: 'left' }}
                    >
                      {ml ? ml.label : ''}
                    </div>
                  )
                })}
              </div>

              {/* Day labels + cell grid */}
              <div className="flex gap-0">

                {/* Weekday labels */}
                <div className="flex flex-col mr-2" style={{ gap: '2px' }}>
                  {DAYS_SHORT.map((d, i) => (
                    <div
                      key={d}
                      className="text-[9px] font-medium text-slate-400 dark:text-slate-500 flex items-center"
                      style={{
                        height: '12px',
                        opacity: i % 2 === 0 ? 1 : 0, // show only Sun, Tue, Thu, Sat
                        userSelect: 'none',
                      }}
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Week columns */}
                {weeks.map((week, wi) => (
                  <div
                    key={wi}
                    className="flex flex-col"
                    style={{ gap: '2px', marginRight: wi < weeks.length - 1 ? '2px' : '0' }}
                  >
                    {week.map((dateKey, di) => {
                      const count = countMap[dateKey] || 0
                      const bg    = cellColor(count, isDark)
                      const isToday = dateKey === new Date().toISOString().slice(0, 10)
                      return (
                        <div
                          key={di}
                          className="rounded-sm cursor-pointer transition-all duration-100 hover:ring-1
                                     hover:ring-slate-400 dark:hover:ring-slate-400 hover:ring-offset-1
                                     dark:hover:ring-offset-slate-900"
                          style={{
                            width: '12px',
                            height: '12px',
                            background: bg,
                            outline: isToday ? '1px solid #6366f1' : 'none',
                            outlineOffset: '1px',
                          }}
                          onMouseEnter={(e) => handleCellEnter(e, dateKey, count)}
                          onMouseLeave={handleCellLeave}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>

              {/* Colour legend row */}
              <div className="flex items-center gap-1.5 mt-3 ml-8">
                <span className="text-[9px] text-slate-400 dark:text-slate-500 mr-0.5">Less</span>
                {CELL_COLORS.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-sm"
                    style={{
                      width: '12px', height: '12px',
                      background: isDark ? c.dark : c.light,
                    }}
                    title={c.label}
                  />
                ))}
                <span className="text-[9px] text-slate-400 dark:text-slate-500 ml-0.5">More</span>
              </div>
            </div>
          </div>

          {/* Tooltip */}
          {tooltip && (
            <div
              className="pointer-events-none absolute z-50 -translate-x-1/2"
              style={{ left: tooltip.x, top: tooltip.y - 60 }}
            >
              <div className="bg-slate-900 dark:bg-slate-700 text-white text-[11px] font-medium
                              px-3 py-1.5 rounded-lg shadow-xl whitespace-nowrap">
                <span className="text-slate-300">
                  {formatDate(tooltip.date)}
                </span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span className="font-bold text-white">
                  {tooltip.count === 0
                    ? 'No contributions'
                    : `${tooltip.count} contribution${tooltip.count !== 1 ? 's' : ''}`}
                </span>
                {/* Arrow */}
                <div className="absolute left-1/2 -translate-x-1/2 top-full
                                border-4 border-transparent border-t-slate-900 dark:border-t-slate-700" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats row */}
      {!loading && !error && countMap && (
        <div className="flex flex-wrap gap-3 mt-6">
          <StatPill
            icon={FaCalendarAlt}
            label="Contributions (visible)"
            value={total.toLocaleString()}
            color="bg-emerald-500"
          />
          <StatPill
            icon={FaFire}
            label="Current Streak"
            value={`${current} day${current !== 1 ? 's' : ''}`}
            color="bg-amber-500"
          />
          <StatPill
            icon={FaCodeCommit}
            label="Longest Streak"
            value={`${longest} day${longest !== 1 ? 's' : ''}`}
            color="bg-primary-500"
          />
        </div>
      )}

      {/* API note */}
      {!loading && !error && (
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-4 leading-relaxed">
          ℹ️ GitHub's public events API returns up to ~300 recent events without authentication.
          Add <code className="font-mono">VITE_GITHUB_TOKEN</code> to <code className="font-mono">.env</code> for full history.
        </p>
      )}
    </div>
  )
}
