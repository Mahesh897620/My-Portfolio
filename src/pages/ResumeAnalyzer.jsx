import { useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { HiSparkles } from 'react-icons/hi'
import {
  FaBriefcase, FaChartBar, FaTools, FaLightbulb,
  FaEnvelope, FaArrowRight, FaFileAlt,
} from 'react-icons/fa'
import useResumeAnalyzer from '../hooks/useResumeAnalyzer'
import ResumeAnalyzerModal from '../components/ResumeAnalyzerModal'
import { HeadingReveal, FadeUp } from '../components/Animate'

// ---------------------------------------------------------------------------
// Feature teaser cards
// ---------------------------------------------------------------------------
const FEATURES = [
  {
    icon: FaChartBar,
    color: 'from-violet-600 to-violet-500',
    shadow: 'shadow-violet-500/20',
    title: 'Match Score',
    desc:  'Instant percentage showing how well your profile fits the role.',
  },
  {
    icon: FaTools,
    color: 'from-blue-600 to-blue-500',
    shadow: 'shadow-blue-500/20',
    title: 'Skill Breakdown',
    desc:  'Color-coded chips for matching, partial, and missing skills.',
  },
  {
    icon: FaLightbulb,
    color: 'from-amber-500 to-orange-500',
    shadow: 'shadow-amber-500/20',
    title: 'Actionable Tips',
    desc:  'Specific suggestions to increase your match percentage.',
  },
  {
    icon: FaEnvelope,
    color: 'from-emerald-600 to-emerald-500',
    shadow: 'shadow-emerald-500/20',
    title: 'Cover Letter',
    desc:  'Personalized cover letter referencing your real projects and skills.',
  },
]

const MIN_CHARS = 50
const MAX_CHARS = 3000

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function ResumeAnalyzer() {
  const [jobDesc,    setJobDesc]    = useState('')
  const [modalOpen,  setModalOpen]  = useState(false)
  const sectionRef = useRef(null)
  const inView     = useInView(sectionRef, { once: true, margin: '-80px' })
  const analyzer   = useResumeAnalyzer()

  const charCount = jobDesc.length
  const canAnalyze = charCount >= MIN_CHARS && charCount <= MAX_CHARS

  const handleAnalyze = () => {
    if (!canAnalyze) return
    setModalOpen(true)
    analyzer.analyze(jobDesc)
  }

  const handleClose = () => {
    setModalOpen(false)
    analyzer.reset()
  }

  const handleRetry = () => {
    analyzer.analyze(jobDesc)
  }

  return (
    <section
      id="resume-analyzer"
      ref={sectionRef}
      className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
    >
      {/* Subtle background blobs */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 right-1/4 w-[500px] h-[500px] rounded-full
                        bg-violet-400/5 dark:bg-violet-500/5 blur-3xl" />
        <div className="absolute -bottom-20 left-1/4 w-[400px] h-[400px] rounded-full
                        bg-primary-400/5 dark:bg-primary-500/5 blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto">
        {/* ── Section heading ── */}
        <div className="text-center mb-12">
          <HeadingReveal>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4
                            bg-violet-100 dark:bg-violet-900/30
                            text-violet-700 dark:text-violet-300 text-sm font-semibold">
              <HiSparkles size={14} /> AI-Powered
            </div>
          </HeadingReveal>

          <HeadingReveal delay={0.05}>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
              Resume{' '}
              <span className="bg-gradient-to-r from-violet-600 to-primary-500 bg-clip-text text-transparent">
                Analyzer
              </span>
            </h2>
          </HeadingReveal>

          <FadeUp delay={0.1}>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto text-base">
              Paste any job description and let Claude AI instantly analyze how well
              my profile matches — with skill gaps, suggestions, and a personalized cover letter.
            </p>
          </FadeUp>
        </div>

        {/* ── Feature teasers ── */}
        <FadeUp delay={0.15}>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
            {FEATURES.map(({ icon: Icon, color, shadow, title, desc }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 18 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.07, duration: 0.5 }}
                className="flex flex-col items-center text-center p-4 rounded-2xl
                           bg-white dark:bg-slate-800/70
                           border border-slate-200 dark:border-slate-700/60
                           shadow-sm hover:shadow-md hover:-translate-y-0.5
                           transition-all duration-300"
              >
                <div className={`w-10 h-10 rounded-xl mb-3 flex items-center justify-center
                                 bg-gradient-to-br ${color} shadow-lg ${shadow} text-white`}>
                  <Icon size={16} />
                </div>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">{title}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed hidden sm:block">{desc}</div>
              </motion.div>
            ))}
          </div>
        </FadeUp>

        {/* ── Input card ── */}
        <FadeUp delay={0.25}>
          <div className="bg-white dark:bg-slate-800/80 rounded-3xl shadow-xl
                          border border-slate-200 dark:border-slate-700/60 overflow-hidden">
            {/* Card header */}
            <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center
                                bg-gradient-to-br from-violet-600 to-primary-500 text-white shadow-lg shadow-violet-500/30">
                  <FaFileAlt size={15} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Paste Job Description
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500">
                    Include role requirements, required skills, and company context for best results
                  </p>
                </div>
              </div>
            </div>

            {/* Textarea */}
            <div className="p-6">
              <div className="relative">
                <textarea
                  value={jobDesc}
                  onChange={(e) => setJobDesc(e.target.value.slice(0, MAX_CHARS))}
                  placeholder={`Paste the full job description here…\n\nExample:\n"We are looking for a Senior React Developer with 3+ years of experience building scalable web applications. Proficiency in TypeScript, Node.js, REST APIs, and cloud services (AWS/GCP) required. Experience with CI/CD pipelines and agile workflows preferred…"`}
                  rows={9}
                  className="w-full resize-none rounded-2xl px-4 py-3.5 text-sm
                             bg-slate-50 dark:bg-slate-900/60
                             text-slate-800 dark:text-slate-200
                             border border-slate-200 dark:border-slate-700
                             focus:border-violet-400 dark:focus:border-violet-500
                             focus:ring-4 focus:ring-violet-500/10
                             placeholder:text-slate-400 dark:placeholder:text-slate-600
                             outline-none transition-all duration-200
                             leading-relaxed"
                />
                {/* Character counter */}
                <div className={`absolute bottom-3 right-3 text-xs font-medium transition-colors
                                 ${charCount > MAX_CHARS * 0.9
                                   ? 'text-red-500'
                                   : charCount > MIN_CHARS
                                     ? 'text-emerald-500'
                                     : 'text-slate-400 dark:text-slate-500'
                                 }`}>
                  {charCount.toLocaleString()} / {MAX_CHARS.toLocaleString()}
                </div>
              </div>

              {/* Helper text */}
              {charCount > 0 && charCount < MIN_CHARS && (
                <p className="mt-2 text-xs text-amber-500 dark:text-amber-400">
                  Add at least {MIN_CHARS - charCount} more characters for a meaningful analysis.
                </p>
              )}

              {/* Analyze button */}
              <motion.button
                onClick={handleAnalyze}
                disabled={!canAnalyze}
                whileHover={canAnalyze ? { scale: 1.01 } : {}}
                whileTap={canAnalyze  ? { scale: 0.98 } : {}}
                className={`mt-5 w-full flex items-center justify-center gap-2.5
                             py-3.5 px-6 rounded-2xl text-sm font-bold
                             transition-all duration-300
                             ${canAnalyze
                               ? 'bg-gradient-to-r from-violet-600 to-primary-500 text-white shadow-xl shadow-violet-500/30 hover:from-violet-700 hover:to-primary-600 hover:shadow-violet-500/40 cursor-pointer'
                               : 'bg-slate-100 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                             }`}
              >
                <FaBriefcase size={14} />
                Analyze My Profile Against This Job
                {canAnalyze && <FaArrowRight size={12} />}
              </motion.button>

              {/* Privacy note */}
              <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
                🔒 Analysis runs locally in your browser — no data is stored or shared.
              </p>
            </div>
          </div>
        </FadeUp>
      </div>

      {/* ── Modal ── */}
      <ResumeAnalyzerModal
        isOpen={modalOpen}
        jobDescription={jobDesc}
        analyzer={analyzer}
        onClose={handleClose}
        onRetry={handleRetry}
      />
    </section>
  )
}
