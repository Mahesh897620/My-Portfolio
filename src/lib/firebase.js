// ─────────────────────────────────────────────────────────────────────────────
// src/lib/firebase.js
//
// Initialises the Firebase app once.  All other files import { db, auth } from
// here.  If the required env vars are absent the module exports `null` values
// and every consumer silently no-ops — the portfolio works without Firebase.
//
// Required env vars (Realtime Database project):
//   VITE_FIREBASE_API_KEY
//   VITE_FIREBASE_AUTH_DOMAIN
//   VITE_FIREBASE_DATABASE_URL      ← must be a Realtime Database URL
//   VITE_FIREBASE_PROJECT_ID
//   VITE_FIREBASE_APP_ID
// ─────────────────────────────────────────────────────────────────────────────
import { initializeApp, getApps } from 'firebase/app'
import { getDatabase }            from 'firebase/database'
import { getAuth }                from 'firebase/auth'

const {
  VITE_FIREBASE_API_KEY:             apiKey,
  VITE_FIREBASE_AUTH_DOMAIN:         authDomain,
  VITE_FIREBASE_DATABASE_URL:        databaseURL,
  VITE_FIREBASE_PROJECT_ID:          projectId,
  VITE_FIREBASE_APP_ID:              appId,
  VITE_FIREBASE_MESSAGING_SENDER_ID: messagingSenderId,
  VITE_FIREBASE_STORAGE_BUCKET:      storageBucket,
} = import.meta.env

// Guard — if the critical env vars are missing, export nulls
export const FIREBASE_READY =
  Boolean(apiKey && authDomain && databaseURL && projectId && appId)

let _app, _db, _auth

if (FIREBASE_READY) {
  // Vite HMR can re-run this module; avoid re-initialising
  _app  = getApps().length ? getApps()[0]
        : initializeApp({ apiKey, authDomain, databaseURL, projectId, appId,
                          messagingSenderId, storageBucket })
  _db   = getDatabase(_app)
  _auth = getAuth(_app)
}

export const app  = _app  ?? null
export const db   = _db   ?? null
export const auth = _auth ?? null
