import { Download, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { download } from '../../data/download'
import { solveCsv } from '../../data/solveCsv'
import { averageOf, formatTime, solveTime, summarizeSolves, type Session } from '../timer/solveSessions'
import MetricStrip from './MetricStrip'
import { selectedAttemptIndex } from './sessionReviewLink'

const recorded = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function SessionReview({ session, selectedAttempt, onClose }: { session: Session; selectedAttempt: unknown; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const solves = useMemo(() => [...session.solves].sort((a, b) => b.recordedAt - a.recordedAt), [session.solves])
  const [requestedIndex, setIndex] = useState(() => selectedAttemptIndex(solves, selectedAttempt))
  const summary = summarizeSolves(solves)
  const index = Math.min(requestedIndex, solves.length - 1)
  const solve = solves[index]
  const metrics: [string, string][] = [
    ['Attempts', summary.count.toLocaleString()],
    ['Best single', formatTime(summary.best)],
  ]
  for (const count of [5, 12, 50, 100]) {
    const average = averageOf(solves, count)
    if (average !== null) metrics.push([`Current ao${count}`, formatTime(average)])
  }

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function dismiss() {
    dialogRef.current?.close()
    onClose()
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="session-review-title" onCancel={event => { event.preventDefault(); dismiss() }}
      onClick={event => { if (event.target === event.currentTarget) dismiss() }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-4xl overscroll-contain rounded-control border border-cube-control bg-cube-panel text-cube-ink backdrop:bg-black/75">
      <header className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h3 id="session-review-title" className="text-base font-semibold">Session review</h3>
          <p className="text-sm text-cube-muted wrap-anywhere">{session.name}</p>
        </div>
        <button type="button" className="ui-icon" aria-label="Close session review" onClick={dismiss}>
          <X size={16} aria-hidden="true" />
        </button>
      </header>
      <MetricStrip label="Session review in selected range" metrics={metrics} />
      <div className="space-y-3 p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex flex-wrap items-center gap-2">Attempt
            <select name="attempt" className="ui-field min-w-0 max-w-full font-data tabular-nums" value={index}
              onChange={event => setIndex(Number(event.target.value))}>
              {solves.map((item, position) => (
                <option key={position} value={position}>
                  #{solves.length - position} · {formatTime(solveTime(item))}{item.penalty === '+2' && '+'}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="ui-button" onClick={() => {
            const csv = solveCsv({ sessions: [{ ...session, solves }] })
            download(`cubelab-${session.puzzle}-session-${session.id}.csv`, csv, 'text/csv;charset=utf-8')
          }}><Download size={15} aria-hidden="true" /> Export reviewed solves</button>
        </div>
        <div aria-live="polite" className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-cube-muted tabular-nums">
            <time dateTime={new Date(solve.recordedAt).toISOString()}>{recorded.format(solve.recordedAt)}</time>
            <span>Penalty <strong className="text-cube-ink">{solve.penalty.toUpperCase()}</strong></span>
            {solve.inspectionExpired ? <span>Inspection expired</span> : <span>Raw time {formatTime(solve.durationMs)}</span>}
            <span>Result <strong className="font-data text-cube-ink">{formatTime(solveTime(solve))}</strong></span>
          </div>
          <div>
            <h4 className="mb-1 font-medium">Scramble</h4>
            <p translate="no" className="font-data leading-6 whitespace-pre-wrap wrap-anywhere">{solve.scramble || 'No scramble recorded.'}</p>
          </div>
        </div>
      </div>
    </dialog>
  )
}
