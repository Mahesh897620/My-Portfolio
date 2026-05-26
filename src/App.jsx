import { lazy, Suspense, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';

import './styles/cyberpunk.css';

import { ThemeProvider, useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import StatsBar from './components/StatsBar';
import AIChat from './components/AIChat';
import Terminal from './components/Terminal';
import HireMeAI from './components/HireMeAI';
import CustomCursor from './components/CustomCursor';

import ScrollToTopButton from './components/ScrollToTopButton';
import SkipToMainContent from './components/SkipToMainContent';
import PageTransition from './components/layout/PageTransition';
import LoadingScreen from './components/LoadingScreen';
import LoadingSpinner from './components/LoadingSpinner';
import SEO from './components/SEO';
import { initGA, trackPageView } from './lib/analytics';
import useKonamiCode from './hooks/useKonamiCode';
import useSudoTrigger from './hooks/useSudoTrigger';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Skills = lazy(() => import('./pages/Skills'));
const Experience = lazy(() => import('./pages/Experience'));
const Projects = lazy(() => import('./components/ProjectsSection'));
const Blog = lazy(() => import('./pages/Blog'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Contact = lazy(() => import('./pages/Contact'));
const GitHubStats = lazy(() => import('./pages/GitHubStats'));
const Admin = lazy(() => import('./pages/Admin'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageViewTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(location.pathname + location.search, document.title);
  }, [location.pathname, location.search]);
  return null;
}

function AppContent() {
  const { isDark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [hireAIOpen, setHireAIOpen] = useState(false);

  // Terminal triggers: Konami code or typing 'sudo'
  useKonamiCode(() => setTerminalOpen(true));
  useSudoTrigger(() => setTerminalOpen(true));

  useEffect(() => {
    const gaId = import.meta.env.VITE_GA_ID;
    if (gaId) initGA(gaId);
  }, []);

  return (
    <>
      {loading && <LoadingScreen onDone={() => setLoading(false)} />}
      <SEO />
      <CustomCursor />
      <Router>
        <PageViewTracker />
        <SkipToMainContent />
        <div className="flex flex-col min-h-screen bg-bg-primary text-text-primary">
          <Navbar />
          <main id="main-content" className="flex-grow">
            <PageTransition>
              <Suspense fallback={<LoadingSpinner />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/skills" element={<Skills />} />
                  <Route path="/experience" element={<Experience />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/achievements" element={<Achievements />} />
                  <Route path="/testimonials" element={<Testimonials />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </PageTransition>
          </main>
          <StatsBar />
          <Footer />
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--neon-cyan)',
              boxShadow: 'var(--glow-cyan)',
            },
          }}
        />
        {/* Phase 7: AI Features */}
        <Terminal
          isOpen={terminalOpen}
          onClose={() => setTerminalOpen(false)}
          onHireClick={() => {
            setHireAIOpen(true);
            setTerminalOpen(false);
          }}
        />
        <HireMeAI
          isOpen={hireAIOpen}
          onClose={() => setHireAIOpen(false)}
        />
        {/* Phase 8: Utility Components */}
        <ScrollToTopButton />
      </Router>
    </>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </HelmetProvider>
  );
}

