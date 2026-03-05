import { useRef, useState, useEffect } from 'react'
import useGitHubStats from '../hooks/useGitHubStats'
import { useTheme } from '../context/ThemeContext'
import { personalInfo } from '../constants/data'
import { FaStar, FaCodeBranch, FaUserFriends, FaBook, FaSync, FaExternalLinkAlt, FaGithub, FaClock } from 'react-icons/fa'
import { motion, useInView } from 'framer-motion'
import { HeadingReveal, FadeUp } from '../components/Animate'
import ContributionHeatmap from '../components/ContributionHeatmap'
import LanguageDonutChart from '../components/LanguageDonutChart'
import CommitsTimeline from '../components/CommitsTimeline'

const GH_USER = 'Mahesh897620'
const AUTO_REFRESH_S = 5 * 60   // 300 s

// ── Theme-aware query string for github-readme-stats ─────────────────────────
function statsTheme(isDark) {
  return isDark
    ? 'bg_color=0f172a&title_color=60a5fa&text_color=94a3b8&icon_color=6366f1&hide_border=true'
    : 'bg_color=f8fafc&title_color=2563eb&text_color=475569&icon_color=6366f1&hide_border=true'
}

// ── Shimmer skeleton ──────────────────────────────────────────────────────────
function Skeleton({ className = '' }) {
  return (
    <div
      className={`rounded-xl bg-slate-200 dark:bg-slate-700/60 animate-pulse ${className}`}
    />
  )
}

// ── Single stat card ──────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card p-5 flex flex-col items-center gap-2 text-center"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={19} className="text-white" />
      </div>
      <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
        {value ?? '—'}
      </p>
      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-tight">
        {label}
      </p>
    </motion.div>
  )
}

