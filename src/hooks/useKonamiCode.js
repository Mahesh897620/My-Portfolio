import { useEffect, useRef, useCallback } from 'react'

// The canonical Konami Code sequence
const KONAMI = [
  'ArrowUp', 'ArrowUp',
  'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight',
  'ArrowLeft', 'ArrowRight',
  'b', 'a',
]

/**
 * useKonamiCode — fires `onTrigger` once the visitor types the Konami sequence.
 * Works on desktop (keydown) and ignores input/textarea focus to avoid conflicts.
 *
 * @param {() => void} onTrigger  — callback invoked when the code is completed
 */
export default function useKonamiCode(onTrigger) {
  const progress = useRef(0)
  const stableCallback = useRef(onTrigger)
  stableCallback.current = onTrigger          // always fresh, no re-subscription

  const handleKey = useCallback((e) => {
    // Ignore when typing inside text inputs
    const tag = document.activeElement?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

    const expected = KONAMI[progress.current]

    // Case-insensitive match for letter keys
    if (e.key === expected || e.key.toLowerCase() === expected.toLowerCase()) {
      progress.current += 1
      if (progress.current === KONAMI.length) {
        progress.current = 0
        stableCallback.current()
      }
    } else {
      // Wrong key — restart, but check if this key starts a new sequence
      progress.current = e.key === KONAMI[0] ? 1 : 0
    }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [handleKey])
}
