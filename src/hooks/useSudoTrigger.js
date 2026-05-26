import { useEffect, useRef, useCallback } from 'react';

/**
 * useSudoTrigger — detects when the user types "sudo" anywhere on the page
 * and triggers a callback. Ignores input/textarea focus.
 *
 * @param {() => void} onTrigger - callback invoked when "sudo" is typed
 */
export default function useSudoTrigger(onTrigger) {
  const bufferRef = useRef('');

  const handleKeydown = useCallback((e) => {
    // Ignore when typing inside text inputs
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' && document.activeElement?.type !== 'hidden') {
      // Allow in chat input specifically, check for a marker class
      if (!document.activeElement?.classList?.contains('sudo-exempt')) {
        return;
      }
    }
    if (tag === 'TEXTAREA' || tag === 'SELECT') return;

    // Build up the buffer with the last characters
    bufferRef.current += e.key.toLowerCase();

    // Keep only the last 4 characters
    if (bufferRef.current.length > 4) {
      bufferRef.current = bufferRef.current.slice(-4);
    }

    // Check if buffer ends with "sudo"
    if (bufferRef.current.endsWith('sudo')) {
      bufferRef.current = ''; // Reset buffer
      onTrigger();
    }

    // Reset if a space or special char breaks the sequence
    if (!/[a-z\b]/.test(e.key)) {
      bufferRef.current = '';
    }
  }, [onTrigger]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [handleKeydown]);
}
