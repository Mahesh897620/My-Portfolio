/**
 * SkipToMainContent
 * Accessibility component - allows keyboard users to skip navigation
 */
export default function SkipToMainContent() {
  return (
    <a
      href="#main-content"
      className="absolute top-0 left-0 -translate-x-full z-50
                 px-4 py-2 bg-bg-primary text-text-primary border border-neon-cyan
                 rounded-b-lg focus:translate-x-0 transition-transform"
    >
      Skip to main content
    </a>
  )
}
