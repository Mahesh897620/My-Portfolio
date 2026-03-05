import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaMicrophone, FaMicrophoneSlash, FaTimes, FaTrash,
  FaVolumeUp, FaVolumeMute, FaKeyboard, FaPaperPlane,
} from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import useVoiceAssistant from '../hooks/useVoiceAssistant'

// ─────────────────────────────────────────────────────────────────────────────
// Waveform bars — animate during 'listening' and 'speaking'
// ─────────────────────────────────────────────────────────────────────────────
const BAR_COUNT = 28

function WaveformBars({ status, audioLevel }) {
  const active = status === 'listening' || status === 'speaking'

  const barColor = {
    listening: 'bg-red-400',
    speaking:  'bg-emerald-400',
    thinking:  'bg-amber-400',
  }[status] ?? 'bg-slate-400'

  return (
    <div className="flex items-center justify-center gap-[3px] h-12 w-full select-none">
      {Array.from({ length: BAR_COUNT }, (_, i) => {
        // Each bar gets a unique phase so they move independently
        const phase   = (i / BAR_COUNT) * Math.PI * 2
        const base    = 0.15
        const amp     = active ? audioLevel : 0.08
        const height  = active
          ? Math.max(4, Math.abs(Math.sin(phase) * amp * 44) + base * 10)
          : status === 'thinking'
            ? 4 + (i % 3) * 3
            : 4

        return (
          <motion.div
            key={i}
            className={`rounded-full flex-shrink-0 ${barColor} transition-colors duration-300`}
            style={{ width: 3 }}
            animate={{ height }}
            transition={{
              duration: active ? 0.08 + (i % 5) * 0.01 : 0.4,
              ease: 'easeInOut',
              repeat: active ? Infinity : 0,
              repeatType: 'mirror',
              delay: active ? (i / BAR_COUNT) * 0.3 : 0,
            }}
          />
        )
      })}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Pulsing mic orb — floating action button
// ─────────────────────────────────────────────────────────────────────────────
function MicOrb({ status, onClick }) {
  const isListening = status === 'listening'
  const isThinking  = status === 'thinking'
  const isSpeaking  = status === 'speaking'

  const orbColor = isListening
    ? 'from-red-500 to-rose-500'
    : isSpeaking
      ? 'from-emerald-500 to-teal-500'
      : isThinking
        ? 'from-amber-500 to-orange-500'
        : 'from-violet-600 to-primary-500'

  return (
    <div className="relative">
      {/* Ripple rings when listening */}
      {isListening && (
        <>
          {[1, 2, 3].map((n) => (
            <motion.div
              key={n}
              className="absolute inset-0 rounded-full bg-red-400/30"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 2.2 + n * 0.4, opacity: 0 }}
              transition={{ duration: 1.6, delay: n * 0.4, repeat: Infinity, ease: 'easeOut' }}
            />
          ))}
        </>
      )}
      {/* Glow when speaking */}
      {isSpeaking && (
        <motion.div
          className="absolute inset-0 rounded-full bg-emerald-400/40 blur-md"
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      )}

      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        className={`relative z-10 w-14 h-14 rounded-full flex items-center justify-center
                    bg-gradient-to-br ${orbColor} text-white
                    shadow-2xl shadow-violet-500/40
                    transition-all duration-300 focus:outline-none`}
        aria-label="Voice assistant"
      >
        {isListening
          ? <FaMicrophoneSlash size={20} />
          : isSpeaking
            ? <FaVolumeUp size={18} />
            : isThinking
              ? <HiSparkles size={20} className="animate-spin" style={{ animationDuration: '1s' }} />
              : <FaMicrophone size={20} />
        }
      </motion.button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Status label
// ─────────────────────────────────────────────────────────────────────────────
const STATUS_LABEL = {
  idle:       'Tap the mic to ask a question',
  listening:  'Listening… speak now',
  thinking:   'Thinking…',
  speaking:   'Speaking…',
  error:      'Something went wrong',
  'no-support': 'Speech not supported in this browser',
}

const STATUS_COLOR = {
  idle:       'text-slate-400 dark:text-slate-500',
  listening:  'text-red-500 dark:text-red-400',
  thinking:   'text-amber-500 dark:text-amber-400',
  speaking:   'text-emerald-500 dark:text-emerald-400',
  error:      'text-red-500',
  'no-support': 'text-slate-400',
}

// ─────────────────────────────────────────────────────────────────────────────
// Message bubble
// ─────────────────────────────────────────────────────────────────────────────
function Bubble({ role, content, timestamp }) {
  const isUser = role === 'user'
  const time   = timestamp?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) ?? ''

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isUser && (
        <div className="w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center
                        bg-gradient-to-br from-violet-600 to-primary-500 text-white shadow-sm">
          <HiSparkles size={13} />
        </div>
      )}
      <div className={`flex flex-col gap-0.5 max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words
            ${isUser
              ? 'bg-violet-600 text-white rounded-br-sm shadow-md shadow-violet-500/20'
              : 'bg-slate-100 dark:bg-slate-700/80 text-slate-800 dark:text-slate-200 rounded-bl-sm'
            }`}
        >
          {content}
        </div>
        <span className="text-[10px] text-slate-400 dark:text-slate-500 px-1">{time}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Typing indicator (shown while thinking + speaking after a response)
// ─────────────────────────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center
                      bg-gradient-to-br from-violet-600 to-primary-500 text-white shadow-sm">
        <HiSparkles size={13} />
      </div>
      <div className="flex items-center gap-1 px-4 py-3 rounded-2xl rounded-bl-sm
                      bg-slate-100 dark:bg-slate-700/80">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="block w-2 h-2 rounded-full bg-slate-400"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
          />
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Suggested questions (shown when idle + no messages beyond greeting)
// ─────────────────────────────────────────────────────────────────────────────
const SUGGESTIONS = [
  "What projects has he built?",
  "What are his skills?",
  "Tell me about his experience",
  "How can I contact him?",
]

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────
export default function VoiceAssistant() {
  const [open,      setOpen]      = useState(false)
  const [textMode,  setTextMode]  = useState(false)
  const [inputText, setInputText] = useState('')
  const [muted,     setMuted]     = useState(false)

  const messagesEndRef = useRef(null)
  const inputRef       = useRef(null)

  const va = useVoiceAssistant()

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [va.messages, va.status])

  // Focus text input when text mode opens
  useEffect(() => {
    if (textMode && open) setTimeout(() => inputRef.current?.focus(), 150)
  }, [textMode, open])

  // Mute/unmute TTS
  useEffect(() => {
    if (muted && va.status === 'speaking') {
      window.speechSynthesis?.cancel()
    }
  }, [muted, va.status])

  // Body scroll lock
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handleMicClick = () => {
    if (va.status === 'listening') {
      va.stopListening()
    } else if (va.status === 'idle' || va.status === 'error') {
      setTextMode(false)
      va.startListening()
    }
  }

  const handleSubmitText = () => {
    const text = inputText.trim()
    if (!text) return
    setInputText('')
    va.ask(text)
    if (muted) {
      // If muted, override speaking back to idle after ask returns
    }
  }

  const handleSuggestion = (q) => {
    va.ask(q)
  }

  const handleClose = () => {
    va.stopListening()
    window.speechSynthesis?.cancel()
    setOpen(false)
  }

  const showSuggestions = va.messages.length === 1 && va.status === 'idle'

  return (
    <>
      {/* ── Floating orb button ─────────────────────────────────────────── */}
      <div className="fixed bottom-24 right-5 z-[800]">
        <AnimatePresence>
          {!open && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            >
              {/* Tooltip */}
              <div className="absolute -top-10 right-0 whitespace-nowrap px-3 py-1 rounded-lg
                              bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium
                              shadow-lg pointer-events-none opacity-0 group-hover:opacity-100
                              hidden sm:block">
                Voice Assistant
              </div>
              <button
                onClick={() => setOpen(true)}
                className="relative w-14 h-14 rounded-full flex items-center justify-center
                           bg-gradient-to-br from-violet-600 to-primary-500 text-white
                           shadow-2xl shadow-violet-500/40 hover:scale-110
                           transition-all duration-300 focus:outline-none"
                aria-label="Open voice assistant"
              >
                <FaMicrophone size={20} />
                {/* Pulse ring */}
                <span className="absolute inset-0 rounded-full animate-ping
                                 bg-violet-500/30 pointer-events-none" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Full overlay panel ──────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="va-backdrop"
              className="fixed inset-0 z-[801] bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
            />

            {/* Panel */}
            <motion.div
              key="va-panel"
              className="fixed bottom-0 right-0 z-[802]
                         sm:bottom-5 sm:right-5
                         w-full sm:w-[380px] h-[90dvh] sm:h-[620px]
                         flex flex-col
                         bg-white dark:bg-slate-900
                         rounded-t-3xl sm:rounded-3xl
                         shadow-2xl overflow-hidden"
              initial={{ y: 80, opacity: 0, scale: 0.96 }}
              animate={{ y: 0,  opacity: 1, scale: 1 }}
              exit={{   y: 80, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 280, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Gradient accent top */}
              <div className="h-1.5 w-full bg-gradient-to-r from-violet-600 via-primary-500 to-cyan-400 flex-shrink-0" />

              {/* Mobile drag handle */}
              <div className="sm:hidden flex justify-center py-2 flex-shrink-0">
                <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
              </div>

              {/* ── Header ── */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 dark:border-slate-700/60 flex-shrink-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
                                bg-gradient-to-br from-violet-600 to-primary-500 text-white shadow-md shadow-violet-500/30">
                  <HiSparkles size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-slate-900 dark:text-slate-100">Voice Assistant</span>
                    <span className="px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/40
                                     text-violet-700 dark:text-violet-300 text-[10px] font-bold">AI</span>
                  </div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                    Ask about Mahesh's skills, projects & more
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* Mute toggle */}
                  <button
                    onClick={() => setMuted((m) => !m)}
                    className="w-8 h-8 rounded-full flex items-center justify-center
                               text-slate-400 dark:text-slate-500
                               hover:bg-slate-100 dark:hover:bg-slate-800
                               transition-colors"
                    title={muted ? 'Unmute' : 'Mute TTS'}
                  >
                    {muted ? <FaVolumeMute size={13} /> : <FaVolumeUp size={13} />}
                  </button>
                  {/* Clear */}
                  <button
                    onClick={va.clearHistory}
                    className="w-8 h-8 rounded-full flex items-center justify-center
                               text-slate-400 dark:text-slate-500
                               hover:bg-slate-100 dark:hover:bg-slate-800
                               transition-colors"
                    title="Clear history"
                  >
                    <FaTrash size={11} />
                  </button>
                  {/* Close */}
                  <button
                    onClick={handleClose}
                    className="w-8 h-8 rounded-full flex items-center justify-center
                               bg-slate-100 dark:bg-slate-800
                               text-slate-500 dark:text-slate-400
                               hover:bg-slate-200 dark:hover:bg-slate-700
                               transition-colors"
                  >
                    <FaTimes size={13} />
                  </button>
                </div>
              </div>

              {/* ── Waveform + status zone ── */}
              <div className="px-4 py-3 flex flex-col items-center gap-2
                              border-b border-slate-100 dark:border-slate-800 flex-shrink-0
                              bg-slate-50 dark:bg-slate-800/40">
                <WaveformBars status={va.status} audioLevel={va.audioLevel} />

                {/* Live transcript */}
                {va.status === 'listening' && va.transcript && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm font-medium text-slate-700 dark:text-slate-300
                               bg-white dark:bg-slate-800 rounded-xl px-3 py-1.5
                               border border-slate-200 dark:border-slate-700 max-w-full truncate"
                  >
                    "{va.transcript}"
                  </motion.div>
                )}

                {/* Status line */}
                <div className={`text-xs font-semibold ${STATUS_COLOR[va.status] ?? STATUS_COLOR.idle}`}>
                  {STATUS_LABEL[va.status] ?? ''}
                </div>
              </div>

              {/* ── Messages ── */}
              <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {va.messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Bubble {...msg} />
                  </motion.div>
                ))}

                {/* Thinking indicator */}
                {va.status === 'thinking' && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    <TypingDots />
                  </motion.div>
                )}

                {/* Suggested questions */}
                {showSuggestions && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="space-y-1.5 pt-1"
                  >
                    <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                      Try asking:
                    </p>
                    {SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        onClick={() => handleSuggestion(q)}
                        className="block w-full text-left text-xs px-3 py-2 rounded-xl
                                   border border-slate-200 dark:border-slate-700
                                   bg-white dark:bg-slate-800
                                   text-slate-600 dark:text-slate-300
                                   hover:border-violet-400 dark:hover:border-violet-600
                                   hover:bg-violet-50 dark:hover:bg-violet-900/20
                                   transition-all duration-150"
                      >
                        {q}
                      </button>
                    ))}
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* ── Action bar ── */}
              <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700/60 flex-shrink-0">
                <AnimatePresence mode="wait">
                  {textMode ? (
                    <motion.div
                      key="text-input"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex gap-2"
                    >
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmitText() } }}
                        placeholder="Type your question…"
                        className="flex-1 rounded-xl px-3.5 py-2.5 text-sm
                                   bg-slate-100 dark:bg-slate-800
                                   border border-slate-200 dark:border-slate-700
                                   focus:border-violet-400 dark:focus:border-violet-500
                                   focus:ring-2 focus:ring-violet-500/20
                                   text-slate-800 dark:text-slate-200
                                   placeholder:text-slate-400 dark:placeholder:text-slate-600
                                   outline-none transition-all"
                      />
                      <button
                        onClick={handleSubmitText}
                        disabled={!inputText.trim()}
                        className="w-10 h-10 rounded-xl flex items-center justify-center
                                   bg-gradient-to-br from-violet-600 to-primary-500 text-white
                                   disabled:opacity-40 disabled:cursor-not-allowed
                                   hover:from-violet-700 hover:to-primary-600
                                   shadow-md shadow-violet-500/25 transition-all"
                      >
                        <FaPaperPlane size={13} />
                      </button>
                      <button
                        onClick={() => setTextMode(false)}
                        className="w-10 h-10 rounded-xl flex items-center justify-center
                                   bg-slate-100 dark:bg-slate-800
                                   text-slate-500 dark:text-slate-400
                                   hover:bg-slate-200 dark:hover:bg-slate-700
                                   transition-colors"
                      >
                        <FaMicrophone size={14} />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="mic-controls"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center justify-between gap-3"
                    >
                      {/* Keyboard fallback */}
                      <button
                        onClick={() => setTextMode(true)}
                        className="w-10 h-10 rounded-xl flex items-center justify-center
                                   bg-slate-100 dark:bg-slate-800
                                   text-slate-500 dark:text-slate-400
                                   hover:bg-slate-200 dark:hover:bg-slate-700
                                   transition-colors"
                        title="Type instead"
                      >
                        <FaKeyboard size={14} />
                      </button>

                      {/* Center MicOrb */}
                      <div className="flex-1 flex justify-center">
                        <MicOrb status={va.status} onClick={handleMicClick} />
                      </div>

                      {/* Stop speaking */}
                      <button
                        onClick={() => window.speechSynthesis?.cancel()}
                        disabled={va.status !== 'speaking'}
                        className="w-10 h-10 rounded-xl flex items-center justify-center
                                   bg-slate-100 dark:bg-slate-800
                                   text-slate-500 dark:text-slate-400
                                   disabled:opacity-30 disabled:cursor-not-allowed
                                   hover:enabled:bg-slate-200 dark:hover:enabled:bg-slate-700
                                   transition-all"
                        title="Stop speaking"
                      >
                        <FaVolumeMute size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* No-support notice */}
                {!va.hasRecognition && (
                  <p className="mt-2 text-center text-[11px] text-amber-500 dark:text-amber-400">
                    🎤 Mic not supported in this browser — use the keyboard icon to type.
                  </p>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
