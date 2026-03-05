import { useEffect, useState, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaTimes, FaCheckCircle, FaExclamationTriangle, FaTimesCircle,
  FaLightbulb, FaCopy, FaCheck, FaRedo, FaKey, FaBriefcase,
  FaChartBar, FaEnvelope, FaTools,
} from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const scoreConfig = (score) => {
  if (score >= 80) return { label: 'Excellent Match', color: 'text-emerald-500', bg: 'bg-emerald-500', ring: 'ring-emerald-500/30', bar: 'from-emerald-400 to-emerald-500' }
  if (score >= 65) return { label: 'Strong Match',    color: 'text-blue-500',    bg: 'bg-blue-500',    ring: 'ring-blue-500/30',    bar: 'from-blue-400 to-blue-500'    }
  if (score >= 50) return { label: 'Good Match',      color: 'text-amber-500',   bg: 'bg-amber-500',   ring: 'ring-amber-500/30',   bar: 'from-amber-400 to-amber-500'   }
  if (score >= 35) return { label: 'Partial Match',   color: 'text-orange-500',  bg: 'bg-orange-500',  ring: 'ring-orange-500/30',  bar: 'from-orange-400 to-orange-500'  }
  return            { label: 'Low Match',       color: 'text-red-500',     bg: 'bg-red-500',     ring: 'ring-red-500/30',     bar: 'from-red-400 to-red-500'         }
}

// Animated circular progress ring
function ScoreRing({ score }) {
  const cfg      = scoreConfig(score)
  const r        = 52
  const circ     = 2 * Math.PI * r
  const offset   = circ - (score / 100) * circ

  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      <svg className="absolute inset-0 -rotate-90" width="144" height="144">
        {/* Track */}
        <circle cx="72" cy="72" r={r} fill="none" strokeWidth="10"
          className="stroke-slate-200 dark:stroke-slate-700" />
        {/* Progress */}
        <motion.circle
          cx="72" cy="72" r={r} fill="none" strokeWidth="10"
          strokeLinecap="round"
          style={{ stroke: `url(#scoreGrad)` }}
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={score >= 80 ? '#34d399' : score >= 65 ? '#60a5fa' : score >= 50 ? '#fbbf24' : score >= 35 ? '#fb923c' : '#f87171'} />
            <stop offset="100%" stopColor={score >= 80 ? '#10b981' : score >= 65 ? '#3b82f6' : score >= 50 ? '#f59e0b' : score >= 35 ? '#ea580c' : '#ef4444'} />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-center z-10">
        <motion.div
          className={`text-3xl font-black ${cfg.color}`}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
        >
          {score}%
        </motion.div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">Match</div>
      </div>
    </div>
  )
}

// Animated progress bar
function ProgressBar({ label, pct, delay = 0, color = 'from-blue-400 to-blue-500' }) {
  return (
    <div>
      <div className="flex justify-between text-xs font-medium mb-1">
        <span className="text-slate-700 dark:text-slate-300">{label}</span>
        <span className="text-slate-500 dark:text-slate-400">{pct}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut', delay }}
        />
      </div>
    </div>
  )
}

