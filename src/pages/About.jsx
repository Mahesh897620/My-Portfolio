import { memo } from 'react'
import { personalInfo, aboutStats, whatIDo } from '../constants/data'
import { FadeUp, SlideIn, StaggerList, StaggerItem, HeadingReveal, AnimatedLink } from '../components/Animate'
import VisitorWorldMap from '../components/VisitorWorldMap'

// ── Animated stat card ────────────────────────────────────────────────────
const StatCard = memo(function StatCard({ value, label, icon }) {
  return (
    <StaggerItem isCard>
      <div
        className="text-center p-4 rounded-2xl
                   bg-white dark:bg-slate-800/60
                   border border-slate-200 dark:border-slate-700/50
                   shadow-sm hover:shadow-md hover:-translate-y-0.5
                   transition-all duration-300"
      >
        <div className="text-2xl mb-1">{icon}</div>
        <div className="text-2xl font-extrabold text-gradient animate-count-up">
          {value}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium leading-tight">
          {label}
        </div>
      </div>
    </StaggerItem>
  )
})

// ── What-I-do row item ────────────────────────────────────────────────────
const WhatIDoItem = memo(function WhatIDoItem({ icon, title, description }) {
  return (
    <StaggerItem>
      <div className="flex gap-4 group">
        <div className="flex-shrink-0 w-11 h-11 rounded-xl
                        bg-primary-50 dark:bg-primary-600/10
                        border border-primary-100 dark:border-primary-600/20
                        flex items-center justify-center text-xl
                        group-hover:scale-110 group-hover:bg-primary-100 dark:group-hover:bg-primary-600/20
                        transition-all duration-300">
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-slate-800 dark:text-white text-sm mb-0.5">
            {title}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </StaggerItem>
  )
})

// ── Main component ────────────────────────────────────────────────────────
export default function About() {
  return (
    <section className="relative min-h-screen py-24 overflow-hidden
                        bg-white dark:bg-dark">

      {/* Subtle section background tint */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/20 to-transparent" />
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px]
                        bg-primary-500/5 dark:bg-primary-500/8 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px]
                        bg-accent/5 dark:bg-accent/8 rounded-full blur-3xl" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── Section heading ── */}
        <HeadingReveal className="text-center mb-16">
          <span className="inline-block text-xs font-mono uppercase tracking-widest
                           text-primary-600 dark:text-primary-400 mb-3">
            Get to know me
          </span>
          <h2 className="section-heading justify-center">
            About <span className="text-gradient">Me</span>
          </h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full
                          bg-gradient-to-r from-primary-500 to-accent" />
        </HeadingReveal>

        {/* ── Two-column layout ── */}
        <div className="grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">

          {/* ── LEFT — Profile photo ── */}
          <SlideIn direction="left" className="flex justify-center">
            <div className="relative inline-block">

              {/* Outer glow blur (decorative) */}
              <div className="photo-glow-blur absolute inset-0 rounded-full
                              scale-[1.08] animate-glow-spin" />

              {/* Spinning gradient ring */}
              <div className="photo-glow-ring relative w-64 h-64 md:w-72 md:h-72
                              rounded-full p-[3px] animate-glow-spin">
                {/* Inner white ring separator */}
                <div className="w-full h-full rounded-full p-[3px]
                                bg-white dark:bg-dark">
                  {/* Photo / avatar */}
                  <div className="w-full h-full rounded-full overflow-hidden
                                  bg-gradient-to-br from-primary-100 to-violet-100
                                  dark:from-slate-700 dark:to-slate-800
                                  flex items-center justify-center">
                    <img
                      src={personalInfo.profileImage}
                      alt={personalInfo.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      width={320}
                      height={320}
                      onError={(e) => { e.currentTarget.style.display = 'none' }}
                    />
                    {/* Fallback initials */}
                    <span className="absolute text-5xl font-extrabold text-gradient select-none">
                      MT
                    </span>
                  </div>
                </div>
              </div>

              {/* Floating location badge */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2
                              flex items-center gap-1.5 px-3 py-1.5 rounded-full
                              bg-white dark:bg-slate-800
                              border border-slate-200 dark:border-slate-700
                              shadow-lg text-xs font-medium text-slate-600 dark:text-slate-300
                              whitespace-nowrap">
                <span>📍</span>
                {personalInfo.location}
              </div>

              {/* Floating experience badge */}
              <div className="absolute -top-3 -right-4
                              flex items-center gap-1.5 px-3 py-1.5 rounded-full
                              bg-primary-600 text-white
                              shadow-lg shadow-primary-600/30 text-xs font-semibold
                              whitespace-nowrap animate-float">
                💼 Open to Work
              </div>
            </div>
          </SlideIn>

          {/* ── RIGHT — Bio + stats + what I do ── */}
          <SlideIn direction="right" className="space-y-8">
            {/* Bio text */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {personalInfo.title} &amp;{' '}
                <span className="text-gradient">AI Enthusiast</span>
              </h3>
              {personalInfo.bio.map((para, i) => (
                <p
                  key={i}
                  className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm"
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Stats grid */}
            <StaggerList className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {aboutStats.map(({ value, label, icon }) => (
                <StatCard key={label} value={value} label={label} icon={icon} />
              ))}
            </StaggerList>

            {/* What I do */}
            <div>
              <h4 className="text-xs font-mono uppercase tracking-widest
                             text-primary-600 dark:text-primary-400 mb-5">
                What I Do
              </h4>
              <StaggerList className="grid sm:grid-cols-2 gap-4">
                {whatIDo.map(({ icon, title, description }) => (
                  <WhatIDoItem
                    key={title}
                    icon={icon}
                    title={title}
                    description={description}
                  />
                ))}
              </StaggerList>
            </div>

            {/* CTA */}
            <FadeUp delay={0.2} className="flex flex-wrap gap-3 pt-2">
              <a
                href={personalInfo.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2}
                     strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Resume
              </a>
              <a
                href={personalInfo.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline text-sm gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504
                       .5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703
                       -2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466
                       -.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032
                       .892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338
                       -2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688
                       -.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026
                       A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337
                       1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651
                       .64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943
                       .359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747
                       0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                </svg>
                GitHub Profile
              </a>
            </FadeUp>
          </SlideIn>
        </div>{/* end two-col grid */}

        {/* ── Live visitor world map ── */}
        <VisitorWorldMap />

      </div>
    </section>
  )
}
