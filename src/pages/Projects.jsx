import { useState, useRef, memo, useMemo, useCallback, useEffect, useLayoutEffect } from 'react'
import { projects } from '../constants/data'
import { motion, useInView } from 'framer-motion'
import { FaGithub, FaExternalLinkAlt, FaCode, FaMagic } from 'react-icons/fa'
import { HeadingReveal, FadeUp } from '../components/Animate'
import useGeminiExplainer from '../hooks/useGeminiExplainer'
import AIExplainerModal from '../components/AIExplainerModal'
import { trackProjectClick } from '../lib/analytics'
import { useWindowVirtualizer } from '@tanstack/react-virtual'

const FILTERS = ['All', 'Web', 'AI', 'Mobile']

/** Returns responsive column count; updates on window resize */
function useColumnCount() {
  const [cols, setCols] = useState(() => {
    const w = typeof window !== 'undefined' ? window.innerWidth : 1024
    return w < 640 ? 1 : w < 1024 ? 2 : 3
  })
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth
      setCols(w < 640 ? 1 : w < 1024 ? 2 : 3)
    }
    window.addEventListener('resize', update, { passive: true })
    return () => window.removeEventListener('resize', update)
  }, [])
  return cols
}

// ── Featured hero card with animated gradient border ──────────────────────────
const FeaturedProjectCard = memo(function FeaturedProjectCard({ onExplain }) {
  const featured = projects.find((p) => p.featured)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })
  if (!featured) return null
  const { title, description, longDescription, challenges, impact, tags, liveUrl, repoUrl, gradient } = featured

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="relative p-[2px] rounded-2xl overflow-hidden mb-16"
    >
      {/* Spinning conic gradient — the visible "border" */}
      <div
        className="absolute inset-0 animate-[border-spin_4s_linear_infinite]"
        style={{ background: 'conic-gradient(from 0deg, #3b82f6, #8b5cf6, #ec4899, #f97316, #22d3ee, #3b82f6)' }}
      />

      {/* Card surface */}
      <div className="relative z-10 rounded-[14px] bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid md:grid-cols-[3fr_2fr]">

          {/* ── Left: browser mockup ── */}
          <div className={`relative bg-gradient-to-br ${gradient} flex flex-col p-5 min-h-[300px]`}>
            {/* Dot-grid overlay */}
            <div
              className="absolute inset-0 opacity-[0.12]"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '26px 26px' }}
            />
            {/* Browser chrome */}
            <div className="relative z-10 flex-1 flex flex-col bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden shadow-2xl">
              {/* Title bar */}
              <div className="flex items-center gap-1.5 px-4 py-2.5 bg-black/20 border-b border-white/10 flex-shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-400/80" />
                <div className="flex-1 mx-3 h-5 rounded-full bg-white/10 flex items-center px-3">
                  <span className="text-white/40 text-xs font-mono">devconnect.app</span>
                </div>
              </div>
              {/* Screen */}
              <div className="flex-1 p-4 flex flex-col gap-2.5 overflow-hidden">
                {/* Nav */}
                <div className="flex items-center gap-2">
                  <div className="w-20 h-3.5 rounded-full bg-white/30" />
                  <div className="flex-1" />
                  {[1, 2, 3].map((i) => <div key={i} className="w-10 h-2.5 rounded-full bg-white/15" />)}
                </div>
                {/* Cards */}
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-16 rounded-lg bg-white/10 p-2.5 flex flex-col gap-1.5">
                      <div className="w-2/3 h-2 rounded bg-white/35" />
                      <div className="w-full h-1.5 rounded bg-white/15" />
                      <div className="w-4/5 h-1.5 rounded bg-white/15" />
                      <div className="w-1/2 h-1.5 rounded bg-white/10" />
                    </div>
                  ))}
                </div>
                {/* Footer bar */}
                <div className="mt-auto flex gap-2">
                  <div className="flex-1 h-7 rounded-lg bg-white/20" />
                  <div className="w-16 h-7 rounded-lg bg-white/35" />
                </div>
              </div>
            </div>
          </div>

          {/* ── Right: details ── */}
          <div className="flex flex-col gap-4 p-6 md:p-8">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold
                               bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300
                               border border-amber-200 dark:border-amber-700/50">
                ✦ Featured Project
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold
                               bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300">
                Web
              </span>
            </div>

            {/* Title + description */}
            <div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 leading-tight">{title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {longDescription || description}
              </p>
            </div>

            {/* Challenges */}
            {challenges?.length > 0 && (
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
                  Challenges Solved
                </p>
                <ul className="space-y-1.5">
                  {challenges.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className="mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-primary-500" />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Impact metrics */}
            {impact?.length > 0 && (
              <div className="grid grid-cols-2 gap-2">
                {impact.map(({ metric, label }) => (
                  <div
                    key={label}
                    className="rounded-xl p-3 text-center
                               bg-slate-50 dark:bg-slate-800/80
                               border border-slate-200 dark:border-slate-700/60"
                  >
                    <p className="text-lg font-black text-primary-500 leading-none">{metric}</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-medium leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Tech tags */}
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md text-xs font-mono
                             bg-slate-100 dark:bg-slate-700/60
                             text-slate-600 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* CTA buttons */}
            <div className="flex flex-col gap-2 mt-auto pt-1">
              <div className="flex gap-2">
                {repoUrl && (
                  <a
                    href={repoUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 py-2.5 px-4 rounded-lg text-sm font-bold
                               bg-slate-900 dark:bg-slate-700 text-white
                               hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors"
                  >
                    <FaGithub size={15} /> GitHub
                  </a>
                )}
                {liveUrl && (
                  <a
                    href={liveUrl} target="_blank" rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2
                               py-2.5 px-4 rounded-lg text-sm font-bold
                               bg-primary-500 text-white hover:bg-primary-600
                               shadow-lg shadow-primary-500/30 transition-colors"
                  >
                    <FaExternalLinkAlt size={12} /> Live Demo
                  </a>
                )}
              </div>
              {/* AI Explainer */}
              <button
                onClick={() => onExplain(featured)}
                className="w-full inline-flex items-center justify-center gap-2
                           py-2.5 px-4 rounded-lg text-sm font-bold
                           bg-gradient-to-r from-violet-600 to-primary-500
                           hover:from-violet-700 hover:to-primary-600
                           text-white shadow-lg shadow-violet-500/25
                           transition-all duration-200"
              >
                <FaMagic size={13} /> Explain with AI
              </button>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  )
})

// ── Card ──────────────────────────────────────────────────────────────────────
const ProjectCard = memo(function ProjectCard({ title, category, description, longDescription, tags, liveUrl, repoUrl, image, gradient, featured, onExplain }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col rounded-2xl overflow-hidden
                  bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60
                  shadow-sm hover:shadow-xl hover:-translate-y-1.5
                  transition-all duration-300 ease-out"
    >
      {/* ── Thumbnail ── */}
      <div className={`relative w-full h-44 bg-gradient-to-br ${gradient} overflow-hidden flex-shrink-0`}>
        {image ? (
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover"
            loading="lazy"
            decoding="async"
            width={400}
            height={176}
          />
        ) : (
          <>
            {/* Decorative grid pattern */}
            <div className="absolute inset-0 opacity-20"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }}
            />
            {/* Initials */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-5xl font-black text-white/30 select-none">
                {title.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </span>
            </div>
          </>
        )}

        {/* Featured badge */}
        {featured && (
          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-bold
                           bg-white/20 backdrop-blur-sm text-white border border-white/30">
            ★ Featured
          </span>
        )}

        {/* Category pill */}
        <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-xs font-bold
                         bg-white/20 backdrop-blur-sm text-white border border-white/30">
          {category}
        </span>

        {/* ── Hover overlay with long description ── */}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm
                        flex flex-col items-center justify-center p-5 text-center
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <FaCode size={22} className="text-white/70 mb-2" />
          <p className="text-sm text-white/90 leading-relaxed line-clamp-5">
            {longDescription || description}
          </p>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-white
                       group-hover:text-primary-500 dark:group-hover:text-primary-400
                       transition-colors duration-200">
          {title}
        </h3>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1 line-clamp-3">
          {description}
        </p>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-md text-xs font-mono
                         bg-slate-100 dark:bg-slate-700/60
                         text-slate-600 dark:text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex gap-2">
            {repoUrl && (
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2
                           py-2 px-3 rounded-lg text-sm font-semibold
                           bg-slate-900 dark:bg-slate-700 text-white
                           hover:bg-slate-700 dark:hover:bg-slate-600
                           transition-colors duration-200"
              >
                <FaGithub size={14} /> GitHub
              </a>
            )}
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2
                           py-2 px-3 rounded-lg text-sm font-semibold
                           bg-primary-500 text-white
                           hover:bg-primary-600 shadow-md shadow-primary-500/25
                           transition-colors duration-200"
              >
                <FaExternalLinkAlt size={12} /> Live Demo
              </a>
            )}
            {!liveUrl && repoUrl && (
              <span className="flex-1 inline-flex items-center justify-center
                               py-2 px-3 rounded-lg text-sm font-semibold
                               border border-dashed border-slate-300 dark:border-slate-600
                               text-slate-400 dark:text-slate-500 cursor-default">
                No live demo
              </span>
            )}
          </div>
          {/* AI Explainer button */}
          <button
            onClick={onExplain}
            className="w-full inline-flex items-center justify-center gap-2
                       py-2 px-3 rounded-lg text-sm font-semibold
                       bg-gradient-to-r from-violet-600/90 to-primary-500/90
                       hover:from-violet-700 hover:to-primary-600
                       text-white shadow-md shadow-violet-500/20
                       transition-all duration-200"
          >
            <FaMagic size={12} /> Explain with AI
          </button>
        </div>
      </div>
    </motion.div>
  )
})