// Skill chip
function SkillChip({ label, variant = 'match' }) {
  const styles = {
    match:   'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
    partial: 'bg-amber-100  dark:bg-amber-900/30  text-amber-700  dark:text-amber-300  border border-amber-200  dark:border-amber-800',
    missing: 'bg-red-100    dark:bg-red-900/30    text-red-700    dark:text-red-300    border border-red-200    dark:border-red-800',
  }
  const icons = {
    match:   <FaCheckCircle size={11} />,
    partial: <FaExclamationTriangle size={10} />,
    missing: <FaTimesCircle size={11} />,
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${styles[variant]}`}>
      {icons[variant]} {label}
    </span>
  )
}

// Copy button (stateful)
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el)
      el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                  transition-all duration-200
                  ${copied
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
    >
      {copied ? <><FaCheck size={11} /> Copied!</> : <><FaCopy size={11} /> Copy</>}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Tab content panels
// ---------------------------------------------------------------------------
const TABS = [
  { id: 'overview',     label: 'Overview',     icon: FaChartBar   },
  { id: 'skills',       label: 'Skills',       icon: FaTools      },
  { id: 'suggestions',  label: 'Suggestions',  icon: FaLightbulb  },
  { id: 'cover-letter', label: 'Cover Letter', icon: FaEnvelope   },
]

function OverviewPanel({ result }) {
  const cfg = scoreConfig(result.matchScore)
  return (
    <div className="space-y-6">
      {/* Score + summary */}
      <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-2xl
                      bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <ScoreRing score={result.matchScore} />
        <div className="flex-1 text-center sm:text-left">
          <div className={`text-lg font-bold mb-1 ${cfg.color}`}>{result.matchLevel}</div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{result.summary}</p>
        </div>
      </div>

      {/* Key strengths */}
      {result.strengths?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
            <FaCheckCircle className="text-emerald-500" /> Key Strengths
          </h4>
          <ul className="space-y-2">
            {result.strengths.map((s, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
              >
                <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/40
                                 text-emerald-600 dark:text-emerald-400 flex-shrink-0
                                 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                {s}
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick skill counts */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Matching',       count: result.matchingSkills?.length  ?? 0, color: 'emerald' },
          { label: 'Partial',        count: result.partialMatches?.length  ?? 0, color: 'amber'   },
          { label: 'Missing',        count: result.missingSkills?.length   ?? 0, color: 'red'     },
        ].map(({ label, count, color }) => (
          <div key={label}
            className={`text-center p-3 rounded-xl border
                        bg-${color}-50   dark:bg-${color}-900/20
                        border-${color}-200 dark:border-${color}-800`}>
            <div className={`text-2xl font-black text-${color}-600 dark:text-${color}-400`}>{count}</div>
            <div className={`text-xs font-semibold text-${color}-600 dark:text-${color}-400 mt-0.5`}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function SkillsPanel({ result }) {
  const matchPct   = result.matchingSkills?.length ?? 0
  const partialPct = result.partialMatches?.length ?? 0
  const missPct    = result.missingSkills?.length  ?? 0
  const total      = matchPct + partialPct + missPct || 1

  return (
    <div className="space-y-6">
      {/* Progress bars */}
      <div className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <ProgressBar label="Matching Skills"  pct={Math.round((matchPct   / total) * 100)} delay={0.0} color="from-emerald-400 to-emerald-500" />
        <ProgressBar label="Partial Matches"  pct={Math.round((partialPct / total) * 100)} delay={0.1} color="from-amber-400 to-amber-500" />
        <ProgressBar label="Missing Skills"   pct={Math.round((missPct    / total) * 100)} delay={0.2} color="from-red-400 to-red-500" />
      </div>

      {/* Matching */}
      {result.matchingSkills?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2.5 flex items-center gap-2">
            <FaCheckCircle className="text-emerald-500" /> You Have These
          </h4>
          <div className="flex flex-wrap gap-2">
            {result.matchingSkills.map((s) => <SkillChip key={s} label={s} variant="match" />)}
          </div>
        </div>
      )}

      {/* Partial */}
      {result.partialMatches?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2.5 flex items-center gap-2">
            <FaExclamationTriangle className="text-amber-500" /> Partial Matches
          </h4>
          <div className="space-y-2">
            {result.partialMatches.map(({ skill, note }) => (
              <div key={skill} className="flex items-start gap-2.5">
                <SkillChip label={skill} variant="partial" />
                {note && <span className="text-xs text-slate-500 dark:text-slate-400 pt-1">{note}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Missing */}
      {result.missingSkills?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-2.5 flex items-center gap-2">
            <FaTimesCircle className="text-red-500" /> Skills to Develop
          </h4>
          <div className="flex flex-wrap gap-2">
            {result.missingSkills.map((s) => <SkillChip key={s} label={s} variant="missing" />)}
          </div>
        </div>
      )}
    </div>
  )
}

function SuggestionsPanel({ result }) {
  return (
    <div className="space-y-3">
      {result.suggestions?.map(({ area, action }, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="flex gap-3 p-4 rounded-xl border
                     bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
        >
          <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center
                          bg-gradient-to-br from-violet-500 to-primary-500 text-white text-sm font-bold">
            {i + 1}
          </div>
          <div>
            <div className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-0.5">{area}</div>
            <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{action}</div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function CoverLetterPanel({ result }) {
  const paragraphs = result.coverLetter?.split(/\n\n+/) ?? []
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">Personalized Cover Letter</h4>
        <CopyButton text={result.coverLetter ?? ''} />
      </div>
      <div className="p-5 rounded-2xl border bg-white dark:bg-slate-900
                      border-slate-200 dark:border-slate-700 space-y-3">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-sm text-slate-700 dark:text-slate-300 leading-7">{p.trim()}</p>
        ))}
      </div>
      <p className="text-xs text-slate-400 dark:text-slate-500 text-center">
        ✨ Generated by Claude AI — review and personalize before sending
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Loading skeleton
// ---------------------------------------------------------------------------
function LoadingState({ streamText }) {
  return (
    <div className="space-y-5 p-2">
      {/* Pulsing header */}
      <div className="flex flex-col items-center gap-3 py-4">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-primary-500
                        flex items-center justify-center animate-pulse">
          <HiSparkles size={28} className="text-white" />
        </div>
        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
          Analyzing your profile against the job description…
        </div>
      </div>

      {/* Live stream preview */}
      {streamText && (
        <div className="rounded-xl bg-slate-900 dark:bg-slate-950 p-4 font-mono text-xs
                        text-emerald-400 leading-relaxed max-h-40 overflow-hidden relative">
          <div className="line-clamp-6">{streamText}</div>
          <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t
                          from-slate-900 dark:from-slate-950 to-transparent pointer-events-none" />
        </div>
      )}

      {/* Skeleton cards */}
      <div className="space-y-3">
        {[90, 70, 55, 80].map((w, i) => (
          <div key={i} className="h-4 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse"
            style={{ width: `${w}%` }} />
        ))}
      </div>
    </div>
  )
}

// No API key state
function NoKeyState({ onClose }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30
                      flex items-center justify-center text-amber-500">
        <FaKey size={28} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Anthropic API Key Required</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        Add your Anthropic API key to unlock AI-powered resume analysis.
      </p>
      <div className="w-full rounded-xl bg-slate-900 dark:bg-slate-950 p-4 text-left font-mono text-xs">
        <div className="text-slate-500"># .env (project root)</div>
        <div className="text-emerald-400 mt-1">VITE_ANTHROPIC_API_KEY=<span className="text-amber-400">your_key_here</span></div>
      </div>
      <a
        href="https://console.anthropic.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold
                   bg-gradient-to-r from-violet-600 to-primary-500 text-white
                   hover:from-violet-700 hover:to-primary-600 transition-all"
      >
        Get Free API Key →
      </a>
      <button onClick={onClose}
        className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
        Close
      </button>
    </div>
  )
}

// Error state
function ErrorState({ message, onRetry, onClose }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30
                      flex items-center justify-center text-red-500">
        <FaTimesCircle size={28} />
      </div>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Analysis Failed</h3>
      <p className="text-sm text-red-500 dark:text-red-400 max-w-sm">{message}</p>
      <div className="flex gap-3">
        <button onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold
                     bg-gradient-to-r from-violet-600 to-primary-500 text-white
                     hover:from-violet-700 hover:to-primary-600 transition-all">
          <FaRedo size={12} /> Try Again
        </button>
        <button onClick={onClose}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold
                     bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300
                     hover:bg-slate-200 dark:hover:bg-slate-600 transition-all">
          Close
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main modal
// ---------------------------------------------------------------------------
export default function ResumeAnalyzerModal({ isOpen, jobDescription, analyzer, onClose, onRetry }) {
  const [activeTab, setActiveTab] = useState('overview')
  const scrollRef = useRef(null)

  // Body scroll lock + Escape key
  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handler)
    }
  }, [isOpen, onClose])

  // Reset tab when new analysis starts
  useEffect(() => {
    if (analyzer.status === 'loading') setActiveTab('overview')
  }, [analyzer.status])

  // Scroll to top when tab changes
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeTab])

  const scoreConf = analyzer.result ? scoreConfig(analyzer.result.matchScore) : null

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="panel"
            className="fixed inset-0 z-[901] flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full sm:max-w-2xl max-h-[92dvh] flex flex-col
                         bg-white dark:bg-slate-900
                         rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
              initial={{ y: 60, scale: 0.97 }}
              animate={{ y: 0,  scale: 1 }}
              exit={{   y: 60, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Gradient top accent */}
              <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 via-primary-500 to-cyan-500" />

              {/* Mobile drag handle */}
              <div className="sm:hidden flex justify-center pt-2 pb-0">
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
              </div>

              {/* Header */}
              <div className="flex items-start gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center
                                bg-gradient-to-br from-violet-600 to-primary-500 text-white shadow-lg shadow-violet-500/30">
                  <FaBriefcase size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-black text-slate-900 dark:text-slate-100">
                      AI Resume Analysis
                    </h2>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs
                                     font-bold bg-violet-100 dark:bg-violet-900/40
                                     text-violet-700 dark:text-violet-300">
                      <HiSparkles size={10} /> Powered by Claude
                    </span>
                    {scoreConf && analyzer.status === 'done' && (
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold
                                       ${scoreConf.color} bg-slate-100 dark:bg-slate-800`}>
                        {analyzer.result.matchScore}% {scoreConf.label}
                      </span>
                    )}
                  </div>
                  {jobDescription && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                      {jobDescription.slice(0, 80)}…
                    </p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                             bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400
                             hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <FaTimes size={13} />
                </button>
              </div>

              {/* Tabs (only when done) */}
              {analyzer.status === 'done' && (
                <div className="flex border-b border-slate-200 dark:border-slate-700 flex-shrink-0 overflow-x-auto">
                  {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => setActiveTab(id)}
                      className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold
                                  whitespace-nowrap border-b-2 transition-colors
                                  ${activeTab === id
                                    ? 'border-violet-500 text-violet-600 dark:text-violet-400'
                                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                  }`}
                    >
                      <Icon size={11} /> {label}
                    </button>
                  ))}
                </div>
              )}

              {/* Scrollable body */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-5">
                {analyzer.status === 'no-key' && (
                  <NoKeyState onClose={onClose} />
                )}
                {analyzer.status === 'loading' && (
                  <LoadingState streamText={analyzer.streamText} />
                )}
                {analyzer.status === 'error' && (
                  <ErrorState message={analyzer.errorMsg} onClose={onClose} onRetry={onRetry} />
                )}
                {analyzer.status === 'done' && analyzer.result && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{   opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      {activeTab === 'overview'     && <OverviewPanel    result={analyzer.result} />}
                      {activeTab === 'skills'       && <SkillsPanel      result={analyzer.result} />}
                      {activeTab === 'suggestions'  && <SuggestionsPanel result={analyzer.result} />}
                      {activeTab === 'cover-letter' && <CoverLetterPanel result={analyzer.result} />}
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )

  return createPortal(modalContent, document.body)
}
