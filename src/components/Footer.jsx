import { useState, useEffect } from 'react'
import { personalInfo, navLinks } from '../constants/data'
import { scrollToSection } from '../utils/helpers'

// ── Icons ──────────────────────────────────────────────────────────────────
function GitHubIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483
           0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466
           -.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832
           .092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688
           -.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844
           c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027
           .546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688
           0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855
           0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482
           A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136
               2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37
               4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063
               2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542
               C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222
               0h.003z" />
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 7l10 7 10-7" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07
               8.81 19.79 19.79 0 01.0 2.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7
               2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.18 6.18l1.27-1.27a2 2 0 012.11-.45
               c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2.5}
         strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 15l-6-6-6 6" />
    </svg>
  )
}

// ── Social / contact data ──────────────────────────────────────────────────
const socialLinks = [
  {
    label: 'GitHub',
    href:  personalInfo.social.github,
    icon:  <GitHubIcon />,
    color: 'hover:text-white hover:bg-slate-700 dark:hover:bg-slate-600',
  },
  {
    label: 'LinkedIn',
    href:  personalInfo.social.linkedin,
    icon:  <LinkedInIcon />,
    color: 'hover:text-white hover:bg-[#0077b5]',
  },
  {
    label: 'Email',
    href:  `mailto:${personalInfo.email}`,
    icon:  <EmailIcon />,
    color: 'hover:text-white hover:bg-primary-600',
  },
  {
    label: 'Phone',
    href:  `tel:${personalInfo.phone.replace(/\s/g, '')}`,
    icon:  <PhoneIcon />,
    color: 'hover:text-white hover:bg-emerald-600',
  },
]

const contactItems = [
  { icon: <EmailIcon />,    label: 'Email',    value: personalInfo.email,                        href: `mailto:${personalInfo.email}` },
  { icon: <PhoneIcon />,    label: 'Phone',    value: personalInfo.phone,                        href: `tel:${personalInfo.phone.replace(/\s/g, '')}` },
  { icon: <GitHubIcon />,   label: 'GitHub',   value: 'github.com/Mahesh897620',                 href: personalInfo.social.github },
  { icon: <LinkedInIcon />, label: 'LinkedIn', value: 'linkedin.com/in/mahesh-thatiparthi', href: personalInfo.social.linkedin },
]

// ── Component ──────────────────────────────────────────────────────────────
export default function Footer() {
  const [showTop, setShowTop] = useState(false)
  const year = new Date().getFullYear()

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <footer className="relative bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">

      {/* ── Main footer body ── */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand / tagline */}
          <div className="space-y-4">
            <button
              onClick={() => scrollToSection('home')}
              className="text-2xl font-extrabold font-mono text-gradient focus:outline-none"
              aria-label="Go to top"
            >
              &lt;MT /&gt;
            </button>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
              {personalInfo.tagline}
            </p>
            {/* Social icon pills */}
            <div className="flex items-center gap-2 pt-1">
              {socialLinks.map(({ label, href, icon, color }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('http') ? '_blank' : undefined}
                  rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  aria-label={label}
                  className={`p-2 rounded-lg text-slate-500 dark:text-slate-400 transition-all duration-200 ${color}`}
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick nav */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-5">
              Navigation
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5">
              {navLinks.map(({ label, id }) => (
                <li key={id}>
                  <button
                    onClick={() => scrollToSection(id)}
                    className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary-600
                               dark:hover:text-primary-400 transition-colors duration-200 focus:outline-none"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact details */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-5">
              Get In Touch
            </h3>
            <ul className="space-y-3">
              {contactItems.map(({ icon, label, value, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="group flex items-start gap-3 text-sm text-slate-600 dark:text-slate-400
                               hover:text-primary-600 dark:hover:text-primary-400 transition-colors duration-200"
                  >
                    <span className="mt-0.5 flex-shrink-0 text-slate-400 dark:text-slate-500
                                     group-hover:text-primary-500 transition-colors duration-200">
                      {icon}
                    </span>
                    <span className="break-all">{value}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4
                        flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-500 dark:text-slate-500 text-center">
            &copy; {year}{' '}
            <span className="font-medium text-slate-600 dark:text-slate-400">
              {personalInfo.name}
            </span>
            . All rights reserved. Built with React &amp; Tailwind CSS.
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-600 font-mono">
            Designed &amp; developed by MT
          </p>
        </div>
      </div>

      {/* ── Back-to-top button ── */}
      <button
        onClick={() => scrollToSection('home')}
        aria-label="Back to top"
        className={`fixed bottom-6 right-6 z-50 p-3 rounded-full
                    bg-primary-600 hover:bg-primary-700 active:scale-95 text-white
                    shadow-lg shadow-primary-600/30
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                    transition-all duration-300 ${
                      showTop
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 translate-y-4 pointer-events-none'
                    }`}
      >
        <ChevronUpIcon />
      </button>
    </footer>
  )
}
