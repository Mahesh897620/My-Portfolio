/**
 * CommitsTimeline
 *
 * Animated vertical timeline of recent GitHub push commits.
 *
 * Props:
 *   commits  — [{ id, repo, message, count, date, sha }] (from useGitHubStats)
 *   loading  — boolean
 */
import { motion } from 'framer-motion'
import { FaCodeBranch, FaGithub } from 'react-icons/fa'
import { FaCodeCommit } from 'react-icons/fa6'

// ── Time formatter ────────────────────────────────────────────────────────────
function timeAgo(isoDate) {
  const diff = (Date.now() - new Date(isoDate)) / 1000 // seconds
  if (diff < 60)           return `${Math.floor(diff)}s ago`
  if (diff < 3600)         return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400)        return `${Math.floor(diff / 3600)}h ago`
  if (diff < 86400 * 30)   return `${Math.floor(diff / 86400)}d ago`
  return new Date(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
function TimelineSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center gap-1">
            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
            {i < 4 && <div className="w-px flex-1 bg-slate-200 dark:bg-slate-700/40 animate-pulse" />}
          </div>
          <div className="flex-1 pb-4">
            <div className="h-3.5 w-1/3 mb-2 rounded bg-slate-200 dark:bg-slate-700/60 animate-pulse" />
            <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-700/40 animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Single timeline item ──────────────────────────────────────────────────────
function TimelineItem({ commit, index, isLast }) {
  const repoShort  = commit.repo.split('/')[1] ?? commit.repo
  const commitUrl  = `https://github.com/${commit.repo}`

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="flex gap-4"
    >
      {/* ── Spine ── */}
      <div className="flex flex-col items-center gap-0">
        <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0
                        bg-indigo-100 dark:bg-indigo-900/40
                        ring-2 ring-indigo-400/50 dark:ring-indigo-500/40">
          <FaCodeCommit size={12} className="text-indigo-600 dark:text-indigo-400" />
        </div>
        {!isLast && (
          <div className="w-px flex-1 min-h-[20px] bg-slate-200 dark:bg-slate-700/50 mt-1" />
        )}
      </div>

      {/* ── Content ── */}
      <div className={`flex-1 min-w-0 pb-4 ${isLast ? '' : ''}`}>
        {/* Repo + timestamp */}
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <a
            href={commitUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold
                       text-primary-600 dark:text-primary-400
                       hover:underline truncate max-w-[180px]"
          >
            <FaGithub size={10} className="flex-shrink-0" />
            {repoShort}
          </a>
          {commit.count > 1 && (
            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5
                             rounded-full bg-indigo-100 dark:bg-indigo-900/40
                             text-indigo-600 dark:text-indigo-300 font-semibold">
              <FaCodeBranch size={8} />
              {commit.count} commits
            </span>
          )}
          <span className="ml-auto text-[10px] text-slate-400 dark:text-slate-500 font-mono tabular-nums flex-shrink-0">
            {timeAgo(commit.date)}
          </span>
        </div>

        {/* Commit message */}
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
          {commit.message}
        </p>

        {/* SHA badge */}
        {commit.sha && (
          <span className="mt-1 inline-block text-[9px] font-mono px-1.5 py-0.5 rounded
                           bg-slate-100 dark:bg-slate-800
                           text-slate-400 dark:text-slate-500 tracking-wider">
            {commit.sha}
          </span>
        )}
      </div>
    </motion.div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function CommitsTimeline({ commits, loading }) {
  if (loading || !commits) return <TimelineSkeleton />

  if (!commits.length) {
    return (
      <p className="text-xs text-center text-slate-400 dark:text-slate-500 py-6">
        No recent public commits found.
      </p>
    )
  }

  return (
    <div>
      {commits.map((commit, i) => (
        <TimelineItem
          key={commit.id}
          commit={commit}
          index={i}
          isLast={i === commits.length - 1}
        />
      ))}
    </div>
  )
}
