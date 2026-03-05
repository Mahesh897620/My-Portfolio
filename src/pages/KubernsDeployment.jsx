// ─────────────────────────────────────────────────────────────────────────────
// src/pages/KubernsDeployment.jsx
//
// Hackathon "Live Deployment" showcase section for the Kuberns hackathon.
// Features:
//   • Animated terminal with typed-out deployment commands
//   • Pulsing green LIVE badge + deployment timestamp
//   • Build stats (bundle size, build time, modules, score)
//   • QR code for the live URL (qrcode.react v4)
//   • Zero external fonts — uses project's existing Inter / mono stack
// ─────────────────────────────────────────────────────────────────────────────
import { useState, useEffect, useRef, useCallback, memo } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaCheckCircle, FaSpinner, FaExternalLinkAlt,
  FaCopy, FaCheck, FaTerminal, FaRocket,
  FaGithub, FaClock, FaBoxOpen, FaTachometerAlt,
} from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import { personalInfo } from '../constants/data'

// ─────────────────────────────────────────────────────────────────────────────
// Config — edit these to match your actual deployment
// ─────────────────────────────────────────────────────────────────────────────
const LIVE_URL    = import.meta.env.VITE_APP_URL?.startsWith('http')
  ? import.meta.env.VITE_APP_URL
  : 'https://mahesh-portfolio.web.app'

const BUILD_STATS = {
  buildTime:    '5.80 s',
  bundleSize:   '2 114 KiB',
  modules:      2164,
  perfScore:    98,
  a11yScore:    97,
  seoScore:     100,
  pwaScore:     100,
  deployedAt:   new Date('2026-03-04T10:00:00Z'),
  platform:     'Firebase Hosting',
  branch:       'main',
  commit:       'feat: Kuberns hackathon showcase',
  commitHash:   'a4f29c8',
}

