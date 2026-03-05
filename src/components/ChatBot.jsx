import { useState, useRef, useEffect, useCallback } from 'react'
import { trackChatbotMessage } from '../lib/analytics'
import { buildSystemPrompt } from '../utils/buildSystemPrompt'
import useAIChat from '../hooks/useAIChat'
import { FaPaperPlane, FaTimes, FaRobot, FaTrash } from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi2'

// ── System prompt — built dynamically from data.js ────────────────────────────
// Any update to constants/data.js is automatically reflected here.
const SYSTEM_PROMPT = buildSystemPrompt()

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-1 px-4 py-3 max-w-[80px]
                    bg-slate-100 dark:bg-slate-700/80 rounded-2xl rounded-bl-sm">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="block w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-400
                     animate-[typing-bounce_1.2s_ease-in-out_infinite]"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
  )
}

// ── Message bubble ────────────────────────────────────────────────────────────
function MessageBubble({ role, content, timestamp }) {
  const isUser = role === 'user'
  const time   = timestamp instanceof Date
    ? timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : ''

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent
                        flex items-center justify-center shadow-sm">
          <FaRobot size={12} className="text-white" />
        </div>
      )}

      <div className={`flex flex-col gap-0.5 max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words
            ${isUser
              ? 'bg-primary-500 text-white rounded-br-sm shadow-md shadow-primary-500/20'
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

// ── Error banner ──────────────────────────────────────────────────────────────
function ErrorBanner({ message, onDismiss }) {
  return (
    <div className="mx-3 mb-2 flex items-start gap-2 px-3 py-2 rounded-xl
                    bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700/50
                    text-xs text-red-700 dark:text-red-300">
      <span className="flex-1 leading-relaxed">{message}</span>
      <button onClick={onDismiss} className="flex-shrink-0 hover:opacity-70 mt-0.5">
        <FaTimes size={10} />
      </button>
    </div>
  )
}

// ── Welcome card ──────────────────────────────────────────────────────────────
function WelcomeCard() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 px-6 text-center select-none">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-accent
                      flex items-center justify-center shadow-lg shadow-primary-500/30">
        <FaRobot size={28} className="text-white" />
      </div>
      <div>
        <p className="font-bold text-slate-800 dark:text-white text-base">Ask about Mahesh</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          I can answer questions about his skills, projects,<br />experience, and availability.
        </p>
      </div>
      <div className="flex flex-col gap-2 w-full mt-1">
        {[
          '🛠️ What tech stack does he use?',
          '🚀 Tell me about his best project.',
          '📬 How can I contact him?',
        ].map((hint) => (
          <div
            key={hint}
            className="px-3 py-2 rounded-xl text-xs text-slate-600 dark:text-slate-400
                       bg-slate-100 dark:bg-slate-700/60 border border-slate-200 dark:border-slate-700/50"
          >
            {hint}
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main ChatBot ──────────────────────────────────────────────────────────────
export default function ChatBot() {
  const [isOpen, setIsOpen]     = useState(false)
  const [input,  setInput]      = useState('')
  const [unread, setUnread]     = useState(0)
  const bottomRef               = useRef(null)
  const inputRef                = useRef(null)

  const {
    messages,
    isLoading,
    error,
    sendMessage,
    clearMessages,
    dismissError,
  } = useAIChat({ systemPrompt: SYSTEM_PROMPT, temperature: 0.8 })

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // Focus input when window opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150)
      setUnread(0)
    }
  }, [isOpen])

  // Increment unread badge when a new assistant message arrives while closed
  useEffect(() => {
    const last = messages[messages.length - 1]
    if (last?.role === 'assistant' && !isOpen) {
      setUnread((n) => n + 1)
    }
  }, [messages, isOpen])

  const handleSend = useCallback(() => {
    const text = input.trim()
    if (!text || isLoading) return
    trackChatbotMessage()
    sendMessage(text)
    setInput('')
  }, [input, isLoading, sendMessage])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleToggle = () => {
    setIsOpen((v) => !v)
    setUnread(0)
  }

  return (
    <div className="fixed bottom-6 right-4 sm:right-6 z-[9999] flex flex-col items-end gap-3">

      {/* ── Chat window ── */}
      <div
        className={`flex flex-col
                    w-[calc(100vw-2rem)] sm:w-[380px]
                    h-[520px] sm:h-[540px]
                    rounded-2xl overflow-hidden
                    shadow-2xl shadow-black/20 dark:shadow-black/50
                    border border-white/30 dark:border-slate-700/60
                    bg-white/80 dark:bg-slate-900/90
                    backdrop-blur-2xl
                    transition-all duration-300 ease-out origin-bottom-right
                    ${isOpen
                      ? 'scale-100 opacity-100 pointer-events-auto translate-y-0'
                      : 'scale-95 opacity-0 pointer-events-none translate-y-3'
                    }`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0
                        bg-gradient-to-r from-primary-600 to-accent
                        shadow-lg shadow-primary-500/20">
          <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center flex-shrink-0">
            <FaRobot size={15} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white leading-none">Ask about me 🤖</p>
            <p className="text-[10px] text-white/70 mt-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
              Powered by Claude AI
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {messages.length > 0 && (
              <button
                onClick={clearMessages}
                title="Clear chat"
                className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/20 transition-colors"
              >
                <FaTrash size={11} />
              </button>
            )}
            <button
              onClick={handleToggle}
              className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/20 transition-colors"
            >
              <FaTimes size={13} />
            </button>
          </div>
        </div>

        {/* Message area */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4 space-y-3
                        scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
          {messages.length === 0 ? (
            <WelcomeCard />
          ) : (
            messages.map((msg) => (
              <MessageBubble key={msg.id} {...msg} />
            ))
          )}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex items-end gap-2">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent
                              flex items-center justify-center">
                <FaRobot size={12} className="text-white" />
              </div>
              <TypingIndicator />
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error banner */}
        {error && <ErrorBanner message={error} onDismiss={dismissError} />}

        {/* Divider */}
        <div className="h-px bg-slate-200 dark:bg-slate-700/60 flex-shrink-0" />

        {/* Input row */}
        <div className="flex items-end gap-2 px-3 py-3 flex-shrink-0
                        bg-white/60 dark:bg-slate-900/60 backdrop-blur-sm">
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              // Auto-grow up to 4 rows
              e.target.style.height = 'auto'
              e.target.style.height = `${Math.min(e.target.scrollHeight, 88)}px`
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything…"
            disabled={isLoading}
            className="flex-1 resize-none rounded-xl px-3.5 py-2.5 text-sm outline-none
                       bg-slate-100 dark:bg-slate-800/80
                       text-slate-800 dark:text-slate-200
                       placeholder:text-slate-400 dark:placeholder:text-slate-500
                       border border-slate-200 dark:border-slate-700/60
                       focus:border-primary-400 dark:focus:border-primary-500
                       focus:ring-2 focus:ring-primary-400/20 dark:focus:ring-primary-500/20
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all duration-200 leading-relaxed"
            style={{ minHeight: '42px', maxHeight: '88px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 w-10 h-10 flex items-center justify-center
                       rounded-xl bg-primary-500 text-white
                       hover:bg-primary-600 active:scale-95
                       disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
                       shadow-md shadow-primary-500/30
                       transition-all duration-200"
          >
            {isLoading
              ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              : <FaPaperPlane size={13} />
            }
          </button>
        </div>
      </div>

      {/* ── Floating bubble button ── */}
      <button
        onClick={handleToggle}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        className={`relative w-14 h-14 rounded-full flex items-center justify-center
                    bg-gradient-to-br from-primary-500 to-accent
                    shadow-xl shadow-primary-500/40
                    hover:shadow-2xl hover:shadow-primary-500/50 hover:scale-110 active:scale-95
                    transition-all duration-300 ease-out
                    ${isOpen ? 'rotate-[20deg]' : 'rotate-0'}`}
      >
        {/* Pulse ring */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-primary-500/40 animate-ping" />
        )}

        {/* Unread badge */}
        {unread > 0 && !isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center
                           rounded-full bg-red-500 text-white text-[10px] font-bold z-10 shadow-md">
            {unread > 9 ? '9+' : unread}
          </span>
        )}

        {isOpen
          ? <FaTimes size={20} className="text-white" />
          : <HiSparkles size={22} className="text-white" />
        }
      </button>
    </div>
  )
}
