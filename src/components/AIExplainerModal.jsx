/**
 * AIExplainerModal
 *
 * Full-screen frosted-glass modal that streams a Claude-powered
 * project explanation in real time and renders it as four animated
 * section cards once complete.
 *
 * Props:
 *   project   — project object from data.js
 *   explainer — object returned by useGeminiExplainer() (Claude-powered)
 *   onClose   — () => void
 */
import { useEffect, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FaTimes, FaCopy, FaRedo, FaCheckCircle, FaKey, FaExternalLinkAlt } from 'react-icons/fa'
import { SECTION_KEYS, SECTION_META } from '../hooks/useGeminiExplainer'

// ── Typing cursor ─────────────────────────────────────────────────────────────
function Cursor() {
  return (
    <motion.span
      animate={{ opacity: [1, 0] }}
      transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
      className="inline-block w-[2px] h-[1.1em] bg-primary-400 align-text-bottom ml-0.5 rounded-full"
    />
  )
}

// ── Shimmer line ──────────────────────────────────────────────────────────────
function ShimmerLine({ w = 'w-full' }) {
  return <div className={`h-3 ${w} rounded-full bg-slate-200 dark:bg-slate-700/60 animate-pulse`} />
}

// ── Parsed section card ───────────────────────────────────────────────────────
function SectionCard({ heading, content, index }) {
  const meta = SECTION_META[heading] ?? SECTION_META['Problem Solved']
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-xl p-4 bg-gradient-to-br ${meta.color} border ${meta.border}`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl" aria-hidden="true">{meta.icon}</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${meta.badge}`}>
          {heading}
        </span>
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
        {content}
      </p>
    </motion.div>
  )
}

// ── Copy-text button with feedback ────────────────────────────────────────────
function CopyButton({ text }) {
  const copied2 = useRef(false)

  const handleCopy = useCallback(async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      copied2.current = true
      // We can't call forceUpdate with this approach; use a workaround
      const btn = document.getElementById('ai-copy-btn')
      if (btn) {
        btn.textContent = '✓ Copied!'
        btn.classList.add('bg-emerald-500')
        btn.classList.remove('bg-slate-100', 'dark:bg-slate-700/60', 'text-slate-600', 'dark:text-slate-300')
        btn.classList.add('text-white')
        setTimeout(() => {
          btn.textContent = '📋 Copy Explanation'
          btn.classList.remove('bg-emerald-500', 'text-white')
          btn.classList.add('bg-slate-100', 'text-slate-600')
        }, 2000)
      }
    } catch { /* clipboard denied */ }
  }, [text])

  return (
    <button
      id="ai-copy-btn"
      onClick={handleCopy}
      title="Copy full explanation"
      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
                 bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300
                 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors duration-200"
    >
      <FaCopy size={11} />
      Copy Explanation
    </button>
  )
}

// ── No API key state ──────────────────────────────────────────────────────────
function NoKeyState() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-5 py-8 text-center"
    >
      <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/30
                      flex items-center justify-center">
        <FaKey size={28} className="text-amber-500" />
      </div>
      <div>
        <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
          Claude API key required
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
          Add your Anthropic API key to enable AI-powered project explanations.
        </p>
      </div>
      <div className="w-full rounded-xl bg-slate-900 dark:bg-slate-950 p-4 text-left font-mono text-sm">
        <p className="text-slate-400 text-xs mb-2 select-none"># .env (project root)</p>
        <p className="text-emerald-400">VITE_ANTHROPIC_API_KEY=<span className="text-amber-300">your_key_here</span></p>
      </div>
      <a
        href="https://aistudio.google.com/app/apikey"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
                   bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/30
                   transition-colors duration-200"
      >
        Get a free API key
        <FaExternalLinkAlt size={11} />
      </a>
    </motion.div>
  )
}

// ── Error state ───────────────────────────────────────────────────────────────
function ErrorState({ message, onRetry }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-4 py-8 text-center"
    >
      <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-2xl">
        ⚠️
      </div>
      <div>
        <p className="font-semibold text-slate-800 dark:text-slate-200 mb-1">Generation failed</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[340px] break-all">
          {message}
        </p>
      </div>
      <button
        onClick={onRetry}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold
                   bg-primary-600 text-white hover:bg-primary-700 transition-colors"
      >
        <FaRedo size={11} /> Try again
      </button>
    </motion.div>
  )
}

