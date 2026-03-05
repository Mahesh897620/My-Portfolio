import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { motion, useInView } from 'framer-motion'
import { skills } from '../constants/data'
import { cardItem } from '../utils/motion'
import { HeadingReveal, FadeUp } from '../components/Animate'

const SkillsGlobe = lazy(() => import('../components/SkillsGlobe'))

import {
  SiReact, SiTypescript, SiTailwindcss, SiNextdotjs, SiJavascript, SiHtml5,
  SiExpress, SiPostgresql, SiMongodb, SiVite, SiTensorflow, SiPytorch,
  SiOpenai, SiScikitlearn, SiFastapi, SiGraphql, SiPandas, SiPython,
} from 'react-icons/si'
import { FaNodeJs, FaGitAlt, FaDocker, FaFigma, FaCode, FaBrain } from 'react-icons/fa'

const ICONS = {
  react:      SiReact,
  typescript: SiTypescript,
  tailwind:   SiTailwindcss,
  nextjs:     SiNextdotjs,
  javascript: SiJavascript,
  html5:      SiHtml5,
  nodejs:     FaNodeJs,
  express:    SiExpress,
  python:     SiPython,
  fastapi:    SiFastapi,
  api:        FaCode,
  graphql:    SiGraphql,
  git:        FaGitAlt,
  docker:     FaDocker,
  postgresql: SiPostgresql,
  mongodb:    SiMongodb,
  vite:       SiVite,
  figma:      FaFigma,
  tensorflow: SiTensorflow,
  pytorch:    SiPytorch,
  openai:     SiOpenai,
  langchain:  FaBrain,
  sklearn:    SiScikitlearn,
  pandas:     SiPandas,
}

function SkillBar({ name, iconKey, level, colorHex, animated, delay = 0 }) {
  const [width, setWidth] = useState(0)
  const Icon = ICONS[iconKey] || FaCode

  useEffect(() => {
    if (!animated) { setWidth(0); return }
    const t = setTimeout(() => setWidth(level), delay)
    return () => clearTimeout(t)
  }, [animated, level, delay])

  return (
    <div className="group flex items-center gap-3 py-2 px-1 rounded-xl
                    hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors duration-200">
      <div
        className="flex-shrink-0 w-9 h-9 flex items-center justify-center
                   rounded-lg bg-slate-100 dark:bg-slate-700
                   group-hover:scale-110 transition-transform duration-200"
        style={{ color: colorHex }}
      >
        <Icon size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
            {name}
          </span>
          <span className="text-xs font-mono font-bold ml-2 flex-shrink-0" style={{ color: colorHex }}>
            {level}%
          </span>
        </div>
        <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${width}%`,
              background: `linear-gradient(90deg, ${colorHex}99, ${colorHex})`,
              boxShadow: animated ? `0 0 8px ${colorHex}55` : 'none',
            }}
          />
        </div>
      </div>
    </div>
  )
}

function CategoryCard({ category, color, colorHex, items }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })

  return (
    <motion.div
      ref={ref}
      className="card p-6"
      variants={cardItem}
      initial="hidden"
      animate={inView ? 'show' : 'hidden'}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`h-1 w-8 rounded-full bg-gradient-to-r ${color}`} />
        <h3 className="text-sm font-bold tracking-widest text-slate-700 dark:text-slate-200 uppercase">
          {category}
        </h3>
        <div className={`flex-1 h-px bg-gradient-to-r ${color} opacity-25`} />
      </div>
      <div className="space-y-0.5">
        {items.map((skill, i) => (
          <SkillBar
            key={skill.name}
            {...skill}
            colorHex={colorHex}
            animated={inView}
            delay={80 + i * 90}
          />
        ))}
      </div>
    </motion.div>
  )
}

export default function Skills() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [view, setView] = useState('globe')

  const filters = ['All', ...skills.map((s) => s.category)]
  const visibleSkills =
    activeFilter === 'All' ? skills : skills.filter((s) => s.category === activeFilter)

  return (
    <section className="relative min-h-screen pt-28 pb-20 bg-slate-50 dark:bg-slate-900/60 overflow-hidden">
      <div className="absolute top-20 -left-20 w-80 h-80 bg-blue-400/10 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 -right-20 w-80 h-80 bg-violet-400/10 dark:bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        <HeadingReveal className="text-center mb-12">
          <p className="section-subheading">What I bring to the table</p>
          <h2 className="section-heading">
            Technical <span className="text-gradient">Skills</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary-500 to-accent" />
        </HeadingReveal>

        {/* ── View toggle ── */}
        <FadeUp delay={0.1} className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl
                          bg-slate-200/70 dark:bg-slate-800/70
                          border border-slate-200 dark:border-slate-700/60">
            {[
              { id: 'globe', label: '🌐 Globe View' },
              { id: 'bars',  label: '📊 Bar View'   },
            ].map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setView(id)}
                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200
                  ${view === id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                  }`}
              >
                {label}
              </button>
            ))}
          </div>
        </FadeUp>

        {/* ── Globe view ── */}
        {view === 'globe' && (
          <FadeUp delay={0.05}>
            <Suspense fallback={
              <div className="w-full flex items-center justify-center" style={{ height: 'clamp(340px,52vw,560px)' }}>
                <div className="w-16 h-16 rounded-full border-2 border-primary-400/30 animate-pulse" />
              </div>
            }>
              <SkillsGlobe />
            </Suspense>
          </FadeUp>
        )}

        {/* ── Bar chart view ── */}
        {view === 'bars' && (
          <>
            <FadeUp delay={0.15} className="flex flex-wrap justify-center gap-2 mb-10">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all duration-200
                    ${activeFilter === f
                      ? 'bg-primary-500 border-primary-500 text-white shadow-md shadow-primary-500/25 scale-105'
                      : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-400 hover:border-primary-400 hover:text-primary-500 dark:hover:text-primary-400'
                    }`}
                >
                  {f}
                </button>
              ))}
            </FadeUp>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {visibleSkills.map((group) => (
                <CategoryCard key={group.category} {...group} />
              ))}
            </div>

            <FadeUp delay={0.3} className="text-center mt-10">
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Levels reflect self-assessed proficiency relative to professional use.
              </p>
            </FadeUp>
          </>
        )}

      </div>
    </section>
  )
}
