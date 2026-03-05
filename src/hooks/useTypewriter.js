import { useState, useEffect } from 'react'

/**
 * useTypewriter — cycles through an array of words with a type/delete effect.
 *
 * @param {string[]} words       - Array of strings to cycle through
 * @param {number}   typeSpeed   - ms per character while typing   (default 75)
 * @param {number}   deleteSpeed - ms per character while deleting (default 45)
 * @param {number}   pauseMs     - ms to pause at the end of a word (default 1800)
 * @returns {string} The currently displayed partial string
 */
export default function useTypewriter(
  words,
  { typeSpeed = 75, deleteSpeed = 45, pauseMs = 1800 } = {}
) {
  const [index, setIndex]         = useState(0)
  const [subIndex, setSubIndex]   = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isPaused, setIsPaused]   = useState(false)

  useEffect(() => {
    if (!words.length) return
    const word = words[index]

    // Pause at full word before deleting
    if (isPaused) {
      const t = setTimeout(() => { setIsPaused(false); setIsDeleting(true) }, pauseMs)
      return () => clearTimeout(t)
    }

    // Finished typing → pause
    if (!isDeleting && subIndex === word.length) {
      setIsPaused(true)
      return
    }

    // Finished deleting → advance to next word
    if (isDeleting && subIndex === 0) {
      setIsDeleting(false)
      setIndex((prev) => (prev + 1) % words.length)
      return
    }

    const t = setTimeout(
      () => setSubIndex((prev) => prev + (isDeleting ? -1 : 1)),
      isDeleting ? deleteSpeed : typeSpeed
    )
    return () => clearTimeout(t)
  }, [subIndex, isDeleting, isPaused, index, words, typeSpeed, deleteSpeed, pauseMs])

  return words[index]?.slice(0, subIndex) ?? ''
}
