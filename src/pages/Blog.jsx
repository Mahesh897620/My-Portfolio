/**
 * Blog — Dev.to articles fetched live, with skeleton loading.
 *
 * Layout:
 *   • Top 3 (by reactions) → "Featured" hero strip
 *       – first card is large (landscape) with big cover
 *       – second + third are smaller portrait cards beside it
 *   • Remaining articles → responsive 3-column card grid
 *
 * Features: cover image, title, tags, read time, reactions,
 *            comments, published date, skeleton loaders, error state,
 *            "empty / no articles" state, tag colour cycling.
 */
import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { FaHeart, FaComment, FaClock, FaCalendarAlt, FaExternalLinkAlt, FaDev, FaSync } from 'react-icons/fa'
import { HeadingReveal, FadeUp } from '../components/Animate'
import useDevToPosts from '../hooks/useDevToPosts'

const DEV_USERNAME = 'mahesh897620'

// ── Consistent tag-to-colour mapping (cycles through palette) ─────────────────
const TAG_PALETTE = [
  'bg-blue-100   dark:bg-blue-900/40  text-blue-700   dark:text-blue-300',
  'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300',
  'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
  'bg-amber-100  dark:bg-amber-900/40  text-amber-700   dark:text-amber-300',
  'bg-pink-100   dark:bg-pink-900/40   text-pink-700    dark:text-pink-300',
  'bg-cyan-100   dark:bg-cyan-900/40   text-cyan-700    dark:text-cyan-300',
]