// ── github-readme-stats image card ────────────────────────────────────────────
function StatsBadge({ src, alt, className = '' }) {
  return (
    <div className={`card p-3 overflow-hidden flex items-center justify-center ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-auto max-w-full object-contain rounded-lg"
        style={{ minHeight: '100px' }}
      />
    </div>
  )
}

// ── Individual repo card ──────────────────────────────────────────────────────
function RepoCard({ repo }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })
  const langColors = {
    JavaScript: '#f7df1e', TypeScript: '#3178c6', Python: '#3572A5',
    HTML:       '#e34c26', CSS:        '#563d7c', Java:   '#b07219',
    Go:         '#00ADD8', Rust:       '#dea584', Other:  '#6366f1',
  }
  const color = langColors[repo.language] ?? langColors.Other

  return (
    <motion.a
      ref={ref}
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="card p-4 flex flex-col gap-3 hover:border-primary-500/40 group transition-colors duration-200"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FaBook size={14} className="flex-shrink-0 text-primary-500" />
          <span className="text-sm font-bold text-slate-800 dark:text-white
                           group-hover:text-primary-500 dark:group-hover:text-primary-400
                           transition-colors duration-200 truncate">
            {repo.name}
          </span>
        </div>
        <FaExternalLinkAlt size={11}
          className="flex-shrink-0 text-slate-400 group-hover:text-primary-500 transition-colors mt-0.5" />
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1">
        {repo.description || 'No description provided.'}
      </p>

      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-auto">
        {repo.language && (
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
            {repo.language}
          </span>
        )}
        {repo.stargazers_count > 0 && (
          <span className="flex items-center gap-1">
            <FaStar size={10} className="text-amber-400" />
            {repo.stargazers_count}
          </span>
        )}
        {repo.forks_count > 0 && (
          <span className="flex items-center gap-1">
            <FaCodeBranch size={10} />
            {repo.forks_count}
          </span>
        )}
      </div>
    </motion.a>
  )
}

// ── Main section ──────────────────────────────────────────────────────────────
// ── Countdown hook (counts down from AUTO_REFRESH_S to 0, resets on refresh) ─
function useCountdown(triggerMs) {
  const [secs, setSecs] = useState(AUTO_REFRESH_S)
  useEffect(() => {
    setSecs(AUTO_REFRESH_S)
    const id = setInterval(() => setSecs((s) => (s <= 1 ? AUTO_REFRESH_S : s - 1)), 1000)
    return () => clearInterval(id)
  }, [triggerMs])
  return secs
}

export default function GitHubStats() {
  const { isDark } = useTheme()
  const { stats, loading, error, refresh } = useGitHubStats(GH_USER)
  const [refreshKey, setRefreshKey] = useState(0)
  const countdown = useCountdown(refreshKey)

  const handleRefresh = () => {
    refresh()
    setRefreshKey((k) => k + 1)
  }

  const themeQS   = statsTheme(isDark)
  // key forces img reload when dark/light switches
  const themeKey  = isDark ? 'dark' : 'light'

  const statCards = stats
    ? [
        { icon: FaStar,        label: 'Total Stars',    value: stats.totalStars,  color: 'bg-amber-500' },
        { icon: FaBook,        label: 'Public Repos',   value: stats.publicRepos, color: 'bg-primary-500' },
        { icon: FaUserFriends, label: 'Followers',      value: stats.followers,   color: 'bg-emerald-500' },
        { icon: FaCodeBranch,  label: 'Total Forks',    value: stats.totalForks,  color: 'bg-violet-500' },
      ]
    : null

  return (
    <section className="relative min-h-screen pt-28 pb-24 bg-white dark:bg-dark overflow-hidden">

      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary-500/30 to-transparent" />
        <div className="absolute -top-20 right-0 w-80 h-80 bg-primary-400/8 dark:bg-primary-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/8 dark:bg-accent/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Heading ── */}
        <HeadingReveal className="text-center mb-14">
          <span className="inline-block text-xs font-mono uppercase tracking-widest
                           text-primary-600 dark:text-primary-400 mb-3">
            Open Source Activity
          </span>
          <h2 className="section-heading justify-center">
            GitHub <span className="text-gradient">Stats</span>
          </h2>
          <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-primary-500 to-accent" />

          {/* Last-fetched / refresh */}
          <div className="mt-4 flex items-center justify-center gap-3 flex-wrap">
            {stats?.fetchedAt && (
              <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                Updated at {stats.fetchedAt}
              </span>
            )}
            {/* Auto-refresh countdown pill */}
            <span className="inline-flex items-center gap-1 text-[10px] font-mono
                             text-slate-400 dark:text-slate-500
                             bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
              <FaClock size={9} />
              auto-refresh in {String(Math.floor(countdown / 60)).padStart(2, '0')}:{String(countdown % 60).padStart(2, '0')}
            </span>
            <button
              onClick={handleRefresh}
              disabled={loading}
              title="Refresh live data"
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
            <a
              href={personalInfo.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                         bg-slate-900 dark:bg-slate-700 text-white
                         hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors duration-200"
            >
              <FaGithub size={12} /> View Profile
            </a>
          </div>
        </HeadingReveal>

        {/* ── Live API stat cards ── */}
        <div className="mb-12">
          {loading && !stats && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32" />)}
            </div>
          )}

          {error && !stats && (
            <div className="text-center py-10 text-slate-400 dark:text-slate-500">
              <p className="text-sm">Couldn't load live stats — GitHub API may be rate-limited.</p>
              <button onClick={refresh} className="mt-3 text-xs text-primary-500 hover:underline">
                Try again
              </button>
            </div>
          )}

          {statCards && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {statCards.map(({ icon, label, value, color }) => (
                <StatCard
                  key={label}
                  icon={icon}
                  label={label}
                  value={value.toLocaleString()}
                  color={color}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Language breakdown donut + Commits timeline ── */}
        <FadeUp delay={0.05} className="mb-12">
          <div className="grid md:grid-cols-2 gap-6">

            {/* Language donut chart */}
            <div className="card p-5">
              <p className="text-[10px] font-mono uppercase tracking-widest
                            text-slate-400 dark:text-slate-500 mb-4">
                Languages by Repo
              </p>
              <LanguageDonutChart
                data={stats?.languageBreakdown}
                isDark={isDark}
                loading={loading && !stats}
              />
            </div>

            {/* Recent commits timeline */}
            <div className="card p-5">
              <p className="text-[10px] font-mono uppercase tracking-widest
                            text-slate-400 dark:text-slate-500 mb-4">
                Recent Commits
              </p>
              <div className="max-h-72 overflow-y-auto pr-1
                              scrollbar-thin scrollbar-thumb-slate-300
                              dark:scrollbar-thumb-slate-700">
                <CommitsTimeline
                  commits={stats?.recentCommits}
                  loading={loading && !stats}
                />
              </div>
            </div>

          </div>
        </FadeUp>

        {/* ── github-readme-stats badge cards ── */}
        <FadeUp delay={0.1} className="mb-10 grid gap-5">
          {/* Row 1: GitHub Stats + Top Languages */}
          <div className="grid sm:grid-cols-2 gap-5">
            <StatsBadge
              key={`stats-${themeKey}`}
              src={`https://github-readme-stats.vercel.app/api?username=${GH_USER}&show_icons=true&${themeQS}&include_all_commits=true&count_private=true&rank_icon=github&show=prs_merged,discussions_started`}
              alt="GitHub Stats"
            />
            <StatsBadge
              key={`langs-${themeKey}`}
              src={`https://github-readme-stats.vercel.app/api/top-langs/?username=${GH_USER}&layout=compact&${themeQS}&langs_count=8`}
              alt="Top Languages"
            />
          </div>

          {/* Row 2: Streak stats (full width) */}
          <StatsBadge
            key={`streak-${themeKey}`}
            src={`https://streak-stats.demolab.com/?user=${GH_USER}&${themeQS}&date_format=M%20j%5B%2C%20Y%5D`}
            alt="GitHub Streak Stats"
            className="max-w-2xl mx-auto w-full"
          />
        </FadeUp>

        {/* ── Contribution Heatmap ── */}
        <FadeUp delay={0.1} className="mb-12">
          <ContributionHeatmap isDark={isDark} />
        </FadeUp>

        {/* ── Top repos grid ── */}
        {(loading && !stats) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-36" />)}
          </div>
        )}

        {stats?.topRepos?.length > 0 && (
          <div>
            <FadeUp>
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">
              Top 5 Repositories
            </p>
            </FadeUp>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stats.topRepos.map((repo) => (
                <RepoCard
                  key={repo.id}
                  repo={repo}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  )
}
