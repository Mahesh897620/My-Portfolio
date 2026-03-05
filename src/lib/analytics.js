// ─────────────────────────────────────────────────────────────────────────────
// src/lib/analytics.js
//
// Dual-layer analytics:
//   1. Google Analytics 4 (gtag) — real GA4 events fired when VITE_GA_ID is set
//   2. localStorage mirror — every event stored locally so the /admin dashboard
//      can display metrics without needing a backend or GA API access.
//
// Usage:
//   import { trackEvent, trackPageView } from '../lib/analytics'
//   trackPageView('/about', 'About')
//   trackEvent('project_click', { project_name: 'My App', category: 'Web' })
// ─────────────────────────────────────────────────────────────────────────────

const LS_KEY    = 'portfolio_analytics'
const MAX_ITEMS = 2000          // cap stored events to avoid runaway storage

// ── GA4 initialisation ───────────────────────────────────────────────────────
let _gaId = null

/**
 * Load gtag.js script and configure it for the given Measurement ID.
 * Safe to call multiple times — subsequent calls are ignored.
 */
export function initGA(measurementId) {
  if (!measurementId || typeof window === 'undefined' || _gaId) return
  _gaId = measurementId

  // Inject the gtag async script
  const s    = document.createElement('script')
  s.src      = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`
  s.async    = true
  document.head.appendChild(s)

  // Initialise the dataLayer queue and gtag helper
  window.dataLayer = window.dataLayer || []
  function gtag(...args) { window.dataLayer.push(args) }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', measurementId, {
    send_page_view: false,    // we send page_view manually per navigation
    anonymize_ip: true,
  })
}

// ── Public tracking helpers ──────────────────────────────────────────────────

/** Fire a GA4 page_view event and store it locally. */
export function trackPageView(path, title = document.title) {
  _gtag('event', 'page_view', { page_path: path, page_title: title })
  _store('page_view', { path, title })
}

/** Fire a named GA4 event and store it locally. */
export function trackEvent(name, params = {}) {
  _gtag('event', name, params)
  _store(name, params)
}

// ── Shorthand event helpers ──────────────────────────────────────────────────

export const trackProjectClick   = (project_name, category = '') =>
  trackEvent('project_click', { project_name, category })

export const trackSectionView    = (section, depth = '100%') =>
  trackEvent('section_view', { section, depth })

export const trackResumeDownload = () =>
  trackEvent('resume_download', {})

export const trackContactSubmit  = (status = 'success') =>
  trackEvent('contact_submit', { status })

export const trackChatbotMessage = () =>
  trackEvent('chatbot_message', {})

// ── localStorage helpers for Admin dashboard ─────────────────────────────────

/** Return all stored analytics events (newest-first). */
export function getStoredEvents() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]')
  } catch {
    return []
  }
}

/** Clear all stored analytics events. */
export function clearStoredEvents() {
  try { localStorage.removeItem(LS_KEY) } catch { /* ignore */ }
}

// ── Private helpers ──────────────────────────────────────────────────────────

function _gtag(command, ...rest) {
  if (typeof window.gtag === 'function') {
    window.gtag(command, ...rest)
  }
}

function _store(name, params) {
  try {
    const raw = localStorage.getItem(LS_KEY)
    const arr = raw ? JSON.parse(raw) : []
    arr.push({ name, params, ts: Date.now() })
    // Trim oldest events if we exceed cap
    if (arr.length > MAX_ITEMS) arr.splice(0, arr.length - MAX_ITEMS)
    localStorage.setItem(LS_KEY, JSON.stringify(arr))
  } catch {
    /* Storage full or private browsing — fail silently */
  }
}
