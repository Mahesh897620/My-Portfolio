import { useState, useEffect, useCallback, useRef } from 'react'

const CACHE_KEY = 'gh_stats_v2'
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes
const AUTO_REFRESH_MS = 5 * 60 * 1000 // auto-refresh every 5 min

// Language colour palette (matches GitHub's colour map)
const LANG_COLORS = {
  JavaScript:  '#f1e05a',
  TypeScript:  '#3178c6',
  Python:      '#3572A5',
  HTML:        '#e34c26',
  CSS:         '#563d7c',
  Java:        '#b07219',
  Go:          '#00ADD8',
  Rust:        '#dea584',
  'C++':       '#f34b7d',
  C:           '#555555',
  Ruby:        '#701516',
  PHP:         '#4F5D95',
  Swift:       '#F05138',
  Kotlin:      '#A97BFF',
  Shell:       '#89e051',
  Dockerfile:  '#384d54',
  Vue:         '#41b883',
  Svelte:      '#ff3e00',
  Dart:        '#00B4AB',
  'Jupyter Notebook': '#DA5B0B',
}

/**
 * useGitHubStats
 *
 * Fetches live public GitHub data for `username`.
 * Results are cached in sessionStorage (TTL 5 min) to avoid hitting the
 * unauthenticated rate limit (60 req/hr) during normal browsing.
 * Auto-refreshes every 5 minutes while the component is mounted.
 *
 * Adds:
 *   - languageBreakdown: [{ name, count, color, percentage }]
 *   - topRepos limited to 5 (by stars)
 *
 * Add VITE_GITHUB_TOKEN to .env for 5 000 req/hr (optional).
 *
 * @returns {{ stats, loading, error, refresh }}
 */
export default function useGitHubStats(username = 'Mahesh897620') {
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const timerRef = useRef(null)

  const fetchStats = useCallback(async (force = false) => {
    setLoading(true)
    setError(null)

    // ── Session cache ──────────────────────────────────────────────────────
    if (!force) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY)
        if (raw) {
          const { data, ts } = JSON.parse(raw)
          if (Date.now() - ts < CACHE_TTL) {
            setStats(data)
            setLoading(false)
            return
          }
        }
      } catch { /* corrupt cache — ignore */ }
    }

    try {
      const headers = {}
      const token = import.meta.env.VITE_GITHUB_TOKEN
      if (token) headers['Authorization'] = `Bearer ${token}`

      // Fetch user profile, repos, and recent events in parallel
      const [userRes, reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${username}`, { headers }),
        fetch(
          `https://api.github.com/users/${username}/repos?per_page=100&sort=pushed`,
          { headers },
        ),
        fetch(
          `https://api.github.com/users/${username}/events?per_page=30`,
          { headers },
        ),
      ])

      if (!userRes.ok)  throw new Error(`GitHub API: ${userRes.status} on /users`)
      if (!reposRes.ok) throw new Error(`GitHub API: ${reposRes.status} on /repos`)

      const [user, repos, rawEvents] = await Promise.all([
        userRes.json(),
        reposRes.json(),
        eventsRes.ok ? eventsRes.json() : Promise.resolve([]),
      ])

      // Guard: repos can return an error object if the user has no repos
      const repoList = Array.isArray(repos) ? repos : []

      const totalStars = repoList.reduce((n, r) => n + (r.stargazers_count ?? 0), 0)
      const totalForks = repoList.reduce((n, r) => n + (r.forks_count      ?? 0), 0)

      // Top 5 repos by stars (non-forks preferred)
      const topRepos = [...repoList]
        .filter((r) => !r.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 5)

      // ── Language breakdown ────────────────────────────────────────────────
      // Count non-fork repos per language
      const langCounts = {}
      repoList
        .filter((r) => !r.fork && r.language)
        .forEach((r) => {
          langCounts[r.language] = (langCounts[r.language] || 0) + 1
        })

      const totalLangRepos = Object.values(langCounts).reduce((n, c) => n + c, 0) || 1
      const languageBreakdown = Object.entries(langCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 8)
        .map(([name, count]) => ({
          name,
          count,
          color: LANG_COLORS[name] ?? '#6366f1',
          percentage: Math.round((count / totalLangRepos) * 100),
        }))

      // ── Recent commits timeline (PushEvents only) ─────────────────────────
      const eventList = Array.isArray(rawEvents) ? rawEvents : []
      const recentCommits = eventList
        .filter((e) => e.type === 'PushEvent')
        .slice(0, 10)
        .map((e) => ({
          id:        e.id,
          repo:      e.repo?.name ?? '',
          message:   e.payload?.commits?.[0]?.message?.split('\n')[0] ?? '(no message)',
          count:     e.payload?.commits?.length ?? 1,
          date:      e.created_at,
          sha:       e.payload?.commits?.[0]?.sha?.slice(0, 7) ?? '',
        }))

      const data = {
        login:              user.login,
        name:               user.name || user.login,
        bio:                user.bio,
        avatarUrl:          user.avatar_url,
        htmlUrl:            user.html_url,
        publicRepos:        user.public_repos  ?? 0,
        followers:          user.followers     ?? 0,
        following:          user.following     ?? 0,
        totalStars,
        totalForks,
        topRepos,
        languageBreakdown,
        recentCommits,
        fetchedAt:          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        fetchedAtMs:        Date.now(),
      }

      setStats(data)
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() }))
      } catch { /* storage full — ignore */ }
    } catch (e) {
      setError(e.message || 'Failed to fetch GitHub data')
    } finally {
      setLoading(false)
    }
  }, [username])

  // Initial fetch + auto-refresh every 5 min
  useEffect(() => {
    fetchStats()
    timerRef.current = setInterval(() => {
      try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
      fetchStats(true)
    }, AUTO_REFRESH_MS)
    return () => clearInterval(timerRef.current)
  }, [fetchStats])

  /** Call refresh() to bypass cache and re-fetch immediately */
  const refresh = useCallback(() => {
    clearInterval(timerRef.current)
    try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
    fetchStats(true)
    // restart the timer
    timerRef.current = setInterval(() => {
      try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
      fetchStats(true)
    }, AUTO_REFRESH_MS)
  }, [fetchStats])

  return { stats, loading, error, refresh }
}
