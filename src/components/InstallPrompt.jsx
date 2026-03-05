import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaTimes, FaDownload, FaMobileAlt } from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'

const STORAGE_KEY  = 'pwa-install-dismissed'
const SHOW_DELAY   = 30_000   // 30 seconds
const DISMISS_DAYS = 7        // re-show after 7 days

function wasRecentlyDismissed() {
  try {
    const ts = localStorage.getItem(STORAGE_KEY)
    if (!ts) return false
    return Date.now() - parseInt(ts, 10) < DISMISS_DAYS * 24 * 60 * 60 * 1000
  } catch {
    return false
  }
}

function markDismissed() {
  try { localStorage.setItem(STORAGE_KEY, String(Date.now())) } catch { /* noop */ }
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [show,           setShow]           = useState(false)
  const [installing,     setInstalling]     = useState(false)
  const [installed,      setInstalled]      = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    // Don't show if already installed (standalone) or recently dismissed
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    if (isStandalone || wasRecentlyDismissed()) return

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      // Schedule banner after 30s
      timerRef.current = setTimeout(() => setShow(true), SHOW_DELAY)
    }

    window.addEventListener('beforeinstallprompt', handler)

    // Detect if already installed
    window.addEventListener('appinstalled', () => {
      setShow(false)
      setDeferredPrompt(null)
    })

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
      clearTimeout(timerRef.current)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return
    setInstalling(true)
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    setInstalling(false)
    if (outcome === 'accepted') {
      setInstalled(true)
      setTimeout(handleDismiss, 2200)
    } else {
      handleDismiss()
    }
  }

  const handleDismiss = () => {
    setShow(false)
    markDismissed()
  }

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Backdrop (mobile only) */}
          <motion.div
            key="ip-bg"
            className="fixed inset-0 z-[960] bg-black/30 backdrop-blur-sm sm:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleDismiss}
          />

          {/* Banner */}
          <motion.div
            key="ip-banner"
            className="fixed bottom-4 left-1/2 z-[961] w-[calc(100vw-2rem)] max-w-sm
                       -translate-x-1/2 sm:translate-x-0 sm:left-auto sm:right-5 sm:bottom-5"
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{   opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="relative bg-white dark:bg-slate-900
                            border border-slate-200 dark:border-slate-700
                            rounded-2xl shadow-2xl shadow-violet-500/20 overflow-hidden">
              {/* Gradient accent top */}
              <div className="h-1 w-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-primary-500" />

              {/* Dismiss button */}
              <button
                onClick={handleDismiss}
                className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center
                           bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500
                           hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors z-10"
                aria-label="Dismiss"
              >
                <FaTimes size={11} />
              </button>

              <div className="p-4 pr-10">
                {installed ? (
                  /* Success state */
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center
                                    bg-gradient-to-br from-emerald-500 to-teal-500 text-white text-xl">
                      ✅
                    </div>
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-slate-100">
                        Installed!
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Portfolio added to your home screen.
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Install prompt */
                  <>
                    <div className="flex items-start gap-3 mb-3.5">
                      <div className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center
                                      bg-gradient-to-br from-violet-600 to-primary-500 text-white
                                      shadow-md shadow-violet-500/30">
                        <FaMobileAlt size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-black text-slate-900 dark:text-slate-100">
                            Install Portfolio
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full
                                           bg-violet-100 dark:bg-violet-900/40
                                           text-violet-700 dark:text-violet-300
                                           text-[10px] font-bold">
                            <HiSparkles size={9} /> PWA
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                          Add Mahesh's portfolio to your home screen for quick offline access.
                        </p>
                      </div>
                    </div>

                    {/* Perks */}
                    <div className="grid grid-cols-3 gap-2 mb-3.5">
                      {[
                        { icon: '⚡', text: 'Blazing fast' },
                        { icon: '📴', text: 'Works offline' },
                        { icon: '🔔', text: 'No browser UI' },
                      ].map(({ icon, text }) => (
                        <div key={text}
                          className="flex flex-col items-center gap-1 p-2 rounded-xl
                                     bg-slate-50 dark:bg-slate-800/60
                                     border border-slate-100 dark:border-slate-700/60 text-center">
                          <span className="text-base">{icon}</span>
                          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">{text}</span>
                        </div>
                      ))}
                    </div>

                    {/* CTA */}
                    <button
                      onClick={handleInstall}
                      disabled={installing}
                      className="w-full flex items-center justify-center gap-2
                                 py-2.5 rounded-xl text-sm font-bold
                                 bg-gradient-to-r from-violet-600 to-primary-500 text-white
                                 hover:from-violet-700 hover:to-primary-600
                                 shadow-md shadow-violet-500/25
                                 disabled:opacity-70 disabled:cursor-not-allowed
                                 transition-all duration-200"
                    >
                      {installing ? (
                        <>
                          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                          </svg>
                          Installing…
                        </>
                      ) : (
                        <><FaDownload size={12} /> Install App</>
                      )}
                    </button>

                    <button
                      onClick={handleDismiss}
                      className="w-full mt-2 text-xs text-slate-400 dark:text-slate-500
                                 hover:text-slate-600 dark:hover:text-slate-300
                                 transition-colors py-1 font-medium"
                    >
                      Not now — maybe later
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
