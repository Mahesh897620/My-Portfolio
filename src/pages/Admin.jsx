import { useState, useMemo, useCallback, useEffect } from 'react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend,
} from 'recharts'
import {
  FaLock, FaEye, FaRobot, FaFileDownload,
  FaEnvelope, FaMousePointer, FaTrash, FaSync,
  FaChartBar, FaSignOutAlt, FaShieldAlt,
} from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import { getStoredEvents, clearStoredEvents, trackPageView } from '../lib/analytics'

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────
const SESSION_KEY      = 'admin_unlocked'
const CHART_COLORS     = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#8b5cf6']
const EVENT_LABELS     = {
  page_view:        'Page Views',
  project_click:    'Project Clicks',
  section_view:     'Section Views',
  resume_download:  'Resume Downloads',
  contact_submit:   'Contact Submits',
  chatbot_message:  'Chatbot Messages',
}

// ─────────────────────────────────────────────────────────────────────────────
// Data processing helpers
// ─────────────────────────────────────────────────────────────────────────────
function processEvents(events) {
  const now    = Date.now()
  const day    = 86_400_000
  const hour   = 3_600_000

  // ── Stat totals ────────────────────────────────────────────────────────────
  const totals = {
    page_view:       0,
    project_click:   0,
    section_view:    0,
    resume_download: 0,
    contact_submit:  0,
    chatbot_message: 0,
    total:           events.length,
  }
  for (const ev of events) {
    if (totals[ev.name] !== undefined) totals[ev.name]++
  }

  // ── Page views over the last 7 days — grouped by day ──────────────────────
  const pvByDay = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * day)
    pvByDay[`${d.getMonth() + 1}/${d.getDate()}`] = 0
  }
  for (const ev of events) {
    if (ev.name !== 'page_view') continue
    if (now - ev.ts > 7 * day) continue
    const d   = new Date(ev.ts)
    const key = `${d.getMonth() + 1}/${d.getDate()}`
    if (key in pvByDay) pvByDay[key]++
  }
  const pageViewsChartData = Object.entries(pvByDay).map(([date, views]) => ({ date, views }))

  // ── Page views last 24 h — grouped by hour ────────────────────────────────
  const pvByHour = {}
  for (let i = 23; i >= 0; i--) {
    const h   = new Date(now - i * hour)
    const key = `${h.getHours()}:00`
    pvByHour[key] = 0
  }
  for (const ev of events) {
    if (ev.name !== 'page_view') continue
    if (now - ev.ts > 24 * hour) continue
    const h   = new Date(ev.ts)
    const key = `${h.getHours()}:00`
    if (key in pvByHour) pvByHour[key]++
  }
  const pageViewsHourData = Object.entries(pvByHour).map(([hour, views]) => ({ hour, views }))

  // ── Event type breakdown ───────────────────────────────────────────────────
  const evCounts = {}
  for (const ev of events) {
    evCounts[ev.name] = (evCounts[ev.name] || 0) + 1
  }
  const eventBreakdown = Object.entries(evCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name: EVENT_LABELS[name] || name, value }))

  // ── Project clicks ─────────────────────────────────────────────────────────
  const projCounts = {}
  for (const ev of events) {
    if (ev.name !== 'project_click') continue
    const n = ev.params?.project_name || 'Unknown'
    projCounts[n] = (projCounts[n] || 0) + 1
  }
  const projectClicks = Object.entries(projCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([name, clicks]) => ({ name: name.length > 18 ? name.slice(0, 16) + '…' : name, clicks }))

  // ── Section views ──────────────────────────────────────────────────────────
  const secCounts = {}
  for (const ev of events) {
    if (ev.name !== 'section_view') continue
    const s = ev.params?.section || 'unknown'
    secCounts[s] = (secCounts[s] || 0) + 1
  }
  const sectionViews = Object.entries(secCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([section, views]) => ({ section, views }))

  // ── Recent events ──────────────────────────────────────────────────────────
  const recent = [...events].reverse().slice(0, 50).map((ev) => ({
    ...ev,
    label: EVENT_LABELS[ev.name] || ev.name,
    time:  new Date(ev.ts).toLocaleString(),
  }))

  return { totals, pageViewsChartData, pageViewsHourData, eventBreakdown, projectClicks, sectionViews, recent }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className={`rounded-xl border p-4 flex items-start gap-4 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700`}>
      <div className={`p-2.5 rounded-lg ${color} bg-opacity-15 dark:bg-opacity-25`}>
        <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900 dark:text-white">{value.toLocaleString()}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

const TOOLTIP_STYLE = {
  contentStyle: {
    background: '#1e293b',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: '10px',
    color: '#f1f5f9',
    fontSize: '13px',
  },
}

