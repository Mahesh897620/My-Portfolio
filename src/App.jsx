import { lazy, Suspense, useState, memo, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence, motion } from 'framer-motion'
// ── Always-on chrome (no lazy — needed synchronously) ──────────────────────
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'
import VoiceAssistant from './components/VoiceAssistant'
import InstallPrompt from './components/InstallPrompt'
import ThemePicker from './components/ThemePicker'
import CustomCursor from './components/CustomCursor'
import ScrollProgress from './components/ScrollProgress'
import LoadingScreen from './components/LoadingScreen'
import KonamiEasterEgg from './components/KonamiEasterEgg'
import useKonamiCode from './hooks/useKonamiCode'
import ScrollDepthTracker from './components/ScrollDepthTracker'
import LazySection from './components/LazySection'
import { initGA, trackPageView } from './lib/analytics'
import SEO from './components/SEO'
import SectionDivider from './components/SectionDivider'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { HelmetProvider } from 'react-helmet-async'
import useVisitorTracker from './hooks/useVisitorTracker'

// ── Code-split page sections — each loads only when scrolled into view ──────
const Home          = lazy(() => import('./pages/Home'))
const About         = lazy(() => import('./pages/About'))
const Skills        = lazy(() => import('./pages/Skills'))
const Projects      = lazy(() => import('./pages/Projects'))
const Experience    = lazy(() => import('./pages/Experience'))
const Contact       = lazy(() => import('./pages/Contact'))
const GitHubStats   = lazy(() => import('./pages/GitHubStats'))
const Achievements  = lazy(() => import('./pages/Achievements'))
const Admin         = lazy(() => import('./pages/Admin'))

// Minimal spinner shown while a code-split chunk loads
const SectionSkeleton = memo(function SectionSkeleton() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center" aria-hidden="true">
      <div className="w-8 h-8 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" />
    </div>
  )
})

// Fires a GA4 + localStorage page_view on every navigation
function PageViewTracker() {
  const location = useLocation()
  useEffect(() => {
    trackPageView(location.pathname + location.search, document.title)
  }, [location.pathname, location.search])
  return null
}

// Inner component so it can read isDark from context for Toaster styling
function AppContent() {
  const { isDark } = useTheme()
  const [loading, setLoading] = useState(true)
  const [konamiOpen, setKonamiOpen] = useState(false)

  // 🕹️ Konami code easter egg — ↑↑↓↓←→←→BA
  useKonamiCode(() => setKonamiOpen(true))

  // 🔥 Firebase anonymous presence + geo tracking
  useVisitorTracker()

  // Initialise GA4 once on mount
  useEffect(() => {
    const gaId = import.meta.env.VITE_GA_ID
    if (gaId) initGA(gaId)
  }, [])

  return (
    <>
      {/* Loading screen — unmounts itself after 2s hold + 0.7s fade */}
      {loading && <LoadingScreen onDone={() => setLoading(false)} />}

      {/* Global SEO defaults — overridable per-section via additional <SEO> */}
      <SEO />

      <Router>
        <PageViewTracker />
        <ScrollDepthTracker />
        <Routes>
          {/* Hidden admin analytics dashboard */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" /></div>}>
                <Admin />
              </Suspense>
            }
          />
          {/* Main portfolio — everything else */}
          <Route path="/*" element={
        <>
        <CustomCursor />
        <ScrollProgress />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <AnimatePresence mode="wait">
            {!loading && (
              <motion.main
                key="main-content"
                className="flex-grow"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Home is above the fold — Suspense still wraps the lazy chunk */}
                <section id="home">
                  <Suspense fallback={<SectionSkeleton />}><Home /></Suspense>
                </section>
                <SectionDivider accent="blue" />

                <LazySection id="about">
                  <Suspense fallback={<SectionSkeleton />}><About /></Suspense>
                </LazySection>
                <SectionDivider flip accent="indigo" />

                <LazySection id="skills">
                  <Suspense fallback={<SectionSkeleton />}><Skills /></Suspense>
                </LazySection>
                <SectionDivider accent="violet" />

                <LazySection id="projects">
                  <Suspense fallback={<SectionSkeleton />}><Projects /></Suspense>
                </LazySection>
                <SectionDivider flip accent="blue" />

                <LazySection id="github">
                  <Suspense fallback={<SectionSkeleton />}><GitHubStats /></Suspense>
                </LazySection>
                <SectionDivider accent="indigo" />

                <LazySection id="experience">
                  <Suspense fallback={<SectionSkeleton />}><Experience /></Suspense>
                </LazySection>
                <SectionDivider flip accent="violet" />

                <LazySection id="achievements">
                  <Suspense fallback={<SectionSkeleton />}><Achievements /></Suspense>
                </LazySection>
                <SectionDivider flip accent="indigo" />

                <LazySection id="contact">
                  <Suspense fallback={<SectionSkeleton />}><Contact /></Suspense>
                </LazySection>
              </motion.main>
            )}
          </AnimatePresence>
          <Footer />
          <ChatBot />
          <VoiceAssistant />
          <ThemePicker />
          <InstallPrompt />
          <KonamiEasterEgg open={konamiOpen} onClose={() => setKonamiOpen(false)} />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '12px',
                fontFamily: 'Inter, system-ui, sans-serif',
                fontSize: '14px',
                background: isDark ? '#1e293b' : '#ffffff',
                color:      isDark ? '#f1f5f9' : '#0f172a',
                border:     isDark
                  ? '1px solid rgba(51,65,85,0.8)'
                  : '1px solid rgba(226,232,240,0.8)',
                boxShadow: isDark
                  ? '0 4px 6px -1px rgba(0,0,0,0.4), 0 2px 4px -2px rgba(0,0,0,0.3)'
                  : '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.05)',
              },
              success: {
                iconTheme: {
                  primary:   '#3b82f6',
                  secondary: isDark ? '#1e293b' : '#ffffff',
                },
              },
              error: {
                iconTheme: {
                  primary:   '#ef4444',
                  secondary: isDark ? '#1e293b' : '#ffffff',
                },
              },
            }}
          />
        </div>
        </>
          } />
        </Routes>
      </Router>
    </>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </HelmetProvider>
  )
}