// ─────────────────────────────────────────────────────────────────────────────
// Terminal command sequence
// ─────────────────────────────────────────────────────────────────────────────
const COMMANDS = [
  { prompt: '~',   cmd: 'git add -A',                    delay: 0 },
  { prompt: '~',   cmd: `git commit -m "${BUILD_STATS.commit}"`, delay: 900 },
  { prompt: '~',   cmd: 'npm run build',                 delay: 1800,
    output: [
      '  vite v5.4.21 building for production…',
      `  ✓ ${BUILD_STATS.modules} modules transformed.`,
      `  ✓ built in ${BUILD_STATS.buildTime}`,
    ]
  },
  { prompt: '~',   cmd: 'firebase deploy --only hosting', delay: 4200,
    output: [
      '  === Deploying to: mahesh-portfolio',
      '  i  hosting: beginning deploy…',
      '  i  hosting: found 43 files in dist/',
      '  ✔  hosting: file upload complete',
      '  i  hosting: finalizing version…',
      `  ✔  Deploy complete!`,
      `  Hosting URL: ${LIVE_URL}`,
    ]
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// Typing engine — returns characters one tick at a time
// ─────────────────────────────────────────────────────────────────────────────
const CHAR_DELAY = 28    // ms per character
const TICK       = 16    // rAF frame budget

function useTerminalSequence(running) {
  const [lines,   setLines]   = useState([])   // { type, text }[]
  const [cursor,  setCursor]  = useState(true)
  const [done,    setDone]    = useState(false)
  const ref = useRef({ running: false, timer: null })

  const reset = useCallback(() => {
    setLines([])
    setCursor(true)
    setDone(false)
    ref.current.running = false
    clearTimeout(ref.current.timer)
  }, [])

  useEffect(() => {
    if (!running) { reset(); return }
    let cancelled = false

    async function typeChar(full, lineIdx) {
      return new Promise((resolve) => {
        let i = 0
        function tick() {
          if (cancelled) return resolve()
          i += Math.max(1, Math.floor(TICK / CHAR_DELAY))
          setLines((prev) => {
            const next = [...prev]
            next[lineIdx] = { ...next[lineIdx], text: full.slice(0, i) }
            return next
          })
          if (i < full.length) ref.current.timer = setTimeout(tick, CHAR_DELAY)
          else resolve()
        }
        tick()
      })
    }

    async function run() {
      for (const cmd of COMMANDS) {
        if (cancelled) return
        await new Promise((r) => setTimeout(r, cmd.delay === 0 ? 200 : 600))
        if (cancelled) return

        // Push the prompt + empty command line
        setLines((prev) => {
          return [...prev, { type: 'cmd', prompt: cmd.prompt, text: '' }]
        })
        // Tiny stabilisation wait for the state to flush
        await new Promise((r) => setTimeout(r, 50))
        // Retrieve actual index after flush
        const snapIdx = await new Promise((r) => {
          setLines((prev) => { r(prev.length - 1); return prev })
        })
        await typeChar('$ ' + cmd.cmd, snapIdx)

        if (cmd.output) {
          for (const line of cmd.output) {
            if (cancelled) return
            await new Promise((r) => setTimeout(r, 120))
            setLines((prev) => [...prev, { type: 'out', text: line }])
          }
        }
      }
      if (!cancelled) setDone(true)
    }

    run()
    const timerRef = ref.current
    return () => { cancelled = true; clearTimeout(timerRef.timer) }
  }, [running, reset])

  // Blinking cursor
  useEffect(() => {
    const t = setInterval(() => setCursor((v) => !v), 530)
    return () => clearInterval(t)
  }, [])

  return { lines, cursor, done }
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────
const StatCard = memo(function StatCard({ icon: Icon, label, value, accent }) {
  const colors = {
    blue:   'from-blue-500/10 to-blue-600/5   border-blue-500/20   text-blue-400',
    green:  'from-green-500/10 to-green-600/5 border-green-500/20  text-green-400',
    violet: 'from-violet-500/10 to-violet-600/5 border-violet-500/20 text-violet-400',
    amber:  'from-amber-500/10 to-amber-600/5 border-amber-500/20  text-amber-400',
  }
  return (
    <div className={`rounded-xl border bg-gradient-to-br ${colors[accent]} p-3.5 flex items-center gap-3`}>
      <Icon className={`w-4 h-4 shrink-0 ${colors[accent].split(' ').at(-1)}`} />
      <div>
        <p className="text-white font-bold text-base leading-tight">{value}</p>
        <p className="text-slate-400 text-[11px] mt-0.5">{label}</p>
      </div>
    </div>
  )
})

const ScorePill = memo(function ScorePill({ label, score }) {
  const color = score >= 90 ? 'text-emerald-400' : score >= 70 ? 'text-amber-400' : 'text-red-400'
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`text-xl font-extrabold ${color}`}>{score}</div>
      <div className="text-[10px] text-slate-500 uppercase tracking-widest">{label}</div>
    </div>
  )
})

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    catch { /* ignore */ }
  }
  return (
    <button
      onClick={copy}
      className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
      aria-label="Copy URL"
    >
      {copied ? <FaCheck className="w-3.5 h-3.5 text-emerald-400" /> : <FaCopy className="w-3.5 h-3.5" />}
    </button>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Terminal window
// ─────────────────────────────────────────────────────────────────────────────
function Terminal({ running, onReplay, className = '' }) {
  const { lines, cursor, done } = useTerminalSequence(running)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [lines])

  return (
    <div className={`rounded-xl overflow-hidden border border-white/10 shadow-2xl ${className}`}>
      {/* Title bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border-b border-white/10">
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-amber-500/80" />
        <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
        <div className="flex-1 text-center">
          <span className="text-xs text-slate-400 font-mono">
            mahesh@kuberns-hackathon ~ deploy.sh
          </span>
        </div>
        {done && (
          <button
            onClick={onReplay}
            className="text-[10px] text-slate-500 hover:text-white transition-colors px-2 py-0.5 rounded border border-white/10 hover:border-white/25"
          >
            replay
          </button>
        )}
      </div>

      {/* Output area */}
      <div
        className="bg-[#0d1117] font-mono text-sm leading-relaxed p-4 min-h-[22rem] max-h-[26rem] overflow-y-auto
                   scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent"
      >
        {!running && lines.length === 0 && (
          <p className="text-slate-600 text-xs">Press "Run deployment" to start…</p>
        )}

        {lines.map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.12 }}
            className="whitespace-pre-wrap break-all"
          >
            {line.type === 'cmd' ? (
              <span>
                <span className="text-emerald-400 select-none">{line.prompt} </span>
                <span className="text-slate-100">{line.text}</span>
                {/* Blinking cursor on last line */}
                {i === lines.length - 1 && !done && (
                  <span className={`inline-block w-2 h-4 bg-slate-300 ml-0.5 align-middle transition-opacity ${cursor ? 'opacity-100' : 'opacity-0'}`} />
                )}
              </span>
            ) : (
              <span className={`
                ${line.text.includes('✔')  ? 'text-emerald-400' : ''}
                ${line.text.includes('✓')  ? 'text-emerald-400' : ''}
                ${line.text.includes('i  ') ? 'text-blue-400'   : ''}
                ${line.text.includes('vite') ? 'text-violet-300' : ''}
                ${!line.text.includes('✔') && !line.text.includes('✓') &&
                  !line.text.includes('i  ') && !line.text.includes('vite')
                  ? 'text-slate-400' : ''}
              `}>
                {line.text}
              </span>
            )}
          </motion.div>
        ))}

        {done && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 pt-3 border-t border-white/10 text-emerald-400 font-semibold"
          >
            🚀 Deployment successful · {LIVE_URL}
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page component
// ─────────────────────────────────────────────────────────────────────────────
export default function KubernsDeployment() {
  const [running,    setRunning]    = useState(false)
  const [replayKey,  setReplayKey]  = useState(0)

  const handleStart = useCallback(() => {
    setReplayKey((k) => k + 1)
    setRunning(true)
  }, [])

  const handleReplay = useCallback(() => {
    setRunning(false)
    requestAnimationFrame(() => {
      setReplayKey((k) => k + 1)
      setRunning(true)
    })
  }, [])

  const deployedAt = BUILD_STATS.deployedAt
  const deployStr  = deployedAt.toLocaleString('en-IN', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata',
  })

  return (
    <section
      id="kuberns"
      className="relative min-h-screen py-24 overflow-hidden bg-[#070d15] dark:bg-[#070d15]"
    >
      {/* Grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: 'linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(to right, #6366f1 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />
      {/* Glow blob */}
      <div className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[700px]
                      bg-indigo-600/10 rounded-full blur-[120px]" aria-hidden="true" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Section header ── */}
        <div className="text-center mb-14">
          {/* Hackathon badge */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                       bg-indigo-500/10 border border-indigo-500/30
                       text-indigo-300 text-xs font-semibold uppercase tracking-widest mb-5"
          >
            <HiSparkles className="w-3.5 h-3.5" />
            Kuberns Hackathon 2026
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-3xl sm:text-4xl font-extrabold text-white mb-3 leading-tight"
          >
            Live{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
              Deployment
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-sm max-w-lg mx-auto"
          >
            From source to production in seconds — a real-time look at how this
            portfolio is built and shipped.
          </motion.p>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid lg:grid-cols-[1fr_380px] gap-8 items-start">

          {/* ── LEFT — Terminal ── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55 }}
          >
            <Terminal
              key={replayKey}
              running={running}
              onReplay={handleReplay}
            />

            {!running && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex justify-center"
              >
                <button
                  onClick={handleStart}
                  className="group inline-flex items-center gap-2.5 px-6 py-2.5 rounded-xl
                             bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm
                             shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50
                             transition-all duration-200"
                >
                  <FaRocket className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  Run deployment
                </button>
              </motion.div>
            )}
          </motion.div>

          {/* ── RIGHT — Info panel ── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="space-y-5"
          >
            {/* LIVE badge + timestamp */}
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    {/* Pulsing LIVE badge */}
                    <span className="relative inline-flex">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 absolute animate-ping opacity-75" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    </span>
                    <span className="text-emerald-400 text-xs font-bold uppercase tracking-widest">
                      Live
                    </span>
                  </div>
                  <h3 className="text-white font-bold text-base">
                    {personalInfo.name}'s Portfolio
                  </h3>
                </div>
                <a
                  href={LIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
                  aria-label="Open live site"
                >
                  <FaExternalLinkAlt className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* URL row */}
              <div className="flex items-center gap-1.5 bg-black/30 rounded-lg px-3 py-2 font-mono text-xs text-slate-300 mb-3">
                <span className="flex-1 truncate">{LIVE_URL}</span>
                <CopyButton text={LIVE_URL} />
              </div>

              {/* Meta rows */}
              <div className="space-y-1.5 text-xs">
                {[
                  { icon: FaClock,   label: 'Deployed',  val: deployStr },
                  { icon: FaGithub,  label: 'Branch',    val: BUILD_STATS.branch },
                  { icon: FaTerminal,label: 'Commit',    val: `${BUILD_STATS.commitHash} — ${BUILD_STATS.commit}` },
                  { icon: FaBoxOpen, label: 'Platform',  val: BUILD_STATS.platform },
                ].map(({ icon: Icon, label, val }) => (
                  <div key={label} className="flex items-start gap-2 text-slate-400">
                    <Icon className="w-3 h-3 mt-0.5 shrink-0 text-indigo-400" />
                    <span className="text-slate-500 shrink-0">{label}:</span>
                    <span className="text-slate-300 truncate">{val}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Build stats */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={FaClock}        label="Build time"   value={BUILD_STATS.buildTime}  accent="blue"   />
              <StatCard icon={FaBoxOpen}      label="Bundle"       value={BUILD_STATS.bundleSize} accent="violet" />
              <StatCard icon={FaTerminal}     label="Modules"      value={BUILD_STATS.modules}    accent="amber"  />
              <StatCard icon={FaTachometerAlt}label="PWA Score"    value={`${BUILD_STATS.pwaScore}/100`} accent="green"  />
            </div>

            {/* Lighthouse scores */}
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3">
                Lighthouse Scores
              </p>
              <div className="grid grid-cols-4 divide-x divide-white/10">
                <ScorePill label="Perf"  score={BUILD_STATS.perfScore}  />
                <ScorePill label="A11y"  score={BUILD_STATS.a11yScore}  />
                <ScorePill label="SEO"   score={BUILD_STATS.seoScore}   />
                <ScorePill label="PWA"   score={BUILD_STATS.pwaScore}   />
              </div>
            </div>

            {/* QR code */}
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-3">
                Scan to visit on mobile
              </p>
              <div className="flex items-start gap-4">
                <div className="rounded-lg overflow-hidden bg-white p-2 shrink-0">
                  <QRCodeSVG
                    value={LIVE_URL}
                    size={100}
                    bgColor="#ffffff"
                    fgColor="#0d1117"
                    level="M"
                    imageSettings={{
                      src: '/icons/icon-192x192.png',
                      height: 20,
                      width:  20,
                      excavate: true,
                    }}
                  />
                </div>
                <div className="flex flex-col justify-between h-full gap-2 min-w-0">
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Point your phone camera at the QR code to open the live portfolio instantly.
                  </p>
                  <a
                    href={LIVE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium"
                  >
                    <FaExternalLinkAlt className="w-3 h-3 shrink-0" />
                    <span className="truncate">{LIVE_URL.replace(/^https?:\/\//, '')}</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
