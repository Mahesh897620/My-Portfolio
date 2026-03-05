/**
 * ThemePicker.jsx
 *
 * A floating palette button + slide-in panel on the right edge of the screen.
 * Lets visitors switch between 5 colour themes; persists via localStorage.
 *
 * Positioning stack (bottom → top, right side):
 *   bottom-5 (ChatBot fab)
 *   bottom-[5.5rem] (VoiceAssistant)
 *   bottom-[9.5rem] (InstallPrompt)
 *   This panel trigger sits at vertical-center of viewport (top-1/2) so it
 *   never conflicts with the bottom-right cluster.
 *
 * z-index: 955 (below modals at 960, above most UI)
 */
import { useState, useEffect, useRef, useCallback, memo } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { COLOR_THEMES } from '../constants/themes'

// ── Dual-color swatch circle (primary on left, accent on right) ───────────
const Swatch = memo(function Swatch({ swatch, swatchAccent, size = 32, ring = false }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`relative flex-shrink-0 rounded-full overflow-hidden shadow-md
                  ${ring ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-current' : ''}`}
    >
      {/* Left half — primary */}
      <div className="absolute inset-0 left-0 w-1/2" style={{ background: swatch }} />
      {/* Right half — accent */}
      <div className="absolute inset-0 left-1/2" style={{ background: swatchAccent }} />
    </div>
  )
})

// ── Sun / Moon icons ──────────────────────────────────────────────────────
function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41
               M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}
function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
}
function PaletteIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c.83 0 1.5-.67 1.5-1.5
               0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-.99 0-.83.67-1.5 1.5-1.5H16
               c2.76 0 5-2.24 5-5 0-4.97-4.03-9-9-9z" />
      <circle cx="6.5"  cy="11.5" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="9.5"  cy="7.5"  r="1.5" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="7.5"  r="1.5" fill="currentColor" stroke="none" />
      <circle cx="17.5" cy="11.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  )
}
function CloseIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" viewBox="0 0 24 24">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  )
}

// ── Main component ────────────────────────────────────────────────────────
export default function ThemePicker() {
  const { isDark, toggleDark, colorTheme, setColorTheme, colorThemeObj } = useTheme()
  const [open, setOpen] = useState(false)
  const panelRef = useRef(null)

  // Close on click-outside
  useEffect(() => {
    if (!open) return
    const handle = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false)
    }
    // Slight delay so the open-click itself isn't caught
    const id = setTimeout(() => document.addEventListener('mousedown', handle), 80)
    return () => {
      clearTimeout(id)
      document.removeEventListener('mousedown', handle)
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const handle = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [open])

  // Prevent body scroll while panel is open on mobile
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const handleSelect = useCallback((id) => {
    setColorTheme(id)
  }, [setColorTheme])

  return createPortal(
    <>
      {/* ── Backdrop (mobile) ──────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="tp-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-[954] lg:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* ── Trigger tab — always visible on the right edge ────────────── */}
      <motion.button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open theme picker"
        aria-expanded={open}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-[956]
                   flex flex-col items-center justify-center gap-1
                   px-1.5 py-3 rounded-l-xl
                   bg-white dark:bg-slate-800
                   border border-r-0 border-slate-200 dark:border-slate-700
                   shadow-xl shadow-black/10 dark:shadow-black/40
                   text-slate-600 dark:text-slate-300
                   hover:text-primary-600 dark:hover:text-primary-400
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                   transition-colors duration-200"
        animate={{ x: open ? -288 : 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 280 }}
      >
        {/* Live mini-swatch of current theme */}
        <Swatch swatch={colorThemeObj.swatch} swatchAccent={colorThemeObj.swatchAccent} size={22} />
        {/* Palette icon */}
        <PaletteIcon />
        {/* Vertical label */}
        <span
          className="text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500"
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          Theme
        </span>
      </motion.button>

      {/* ── Slide-in panel ────────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            key="tp-panel"
            role="dialog"
            aria-label="Theme picker panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-72 sm:w-80 z-[955]
                       flex flex-col
                       bg-white dark:bg-slate-900
                       border-l border-slate-200 dark:border-slate-700/80
                       shadow-2xl shadow-black/20 dark:shadow-black/50
                       overflow-hidden"
          >
            {/* ── Header ── */}
            <div
              className="flex items-center justify-between px-5 py-4
                          border-b border-slate-100 dark:border-slate-800"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center
                              bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400"
                >
                  <PaletteIcon />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                    Choose Theme
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    Persists across visits
                  </p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close theme picker"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white
                           hover:bg-slate-100 dark:hover:bg-slate-800
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                           transition-colors duration-150"
              >
                <CloseIcon />
              </button>
            </div>

            {/* ── Theme list ── */}
            <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1.5">
              {COLOR_THEMES.map((t) => {
                const isActive = colorTheme === t.id
                return (
                  <button
                    key={t.id}
                    onClick={() => handleSelect(t.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left
                                border transition-all duration-200 group
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                      ${isActive
                        ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700/60'
                        : 'bg-transparent border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700/50'
                      }`}
                    aria-pressed={isActive}
                  >
                    {/* Dual-color swatch */}
                    <Swatch
                      swatch={t.swatch}
                      swatchAccent={t.swatchAccent}
                      size={38}
                      ring={isActive}
                    />

                    {/* Labels */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base leading-none">{t.emoji}</span>
                        <span className={`text-sm font-semibold leading-tight truncate
                          ${isActive
                            ? 'text-primary-700 dark:text-primary-300'
                            : 'text-slate-800 dark:text-slate-200'}`}
                        >
                          {t.label}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-snug line-clamp-2">
                        {t.description}
                      </p>
                    </div>

                    {/* Active check */}
                    {isActive ? (
                      <span className="text-primary-600 dark:text-primary-400">
                        <CheckIcon />
                      </span>
                    ) : (
                      <span className="text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-60 transition-opacity">
                        <CheckIcon />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            {/* ── Footer: dark / light toggle ── */}
            <div
              className="px-4 py-4 border-t border-slate-100 dark:border-slate-800"
            >
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2.5">
                Appearance
              </p>
              <div
                className="flex items-center justify-between
                           px-4 py-3 rounded-xl
                           bg-slate-50 dark:bg-slate-800/60
                           border border-slate-200 dark:border-slate-700/50"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-sm">{isDark ? '🌙' : '☀️'}</span>
                  <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                  </span>
                </div>

                {/* Toggle pill */}
                <button
                  onClick={toggleDark}
                  role="switch"
                  aria-checked={isDark}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-300
                              focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                    ${isDark
                      ? 'bg-primary-600 dark:bg-primary-500'
                      : 'bg-slate-300'}`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm
                                flex items-center justify-center
                                transition-transform duration-300
                      ${isDark ? 'translate-x-5' : 'translate-x-0'}`}
                  >
                    <span className={`transition-opacity duration-200 ${isDark ? 'opacity-100' : 'opacity-0'} absolute`}>
                      <MoonIcon />
                    </span>
                    <span className={`transition-opacity duration-200 ${isDark ? 'opacity-0' : 'opacity-100'} absolute`}>
                      <SunIcon />
                    </span>
                  </span>
                </button>
              </div>

              {/* Current theme display */}
              <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg
                              bg-slate-50 dark:bg-slate-800/40
                              border border-slate-100 dark:border-slate-700/30">
                <Swatch swatch={colorThemeObj.swatch} swatchAccent={colorThemeObj.swatchAccent} size={20} />
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {colorThemeObj.emoji} {colorThemeObj.label}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  )
}
