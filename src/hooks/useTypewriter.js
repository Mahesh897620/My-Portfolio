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
  { typeSpeed = 100, deleteSpeed = 50, pauseMs = 1500 } = {}
) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentWord = words[index]

    if (isDeleting) {
      if (text.length > 0) {
        const timeout = setTimeout(() => {
          setText(currentWord.substring(0, text.length - 1))
        }, deleteSpeed)
        return () => clearTimeout(timeout)
      } else {
        setIsDeleting(false)
        setIndex((prevIndex) => (prevIndex + 1) % words.length)
      }
    } else {
      if (text.length < currentWord.length) {
        const timeout = setTimeout(() => {
          setText(currentWord.substring(0, text.length + 1))
        }, typeSpeed)
        return () => clearTimeout(timeout)
      } else {
        const timeout = setTimeout(() => {
          setIsDeleting(true)
        }, pauseMs)
        return () => clearTimeout(timeout)
      }
    }
  }, [text, isDeleting, index, words, typeSpeed, deleteSpeed, pauseMs])

  return text
}
