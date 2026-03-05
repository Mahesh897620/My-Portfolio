/**
 * useContributionData
 *
 * Fetches GitHub public events for `username` (up to 3 pages of 100 events
 * each — maximum the unauthenticated API exposes) and aggregates them into a
 * day-keyed map { "YYYY-MM-DD": count } covering the last 52 weeks.
 *
 * Counted event types: PushEvent (weighted by # commits), PullRequestEvent,
 * IssuesEvent, IssueCommentEvent, CreateEvent, PullRequestReviewEvent.
 *
 * Results are cached in sessionStorage for 5 min (same TTL as useGitHubStats).
 */
import { useState, useEffect, useCallback } from 'react'

const CACHE_KEY = 'gh_heatmap_v2'
const CACHE_TTL = 5 * 60 * 1000

// Weight per event type (mirrors what GitHub counts)
const WEIGHTS = {
  PushEvent:               null, // handled separately — weight per commit
  PullRequestEvent:        1,
  IssuesEvent:             1,
  IssueCommentEvent:       1,
  CreateEvent:             1,
  PullRequestReviewEvent:  1,
  CommitCommentEvent:      1,
  DeleteEvent:             0,
  WatchEvent:              0,
  ForkEvent:               0,
  MemberEvent:             0,
  PublicEvent:             0,
  GollumEvent:             1,
  ReleaseEvent:            1,
}

/** Returns "YYYY-MM-DD" for a Date object */
function toKey(date) {
  return date.toISOString().slice(0, 10)
}

/** Build the 52-week day scaffold starting from the most recent Sunday */
export function buildDayGrid() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  // Roll back to the most recent Saturday so the grid ends on a full week
  const endDate = new Date(today)
  // Advance to the next Saturday if today isn't one
  const dayOfWeek = endDate.getDay() // 0=Sun … 6=Sat
  const daysToSat = (6 - dayOfWeek + 7) % 7
  endDate.setDate(endDate.getDate() + daysToSat)

  const startDate = new Date(endDate)
  startDate.setDate(startDate.getDate() - 52 * 7 + 1)

  const days = []
  const cur = new Date(startDate)
  while (cur <= endDate) {
    days.push(toKey(new Date(cur)))
    cur.setDate(cur.getDate() + 1)
  }
  return { days, startDate, endDate }
}

/** Compute current + longest streak from a day-keyed map */
export function computeStreaks(countMap, days) {
  const today = toKey(new Date())
  const yesterday = toKey(new Date(Date.now() - 86400000))

  let longest = 0
  let current = 0
  let run = 0

  // Sort all days in the full year range
  const sorted = [...days].sort()

  for (let i = 0; i < sorted.length; i++) {
    if ((countMap[sorted[i]] || 0) > 0) {
      run++
      if (run > longest) longest = run
    } else {
      run = 0
    }
  }

  // Current streak = consecutive days from today (or yesterday) backwards
  // that have contributions
  const allKeys = Object.keys(countMap)
    .filter((k) => (countMap[k] || 0) > 0)
    .sort()
    .reverse()

  if (allKeys.length > 0) {
    const mostRecent = allKeys[0]
    if (mostRecent === today || mostRecent === yesterday) {
      const checkDate = new Date(mostRecent)
      let streak = 0
      while (true) {
        const key = toKey(checkDate)
        if ((countMap[key] || 0) > 0) {
          streak++
          checkDate.setDate(checkDate.getDate() - 1)
        } else {
          break
        }
      }
      current = streak
    }
  }

  return { longest, current }
}

export default function useContributionData(username) {
  const [countMap,  setCountMap]  = useState(null) // { "YYYY-MM-DD": n }
  const [loading,   setLoading]   = useState(true)
  const [error,     setError]     = useState(null)

  const fetchData = useCallback(async (force = false) => {
    setLoading(true)
    setError(null)

    // Session cache
    if (!force) {
      try {
        const raw = sessionStorage.getItem(CACHE_KEY)
        if (raw) {
          const { data, ts } = JSON.parse(raw)
          if (Date.now() - ts < CACHE_TTL) {
            setCountMap(data)
            setLoading(false)
            return
          }
        }
      } catch { /* ignore */ }
    }

    try {
      const headers = {}
      const token = import.meta.env.VITE_GITHUB_TOKEN
      if (token) headers['Authorization'] = `Bearer ${token}`

      // GitHub Events API — max 300 events (3 pages × 100)
      const pages = await Promise.all(
        [1, 2, 3].map((page) =>
          fetch(
            `https://api.github.com/users/${username}/events/public?per_page=100&page=${page}`,
            { headers }
          ).then((r) => (r.ok ? r.json() : []))
            .catch(() => [])
        )
      )

      const events = pages.flat()

      const map = {}

      for (const ev of events) {
        const key = ev.created_at?.slice(0, 10)
        if (!key) continue

        if (ev.type === 'PushEvent') {
          const n = ev.payload?.commits?.length || ev.payload?.distinct_size || 1
          map[key] = (map[key] || 0) + n
        } else if (WEIGHTS[ev.type]) {
          map[key] = (map[key] || 0) + WEIGHTS[ev.type]
        }
      }

      setCountMap(map)
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data: map, ts: Date.now() }))
      } catch { /* storage full */ }
    } catch (e) {
      setError(e.message || 'Failed to fetch contribution data')
    } finally {
      setLoading(false)
    }
  }, [username])

  useEffect(() => { fetchData() }, [fetchData])

  const refresh = useCallback(() => {
    try { sessionStorage.removeItem(CACHE_KEY) } catch { /* ignore */ }
    fetchData(true)
  }, [fetchData])

  return { countMap, loading, error, refresh }
}
