/**
 * ThemeContext — provides:
 *   isDark / toggleDark        — light ↔ dark mode
 *   colorTheme / setColorTheme — one of the 5 named colour themes
 *
 * Color theme is stored in localStorage under `portfolio-color-theme`
 * and applied immediately as a `data-color-theme` attribute on <html>.
 * CSS custom properties in index.css pick it up and recolour the UI.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import useDarkMode from '../hooks/useDarkMode'
import { COLOR_THEMES, DEFAULT_THEME_ID, LS_KEY } from '../constants/themes'

const ThemeContext = createContext({
  isDark:         true,
  toggleDark:     () => {},
  colorTheme:     DEFAULT_THEME_ID,
  setColorTheme:  () => {},
  colorThemeObj:  COLOR_THEMES[0],
})

export function ThemeProvider({ children }) {
  const [isDark, toggleDark] = useDarkMode()

  // ── Colour theme ────────────────────────────────────────────────────────
  const [colorTheme, _setColorTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(LS_KEY)
      if (saved && COLOR_THEMES.some((t) => t.id === saved)) return saved
    } catch (_e) { /* storage unavailable */ }
    return DEFAULT_THEME_ID
  })

  // Apply immediately on mount and on every change
  useEffect(() => {
    document.documentElement.setAttribute('data-color-theme', colorTheme)
  }, [colorTheme])

  const setColorTheme = useCallback((id) => {
    if (!COLOR_THEMES.some((t) => t.id === id)) return
    _setColorTheme(id)
    try { localStorage.setItem(LS_KEY, id) } catch (_e) { /* storage unavailable */ }
  }, [])

  const colorThemeObj = COLOR_THEMES.find((t) => t.id === colorTheme) ?? COLOR_THEMES[0]

  return (
    <ThemeContext.Provider value={{ isDark, toggleDark, colorTheme, setColorTheme, colorThemeObj }}>
      {children}
    </ThemeContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (ctx === undefined) throw new Error('useTheme must be used inside a <ThemeProvider>')
  return ctx
}
