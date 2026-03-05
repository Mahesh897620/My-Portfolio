import { useState, useEffect, useRef } from 'react'
import { ref, onValue } from 'firebase/database'
import { db, FIREBASE_READY } from '../lib/firebase'

// ─────────────────────────────────────────────────────────────────────────────
// useVisitorCount
//
// Returns:
//   count         — number of users currently viewing (from /presence node)
//   locations     — array of { lat, lon, country, countryCode, city } for /admin
//                   world-map, de-duped to one marker per unique countryCode
//   totalVisitors — total lifetime visitor records in /visitors
//   isReady       — false until first Firebase snapshot arrives
//
// All values are 0/[] while Firebase is not configured or loading.
// ─────────────────────────────────────────────────────────────────────────────
export default function useVisitorCount() {
  const [count,         setCount]         = useState(0)
  const [locations,     setLocations]     = useState([])
  const [totalVisitors, setTotalVisitors] = useState(0)
  const [isReady,       setIsReady]       = useState(false)

  // Debounce rapid presence-change bursts (e.g. cascade of sign-ins on load)
  const countTimer = useRef(null)

  useEffect(() => {
    if (!FIREBASE_READY) {
      setIsReady(true)
      return
    }

    // ── Presence (active viewers) ────────────────────────────────────────────
    const presenceUnsub = onValue(ref(db, 'presence'), (snap) => {
      const raw = snap.exists() ? Object.keys(snap.val()).length : 0

      clearTimeout(countTimer.current)
      countTimer.current = setTimeout(() => {
        setCount(Math.max(1, raw))     // always at least 1 — the current viewer
        setIsReady(true)
      }, 400)                          // gentle debounce
    })

    // ── Visitors (all-time, for the world map) ────────────────────────────────
    const visitorsUnsub = onValue(ref(db, 'visitors'), (snap) => {
      if (!snap.exists()) {
        setLocations([])
        setTotalVisitors(0)
        return
      }

      const records = Object.values(snap.val())
      setTotalVisitors(records.length)

      // De-dupe: one marker per countryCode (use first seen entry's lat/lon)
      const seen  = new Map()
      for (const v of records) {
        if (!v.countryCode || v.countryCode === 'XX') continue
        if (!seen.has(v.countryCode)) {
          seen.set(v.countryCode, {
            lat:         v.lat ?? 0,
            lon:         v.lon ?? 0,
            country:     v.country     ?? v.countryCode,
            countryCode: v.countryCode,
            city:        v.city        ?? '',
            count:       1,
          })
        } else {
          seen.get(v.countryCode).count++
        }
      }

      setLocations([...seen.values()])
    })

    return () => {
      presenceUnsub()
      visitorsUnsub()
      clearTimeout(countTimer.current)
    }
  }, [])

  return { count, locations, totalVisitors, isReady }
}