// Map tag name → stable colour index
const tagColorCache = {}
let tagColorIdx = 0
function tagColor(tag) {
  if (!tagColorCache[tag]) {
    tagColorCache[tag] = TAG_PALETTE[tagColorIdx % TAG_PALETTE.length]
    tagColorIdx++
  }
  return tagColorCache[tag]
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

function pluralise(n, word) {
  return `${n.toLocaleString()} ${word}${n !== 1 ? 's' : ''}`
}

// ── Tags strip ────────────────────────────────────────────────────────────────
function TagList({ tags, max = 3 }) {
  const shown = tags.slice(0, max)
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((t) => (
        <span
          key={t}
          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${tagColor(t)}`}
        >
          #{t}
        </span>
      ))}
      {tags.length > max && (
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full
                         bg-slate-100 dark:bg-slate-700/60
                         text-slate-500 dark:text-slate-400">
          +{tags.length - max}
        </span>
      )}
    </div>
  )
}

// ── Meta row (reactions / comments / read time / date) ────────────────────────
function MetaRow({ article, compact = false }) {
  return (
    <div className={`flex flex-wrap items-center gap-${compact ? 3 : 4} text-xs
                     text-slate-500 dark:text-slate-400`}>
      <span className="flex items-center gap-1">
        <FaHeart size={11} className="text-rose-400" />
        {article.reactions.toLocaleString()}
      </span>
      <span className="flex items-center gap-1">
        <FaComment size={11} className="text-sky-400" />
        {article.comments.toLocaleString()}
      </span>
      <span className="flex items-center gap-1">
        <FaClock size={10} className="text-amber-400" />
        {article.readingTime} min read
      </span>
      {!compact && (
        <span className="flex items-center gap-1 ml-auto">
          <FaCalendarAlt size={10} />
          {formatDate(article.publishedAt)}
        </span>
      )}
    </div>
  )
}

// ── Cover image with gradient fallback ───────────────────────────────────────
function CoverImage({ src, title, className = '', gradient = 'from-primary-600 to-violet-600' }) {
  return src ? (
    <img
      src={src}
      alt={title}
      loading="lazy"
      className={`w-full h-full object-cover ${className}`}
    />
  ) : (
    <div className={`w-full h-full bg-gradient-to-br ${gradient}
                     flex items-center justify-center ${className}`}>
      <FaDev size={48} className="text-white/30" />
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SKELETON LOADERS
// ─────────────────────────────────────────────────────────────────────────────
function Shimmer({ className = '' }) {
  return (
    <div className={`rounded-xl bg-slate-200 dark:bg-slate-700/50 animate-pulse ${className}`} />
  )
}

function FeaturedHeroSkeleton() {
  return (
    <div className="grid lg:grid-cols-[3fr_2fr] gap-5 mb-5">
      {/* Large left */}
      <Shimmer className="h-[340px] rounded-2xl" />
      {/* Right two stacked */}
      <div className="grid grid-rows-2 gap-5">
        <Shimmer className="rounded-2xl" />
        <Shimmer className="rounded-2xl" />
      </div>
    </div>
  )
}

function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="card overflow-hidden flex flex-col">
          <Shimmer className="h-40 rounded-none" />
          <div className="p-5 flex flex-col gap-3 flex-1">
            <Shimmer className="h-4 w-3/4" />
            <Shimmer className="h-3 w-full" />
            <Shimmer className="h-3 w-5/6" />
            <div className="flex gap-2 mt-auto">
              <Shimmer className="h-5 w-14 rounded-full" />
              <Shimmer className="h-5 w-14 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURED HERO CARDS  (top 3 articles)
// ─────────────────────────────────────────────────────────────────────────────

/** Large hero card — occupies the left 3/5 on desktop */
function FeaturedPrimary({ article }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })

  return (
    <motion.a
      ref={ref}
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl overflow-hidden flex flex-col
                 min-h-[340px] cursor-pointer
                 border border-white/20 dark:border-slate-700/40
                 shadow-xl hover:shadow-2xl hover:shadow-primary-500/10
                 transition-shadow duration-300 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-primary-500"
      style={{ textDecoration: 'none' }}
    >
      {/* Cover */}
      <div className="absolute inset-0">
        <CoverImage src={article.coverImage} title={article.title} className="transition-transform duration-700 group-hover:scale-105" />
        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/60 to-transparent" />
      </div>

      {/* Featured badge */}
      <div className="relative z-10 p-5 flex items-start justify-between">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full
                         bg-primary-500/90 backdrop-blur-sm text-white text-[10px] font-bold
                         uppercase tracking-widest shadow-lg">
          ⭐ Featured
        </span>
        <FaExternalLinkAlt
          size={12}
          className="text-white/60 group-hover:text-white transition-colors mt-1"
        />
      </div>

      {/* Content anchored to bottom */}
      <div className="relative z-10 mt-auto p-5 sm:p-6 flex flex-col gap-3">
        <TagList tags={article.tags} max={3} />
        <h3 className="text-lg sm:text-xl font-bold text-white leading-snug
                       group-hover:text-primary-300 transition-colors duration-200
                       line-clamp-3">
          {article.title}
        </h3>
        {article.description && (
          <p className="text-sm text-slate-300/80 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}
        <MetaRow article={article} />
      </div>
    </motion.a>
  )
}

/** Smaller portrait hero card — right column stacked 2-up */
function FeaturedSecondary({ article, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })

  return (
    <motion.a
      ref={ref}
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, x: 28 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl overflow-hidden flex flex-col
                 cursor-pointer
                 border border-white/20 dark:border-slate-700/40
                 shadow-lg hover:shadow-xl hover:shadow-primary-500/10
                 transition-shadow duration-300 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-primary-500"
      style={{ textDecoration: 'none' }}
    >
      {/* Cover */}
      <div className="absolute inset-0">
        <CoverImage
          src={article.coverImage}
          title={article.title}
          gradient="from-violet-600 to-accent"
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/55 to-transparent" />
      </div>

      {/* Secondary badge */}
      <div className="relative z-10 p-4 flex justify-end">
        <FaExternalLinkAlt
          size={11}
          className="text-white/50 group-hover:text-white transition-colors"
        />
      </div>

      {/* Bottom content */}
      <div className="relative z-10 mt-auto p-4 sm:p-5 flex flex-col gap-2">
        <TagList tags={article.tags} max={2} />
        <h3 className="text-sm sm:text-base font-bold text-white leading-snug
                       group-hover:text-primary-300 transition-colors duration-200
                       line-clamp-2">
          {article.title}
        </h3>
        <MetaRow article={article} compact />
      </div>
    </motion.a>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// REGULAR ARTICLE CARD (grid)
// ─────────────────────────────────────────────────────────────────────────────
const GRADIENTS = [
  'from-blue-600 to-cyan-500',
  'from-violet-600 to-purple-500',
  'from-emerald-600 to-teal-500',
  'from-orange-500 to-yellow-500',
  'from-pink-600 to-rose-500',
  'from-sky-600 to-indigo-500',
]

function ArticleCard({ article, index }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' })
  const gradient = GRADIENTS[index % GRADIENTS.length]

  return (
    <motion.a
      ref={ref}
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group card flex flex-col overflow-hidden hover:border-primary-500/40
                 transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/10
                 hover:-translate-y-1 focus-visible:outline-none
                 focus-visible:ring-2 focus-visible:ring-primary-500"
      style={{ textDecoration: 'none' }}
    >
      {/* Cover image / fallback gradient */}
      <div className="h-44 overflow-hidden flex-shrink-0 relative">
        <CoverImage
          src={article.coverImage}
          title={article.title}
          gradient={gradient}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        {/* Read-time badge overlay */}
        <span className="absolute top-3 right-3 flex items-center gap-1
                          text-[10px] font-bold text-white
                          bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
          <FaClock size={9} />
          {article.readingTime} min
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-3 p-5 flex-1">

        {/* Tags */}
        <TagList tags={article.tags} max={3} />

        {/* Title */}
        <h3 className="font-bold text-slate-800 dark:text-white text-sm leading-snug
                       group-hover:text-primary-600 dark:group-hover:text-primary-400
                       transition-colors duration-200 line-clamp-2 flex-1">
          {article.title}
        </h3>

        {/* Description */}
        {article.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
            {article.description}
          </p>
        )}

        {/* Date + reactions/comments row */}
        <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/50
                        flex items-center justify-between gap-2">
          <span className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500">
            <FaCalendarAlt size={9} />
            {formatDate(article.publishedAt)}
          </span>
          <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500">
            <span className="flex items-center gap-1">
              <FaHeart size={10} className="text-rose-400" />
              {pluralise(article.reactions, 'reaction')}
            </span>
            <span className="flex items-center gap-1">
              <FaComment size={10} className="text-sky-400" />
              {article.comments}
            </span>
          </div>
        </div>
      </div>
    </motion.a>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN SECTION
// ─────────────────────────────────────────────────────────────────────────────
export default function Blog() {
  const { featured, rest, all, loading, error, refresh } = useDevToPosts(DEV_USERNAME)
  const hasContent = all.length > 0

  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-dark overflow-hidden">

      {/* ── Decorative blobs ── */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
        <div className="absolute -top-24 left-1/3 w-96 h-96 rounded-full
                        bg-primary-400/8 dark:bg-primary-400/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full
                        bg-accent/8 dark:bg-accent/10 blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-14">
          <span className="inline-block text-xs font-mono uppercase tracking-widest
                           text-primary-600 dark:text-primary-400 mb-3">
            Writing
          </span>
          <h2 className="section-heading justify-center">
            Latest <span className="text-gradient">Articles</span>
          </h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full
                          bg-gradient-to-r from-primary-500 to-accent" />
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            Thoughts on web development, AI, and software craftsmanship — published on{' '}
            <a
              href={`https://dev.to/${DEV_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 dark:text-primary-400 hover:underline font-semibold"
            >
              Dev.to
            </a>
            .
          </p>

          {/* Refresh + article count */}
          <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
            {hasContent && (
              <span className="text-xs font-mono text-slate-400 dark:text-slate-500">
                {all.length} article{all.length !== 1 ? 's' : ''} published
              </span>
            )}
            <button
              onClick={refresh}
              disabled={loading}
              title="Refresh articles"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                         text-primary-600 dark:text-primary-400
                         border border-primary-300 dark:border-primary-700/60
                         hover:bg-primary-50 dark:hover:bg-primary-900/20
                         disabled:opacity-50 disabled:cursor-not-allowed
                         transition-all duration-200"
            >
              <FaSync size={10} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </HeadingReveal>

        {/* ── Loading ── */}
        {loading && !hasContent && (
          <FadeUp>
            <FeaturedHeroSkeleton />
            <GridSkeleton count={6} />
          </FadeUp>
        )}

        {/* ── Error ── */}
        {error && !hasContent && (
          <FadeUp>
            <div className="card max-w-md mx-auto p-10 text-center">
              <FaDev size={40} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Couldn't load articles
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
                {error}
              </p>
              <button
                onClick={refresh}
                className="text-xs text-primary-500 hover:underline"
              >
                Try again
              </button>
            </div>
          </FadeUp>
        )}

        {/* ── Empty state ── */}
        {!loading && !error && !hasContent && (
          <FadeUp>
            <div className="card max-w-md mx-auto p-10 text-center">
              <FaDev size={40} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
                No articles yet
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Start writing on{' '}
                <a
                  href={`https://dev.to/${DEV_USERNAME}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-500 hover:underline"
                >
                  dev.to/{DEV_USERNAME}
                </a>
              </p>
            </div>
          </FadeUp>
        )}

        {/* ── Featured hero strip (top 3) ── */}
        {hasContent && featured.length > 0 && (
          <FadeUp delay={0.05} className="mb-12">
            {/* Section label */}
            <p className="text-[10px] font-mono uppercase tracking-widest
                          text-slate-400 dark:text-slate-500 mb-5">
              Featured Articles
            </p>

            {featured.length === 1 ? (
              // Single featured: full width
              <div className="h-[360px]">
                <FeaturedPrimary article={featured[0]} />
              </div>
            ) : featured.length === 2 ? (
              // Two: equal halves
              <div className="grid sm:grid-cols-2 gap-5 h-[340px]">
                <FeaturedPrimary article={featured[0]} />
                <FeaturedSecondary article={featured[1]} delay={0.1} />
              </div>
            ) : (
              // Three: large left + 2 stacked right
              <div className="grid lg:grid-cols-[3fr_2fr] gap-5">
                <div className="min-h-[340px]">
                  <FeaturedPrimary article={featured[0]} />
                </div>
                <div className="grid grid-rows-2 gap-5 min-h-[340px]">
                  <FeaturedSecondary article={featured[1]} delay={0.12} />
                  <FeaturedSecondary article={featured[2]} delay={0.22} />
                </div>
              </div>
            )}
          </FadeUp>
        )}

        {/* ── Regular articles grid ── */}
        {hasContent && rest.length > 0 && (
          <FadeUp delay={0.1}>
            <p className="text-[10px] font-mono uppercase tracking-widest
                          text-slate-400 dark:text-slate-500 mb-5">
              More Articles
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((article, i) => (
                <ArticleCard key={article.id} article={article} index={i} />
              ))}
            </div>
          </FadeUp>
        )}

        {/* ── View all CTA ── */}
        {hasContent && (
          <FadeUp delay={0.15} className="mt-12 text-center">
            <a
              href={`https://dev.to/${DEV_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                         bg-slate-900 dark:bg-slate-700 text-white text-sm font-semibold
                         hover:bg-slate-700 dark:hover:bg-slate-600
                         shadow-lg hover:shadow-xl transition-all duration-200
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-primary-500"
            >
              <FaDev size={16} />
              View All on Dev.to
              <FaExternalLinkAlt size={11} className="opacity-70" />
            </a>
          </FadeUp>
        )}

      </div>
    </section>
  )
}
