/**
 * useResumeAnalyzer — Claude-powered resume/JD matching hook.
 *
 * Returns:
 *   status        'idle' | 'no-key' | 'loading' | 'done' | 'error'
 *   result        Parsed analysis object (null until done)
 *   streamText    Raw streamed text (shown during loading)
 *   errorMsg      Error message string
 *   analyze(jd)   Start analysis for a job description string
 *   reset()       Clear back to idle
 */

import { useState, useCallback, useRef } from 'react'
import { personalInfo, skills, projects } from '../constants/data'

// ---------------------------------------------------------------------------
// Build a compact profile snapshot from data.js so the prompt is grounded
// ---------------------------------------------------------------------------
const buildProfileSnapshot = () => {
  const allSkills = skills.flatMap((cat) =>
    cat.items.map((s) => `${s.name} (${s.level}%)`)
  )
  const projectList = projects.map(
    (p) => `"${p.title}" — ${p.category}: ${p.description}`
  )
  return `
CANDIDATE PROFILE
-----------------
Name        : ${personalInfo.name}
Role        : ${personalInfo.title}
Location    : ${personalInfo.location}
Bio         : ${personalInfo.bio.join(' ')}

Skills (with self-assessed proficiency)
${allSkills.join(', ')}

Projects
${projectList.join('\n')}
`.trim()
}

const PROFILE_SNAPSHOT = buildProfileSnapshot()

// ---------------------------------------------------------------------------
// Prompt builder
// ---------------------------------------------------------------------------
const buildPrompt = (jobDescription) => `
You are an expert technical recruiter and career coach.

${PROFILE_SNAPSHOT}

JOB DESCRIPTION
---------------
${jobDescription}

TASK
----
Analyze how well the candidate matches this job description using the profile above.
Respond ONLY with a valid JSON object — no markdown fences, no extra text — matching exactly this schema:

{
  "matchScore": <integer 0-100>,
  "matchLevel": <"Excellent Match" | "Strong Match" | "Good Match" | "Partial Match" | "Low Match">,
  "summary": "<2-3 sentence executive summary of the fit>",
  "matchingSkills": ["skill1", "skill2"],
  "partialMatches": [{ "skill": "SkillName", "note": "brief note" }],
  "missingSkills": ["skill1", "skill2"],
  "strengths": ["strength1", "strength2", "strength3"],
  "suggestions": [
    { "area": "Area Name", "action": "Specific actionable suggestion" }
  ],
  "coverLetter": "<A full, professional, personalized cover letter of 3-4 paragraphs addressing the JD requirements, written in first person as the candidate. Include specific project/skill references.>"
}

Rules:
- matchScore should reflect honest skill overlap, project relevance, and experience alignment.
- matchingSkills: skills the candidate clearly has that the JD needs.
- partialMatches: skills the candidate has but at a lower level than required.
- missingSkills: skills the JD needs that the candidate lacks.
- suggestions: 3-5 concrete, actionable items to improve the match.
- coverLetter: address the specific company/role context from the JD.
- Respond with ONLY the JSON — no preamble, no code fences.
`.trim()

// ---------------------------------------------------------------------------
// Parse Claude JSON response (robust to minor formatting issues)
// ---------------------------------------------------------------------------
export const parseAnalysis = (raw) => {
  try {
    // Strip markdown code fences if model adds them despite instructions
    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim()
    const parsed = JSON.parse(cleaned)
    // Validate key fields exist
    if (typeof parsed.matchScore !== 'number') return null
    return parsed
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export default function useResumeAnalyzer() {
  const [status,     setStatus]     = useState('idle')
  const [result,     setResult]     = useState(null)
  const [streamText, setStreamText] = useState('')
  const [errorMsg,   setErrorMsg]   = useState('')
  const abortRef = useRef(null)

  const analyze = useCallback(async (jobDescription) => {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!apiKey) {
      setStatus('no-key')
      return
    }

    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setStatus('loading')
    setResult(null)
    setStreamText('')
    setErrorMsg('')

    const url = '/api/anthropic/v1/messages'

    const body = JSON.stringify({
      model:       'claude-3-5-haiku-20241022',
      max_tokens:  2000,
      temperature: 0.4,
      stream:      true,
      messages: [{ role: 'user', content: buildPrompt(jobDescription) }],
    })

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         apiKey,
          'anthropic-version': '2023-06-01',
        },
        body,
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error?.message || `API error ${res.status}`)
      }

      const reader  = res.body.getReader()
      const decoder = new TextDecoder()
      let   fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n')) {
          const trimmed = line.trim()
          if (!trimmed.startsWith('data:')) continue
          const jsonStr = trimmed.slice(5).trim()
          if (jsonStr === '[DONE]') continue
          try {
            const evt = JSON.parse(jsonStr)
            // Anthropic SSE: content_block_delta with delta.type === 'text_delta'
            if (evt?.type === 'content_block_delta' && evt.delta?.type === 'text_delta') {
              const text = evt.delta.text
              if (text) {
                fullText += text
                setStreamText(fullText)
              }
            }
          } catch { /* skip malformed SSE lines */ }
        }
      }

      const parsed = parseAnalysis(fullText)
      if (parsed) {
        setResult(parsed)
        setStatus('done')
      } else {
        setErrorMsg('Could not parse the AI response. Please try again.')
        setStatus('error')
      }
    } catch (err) {
      if (err.name === 'AbortError') return
      setErrorMsg(err.message || 'An unexpected error occurred.')
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    if (abortRef.current) abortRef.current.abort()
    setStatus('idle')
    setResult(null)
    setStreamText('')
    setErrorMsg('')
  }, [])

  return { status, result, streamText, errorMsg, analyze, reset }
}
