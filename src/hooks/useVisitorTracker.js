import { useEffect } from 'react'
import {
  ref, set, onValue, onDisconnect,
  serverTimestamp, get,
} from 'firebase/database'
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth'
import { db, auth, FIREBASE_READY } from '../lib/firebase'

// ─────────────────────────────────────────────────────────────────────────────
// Geo fetch — ipapi.co, cached in sessionStorage so we only call once per tab
// ─────────────────────────────────────────────────────────────────────────────
const GEO_CACHE_KEY = 'visitor_geo'

async function fetchGeo() {
  try {
    const cached = sessionStorage.getItem(GEO_CACHE_KEY)
    if (cached) return JSON.parse(cached)

    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 4000)      // 4s timeout
    const res   = await fetch('https://ipapi.co/json/', { signal: ctrl.signal })
    clearTimeout(timer)

    if (!res.ok) throw new Error('geo failed')
    const data = await res.json()

    const geo = {
      country:     data.country_name ?? 'Unknown',
      countryCode: data.country      ?? 'XX',
      city:        data.city         ?? '',
      lat:         data.latitude     ?? 0,
      lon:         data.longitude    ?? 0,
    }
    sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(geo))
    return geo
  } catch {
    return { country: 'Unknown', countryCode: 'XX', city: '', lat: 0, lon: 0 }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// useVisitorTracker
//
// Call once at the app root.  Does three things:
//
//   1. Signs in anonymously (or reuses an existing session token).
//   2. Writes/updates a visitor record at /visitors/{uid} with geo data.
//   3. Registers an online-presence entry at /presence/{uid} that Firebase
//      automatically removes when the tab closes (onDisconnect).
//
// Silently no-ops if FIREBASE_READY is false.
// ─────────────────────────────────────────────────────────────────────────────
export default function useVisitorTracker() {
  useEffect(() => {
    if (!FIREBASE_READY) return

    let unsubAuth

    async function start() {
      // ── 1. Sign in (or reuse cached anonymous credential) ─────────────────
      try {
        await signInAnonymously(auth)
      } catch {
        return   // auth failed — skip tracking silently
      }

      // ── 2. Wait for the auth state so we have the uid ─────────────────────
      unsubAuth = onAuthStateChanged(auth, async (user) => {
        if (!user) return
        const { uid } = user

        // ── 3. Fetch geo (once per session, cached) ────────────────────────
        const geo = await fetchGeo()

        // ── 4. Write / merge visitor record ───────────────────────────────
        const visitorRef = ref(db, `visitors/${uid}`)
        const snap       = await get(visitorRef)

        await set(visitorRef, {
          country:     geo.country,
          countryCode: geo.countryCode,
          city:        geo.city,
          lat:         geo.lat,
          lon:         geo.lon,
          lastSeen:    serverTimestamp(),
          firstSeen:   snap.exists() ? snap.val().firstSeen : serverTimestamp(),
        })

        // ── 5. Presence — auto-removed when the tab / browser closes ───────
        const presenceRef = ref(db, `presence/${uid}`)
        const connRef     = ref(db, '.info/connected')

        const unsubConn = onValue(connRef, (snap) => {
          if (!snap.val()) return          // offline — nothing to do
          // Register cleanup BEFORE setting value to avoid race conditions
          onDisconnect(presenceRef).remove()
          set(presenceRef, { uid, ts: Date.now() })
        })

        // Cleanup on hook unmount (SPA navigation away)
        return () => unsubConn()
      })
    }

    start()

    return () => {
      if (unsubAuth) unsubAuth()
    }
  }, [])
}
