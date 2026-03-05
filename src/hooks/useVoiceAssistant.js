/**
 * useVoiceAssistant
 *
 * Combines:
 *  1. Web Speech API  — SpeechRecognition (mic input)
 *  2. Anthropic Claude API — claude-3-5-haiku-20241022 (AI response)
 *  3. Web Speech API  — SpeechSynthesis   (TTS output)
 */

import { useState, useRef, useCallback, useEffect } from 'react'
import { buildSystemPrompt } from '../utils/buildSystemPrompt'

const SYSTEM_PROMPT = buildSystemPrompt()

// How long of silence (ms) triggers auto-submit while listening
const SILENCE_TIMEOUT_MS = 1800

// ---------------------------------------------------------------------------
// Claude — single-shot (non-streaming is friendlier for TTS)
// ---------------------------------------------------------------------------
async function callClaude(userText, history, apiKey) {
  // Build multi-turn history for context (last 6 turns max to keep tokens low)
  const recent = history.slice(-6)
  const messages = [
    ...recent.map((m) => ({
      role:    m.role === 'user' ? 'user' : 'assistant',
      content: m.content,
    })),
    { role: 'user', content: userText },
  ]

  const res = await fetch('/api/anthropic/v1/messages', {
    method:  'POST',
    headers: {
      'Content-Type':      'application/json',
      'x-api-key':         apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model:       'claude-3-5-haiku-20241022',
      max_tokens:  300,
      temperature: 0.7,
      system:      SYSTEM_PROMPT,
      messages,
    }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.message || `Claude API error ${res.status}`)
  }

  const data = await res.json()
  return data?.content?.[0]?.text ?? "Sorry, I didn't get a response."
}

