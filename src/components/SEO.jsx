import { Helmet } from 'react-helmet-async'
import { personalInfo } from '../constants/data'

const SITE_URL = import.meta.env.VITE_APP_URL || 'https://mahesh-portfolio.web.app'

/**
 * SEO — drop this into any page/section to set document <head> metadata.
 *
 * Sensible defaults are pre-filled from personalInfo so individual pages
 * only need to override what differs.
 */
export default function SEO({
  title       = `${personalInfo.name} | Full-Stack Developer & AI Enthusiast`,
  description = `Portfolio of ${personalInfo.name} — Full-Stack Developer based in India. Building fast, accessible web apps with React, Node.js, and AI integrations.`,
  image       = `${SITE_URL}/og-image.png`,
  url         = SITE_URL,
  type        = 'website',
  // JSON-LD structured data (optional override)
  schema,
}) {
  const defaultSchema = {
    '@context': 'https://schema.org',
    '@type':    'Person',
    name:        personalInfo.name,
    url:         SITE_URL,
    sameAs: [
      personalInfo.social.github,
      personalInfo.social.linkedin,
    ],
    jobTitle:    personalInfo.title,
    description: personalInfo.bio[0],
    email:      `mailto:${personalInfo.email}`,
    address: {
      '@type':         'PostalAddress',
      addressCountry:  'IN',
      addressLocality: personalInfo.location,
    },
  }

  return (
    <Helmet>
      {/* ── Primary ─────────────────────────────────────────────────────── */}
      <title>{title}</title>
      <meta name="description"          content={description} />
      <meta name="author"               content={personalInfo.name} />
      <meta name="robots"               content="index, follow, max-image-preview:large" />
      <link rel="canonical"             href={url} />

      {/* ── Open Graph (Facebook, LinkedIn) ─────────────────────────────── */}
      <meta property="og:type"          content={type} />
      <meta property="og:url"           content={url} />
      <meta property="og:title"         content={title} />
      <meta property="og:description"   content={description} />
      <meta property="og:image"         content={image} />
      <meta property="og:image:width"   content="1200" />
      <meta property="og:image:height"  content="630" />
      <meta property="og:image:alt"     content={`${personalInfo.name} portfolio preview`} />
      <meta property="og:locale"        content="en_US" />
      <meta property="og:site_name"     content={`${personalInfo.name} | Portfolio`} />

      {/* ── Twitter Card ────────────────────────────────────────────────── */}
      <meta name="twitter:card"         content="summary_large_image" />
      <meta name="twitter:title"        content={title} />
      <meta name="twitter:description"  content={description} />
      <meta name="twitter:image"        content={image} />
      <meta name="twitter:image:alt"    content={`${personalInfo.name} portfolio preview`} />

      {/* ── Theme colour (address bar on mobile Chrome / Safari) ─────────── */}
      <meta name="theme-color"          content="#3b82f6" />
      <meta name="msapplication-TileColor" content="#3b82f6" />

      {/* ── JSON-LD structured data ──────────────────────────────────────── */}
      <script type="application/ld+json">
        {JSON.stringify(schema || defaultSchema)}
      </script>
    </Helmet>
  )
}
