import { BookOpen, Box, Clock3 } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useWorkspace } from '../../data/workspaceContext'
import { formatTime, solveTime } from '../timer/solveSessions'
import MetricStrip from '../statistics/MetricStrip'
import PracticeChart from '../statistics/PracticeChart'
import { practiceStats } from '../statistics/practiceStats'

const activityDate = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function practiceDuration(ms: number) {
  const seconds = Math.floor(ms / 1000)
  if (seconds < 60) return `${seconds.toLocaleString()} s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes.toLocaleString()} min`
  return `${Math.floor(minutes / 60).toLocaleString()} h ${minutes % 60} min`
}

export default function DashboardPage() {
  const { workspace: { timer } } = useWorkspace()
  const stats = useMemo(() => practiceStats(timer.sessions), [timer.sessions])
  const activity = stats.points.slice(-8).reverse()

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <h1 className="workspace-title">Dashboard</h1>
        <nav aria-label="Practice shortcuts" className="flex flex-wrap items-center gap-2">
          <Link className="ui-button ui-primary" to="/timer"><Clock3 size={16} aria-hidden="true" /> Timer</Link>
          <Link className="ui-button" to="/"><BookOpen size={16} aria-hidden="true" /> Algorithms</Link>
          <Link className="ui-button" to="/learning?view=trainer"><Box size={16} aria-hidden="true" /> Training</Link>
        </nav>
      </header>
      <MetricStrip label="Practice totals and personal records" metrics={[
        ['Total solves', stats.count.toLocaleString()],
        ['Practice time', practiceDuration(stats.rawTime)],
        ['Best single', formatTime(stats.best)],
        ['Best ao5', formatTime(stats.ao5)],
        ['Best ao12', formatTime(stats.ao12)],
      ]} />
      <div className="mt-6 grid gap-7 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section aria-labelledby="recent-trend" className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="recent-trend" className="text-base font-semibold">Recent Performance</h2>
            <Link to="/statistics" className="text-sm text-cube-accent hover:underline">View Statistics</Link>
          </div>
          <p className="mb-3 text-sm text-cube-muted">Adjusted times from the latest 50 attempts.</p>
          <PracticeChart points={stats.points.slice(-50)} kind="single" compact />
        </section>
        <section aria-labelledby="activity" className="min-w-0">
          <h2 id="activity" className="workspace-section-title">Recent Practice</h2>
          {activity.length ? (
            <ul className="divide-y divide-cube-rule border-y border-cube-rule">
              {activity.map(({ attempt, session, solve }) => (
                <li key={attempt} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-3 py-2.5 text-sm">
                  <span className="font-data tabular-nums">{formatTime(solveTime(solve))}{solve.penalty === '+2' ? '+' : ''}</span>
                  <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="wrap-anywhere">{session}</span>
                    <time className="text-xs text-cube-muted" dateTime={new Date(solve.recordedAt).toISOString()}>{activityDate.format(solve.recordedAt)}</time>
                  </div>
                </li>
              ))}
            </ul>
          ) : <div className="border-y border-cube-rule py-5 text-sm text-cube-muted">
            Record your first solve to start tracking practice.
            <div><Link to="/timer" className="ui-button mt-3">Open Timer</Link></div>
          </div>}
        </section>
      </div>
    </div>
  )
}