function SectionHeading({ children }) {
  return (
    <h2 className="text-sm font-bold uppercase tracking-widest text-indigo-400 mb-3 flex items-center gap-2">
      <FaChartBar className="w-3.5 h-3.5" />
      {children}
    </h2>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Password gate
// ─────────────────────────────────────────────────────────────────────────────
function PasswordGate({ onUnlock }) {
  const [pw,    setPw]    = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const expected = import.meta.env.VITE_ADMIN_PASSWORD

  const attempt = useCallback((e) => {
    e.preventDefault()
    if (!expected) {
      // No password configured — allow anyone in dev mode
      onUnlock()
      return
    }
    if (pw === expected) {
      sessionStorage.setItem(SESSION_KEY, '1')
      onUnlock()
    } else {
      setError('Incorrect password — try again.')
      setShake(true)
      setTimeout(() => setShake(false), 600)
      setPw('')
    }
  }, [pw, expected, onUnlock])

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className={`w-full max-w-sm bg-slate-900 border border-slate-700 rounded-2xl p-8 shadow-2xl transition-transform ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
        <div className="flex flex-col items-center mb-8">
          <div className="p-4 rounded-2xl bg-indigo-500/15 mb-4">
            <FaShieldAlt className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1 text-center">
            Portfolio analytics — private area
          </p>
          {!expected && (
            <p className="mt-3 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/25 rounded-lg px-3 py-2 text-center">
              ⚠ No VITE_ADMIN_PASSWORD set — click enter to access in dev mode.
            </p>
          )}
        </div>
        <form onSubmit={attempt} className="space-y-4">
          <div>
            <label htmlFor="admin-pw" className="block text-xs font-medium text-slate-400 mb-1.5">
              Password
            </label>
            <div className="relative">
              <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
              <input
                id="admin-pw"
                type="password"
                value={pw}
                onChange={(e) => { setPw(e.target.value); setError('') }}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-slate-800 border border-slate-600
                           text-white placeholder-slate-500 text-sm
                           focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="Enter admin password"
                autoFocus
              />
            </div>
            {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500
                       text-white font-semibold text-sm transition-colors"
          >
            Unlock Dashboard
          </button>
        </form>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Admin Dashboard
// ─────────────────────────────────────────────────────────────────────────────
function Dashboard({ onLock }) {
  const [events,    setEvents]    = useState(() => getStoredEvents())
  const [pvRange,   setPvRange]   = useState('7d')   // '7d' | '24h'
  const [refreshed, setRefreshed] = useState(false)

  const data = useMemo(() => processEvents(events), [events])

  const refresh = useCallback(() => {
    setEvents(getStoredEvents())
    setRefreshed(true)
    setTimeout(() => setRefreshed(false), 1200)
  }, [])

  const handleClear = useCallback(() => {
    if (!window.confirm('Clear all stored analytics data? This cannot be undone.')) return
    clearStoredEvents()
    setEvents([])
  }, [])

  const pvData = pvRange === '7d' ? data.pageViewsChartData : data.pageViewsHourData
  const pvKey  = pvRange === '7d' ? 'date' : 'hour'

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Header ── */}
      <header className="sticky top-0 z-50 backdrop-blur border-b border-slate-800 bg-slate-950/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-indigo-500/15">
              <HiSparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <span className="font-bold text-sm text-white">Analytics Dashboard</span>
            <span className="hidden sm:inline text-xs text-slate-500 ml-1">
              — {data.totals.total.toLocaleString()} events stored locally
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refresh}
              title="Refresh data"
              className={`p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ${refreshed ? 'text-green-400' : ''}`}
            >
              <FaSync className={`w-3.5 h-3.5 ${refreshed ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleClear}
              title="Clear all data"
              className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            >
              <FaTrash className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onLock}
              title="Lock dashboard"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <FaSignOutAlt className="w-3 h-3" /> Lock
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Note about GA4 ── */}
        {import.meta.env.VITE_GA_ID ? (
          <div className="text-xs text-green-400 bg-green-400/10 border border-green-400/20 rounded-lg px-4 py-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            GA4 active — Measurement ID: <strong>{import.meta.env.VITE_GA_ID}</strong>.
            Full event data lives in Google Analytics console.
            Charts below are from local browser storage.
          </div>
        ) : (
          <div className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/25 rounded-lg px-4 py-2 flex items-center gap-2">
            <span>⚠</span>
            <span><strong>VITE_GA_ID</strong> not set — GA4 events are not being sent to Google. Charts show local browser storage only.</span>
          </div>
        )}

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard icon={FaEye}          label="Page Views"        value={data.totals.page_view}       color="bg-indigo-500" />
          <StatCard icon={FaMousePointer} label="Project Clicks"    value={data.totals.project_click}   color="bg-blue-500"   />
          <StatCard icon={FaEye}          label="Section Views"     value={data.totals.section_view}    color="bg-teal-500"   />
          <StatCard icon={FaRobot}        label="Chatbot Messages"  value={data.totals.chatbot_message} color="bg-violet-500" />
          <StatCard icon={FaFileDownload} label="Resume Downloads"  value={data.totals.resume_download} color="bg-amber-500"  />
          <StatCard icon={FaEnvelope}     label="Contact Submits"   value={data.totals.contact_submit}  color="bg-rose-500"   />
        </div>

        {/* ── Page views over time ── */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <SectionHeading>Page Views Over Time</SectionHeading>
            <div className="flex gap-1">
              {['7d', '24h'].map((r) => (
                <button
                  key={r}
                  onClick={() => setPvRange(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                    pvRange === r
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {r === '7d' ? 'Last 7 Days' : 'Last 24 Hours'}
                </button>
              ))}
            </div>
          </div>
          {pvData.every((d) => (d.views || 0) === 0) ? (
            <EmptyState />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={pvData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey={pvKey} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#6366f1' }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ── 2-column row: event breakdown + project clicks ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Event type breakdown — pie */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <SectionHeading>Event Type Breakdown</SectionHeading>
            {data.eventBreakdown.length === 0 ? <EmptyState /> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={data.eventBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    outerRadius={80}
                    innerRadius={48}
                    paddingAngle={3}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {data.eventBreakdown.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip {...TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Project clicks — horizontal bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <SectionHeading>Top Project Clicks</SectionHeading>
            {data.projectClicks.length === 0 ? <EmptyState /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={data.projectClicks}
                  layout="vertical"
                  margin={{ top: 0, right: 8, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                  <Tooltip {...TOOLTIP_STYLE} />
                  <Bar dataKey="clicks" radius={[0, 4, 4, 0]}>
                    {data.projectClicks.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* ── Section scroll depth ── */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <SectionHeading>Section Scroll Depth (Views per Section)</SectionHeading>
          {data.sectionViews.length === 0 ? <EmptyState /> : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.sectionViews} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="section" tick={{ fontSize: 11, fill: '#94a3b8', textTransform: 'capitalize' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
                <Tooltip {...TOOLTIP_STYLE} />
                <Bar dataKey="views" radius={[4, 4, 0, 0]}>
                  {data.sectionViews.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ── Recent events log ── */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <SectionHeading>Recent Events (Last 50)</SectionHeading>
          {data.recent.length === 0 ? <EmptyState /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-left text-slate-500">
                    <th className="pb-2 pr-4 font-medium">Event</th>
                    <th className="pb-2 pr-4 font-medium">Details</th>
                    <th className="pb-2 font-medium whitespace-nowrap">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data.recent.map((ev, i) => (
                    <tr key={i} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2 pr-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium
                          ${ev.name === 'page_view'       ? 'bg-indigo-500/20 text-indigo-300' : ''}
                          ${ev.name === 'project_click'   ? 'bg-blue-500/20 text-blue-300'    : ''}
                          ${ev.name === 'section_view'    ? 'bg-teal-500/20 text-teal-300'    : ''}
                          ${ev.name === 'chatbot_message' ? 'bg-violet-500/20 text-violet-300': ''}
                          ${ev.name === 'resume_download' ? 'bg-amber-500/20 text-amber-300'  : ''}
                          ${ev.name === 'contact_submit'  ? 'bg-rose-500/20 text-rose-300'    : ''}
                        `}>
                          {ev.label}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-slate-400 max-w-[220px] truncate">
                        {Object.entries(ev.params || {})
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' · ') || '—'}
                      </td>
                      <td className="py-2 text-slate-500 whitespace-nowrap">{ev.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-600 pb-4">
          Data stored in browser localStorage · Resets if cache is cleared · Complement with Google Analytics console for persistent reporting
        </p>
      </main>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="h-24 flex items-center justify-center text-slate-600 text-sm">
      No data yet — interact with the portfolio to generate events.
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Page root — handles auth state
// ─────────────────────────────────────────────────────────────────────────────
export default function Admin() {
  const [unlocked, setUnlocked] = useState(() =>
    sessionStorage.getItem(SESSION_KEY) === '1',
  )

  // Track that someone visited the admin page
  useEffect(() => {
    trackPageView('/admin', 'Admin Dashboard')
  }, [])

  const lock = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY)
    setUnlocked(false)
  }, [])

  if (!unlocked) {
    return <PasswordGate onUnlock={() => setUnlocked(true)} />
  }

  return <Dashboard onLock={lock} />
}