// ---------------------------------------------------------------------------
// SpeechRecognition factory — normalise vendor prefix
// ---------------------------------------------------------------------------
const getSpeechRecognition = () => {
  const SR =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition ||
    null
  return SR ? new SR() : null
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export default function useVoiceAssistant() {
  const [status,     setStatus]     = useState('idle')
  const [transcript, setTranscript] = useState('')
  const [messages,   setMessages]   = useState([
    {
      role:      'assistant',
      content:   "Hi! I'm Mahesh's AI voice assistant. Click the mic or type to ask me anything about his skills, projects, or experience!",
      timestamp: new Date(),
    },
  ])
  const [audioLevel, setAudioLevel] = useState(0)
  const [errorMsg,   setErrorMsg]   = useState('')

  const recognitionRef   = useRef(null)
  const synthRef         = useRef(window.speechSynthesis)
  const silenceTimerRef  = useRef(null)
  const audioLevelRef    = useRef(null)
  const isSpeakingRef    = useRef(false)
  const pendingTextRef   = useRef('')

  // Browser support check
  const hasRecognition = useRef(
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  )
  const hasSynthesis = useRef(!!window.speechSynthesis)

  // ---------------------------------------------------------------------------
  // Simulated audio level oscillator (gives waveform life during listen/speak)
  // ---------------------------------------------------------------------------
  const startAudioLevel = useCallback((mode) => {
    clearInterval(audioLevelRef.current)
    audioLevelRef.current = setInterval(() => {
      if (mode === 'listen') {
        setAudioLevel(0.3 + Math.random() * 0.7)
      } else if (mode === 'speak') {
        setAudioLevel(0.2 + Math.sin(Date.now() / 150) * 0.4 + Math.random() * 0.2)
      }
    }, 80)
  }, [])

  const stopAudioLevel = useCallback(() => {
    clearInterval(audioLevelRef.current)
    setAudioLevel(0)
  }, [])

  // ---------------------------------------------------------------------------
  // TTS — speak a response
  // ---------------------------------------------------------------------------
  const speak = useCallback((text) => {
    if (!hasSynthesis.current) return
    synthRef.current.cancel()

    // Strip markdown-style characters for cleaner speech
    const clean = text
      .replace(/[#*`_~[\]()]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim()

    const utter       = new SpeechSynthesisUtterance(clean)
    utter.rate        = 1.05
    utter.pitch       = 1.0
    utter.volume      = 1.0
    utter.lang        = 'en-US'

    // Prefer a natural-sounding voice if available
    const voices = synthRef.current.getVoices()
    const preferred = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'))
    )
    if (preferred) utter.voice = preferred

    isSpeakingRef.current = true
    setStatus('speaking')
    startAudioLevel('speak')

    utter.onend = () => {
      isSpeakingRef.current = false
      setStatus('idle')
      stopAudioLevel()
    }
    utter.onerror = () => {
      isSpeakingRef.current = false
      setStatus('idle')
      stopAudioLevel()
    }

    synthRef.current.speak(utter)
  }, [startAudioLevel, stopAudioLevel])

  // ---------------------------------------------------------------------------
  // Ask Claude + append to history + speak
  // ---------------------------------------------------------------------------
  const ask = useCallback(async (userText, currentMessages) => {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    const trimmed = userText.trim()
    if (!trimmed) return

    const userMsg = { role: 'user', content: trimmed, timestamp: new Date() }
    const nextMessages = [...(currentMessages ?? messages), userMsg]
    setMessages(nextMessages)
    setStatus('thinking')
    setErrorMsg('')

    if (!apiKey) {
      const noKey = "I need an Anthropic API key to answer that. Please add VITE_ANTHROPIC_API_KEY to your .env file."
      setMessages((prev) => [...prev, { role: 'assistant', content: noKey, timestamp: new Date() }])
      setStatus('idle')
      speak(noKey)
      return
    }

    try {
      const reply = await callClaude(trimmed, nextMessages.filter((m) => m.role !== 'assistant' || m.content !== nextMessages[0]?.content), apiKey)
      const assistantMsg = { role: 'assistant', content: reply, timestamp: new Date() }
      setMessages((prev) => [...prev, assistantMsg])
      setStatus('idle')
      speak(reply)
    } catch (err) {
      const errText = `Sorry, I ran into an error: ${err.message}`
      setMessages((prev) => [...prev, { role: 'assistant', content: errText, timestamp: new Date() }])
      setErrorMsg(err.message)
      setStatus('error')
      stopAudioLevel()
    }
  }, [messages, speak, stopAudioLevel])

  // ---------------------------------------------------------------------------
  // Speech Recognition
  // ---------------------------------------------------------------------------
  const resetSilenceTimer = useCallback((getCurrentTranscript) => {
    clearTimeout(silenceTimerRef.current)
    silenceTimerRef.current = setTimeout(() => {
      const text = typeof getCurrentTranscript === 'function'
        ? getCurrentTranscript()
        : pendingTextRef.current
      if (text.trim().length > 2) {
        recognitionRef.current?.stop()
      }
    }, SILENCE_TIMEOUT_MS)
  }, [])

  const startListening = useCallback(() => {
    if (!hasRecognition.current) {
      setStatus('no-support')
      setErrorMsg('Speech recognition is not supported in your browser. Please use Chrome or Edge.')
      return
    }
    if (status === 'listening') return

    synthRef.current?.cancel()

    const rec      = getSpeechRecognition()
    rec.continuous = true
    rec.interimResults = true
    rec.lang       = 'en-US'
    recognitionRef.current = rec

    setTranscript('')
    setStatus('listening')
    startAudioLevel('listen')
    pendingTextRef.current = ''

    rec.onresult = (e) => {
      let interim = ''
      let final   = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) final += t
        else interim += t
      }
      const combined = (final + interim).trim()
      setTranscript(combined)
      pendingTextRef.current = combined
      resetSilenceTimer(() => pendingTextRef.current)
    }

    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return
      setErrorMsg(`Recognition error: ${e.error}`)
      setStatus('error')
      stopAudioLevel()
      clearTimeout(silenceTimerRef.current)
    }

    rec.onend = () => {
      clearTimeout(silenceTimerRef.current)
      stopAudioLevel()
      const final = pendingTextRef.current.trim()
      setTranscript('')
      if (final.length > 2) {
        setStatus('thinking')
        ask(final)
      } else {
        setStatus('idle')
      }
    }

    try {
      rec.start()
    } catch {
      setStatus('idle')
      stopAudioLevel()
    }
  }, [status, startAudioLevel, stopAudioLevel, resetSilenceTimer, ask])

  const stopListening = useCallback(() => {
    clearTimeout(silenceTimerRef.current)
    recognitionRef.current?.stop()
  }, [])

  const clearHistory = useCallback(() => {
    synthRef.current?.cancel()
    setMessages([
      {
        role:      'assistant',
        content:   "History cleared! Ask me anything about Mahesh's portfolio.",
        timestamp: new Date(),
      },
    ])
    setStatus('idle')
    setTranscript('')
    setErrorMsg('')
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    const synth = synthRef.current
    return () => {
      clearTimeout(silenceTimerRef.current)
      clearInterval(audioLevelRef.current)
      recognitionRef.current?.abort()
      synth?.cancel()
    }
  }, [])

  return {
    status,
    transcript,
    messages,
    audioLevel,
    errorMsg,
    hasRecognition: hasRecognition.current,
    hasSynthesis: hasSynthesis.current,
    startListening,
    stopListening,
    speak,
    ask,
    clearHistory,
  }
}
