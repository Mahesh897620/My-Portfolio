/**
 * useDevToPosts
 *
 * Fetches published articles from the Dev.to public API for a given username.
 * Results are cached in sessionStorage (TTL 10 min) to avoid hammering the API.
 * Auto-refreshes every 10 minutes while the component is mounted.
 *
 * Returns:
 *   featured  — first 3 articles sorted by positive_reactions_count desc
 *   rest      — remaining articles sorted the same way
 *   all       — every article
 *   loading   — boolean
 *   error     — string | null
 *   refresh   — () => void  (bypass cache, force re-fetch)
 */
import { useState, useEffect, useCallback, useRef } from 'react'

const CACHE_KEY = 'devto_posts_v1'
const CACHE_TTL = 10 * 60 * 1000   // 10 min
const AUTO_REFRESH_MS = 10 * 60 * 1000

export default function useDevToPosts(username = 'mahesh897620') {
  const [all,     setAll]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const timerRef = useRef(null)

  const fetchPosts = useCallback(async (force = false) => {
    setLoading(true)
    setError(null)

    // ── Cache ──────────────────────────────────────────────────────────────
    if (!force) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY)
        if (raw) {
          const { data, ts } = JSON.parse(raw)
          if (Date.now() - ts < CACHE_TTL) {
            setAll(data)
            setLoading(false)
            return
          }
        }
      } catch { /* corrupt — ignore */ }
    }

    try {
      const res = await fetch(
        `https://dev.to/api/articles?username=${username}&per_page=20`,
        { headers: { Accept: 'application/vnd.forem.api-v1+json' } },
      )
      if (!res.ok) throw new Error(`Dev.to API: ${res.status}`)
      const raw = await res.json()

      // Normalise fields we care about
      const posts = Array.isArray(raw)
        ? raw.map((p) => ({
            id:          p.id,
            title:       p.title,
            description: p.description ?? '',
            url:         p.url,
            coverImage:  p.cover_image ?? p.social_image ?? null,
            readingTime: p.reading_time_minutes ?? 1,
            reactions:   p.positive_reactions_count ?? 0,
            comments:    p.comments_count ?? 0,
            publishedAt: p.published_at,
            tags:        Array.isArray(p.tag_list) ? p.tag_list : [],
          }))
        : []

      // Sort by reactions desc
      posts.sort((a, b) => b.reactions - a.reactions)

      setAll(posts)
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: posts, ts: Date.now() }))
      } catch { /* storage full */ }
    } catch (e) {
      setError(e.message || 'Failed to fetch Dev.to posts')
    } finally {
      setLoading(false)
    }
  }, [username])

  // Initial + auto-refresh
  useEffect(() => {
    fetchPosts()
    timerRef.current = setInterval(() => {
      try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
      fetchPosts(true)
    }, AUTO_REFRESH_MS)
    return () => clearInterval(timerRef.current)
  }, [fetchPosts])

  const refresh = useCallback(() => {
    clearInterval(timerRef.current)
    try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
    fetchPosts(true)
    timerRef.current = setInterval(() => {
      try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
      fetchPosts(true)
    }, AUTO_REFRESH_MS)
  }, [fetchPosts])

  const featured = all.slice(0, 3)
  const rest     = all.slice(3)

  return { all, featured, rest, loading, error, refresh }
}
