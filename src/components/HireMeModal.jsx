import { useEffect, useRef, useState, useCallback } from 'react'
import { createPortal }  from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaTimes, FaCopy, FaCheck, FaEnvelope, FaRedo,
  FaKey, FaMagic, FaBuilding, FaBriefcase, FaListUl,
} from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import useHireMePitch from '../hooks/useHireMePitch'
import { personalInfo } from '../constants/data'

// ─────────────────────────────────────────────────────────────────────────────
// Canvas Confetti — pure implementation, no external package
// ─────────────────────────────────────────────────────────────────────────────
const COLORS = [
  '#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa',   // violets
  '#3b82f6', '#60a5fa', '#93c5fd',               // blues
  '#10b981', '#34d399', '#6ee7b7',               // greens
  '#f59e0b', '#fbbf24', '#fcd34d',               // ambers
  '#ef4444', '#f87171', '#fca5a5',               // reds
  '#ec4899', '#f472b6',                          // pinks
]

function launchConfetti(canvasEl) {
  const ctx    = canvasEl.getContext('2d')
  const W      = canvasEl.width  = window.innerWidth
  const H      = canvasEl.height = window.innerHeight
  const pieces = []
  const COUNT  = 160

  for (let i = 0; i < COUNT; i++) {
    pieces.push({
      x:     Math.random() * W,
      y:     -10 - Math.random() * H * 0.5,
      r:     4 + Math.random() * 6,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      vx:    (Math.random() - 0.5) * 4,
      vy:    3 + Math.random() * 5,
      angle: Math.random() * Math.PI * 2,
      spin:  (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      w:     6 + Math.random() * 8,
      h:     4 + Math.random() * 6,
      opacity: 1,
    })
  }

  let rafId
  let startTime = null

  const draw = (ts) => {
    if (!startTime) startTime = ts
    const elapsed = ts - startTime
    ctx.clearRect(0, 0, W, H)

    let alive = 0
    for (const p of pieces) {
      p.x     += p.vx
      p.y     += p.vy
      p.vy    += 0.07          // gravity
      p.angle += p.spin
      p.opacity = Math.max(0, 1 - elapsed / 4500)

      if (p.y > H + 20) continue
      alive++

      ctx.save()
      ctx.globalAlpha = p.opacity
      ctx.translate(p.x, p.y)
      ctx.rotate(p.angle)
      ctx.fillStyle = p.color

      if (p.shape === 'rect') {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      } else {
        ctx.beginPath()
        ctx.arc(0, 0, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    if (alive > 0 && elapsed < 5000) {
      rafId = requestAnimationFrame(draw)
    } else {
      ctx.clearRect(0, 0, W, H)
    }
  }

  rafId = requestAnimationFrame(draw)
  return () => cancelAnimationFrame(rafId)
}

// ─────────────────────────────────────────────────────────────────────────────
// Copy button
// ─────────────────────────────────────────────────────────────────────────────
function CopyButton({ text, className = '' }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text) }
    catch {
      const el = document.createElement('textarea')
      el.value = text
      document.body.appendChild(el); el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }
  return (
    <button
      onClick={copy}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold
                  transition-all duration-200
                  ${copied
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                  } ${className}`}
    >
      {copied ? <><FaCheck size={12}/> Copied!</> : <><FaCopy size={12}/> Copy Pitch</>}
    </button>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Form field
// ─────────────────────────────────────────────────────────────────────────────
function Field({ label, icon: Icon, id, placeholder, value, onChange, multiline = false, required = true }) {
  const cls = `w-full px-4 py-3 rounded-xl text-sm
               bg-slate-50 dark:bg-slate-900/60
               border border-slate-200 dark:border-slate-700
               focus:border-violet-400 dark:focus:border-violet-500
               focus:ring-4 focus:ring-violet-500/10
               text-slate-800 dark:text-slate-200
               placeholder:text-slate-400 dark:placeholder:text-slate-600
               outline-none transition-all duration-200 resize-none`
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-bold
                                     text-slate-600 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
        <Icon size={11} className="text-violet-500" />
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {multiline
        ? <textarea id={id} rows={3} placeholder={placeholder} value={value}
            onChange={(e) => onChange(e.target.value)} className={cls} />
        : <input   id={id} type="text" placeholder={placeholder} value={value}
            onChange={(e) => onChange(e.target.value)} className={cls} />
      }
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// No-key state
// ─────────────────────────────────────────────────────────────────────────────
function NoKeyState({ onClose }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8 px-4 text-center">
      <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-500">
        <FaKey size={26} />
      </div>
      <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">API Key Required</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        Add your Anthropic API key to generate personalized hiring pitches.
      </p>
      <div className="w-full rounded-xl bg-slate-900 p-4 text-left font-mono text-xs">
        <div className="text-slate-500"># .env</div>
        <div className="text-emerald-400 mt-1">VITE_ANTHROPIC_API_KEY=<span className="text-amber-400">your_key</span></div>
      </div>
      <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer"
        className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-violet-600 to-primary-500 text-white hover:from-violet-700 hover:to-primary-600 transition-all">
        Get API Key →
      </a>
      <button onClick={onClose} className="text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">Dismiss</button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main modal
// ─────────────────────────────────────────────────────────────────────────────
export default function HireMeModal({ isOpen, onClose }) {
  const [company,      setCompany]      = useState('')
  const [role,         setRole]         = useState('')
  const [requirements, setRequirements] = useState('')

  const pitcher    = useHireMePitch()
  const canvasRef  = useRef(null)
  const confettiCleanup = useRef(null)
  const scrollRef  = useRef(null)

  // Scroll to pitch when done
  useEffect(() => {
    if (pitcher.status === 'done') {
      setTimeout(() => scrollRef.current?.scrollTo({ top: 9999, behavior: 'smooth' }), 120)
    }
  }, [pitcher.status])

  // Launch confetti when pitch arrives
  useEffect(() => {
    if (pitcher.status === 'done' && canvasRef.current) {
      if (confettiCleanup.current) confettiCleanup.current()
      confettiCleanup.current = launchConfetti(canvasRef.current)
    }
  }, [pitcher.status])

  // Body scroll lock + escape
  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = 'hidden'
    const handler = (e) => { if (e.key === 'Escape') handleClose() }
    window.addEventListener('keydown', handler)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handler)
    }
  }, [isOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = useCallback(() => {
    pitcher.reset()
    setCompany(''); setRole(''); setRequirements('')
    if (confettiCleanup.current) { confettiCleanup.current(); confettiCleanup.current = null }
    onClose()
  }, [pitcher, onClose])

  const handleGenerate = () => {
    if (!company.trim() || !role.trim() || !requirements.trim()) return
    pitcher.generate({ company: company.trim(), role: role.trim(), requirements: requirements.trim() })
  }

  const handleRetry = () => pitcher.generate({ company, role, requirements })

  const canSubmit = company.trim() && role.trim() && requirements.trim()

  // mailto builder
  const mailtoHref = () => {
    const subject = encodeURIComponent(`Application for ${role} at ${company} — ${personalInfo.name}`)
    const body    = encodeURIComponent(pitcher.pitch + `\n\n${personalInfo.email}\n${personalInfo.phone}`)
    return `mailto:?subject=${subject}&body=${body}`
  }

  const content = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Confetti canvas — full screen, pointer-events-none */}
          <canvas
            ref={canvasRef}
            className="fixed inset-0 z-[1100] pointer-events-none"
            style={{ width: '100vw', height: '100vh' }}
          />

          {/* Backdrop */}
          <motion.div
            key="hm-bg"
            className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Panel */}
          <motion.div
            key="hm-panel"
            className="fixed inset-0 z-[1001] flex items-end sm:items-center justify-center p-0 sm:p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative w-full sm:max-w-xl max-h-[95dvh] flex flex-col
                         bg-white dark:bg-slate-900
                         rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
              initial={{ y: 80, scale: 0.96 }}
              animate={{ y: 0,  scale: 1 }}
              exit={{   y: 80, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Gradient top bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-primary-500 flex-shrink-0" />

              {/* Drag handle (mobile) */}
              <div className="sm:hidden flex justify-center pt-2 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
              </div>

              {/* Header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
                <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center
                                bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
                  <FaMagic size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-slate-900 dark:text-slate-100">Hire Me with AI</h2>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold
                                     bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300">
                      <HiSparkles size={9}/> Claude
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                    Generate a personalized pitch for your open role
                  </p>
                </div>
                <button onClick={handleClose}
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                             bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400
                             hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                  <FaTimes size={13}/>
                </button>
              </div>

              {/* Scrollable body */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

                {pitcher.status === 'no-key' && <NoKeyState onClose={handleClose}/>}

                {pitcher.status !== 'no-key' && (
                  <>
                    {/* ── Form ── */}
                    <AnimatePresence>
                      {(pitcher.status === 'idle' || pitcher.status === 'error') && (
                        <motion.div
                          key="form"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          <Field id="company" label="Company Name" icon={FaBuilding}
                            placeholder="e.g. Google, Stripe, your startup…"
                            value={company} onChange={setCompany} />
                          <Field id="role" label="Role / Position" icon={FaBriefcase}
                            placeholder="e.g. Senior Full-Stack Engineer"
                            value={role} onChange={setRole} />
                          <Field id="reqs" label="Key Requirements" icon={FaListUl}
                            placeholder="Paste the job requirements or describe what you need: React, Node.js, 3+ years, team player…"
                            value={requirements} onChange={setRequirements} multiline />

                          {pitcher.status === 'error' && (
                            <p className="text-sm text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20
                                          rounded-xl px-4 py-2.5 border border-red-200 dark:border-red-800">
                              {pitcher.errorMsg}
                            </p>
                          )}

                          <motion.button
                            onClick={handleGenerate}
                            disabled={!canSubmit}
                            whileHover={canSubmit ? { scale: 1.01 } : {}}
                            whileTap={canSubmit  ? { scale: 0.98 } : {}}
                            className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl
                                        text-sm font-bold transition-all duration-300
                                        ${canSubmit
                                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-xl shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 cursor-pointer'
                                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                                        }`}
                          >
                            <HiSparkles size={15}/>
                            {pitcher.status === 'error' ? 'Try Again' : 'Generate My Pitch'}
                            <FaMagic size={12}/>
                          </motion.button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* ── Loading / streaming ── */}
                    <AnimatePresence>
                      {pitcher.status === 'loading' && (
                        <motion.div
                          key="loading"
                          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                          className="space-y-4"
                        >
                          {/* Header skeleton */}
                          <div className="flex items-center gap-3 p-4 rounded-2xl
                                          bg-gradient-to-r from-violet-50 to-fuchsia-50
                                          dark:from-violet-900/20 dark:to-fuchsia-900/20
                                          border border-violet-200 dark:border-violet-800">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-500
                                            flex items-center justify-center text-white animate-pulse">
                              <HiSparkles size={18}/>
                            </div>
                            <div>
                              <div className="text-sm font-bold text-violet-700 dark:text-violet-300">
                                Writing your personalized pitch…
                              </div>
                              <div className="text-xs text-violet-500 dark:text-violet-400 mt-0.5">
                                {role} at {company}
                              </div>
                            </div>
                          </div>

                          {/* Live stream */}
                          {pitcher.streamText && (
                            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60
                                            border border-slate-200 dark:border-slate-700
                                            p-4 text-sm text-slate-700 dark:text-slate-300
                                            leading-relaxed whitespace-pre-wrap max-h-60 overflow-hidden relative">
                              {pitcher.streamText}
                              {/* Fade-out bottom */}
                              <div className="absolute bottom-0 left-0 right-0 h-10
                                              bg-gradient-to-t from-slate-50 dark:from-slate-800/60 to-transparent
                                              pointer-events-none"/>
                              {/* Blinking cursor */}
                              <motion.span
                                className="inline-block w-0.5 h-4 bg-violet-500 align-middle ml-0.5"
                                animate={{ opacity: [1, 0] }}
                                transition={{ duration: 0.6, repeat: Infinity }}
                              />
                            </div>
                          )}

                          {/* Shimmer lines */}
                          {!pitcher.streamText && (
                            <div className="space-y-2.5">
                              {[100, 88, 94, 76, 90, 60].map((w, i) => (
                                <div key={i} className="h-3.5 rounded-full bg-slate-200 dark:bg-slate-700 animate-pulse"
                                  style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }}/>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* ── Done — pitch display ── */}
                    <AnimatePresence>
                      {pitcher.status === 'done' && pitcher.pitch && (
                        <motion.div
                          key="pitch"
                          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="space-y-4"
                        >
                          {/* Success badge */}
                          <motion.div
                            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 300, delay: 0.1 }}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl
                                       bg-gradient-to-r from-violet-50 to-fuchsia-50
                                       dark:from-violet-900/20 dark:to-fuchsia-900/20
                                       border border-violet-200 dark:border-violet-800"
                          >
                            <span className="text-lg">🎉</span>
                            <div>
                              <div className="text-sm font-bold text-violet-700 dark:text-violet-300">
                                Pitch generated for {role} at {company}
                              </div>
                              <div className="text-xs text-violet-500 dark:text-violet-400">
                                Ready to copy or email directly
                              </div>
                            </div>
                          </motion.div>

                          {/* Pitch text */}
                          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60
                                          border border-slate-200 dark:border-slate-700 p-4
                                          text-sm text-slate-700 dark:text-slate-300
                                          leading-8 whitespace-pre-wrap">
                            {pitcher.pitch}
                          </div>

                          {/* Action row */}
                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <CopyButton text={pitcher.pitch} className="flex-1 justify-center" />

                            <a
                              href={mailtoHref()}
                              className="flex-1 inline-flex items-center justify-center gap-2
                                         px-4 py-2.5 rounded-xl text-sm font-bold
                                         bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white
                                         hover:from-violet-700 hover:to-fuchsia-600
                                         shadow-md shadow-violet-500/25 transition-all duration-200"
                            >
                              <FaEnvelope size={12}/> Email This Pitch
                            </a>

                            <button
                              onClick={handleRetry}
                              title="Regenerate"
                              className="px-4 py-2.5 rounded-xl text-sm font-bold
                                         bg-slate-100 dark:bg-slate-700
                                         text-slate-600 dark:text-slate-300
                                         hover:bg-slate-200 dark:hover:bg-slate-600
                                         transition-all flex items-center gap-2"
                            >
                              <FaRedo size={11}/> Redo
                            </button>
                          </div>

                          {/* Edit form again */}
                          <button
                            onClick={() => { pitcher.reset(); }}
                            className="w-full text-xs text-slate-400 dark:text-slate-500
                                       hover:text-violet-600 dark:hover:text-violet-400
                                       transition-colors py-1 font-medium"
                          >
                            ← Change company / role
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )

  return createPortal(content, document.body)
}
