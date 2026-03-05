import { experience, education } from '../constants/data'
import { formatMonthYear } from '../utils/helpers'
import {
  FaBriefcase, FaGraduationCap, FaMapMarkerAlt, FaCalendarAlt, FaExternalLinkAlt,
} from 'react-icons/fa'
import { SlideIn, HeadingReveal, FadeUp } from '../components/Animate'

// ─── Individual card ────────────────────────────────────────────────────────
function TimelineCard({ item, side, type }) {
  const isExp = type === 'experience'

  const title       = isExp ? item.role    : item.degree
  const org         = isExp ? item.company : item.institution
  const orgUrl      = isExp ? item.companyUrl : item.institutionUrl
  const badge       = isExp ? item.type    : item.grade
  const badgeColor  = isExp
    ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
    : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
  const start       = formatMonthYear(item.startDate)
  const end         = item.endDate ? formatMonthYear(item.endDate) : 'Present'
  const technologies = item.technologies || []
  const highlights   = item.highlights   || []

  return (
    <SlideIn direction={side}>
    <div className="card p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
            {title}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            {orgUrl ? (
              <a
                href={orgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-primary-600 dark:text-primary-400
                           hover:underline inline-flex items-center gap-1 group"
              >
                {org}
                <FaExternalLinkAlt size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
            ) : (
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{org}</span>
            )}
            <span className="text-slate-400">·</span>
            <span className="flex items-center gap-1 text-xs text-muted dark:text-slate-400">
              <FaMapMarkerAlt size={10} />
              {item.location}
            </span>
          </div>
        </div>
        {badge && (
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${badgeColor}`}>
            {badge}
          </span>
        )}
      </div>

      {/* Date range */}
      <div className="flex items-center gap-1.5 text-xs font-mono text-muted dark:text-slate-500 mb-3">
        <FaCalendarAlt size={10} />
        {start} — {end}
      </div>

      {/* Description */}
      {item.description && (
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
          {item.description}
        </p>
      )}

      {/* Bullet highlights */}
      {highlights.length > 0 && (
        <ul className="mb-3 space-y-1.5">
          {highlights.map((h, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
              <span className="mt-1.5 w-1.5 h-1.5 flex-shrink-0 rounded-full bg-primary-500" />
              {h}
            </li>
          ))}
        </ul>
      )}

      {/* Tech tags */}
      {technologies.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-1">
          {technologies.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700/60
                         text-slate-600 dark:text-slate-300 text-xs font-mono"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
    </SlideIn>
  )
}

// ─── Central dot ─────────────────────────────────────────────────────────────
function CenterDot({ icon: Icon, color }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`relative z-10 flex items-center justify-center w-10 h-10 rounded-full
                    border-4 border-white dark:border-slate-950 shadow-lg ${color}`}
      >
        <Icon size={16} className="text-white" />
      </div>
    </div>
  )
}

// ─── Full alternating timeline ────────────────────────────────────────────────
function Timeline({ items, type }) {
  const dotColor  = type === 'experience' ? 'bg-primary-500' : 'bg-emerald-500'
  const Icon      = type === 'experience' ? FaBriefcase : FaGraduationCap
  const lineColor = type === 'experience'
    ? 'from-primary-500/60 via-primary-400/30 to-transparent'
    : 'from-emerald-500/60 via-emerald-400/30 to-transparent'

  return (
    <div className="relative">
      {/* ── DESKTOP: alternating left / right ── */}
      <div className="hidden md:block">
        {/* Central vertical gradient line */}
        <div
          className={`absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2
                      bg-gradient-to-b ${lineColor}`}
        />

        <div className="space-y-10">
          {items.map((item, i) => {
            const isLeft = i % 2 === 0
            return (
              <div key={item.id} className="grid grid-cols-[1fr_3rem_1fr] items-center gap-0">
                {/* Left slot */}
                <div className={`pr-6 ${isLeft ? '' : 'invisible pointer-events-none'}`}>
                  {isLeft && (
                    <TimelineCard item={item} side="left" type={type} />
                  )}
                </div>

                {/* Center dot */}
                <CenterDot icon={Icon} color={dotColor} />

                {/* Right slot */}
                <div className={`pl-6 ${!isLeft ? '' : 'invisible pointer-events-none'}`}>
                  {!isLeft && (
                    <TimelineCard item={item} side="right" type={type} />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── MOBILE: single column with left line ── */}
      <div className="md:hidden relative pl-8">
        {/* Left vertical line */}
        <div
          className={`absolute left-3 top-0 bottom-0 w-0.5
                      bg-gradient-to-b ${lineColor}`}
        />

        <div className="space-y-8">
          {items.map((item) => (
            <div key={item.id} className="relative">
              {/* Dot on the left line */}
              <div
                className={`absolute -left-8 top-5 z-10 w-6 h-6 rounded-full flex items-center justify-center
                            border-4 border-white dark:border-slate-950 shadow-md ${dotColor}`}
              >
                <Icon size={10} className="text-white" />
              </div>
              <TimelineCard item={item} side="right" type={type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Section heading with tab indicator ──────────────────────────────────────
function SubHeading({ icon: Icon, label, color }) {
  return (
    <FadeUp>
    <div className="flex items-center gap-3 mb-10">
      <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${color} shadow-md`}>
        <Icon size={18} className="text-white" />
      </div>
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{label}</h3>
      <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
    </div>
    </FadeUp>
  )
}

// ─── Main section ─────────────────────────────────────────────────────────────
export default function Experience() {


  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-slate-950 overflow-hidden">

      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6">

        {/* ── Section heading ── */}
        <HeadingReveal className="text-center mb-16">
          <p className="section-subheading">Where I've been</p>
          <h2 className="section-heading">
            Experience &amp; <span className="text-gradient">Education</span>
          </h2>
          <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary-500 to-accent" />
        </HeadingReveal>

        {/* ── Work Experience ── */}
        <div className="mb-20">
          <SubHeading
            icon={FaBriefcase}
            label="Work Experience"
            color="bg-primary-500"
          />
          <Timeline items={experience} type="experience" />
        </div>

        {/* ── Education ── */}
        <div>
          <SubHeading
            icon={FaGraduationCap}
            label="Education"
            color="bg-emerald-500"
          />
          <Timeline items={education} type="education" />
        </div>

      </div>
    </section>
  )
}