// ── Loading / streaming state ─────────────────────────────────────────────────
function LoadingState({ streamText }) {
  const hasText = streamText.length > 0
  return (
    <div className="space-y-5">
      {/* Live streaming text area */}
      <div className="rounded-xl bg-slate-950 dark:bg-black/60 border border-slate-800
                      p-4 min-h-[120px] max-h-64 overflow-y-auto font-mono text-xs
                      text-slate-300 leading-relaxed">
        {/* Toolbar */}
        <div className="flex items-center gap-1.5 mb-3 opacity-60">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
          <span className="ml-2 text-[10px] text-slate-500">claude generating...</span>
        </div>
        {hasText ? (
          <span>
            {streamText}
            <Cursor />
          </span>
        ) : (
          <span className="text-slate-500 flex items-center gap-2">
            <motion.span
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            >
              ▋
            </motion.span>
            Initialising stream…
          </span>
        )}
      </div>

      {/* Skeleton section placeholders */}
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.12 }}
            className="rounded-xl p-4 border border-slate-200 dark:border-slate-700/50
                       bg-slate-50 dark:bg-slate-800/40 space-y-2"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
              <ShimmerLine w="w-28" />
            </div>
            <ShimmerLine w="w-full" />
            <ShimmerLine w="w-5/6" />
            <ShimmerLine w="w-4/5" />
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ── Done state — 4 section cards ──────────────────────────────────────────────
function DoneState({ sections, rawText, project, onRegenerate }) {
  const handleCopyClick = useCallback(async () => {
    if (!rawText) return
    try { await navigator.clipboard.writeText(rawText) } catch { /* denied */ }
  }, [rawText])

  // If sections couldn't be parsed, fall back to raw text
  if (!sections) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border
                        border-slate-200 dark:border-slate-700/50 p-5">
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {rawText}
          </p>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={handleCopyClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                       bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300
                       hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <FaCopy size={10} /> Copy
          </button>
          <button
            onClick={() => onRegenerate(project)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                       text-primary-600 dark:text-primary-400 border border-primary-300
                       dark:border-primary-700/50 hover:bg-primary-50 dark:hover:bg-primary-900/20
                       transition-colors"
          >
            <FaRedo size={10} /> Regenerate
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-3">
      {SECTION_KEYS.map((key, i) => sections[key] && (
        <SectionCard key={key} heading={key} content={sections[key]} index={i} />
      ))}

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2
                      border-t border-slate-200 dark:border-slate-700/50">
        <CopyButton text={rawText} />
        <div className="flex items-center gap-2">
          <button
            onClick={() => onRegenerate(project)}
            title="Generate a new explanation"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold
                       text-primary-600 dark:text-primary-400
                       border border-primary-300 dark:border-primary-700/60
                       hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
          >
            <FaRedo size={10} /> Regenerate
          </button>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[10px]
                           font-semibold bg-gradient-to-r from-blue-600/10 to-violet-600/10
                           dark:from-blue-500/15 dark:to-violet-500/15
                           border border-blue-200/60 dark:border-blue-800/40
                           text-blue-700 dark:text-blue-300">
            <span className="text-sm">✨</span> Powered by Claude
          </span>
        </div>
      </div>
    </div>
  )
}

// ── Main Modal ────────────────────────────────────────────────────────────────
function ModalContent({ project, explainer, onClose }) {
  const { status, streamText, sections, errorMsg, regenerate, explain } = explainer
  const contentRef = useRef(null)

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Auto-scroll streaming area
  useEffect(() => {
    if (status === 'loading' && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight
    }
  }, [streamText, status])

  const title = project?.title ?? 'Project'

  return (
    <div className="fixed inset-0 z-[999] flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* ── Backdrop ── */}
      <motion.div
        key="ai-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
      />

      {/* ── Card ── */}
      <motion.div
        key="ai-card"
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.96 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full sm:max-w-2xl max-h-[95dvh] sm:max-h-[88vh]
                   rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col
                   bg-white dark:bg-slate-900
                   border border-slate-200 dark:border-slate-700/60
                   shadow-2xl shadow-black/30"
      >
        {/* ── Header ── */}
        <div className="flex-shrink-0 px-5 pt-5 pb-4
                        border-b border-slate-200 dark:border-slate-700/50">
          {/* Gradient accent line */}
          <div className="absolute top-0 inset-x-0 h-[3px] rounded-t-2xl
                          bg-gradient-to-r from-primary-500 via-violet-500 to-accent" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {/* AI badge */}
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold
                               px-2.5 py-1 rounded-full mb-2
                               bg-gradient-to-r from-primary-100 to-violet-100
                               dark:from-primary-900/40 dark:to-violet-900/40
                               text-primary-700 dark:text-primary-300
                               border border-primary-200/60 dark:border-primary-700/40">
                ✨ AI Explanation
              </span>
              <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight truncate">
                {title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {project?.tags?.slice(0, 4).join(' · ')}
              </p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center
                         bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400
                         hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors mt-0.5"
            >
              <FaTimes size={13} />
            </button>
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div ref={contentRef} className="flex-1 overflow-y-auto px-5 py-5">
          {status === 'no-key'  && <NoKeyState />}
          {status === 'error'   && (
            <ErrorState
              message={errorMsg}
              onRetry={() => explain(project, true)}
            />
          )}
          {status === 'loading' && <LoadingState streamText={streamText} />}
          {status === 'done'    && (
            <DoneState
              sections={sections}
              rawText={streamText}
              project={project}
              onRegenerate={regenerate}
            />
          )}
        </div>

        {/* ── Mobile drag handle ── */}
        <div className="sm:hidden flex justify-center pb-3 pt-1">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>
      </motion.div>
    </div>
  )
}

// ── Portal wrapper ────────────────────────────────────────────────────────────
export default function AIExplainerModal({ project, explainer, onClose }) {
  return createPortal(
    <AnimatePresence>
      {project && (
        <ModalContent
          key="ai-modal"
          project={project}
          explainer={explainer}
          onClose={onClose}
        />
      )}
    </AnimatePresence>,
    document.body,
  )
}
