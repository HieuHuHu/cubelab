import { Play, RotateCw, Square, Trash2 } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { inspectionDnfLimit, inspectionLimit } from './inspection'
import { advanceAttempt, type Attempt } from './timerAttempt'
import SessionControls from './SessionControls'
import PuzzleSelect from '../layout/PuzzleSelect'
import { defaultPuzzle, isPuzzleAvailable, puzzles, type PuzzleId } from '../../data/puzzles'
import ScramblePreview from './ScramblePreview'
import { useScramble } from './useScramble'
import { useSpaceTimer } from './useSpaceTimer'
import { holdOptions } from '../../data/workspace'
import { useWorkspace } from '../../data/workspaceContext'
import { sessionReviewUrl } from '../statistics/sessionReviewLink'
import {
  averageOf,
  bestAverage,
  summarizeSolves,
  formatTime,
  solveTime,
  nextSessionId,
  selectPuzzle,
  selectSession,
  type Penalty,
  type Solve,
  type TimerData,
} from './solveSessions'
import './SolveTimer.css'

const timerColors = {
  idle: 'text-cube-ink',
  holding: 'text-cube-hold',
  ready: 'text-cube-ready',
}

function SolveTimer() {
  const { workspace: { timer: savedTimer, settings }, update } = useWorkspace()
  const savedActive = savedTimer.sessions.find(({ id }) => id === savedTimer.activeId) ?? savedTimer.sessions[0]
  const available = isPuzzleAvailable(savedActive.puzzle, settings.showLegacyPuzzles)
  // A view fallback leaves the saved Clock selection and data intact.
  const data = available ? savedTimer : selectPuzzle(savedTimer, defaultPuzzle)
  const active = data.sessions.find(({ id }) => id === data.activeId) ?? data.sessions[0]
  const [selectedSession, setSelectedSession] = useState(() =>
    data.sessions.find(item => item.id === settings.defaultSession && item.puzzle === active.puzzle)?.id ?? active.id)
  const session = data.sessions.find(({ id }) => id === selectedSession) ?? active
  const puzzle = puzzles[session.puzzle]
  const puzzleSessions = data.sessions.filter(item => item.puzzle === session.puzzle)
  const { holdMs, precision } = settings
  const { scramble, loading, requestScramble } = useScramble(puzzle.event)
  const [attempt, setAttempt] = useState<Attempt>({ phase: 'idle' })
  const currentAttempt = useRef(attempt)
  const startedAt = attempt.phase === 'running' ? attempt.startedAt : null
  const history = session.solves
  const running = startedAt !== null
  const inspectionAt = attempt.phase === 'inspection' ? attempt.startedAt : null
  const inspecting = inspectionAt !== null
  const busy = running || inspecting
  const beginInspection = settings.inspection && !busy
  const { readiness, buttonRef, cancelHold } = useSpaceTimer(
    scramble !== null, running, toggleTimer, holdMs, beginInspection, cancelInspection,
  )
  const stats = useMemo(() => {
    const summary = summarizeSolves(history)
    return [
      { label: 'Solves', value: history.length.toLocaleString() },
      { label: 'Best single', value: formatTime(summary.best, precision) },
      { label: 'Worst single', value: formatTime(summary.worst, precision) },
      { label: 'Session mean', value: formatTime(summary.mean, precision) },
      { label: 'Best ao5', value: formatTime(bestAverage(history, 5)) },
      { label: 'Best ao12', value: formatTime(bestAverage(history, 12)) },
      ...[5, 12, 50, 100].map(count => ({
        label: 'Current ao' + count, value: formatTime(averageOf(history, count)),
      })),
    ]
  }, [history, precision])

  function save(nextData: TimerData, attempt?: Solve) {
    update(current => ({ ...current, timer: nextData }), attempt && { session, solve: attempt })
  }

  function updateSolves(solves: typeof history, attempt?: Solve) {
    save({
      ...selectSession(data, session),
      sessions: data.sessions.map((item) =>
        item.id === session.id ? { ...item, solves } : item,
      ),
    }, attempt)
  }

  function createSession(name: string) {
    const id = nextSessionId(data.sessions)
    const created = { id, name, puzzle: session.puzzle, solves: [] }
    setSelectedSession(id)
    save(selectSession({ ...data, sessions: [...data.sessions, created] }, created))
    requestScramble()
  }

  function renameSession(name: string) {
    save({ ...data, sessions: data.sessions.map(item => item.id === session.id ? { ...item, name } : item) })
  }

  function deleteSession() {
    const next = puzzleSessions.find(item => item.id !== session.id)
    if (!next || busy) return
    const sessions = data.sessions.filter(item => item.id !== session.id)
    setSelectedSession(next.id)
    update(current => ({
      ...current,
      timer: selectSession({ ...current.timer, sessions }, next),
      settings: current.settings.defaultSession === session.id
        ? { ...current.settings, defaultSession: null }
        : current.settings,
    }))
    requestScramble()
  }

  function switchSession(id: number) {
    const next = puzzleSessions.find(item => item.id === id)
    if (busy || !next) return
    cancelHold()
    setSelectedSession(id)
    save(selectSession(data, next))
    requestScramble()
  }

  function switchPuzzle(id: PuzzleId) {
    if (busy || id === session.puzzle || !isPuzzleAvailable(id, settings.showLegacyPuzzles)) return
    const timer = selectPuzzle(savedTimer, id)
    cancelHold()
    setSelectedSession(timer.activeId)
    save(timer)
    requestScramble()
  }

  function changePenalty(index: number, penalty: Penalty) {
    if (busy || history[index]?.inspectionExpired) return
    updateSolves(history.map((solve, position) =>
      position === index ? { ...solve, penalty } : solve,
    ))
  }

  function deleteSolve(index: number) {
    const solve = history[index]
    if (busy || !solve) return

    const time = formatTime(solveTime(solve))
    if (window.confirm(`Delete solve ${history.length - index} (${time}) from “${session.name}”?`)) {
      updateSolves(history.filter((_, position) => position !== index))
    }
  }

  function finishSolve(notation: string, durationMs: number, penalty: Penalty, inspectionExpired?: true) {
    const attempt = { durationMs, scramble: notation, recordedAt: Date.now(), penalty, ...(inspectionExpired && { inspectionExpired }) }
    updateSolves([attempt, ...history], attempt)
    requestScramble()
  }

  function cancelInspection() {
    applyAction({ type: 'cancel' })
  }

  function toggleTimer() {
    applyAction({ type: 'activate', inspection: settings.inspection })
  }

  function applyAction(action: Parameters<typeof advanceAttempt>[1]) {
    if (!scramble && action.type !== 'cancel') return
    const previous = currentAttempt.current
    // An input can arrive before React renders the result of the expiry callback.
    if (action.type === 'activate' && previous.phase !== attempt.phase) return
    const result = advanceAttempt(previous, action, performance.now())
    if (result.attempt === previous) return
    currentAttempt.current = result.attempt
    setAttempt(result.attempt)
    if (action.type !== 'activate') cancelHold()
    if (result.completion && scramble) {
      const { durationMs, penalty, inspectionExpired } = result.completion
      finishSolve(scramble, durationMs, penalty, inspectionExpired)
    }
  }

  const expireInspection = useEffectEvent((startedAt: number) => applyAction({ type: 'expire', startedAt }))

  useEffect(() => {
    if (inspectionAt === null) return
    const startedAt = inspectionAt
    let timeout: number
    function checkDeadline() {
      const remaining = inspectionDnfLimit - (performance.now() - startedAt)
      if (remaining <= 0) expireInspection(startedAt)
      else timeout = window.setTimeout(checkDeadline, Math.ceil(remaining))
    }
    timeout = window.setTimeout(checkDeadline, Math.max(0, Math.ceil(inspectionDnfLimit - (performance.now() - startedAt))))
    return () => window.clearTimeout(timeout)
  }, [inspectionAt])

  return (
    <div className="solve-timer workspace-page">
      <header className="workspace-header">
        <h1 className="workspace-title">
          {puzzle.name} timer
        </h1>
        <div className="flex min-w-0 flex-wrap items-start gap-2">
          <div className="flex min-h-9 items-center">
            <PuzzleSelect value={session.puzzle} onChange={switchPuzzle} disabled={busy} />
          </div>
          <SessionControls key={session.puzzle} sessions={puzzleSessions} session={session} disabled={busy}
            onSwitch={switchSession} onCreate={createSession} onRename={renameSession}
            onReset={() => updateSolves([])} onDelete={deleteSession} />
        </div>
      </header>

      <div className="solve-console">
        <section aria-labelledby="scramble-heading" className="solve-console-scramble">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="scramble-heading" className="font-semibold text-cube-ink">Scramble</h2>
            <button
              type="button"
              disabled={busy || loading}
              onClick={requestScramble}
              className="ui-button"
            >
              <RotateCw size={15} aria-hidden="true" />
              {!loading && !scramble ? 'Retry scramble' : 'New scramble'}
            </button>
          </div>
          <p
            aria-live="polite"
            className={`solve-notation ${scramble ? 'solve-notation-moves' : 'text-sm text-cube-muted'}`}
          >
            {scramble ?? (loading ? 'Generating scramble…' : 'Scramble generation failed. Try again.')}
          </p>
          <div className="solve-preview-tray">
            {scramble && <ScramblePreview key={`${session.puzzle}:${scramble}`} scramble={scramble} puzzle={session.puzzle} />}
          </div>
        </section>

        <section aria-label="Timer" className="solve-console-clock" data-state={running ? 'running' : readiness}>
          <div className="solve-clock-display">
            <p className={`solve-clock-value ${running ? 'text-cube-accent' : timerColors[readiness]}`}>
              {startedAt !== null
                ? <ElapsedTime startedAt={startedAt} precision={precision} />
                : inspecting ? <InspectionClock startedAt={inspectionAt} />
                  : formatTime(history.length ? solveTime(history[0]) : 0, precision)}
            </p>
            <p
              aria-live="polite"
              className={`solve-clock-status ${readiness === 'ready' ? 'text-cube-ready' : readiness === 'holding' ? 'text-cube-hold' : 'text-cube-muted'}`}
            >
              {running ? <>Press <kbd>Space</kbd> to stop</> : readiness === 'ready'
                ? <>Release <kbd>Space</kbd> to start</>
                : readiness === 'holding'
                  ? <>Keep holding <kbd>Space</kbd></>
                  : beginInspection
                    ? <>Press <kbd>Space</kbd> to start inspection</>
                    : <>{inspecting ? 'Inspecting. ' : ''}Hold <kbd>Space</kbd> until green, then release</>}
            </p>
          </div>

          <div className="solve-clock-controls">
            <button
              type="button"
              ref={buttonRef}
              disabled={!scramble}
              onClick={toggleTimer}
              className="ui-button ui-primary min-h-10 min-w-32"
            >
              {running ? <Square size={15} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}
              {running ? 'Stop solve' : beginInspection ? 'Start inspection' : 'Start solve'}
            </button>
            {inspecting && <button type="button" className="ui-button" onClick={cancelInspection}>Cancel Inspection</button>}
            <label className="flex items-center gap-2.5 text-sm text-cube-muted">
              Space hold
              <select
                className="ui-field"
                value={holdMs}
                disabled={busy}
                onChange={(event) => update(current => ({ ...current, settings: { ...current.settings, holdMs: Number(event.target.value) } }))}
              >
                {holdOptions.map((ms) => <option key={ms} value={ms}>{ms} ms</option>)}
              </select>
            </label>
          </div>
        </section>

        <dl aria-label="Session statistics" className="solve-console-stats">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-cube-muted">{label}</dt>
              <dd className="solve-stat-value">{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section aria-labelledby="history-heading" className="mt-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="history-heading" className="text-xl font-semibold tracking-tight text-cube-ink">Solve history</h2>
          {!busy && history.length > 0 && (
            <Link className="text-sm text-cube-accent hover:underline"
              to={sessionReviewUrl(session)}>Review session</Link>
          )}
        </div>
        <div className="solve-ledger">
          {history.length === 0 ? (
            <p className="px-5 py-6 text-sm text-cube-muted">Complete a solve to see its time and scramble here.</p>
          ) : (
            <>
              <div aria-hidden="true" className="solve-ledger-head">
                <span>Time</span>
                <span>Scramble</span>
                <span>Penalty</span>
              </div>
              <ul>
                {history.map((solve, index) => (
                  <li key={`${session.id}-${solve.recordedAt}-${history.length - index}`} className="solve-ledger-row">
                    <span
                      title={solve.inspectionExpired ? 'Inspection reached 17 seconds' : solve.penalty === 'ok' ? undefined : `Raw time ${formatTime(solve.durationMs)}`}
                      className="solve-ledger-time"
                    >
                      {formatTime(solveTime(solve))}{solve.penalty === '+2' && '+'}
                    </span>
                    <p className="solve-ledger-scramble">{solve.scramble}{solve.inspectionExpired && <span className="block">Inspection expired</span>}</p>
                    <div className="solve-ledger-actions">
                      <select
                        aria-label={`Penalty for solve ${history.length - index}`}
                        className="ui-field"
                        disabled={busy || solve.inspectionExpired}
                        value={solve.penalty}
                        onChange={(event) => changePenalty(index, event.target.value as Penalty)}
                      >
                        <option value="ok">OK</option>
                        <option value="+2">+2</option>
                        <option value="dnf">DNF</option>
                      </select>
                      <button
                        type="button"
                        className="ui-icon enabled:hover:border-cube-hold enabled:hover:text-cube-hold"
                        title="Delete solve"
                        aria-label={`Delete solve ${history.length - index}`}
                        disabled={busy}
                        onClick={() => deleteSolve(index)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

function useElapsedTime(startedAt: number) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    let frame: number
    const updateTime = (now: number) => {
      setElapsed(Math.max(0, now - startedAt))
      frame = requestAnimationFrame(updateTime)
    }

    frame = requestAnimationFrame(updateTime)
    return () => cancelAnimationFrame(frame)
  }, [startedAt])

  return elapsed
}

function ElapsedTime({ startedAt, precision }: { startedAt: number; precision: 1 | 2 | 3 }) {
  return formatTime(useElapsedTime(startedAt), precision)
}

function InspectionClock({ startedAt }: { startedAt: number }) {
  const [seconds, setSeconds] = useState(inspectionLimit / 1000)
  useEffect(() => {
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setSeconds(Math.ceil((inspectionLimit - elapsed) / 1000))
    }, 100)
    return () => window.clearInterval(interval)
  }, [startedAt])

  return seconds <= 0 ? <span className="text-cube-hold" role="status">+2</span> : <span>{seconds}</span>
}

export default SolveTimer