// ── Section ────────────────────────────────────────────────────────────────────
export default function Projects() {
  const [activeFilter,   setActiveFilter]   = useState('All')
  const [explainProject, setExplainProject] = useState(null)
  const explainer = useGeminiExplainer()
  const colCount = useColumnCount()

  // Stable callbacks — prevent child re-renders from re-created refs
  const handleExplain = useCallback((project) => {
    trackProjectClick(project.title, project.category)
    setExplainProject(project)
    explainer.explain(project)
  }, [explainer])

  const handleCloseModal = useCallback(() => {
    setExplainProject(null)
    explainer.reset()
  }, [explainer])

  // Memoised filter — avoids re-building the array on unrelated renders
  const filtered = useMemo(
    () => activeFilter === 'All' ? projects : projects.filter((p) => p.category === activeFilter),
    [activeFilter],
  )

  // Group projects into rows matching the visible column count
  const rows = useMemo(() => {
    const result = []
    for (let i = 0; i < filtered.length; i += colCount) {
      result.push(filtered.slice(i, i + colCount))
    }
    return result
  }, [filtered, colCount])

  // ── Window virtualizer setup ───────────────────────────────────────────────
  const listRef = useRef(null)
  const scrollMarginRef = useRef(0)

  useLayoutEffect(() => {
    if (listRef.current) {
      scrollMarginRef.current = listRef.current.offsetTop
    }
  })

  const rowVirtualizer = useWindowVirtualizer({
    count: rows.length,
    estimateSize: () => 394, // estimated card row height + gap (px)
    overscan: 3,
    scrollMargin: scrollMarginRef.current,
  })

  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-slate-50 dark:bg-slate-900/60 overflow-hidden">

      {/* Decorative blobs */}
      <div className="absolute top-20 right-0 w-96 h-96 bg-violet-400/8 dark:bg-violet-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 left-0 w-80 h-80 bg-blue-400/8 dark:bg-blue-500/8 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-12">
          <p className="section-subheading">Things I've built</p>
          <h2 className="section-heading">
            My <span className="text-gradient">Projects</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary-500 to-accent" />
        </HeadingReveal>

        {/* ── Featured hero card ── */}
        <FeaturedProjectCard onExplain={handleExplain} />

        {/* ── Filter tabs ── */}
        <FadeUp delay={0.1} className="flex flex-wrap justify-center gap-2 mb-10">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`relative px-5 py-2 rounded-full text-sm font-semibold border
                          transition-all duration-200
                ${
                  activeFilter === f
                    ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/25 scale-105'
                    : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-primary-400 hover:text-primary-500 dark:hover:text-primary-400'
                }`}
            >
              {f}
              {activeFilter === f && (
                <span className="ml-1.5 text-xs bg-white/20 rounded-full px-1.5 py-0.5">
                  {filtered.length}
                </span>
              )}
            </button>
          ))}
        </FadeUp>

        {/* ── Virtualised project grid ── */}
        <div
          ref={listRef}
          style={{ height: `${rowVirtualizer.getTotalSize()}px`, position: 'relative' }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const rowProjects = rows[virtualRow.index]
            return (
              <div
                key={virtualRow.key}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start - rowVirtualizer.options.scrollMargin}px)`,
                }}
              >
                {/* Each virtual row is a single-row flex/grid slice of the grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pb-6">
                  {rowProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      {...project}
                      onExplain={() => handleExplain(project)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* ── Empty state ── */}
        {filtered.length === 0 && (
          <div className="text-center py-20 text-slate-400 dark:text-slate-500">
            <FaCode size={40} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-semibold">No projects in this category yet.</p>
          </div>
        )}

        {/* ── GitHub CTA ── */}
        <FadeUp delay={0.2} className="text-center mt-14">
          <p className="text-slate-500 dark:text-slate-400 mb-4 text-sm">
            Want to see more? All my work is on GitHub.
          </p>
          <a
            href="https://github.com/Mahesh897620"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 btn-outline"
          >
            <FaGithub size={18} /> View All on GitHub
          </a>
        </FadeUp>

      </div>

      {/* ── AI Explainer Modal (portal to body) ── */}
      <AIExplainerModal
        project={explainProject}
        explainer={explainer}
        onClose={handleCloseModal}
      />
    </section>
  )
}
