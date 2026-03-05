import { useState, useEffect } from 'react'

/**
 * useDarkMode — manages dark/light theme via the 'dark' class on <html>.
 * Persists preference to localStorage. Falls back to OS preference.
 *
 * @returns {[boolean, () => void]} [isDark, toggleDark]
 */
export default function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return true
    const stored = localStorage.getItem('theme')
    if (stored) return stored === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return [isDark, () => setIsDark((v) => !v)]
}
