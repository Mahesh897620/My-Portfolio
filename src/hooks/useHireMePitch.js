/**
 * useHireMePitch
 *
 * Calls Anthropic Claude API to generate a personalized hiring pitch.
 * Requires VITE_ANTHROPIC_API_KEY in .env.
 */

import { useState, useCallback, useRef } from 'react'
import {
  personalInfo,
  skills,
  projects,
  aboutStats,
} from '../constants/data'

// ---------------------------------------------------------------------------
// Build compact profile snapshot from data.js
// ---------------------------------------------------------------------------
const buildSnapshot = () => {
  const topSkills = skills
    .flatMap((cat) => cat.items.slice(0, 3).map((s) => s.name))
    .join(', ')

  const featuredProjects = projects
    .filter((p) => p.featured)
    .map((p) => `"${p.title}" (${p.tags.slice(0, 4).join(', ')})`)
    .join('; ')

  const allProjects = projects
    .map((p) => `• ${p.title}: ${p.description}`)
    .join('\n')

  const stats = aboutStats.map((s) => `${s.value} ${s.label}`).join(' | ')

  return { topSkills, featuredProjects, allProjects, stats }
}

const SNAP = buildSnapshot()

// ---------------------------------------------------------------------------
// Prompt builder
// ---------------------------------------------------------------------------
const buildPrompt = ({ company, role, requirements }) => `
You are writing a compelling, personalized hiring pitch FROM ${personalInfo.name} TO a hiring manager.

## Candidate Profile
Name:     ${personalInfo.name}
Title:    ${personalInfo.title}
Location: ${personalInfo.location}
Stats:    ${SNAP.stats}
Top Skills: ${SNAP.topSkills}
Featured Projects: ${SNAP.featuredProjects}
All Projects:
${SNAP.allProjects}
Bio: ${personalInfo.bio.join(' ')}

## Target Opportunity
Company:      ${company}
Role:         ${role}
Requirements: ${requirements}

## Task
Write a high-impact, personalized pitch (300–400 words) from ${personalInfo.name} to the hiring team at ${company} for the ${role} position.

Rules:
- Open with a powerful hook mentioning ${company} specifically
- Reference 2-3 concrete projects by name with specific technical details relevant to the requirements
- Map the candidate's skills directly to the stated requirements
- Include 1 specific metric/achievement (use stats above)
- Close with a clear call-to-action and contact info (${personalInfo.email})
- Write in first person (I, my, I've)
- Tone: confident, enthusiastic, professional — NOT generic
- Do NOT use placeholder text, square brackets, or asterisks for emphasis
- Do NOT write "Dear Hiring Manager" — address ${company} directly
- Return plain text only, no markdown
`.trim()

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export default function useHireMePitch() {
  const [status,     setStatus]     = useState('idle')
  const [pitch,      setPitch]      = useState('')
  const [streamText, setStreamText] = useState('')
  const [errorMsg,   setErrorMsg]   = useState('')
  const abortRef = useRef(null)

  const generate = useCallback(async ({ company, role, requirements }) => {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!apiKey) { setStatus('no-key'); return }

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setStatus('loading')
    setPitch('')
    setStreamText('')
    setErrorMsg('')

    const url = '/api/anthropic/v1/messages'

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model:       'claude-3-5-haiku-20241022',
          max_tokens:  600,
          temperature: 0.75,
          stream:      true,
          messages: [{ role: 'user', content: buildPrompt({ company, role, requirements }) }],
        }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error?.message || `API error ${res.status}`)
      }

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText  = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n')) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const json = trimmed.slice(5).trim()
          if (json === '[DONE]') continue
          try {
            const evt  = JSON.parse(json)
            // Anthropic SSE: content_block_delta with delta.type === 'text_delta'
            if (evt?.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
              const text = evt.delta.text
              if (text) { fullText += text; setStreamText(fullText) }
            }
          } catch { /* skip */ }
        }
      }

      setPitch(fullText.trim())
      setStatus('done')
    } catch (err) {
      if (err.name === 'AbortError') return
      setErrorMsg(err.message || 'Something went wrong.')
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    abortRef.current?.abort()
    setStatus('idle')
    setPitch('')
    setStreamText('')
    setErrorMsg('')
  }, [])

  return { status, pitch, streamText, errorMsg, generate, reset }
}
