import { useMemo } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { defaultPuzzle, isPuzzleAvailable } from '../../data/puzzles'
import PuzzleSelect from '../layout/PuzzleSelect'
import { useWorkspace } from '../../data/workspaceContext'
import { formatTime, selectPuzzle, summarizeSolves } from '../timer/solveSessions'
import MetricStrip from './MetricStrip'
import PracticeChart from './PracticeChart'
import SessionReview from './SessionReview'
import { practiceStats } from './practiceStats'

function dateStart(value: string, dayOffset = 0) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00`)
  if (!Number.isFinite(date.getTime())) return null
  date.setDate(date.getDate() + dayOffset)
  return date.getTime()
}

export default function StatisticsPage() {
  const { workspace: { timer, settings: { showLegacyPuzzles } }, update } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const { state: selectedAttempt } = useLocation()
  const requestedPuzzle = params.get('puzzle')
  const puzzle = isPuzzleAvailable(requestedPuzzle, showLegacyPuzzles) ? requestedPuzzle : defaultPuzzle
  const puzzleSessions = useMemo(() => timer.sessions.filter(session => session.puzzle === puzzle), [timer.sessions, puzzle])
  const sessionId = requestedPuzzle && !isPuzzleAvailable(requestedPuzzle, showLegacyPuzzles) ? '' : params.get('session') ?? ''
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  const start = dateStart(from)
  const end = dateStart(to, 1)
  const invalidRange = (start !== null && end !== null && start >= end)
  const sessions = useMemo(() => puzzleSessions
    .filter(({ id }) => !sessionId || String(id) === sessionId)
    .map(session => ({
      ...session,
      solves: session.solves.filter(({ recordedAt }) =>
        (start === null || recordedAt >= start) && (end === null || recordedAt < end)),
    })), [puzzleSessions, sessionId, start, end])
  const summary = useMemo(() => practiceStats(sessions, puzzle), [sessions, puzzle])
  const review = sessions.find(session => String(session.id) === params.get('review'))

  function changeFilter(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (key === 'puzzle') next.delete('session')
    if (key !== 'review') next.delete('review')
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <h1 className="workspace-title">Statistics</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-cube-muted">
          <PuzzleSelect value={puzzle} onChange={value => changeFilter('puzzle', value)} />
          <label className="flex items-center gap-2">Session
            <select name="session" className="ui-field max-w-46" value={sessionId} onChange={event => changeFilter('session', event.target.value)}>
              <option value="">All sessions</option>
              {puzzleSessions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              {sessionId && !puzzleSessions.some(({ id }) => String(id) === sessionId) && <option value={sessionId}>Session unavailable</option>}
            </select>
          </label>
          <label className="flex items-center gap-2">From
            <input type="date" name="from" className="ui-field" value={from} onChange={event => changeFilter('from', event.target.value)} />
          </label>
          <label className="flex items-center gap-2">To
            <input type="date" name="to" className="ui-field" value={to} onChange={event => changeFilter('to', event.target.value)} />
          </label>
          {(sessionId || from || to) && <button type="button" className="ui-button" onClick={() => setParams({ puzzle }, { replace: true })}>Clear Filters</button>}
        </div>
      </header>
      {invalidRange ? <p role="status" className="text-sm text-cube-hold">Choose an end date on or after the start date.</p>
        : !summary.count ? (
          <div className="border-y border-cube-rule py-8">
            <p className="text-sm text-cube-muted">No solves in this selection. Change your filters or record a solve.</p>
            <Link className="ui-button mt-3" to="/timer" onClick={() => update(current => ({ ...current, timer: selectPuzzle(current.timer, puzzle) }))}>Open Timer</Link>
          </div>
        ) : <>
          <MetricStrip label="Personal records in selection" metrics={[
            ['Attempts', summary.count.toLocaleString()], ['DNF', summary.dnf.toLocaleString()],
            ['Best single', formatTime(summary.best)], ['Best ao5', formatTime(summary.ao5)],
            ['Best ao12', formatTime(summary.ao12)], ['Mean', formatTime(summary.mean)],
          ]} />
          <section className="mt-6" aria-labelledby="progression">
            <h2 className="workspace-section-title" id="progression">Solve Time Progression</h2>
            <p className="mb-3 text-sm text-cube-muted">Each point is an adjusted time. DNF attempts leave gaps.</p>
            <PracticeChart points={summary.points} kind="single" />
          </section>
          <div className="mt-6 grid gap-6 border-t border-cube-rule pt-5 xl:grid-cols-2">
            <section className="min-w-0" aria-labelledby="rolling">
              <h2 id="rolling" className="workspace-section-title">Rolling ao5 &amp; ao12</h2>
              <p className="mb-3 text-sm text-cube-muted">Windows use consecutive attempts from the same session within the selected range.</p>
              <PracticeChart points={summary.points} kind="rolling" />
            </section>
            <section className="min-w-0" aria-labelledby="distribution">
              <h2 id="distribution" className="workspace-section-title">Solve Time Distribution</h2>
              <p className="mb-3 text-sm text-cube-muted">Finished solves per time interval.</p>
              <PracticeChart points={summary.points} kind="distribution" />
            </section>
          </div>
          <section className="mt-6" aria-labelledby="summary">
            <h2 id="summary" className="workspace-section-title">Session Summary</h2>
            <div className="overflow-x-auto border-y border-cube-rule">
              <table className="w-full min-w-110 text-left text-sm tabular-nums">
                <thead className="text-cube-muted"><tr>
                  {['Session', 'Attempts', 'DNF', 'Best', 'Mean', 'Worst'].map(label => <th key={label} scope="col" className="px-3 py-2 font-medium">{label}</th>)}
                </tr></thead>
                <tbody>{sessions.map(session => {
                  const row = summarizeSolves(session.solves)
                  return <tr key={session.id} className="border-t border-cube-rule">
                    <th scope="row" className="max-w-56 px-3 py-2 text-left font-medium wrap-anywhere">
                      <div className="flex flex-wrap items-center gap-x-3">
                        {session.name}
                        {row.count > 0 && (
                          <button type="button" className="min-h-8 text-cube-accent hover:underline" aria-haspopup="dialog"
                            aria-label={`Review ${session.name}`} onClick={() => changeFilter('review', String(session.id))}>
                            Review
                          </button>
                        )}
                      </div>
                    </th>
                    {[row.count.toLocaleString(), row.dnf.toLocaleString(), formatTime(row.best), formatTime(row.mean), formatTime(row.worst)].map((value, index) =>
                      <td key={index} className="px-3 py-2">{value}</td>)}
                  </tr>
                })}</tbody>
              </table>
            </div>
            {review && review.solves.length > 0 && (
              <SessionReview key={review.id} session={review} selectedAttempt={selectedAttempt} onClose={() => changeFilter('review', '')} />
            )}
          </section>
        </>}
    </div>
  )
}
