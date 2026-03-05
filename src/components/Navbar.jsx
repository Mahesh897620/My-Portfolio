import { useState } from 'react'
import useScrollPosition from '../hooks/useScrollPosition'
import useActiveSection from '../hooks/useActiveSection'
import { scrollToSection } from '../utils/helpers'
import { personalInfo } from '../constants/data'
import { useTheme } from '../context/ThemeContext'
import useVisitorCount from '../hooks/useVisitorCount'

const NAV_SECTIONS = [
  { label: 'Home',       id: 'home'       },
  { label: 'About',      id: 'about'      },
  { label: 'Skills',     id: 'skills'     },
  { label: 'Projects',   id: 'projects'   },
  { label: 'GitHub',     id: 'github'     },
  { label: 'Experience', id: 'experience' },
  { label: 'Achievements', id: 'achievements' },
  { label: 'Contact',    id: 'contact'    },
]

const SECTION_IDS = NAV_SECTIONS.map((s) => s.id)

// ── Icons ──────────────────────────────────────────────────────────────────
function SunIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41
               M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
}

// ── Navbar ─────────────────────────────────────────────────────────────────
export default function Navbar() {
  const { isDark, toggleDark } = useTheme()
  const [menuOpen, setMenuOpen] = useState(false)
  const scrollY       = useScrollPosition()
  const activeSection = useActiveSection(SECTION_IDS)
  const scrolled      = scrollY > 60
  const { count: liveCount, isReady: liveReady } = useVisitorCount()

  // First name only for mobile logo brevity
  const firstName = personalInfo.name.split(' ')[0]

  const handleNavClick = (id) => {
    scrollToSection(id)
    setMenuOpen(false)
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/75 dark:bg-slate-900/80 backdrop-blur-xl shadow-lg shadow-black/5 dark:shadow-black/40 border-b border-slate-200/60 dark:border-slate-700/50'
          : 'bg-transparent'
      }`}
    >
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ── */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2.5 group focus:outline-none"
            aria-label="Go to top"
          >
            <span className="text-lg font-extrabold font-mono text-gradient leading-none">
              &lt;MT /&gt;
            </span>
            <span className="hidden sm:block text-sm font-semibold text-slate-600 dark:text-slate-300
                             group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
              {personalInfo.name}
            </span>
            <span className="sm:hidden text-sm font-semibold text-slate-600 dark:text-slate-300
                             group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-200">
              {firstName}
            </span>
          </button>

          {/* ── Desktop links ── */}
          <ul className="hidden lg:flex items-center gap-0.5">
            {NAV_SECTIONS.map(({ label, id }) => {
              const isActive = activeSection === id
              return (
                <li key={id}>
                  <button
                    onClick={() => handleNavClick(id)}
                    className={`relative px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200
                      focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                      isActive
                        ? 'text-primary-600 dark:text-primary-400'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                    {/* Active underline indicator */}
                    <span
                      className={`absolute bottom-0.5 left-3.5 right-3.5 h-0.5 rounded-full bg-primary-500
                                  transition-all duration-300 ${isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}`}
                    />
                  </button>
                </li>
              )
            })}
          </ul>

          {/* ── Right controls ── */}
          <div className="flex items-center gap-1.5">

            {/* ── Live visitor badge ── */}
            {liveReady && liveCount > 0 && (
              <div
                title={`${liveCount} ${liveCount === 1 ? 'person' : 'people'} viewing this portfolio right now`}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                           bg-emerald-50 dark:bg-emerald-900/25
                           border border-emerald-200 dark:border-emerald-700/50
                           text-emerald-700 dark:text-emerald-300
                           select-none cursor-default"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {liveCount} {liveCount === 1 ? 'person' : 'people'} viewing
              </div>
            )}
            {/* Dark / Light toggle */}
            <button
              onClick={toggleDark}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400
                         hover:text-slate-900 dark:hover:text-white
                         hover:bg-slate-100 dark:hover:bg-slate-700/60
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                         transition-all duration-200"
            >
              <span className="transition-transform duration-300 block" style={{ transform: isDark ? 'rotate(0deg)' : 'rotate(180deg)' }}>
                {isDark ? <SunIcon /> : <MoonIcon />}
              </span>
            </button>

            {/* Hamburger — mobile / tablet */}
            <button
              className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400
                         hover:text-slate-900 dark:hover:text-white
                         hover:bg-slate-100 dark:hover:bg-slate-700/60
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
                         transition-all duration-200"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {/* Animated 3-bar → X */}
              <div className="w-5 h-4 flex flex-col justify-between">
                <span className={`block h-0.5 w-5 bg-current rounded-full origin-left
                                  transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-px' : ''}`} />
                <span className={`block h-0.5 bg-current rounded-full
                                  transition-all duration-300 ${menuOpen ? 'w-0 opacity-0' : 'w-5 opacity-100'}`} />
                <span className={`block h-0.5 w-5 bg-current rounded-full origin-left
                                  transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-px' : ''}`} />
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile / tablet drawer ── */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ease-in-out
                    ${menuOpen ? 'max-h-[26rem] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200/60 dark:border-slate-700/50">
          <ul className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {NAV_SECTIONS.map(({ label, id }) => {
              const isActive = activeSection === id
              return (
                <li key={id}>
                  <button
                    onClick={() => handleNavClick(id)}
                    className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium
                                transition-all duration-200 focus:outline-none focus-visible:ring-2
                                focus-visible:ring-primary-500 ${
                      isActive
                        ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-600/10'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    {label}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </header>
  )
}
