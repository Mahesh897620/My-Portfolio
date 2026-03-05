/**
 * useClaudeExplainer (formerly useGeminiExplainer)
 *
 * Streams a structured AI explanation of a project from the Anthropic Claude API.
 * Requires VITE_ANTHROPIC_API_KEY in .env.
 *
 * States: 'idle' | 'no-key' | 'loading' | 'done' | 'error'
 *
 * Caches per project ID in sessionStorage (30-min TTL).
 */
import { useState, useCallback } from 'react'

const CACHE_TTL    = 30 * 60 * 1000
const MODEL        = 'claude-3-5-haiku-20241022'
const CLAUDE_URL   = '/api/anthropic/v1/messages'
const ANTHROPIC_VERSION = '2023-06-01'

export const SECTION_KEYS = [
  'Problem Solved',
  'Technical Architecture',
  'Challenges Faced',
  'What I Learned',
]

export const SECTION_META = {
  'Problem Solved': {
    icon: '🎯',
    color: 'from-blue-500/20 to-cyan-500/10 dark:from-blue-500/15 dark:to-cyan-500/5',
    border: 'border-blue-200 dark:border-blue-800/50',
    badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  },
  'Technical Architecture': {
    icon: '🏗️',
    color: 'from-violet-500/20 to-purple-500/10 dark:from-violet-500/15 dark:to-purple-500/5',
    border: 'border-violet-200 dark:border-violet-800/50',
    badge: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300',
  },
  'Challenges Faced': {
    icon: '⚡',
    color: 'from-amber-500/20 to-orange-500/10 dark:from-amber-500/15 dark:to-orange-500/5',
    border: 'border-amber-200 dark:border-amber-800/50',
    badge: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
  },
  'What I Learned': {
    icon: '🧠',
    color: 'from-emerald-500/20 to-teal-500/10 dark:from-emerald-500/15 dark:to-teal-500/5',
    border: 'border-emerald-200 dark:border-emerald-800/50',
    badge: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
  },
}

// ── Prompt builder ────────────────────────────────────────────────────────────
function buildPrompt(project) {
  const challengesText = project.challenges?.length
    ? `Key challenges: ${project.challenges.join(' | ')}`
    : ''
  const impactText = project.impact?.length
    ? `Impact metrics: ${project.impact.map((i) => `${i.metric} ${i.label}`).join(', ')}`
    : ''

  return `You are a senior software engineer writing a concise technical breakdown of a software project for a portfolio. Given the project details below, write EXACTLY 4 sections using EXACTLY these headings (with the ## prefix). Each section should be 3-5 sentences, technically precise, and written in first-person from the developer's perspective.

## Problem Solved
## Technical Architecture
## Challenges Faced
## What I Learned

Project details:
- Title: ${project.title}
- Category: ${project.category}
- Description: ${project.description}
- Technical details: ${project.longDescription ?? ''}
- Tech stack: ${project.tags.join(', ')}
${challengesText}
${impactText}

Output ONLY the 4 sections with their ## headings. No introduction, no conclusion, no code blocks.`
}

// ── Section parser ────────────────────────────────────────────────────────────
export function parseSections(text) {
  const result = {}
  const parts  = text.split(/^## /m)
  for (const part of parts) {
    if (!part.trim()) continue
    const nlIdx = part.indexOf('\n')
    if (nlIdx === -1) continue
    const heading = part.slice(0, nlIdx).trim()
    const content = part.slice(nlIdx + 1).trim()
    if (SECTION_KEYS.includes(heading)) result[heading] = content
  }
  return Object.keys(result).length > 0 ? result : null
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export default function useGeminiExplainer() {
  const [status,     setStatus]     = useState('idle')  // idle|no-key|loading|done|error
  const [streamText, setStreamText] = useState('')
  const [sections,   setSections]   = useState(null)
  const [errorMsg,   setErrorMsg]   = useState(null)
  const [currentId,  setCurrentId]  = useState(null)

  const explain = useCallback(async (project, force = false) => {
    const key = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!key) {
      setStatus('no-key')
      return
    }

    setCurrentId(project.id)

    // ── Cache hit ──────────────────────────────────────────────────────────
    if (!force) {
      try {
        const raw = sessionStorage.getItem(`claude_proj_${project.id}`)
        if (raw) {
          const { text, ts } = JSON.parse(raw)
          if (Date.now() - ts < CACHE_TTL) {
            setStreamText(text)
            setSections(parseSections(text))
            setStatus('done')
            return
          }
        }
      } catch { /* corrupt */ }
    }

    // ── Stream from Claude ─────────────────────────────────────────────────────
    setStatus('loading')
    setStreamText('')
    setSections(null)
    setErrorMsg(null)

    try {
      const url = CLAUDE_URL
      const res = await fetch(url, {
        method:  'POST',
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         key,
          'anthropic-version': ANTHROPIC_VERSION,
        },
        body: JSON.stringify({
          model:       MODEL,
          max_tokens: 1200,
          temperature: 0.7,
          stream: true,
          messages: [{ role: 'user', content: buildPrompt(project) }],
        }),
      })

      if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(`Claude API ${res.status}${body ? ': ' + body.slice(0, 120) : ''}`)
      }

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer    = ''
      let fullText  = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() // hold incomplete last line

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const jsonStr = trimmed.slice(5).trim()
          if (!jsonStr || jsonStr === '[DONE]') continue
          try {
            const parsed = JSON.parse(jsonStr)
            // Anthropic SSE: content_block_delta with delta.type === 'text_delta'
            if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
              const chunk = parsed.delta.text ?? ''
              if (chunk) {
                fullText += chunk
                setStreamText(fullText)
              }
            }
          } catch { /* malformed SSE chunk */ }
        }
      }

      const parsed = parseSections(fullText)
      setSections(parsed)
      setStatus('done')

      try {
        sessionStorage.setItem(
          `claude_proj_${project.id}`,
          JSON.stringify({ text: fullText, ts: Date.now() }),
        )
      } catch { /* storage full */ }

    } catch (e) {
      setErrorMsg(e.message ?? 'Unknown error')
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setStreamText('')
    setSections(null)
    setErrorMsg(null)
    setCurrentId(null)
  }, [])

  const regenerate = useCallback((project) => {
    try { sessionStorage.removeItem(`claude_proj_${project.id}`) } catch { /* ignore */ }
    explain(project, true)
  }, [explain])

  return { status, streamText, sections, errorMsg, currentId, explain, reset, regenerate }
}
