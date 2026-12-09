import { Play, Plus, RotateCw, Square, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import ScramblePreview from './ScramblePreview'
import { useScramble } from './useScramble'
import { holdOptions, useSpaceTimer } from './useSpaceTimer'
import {
  averageOf,
  formatTime,
  readTimerData,
  sessionsKey,
  solveTime,
  type Penalty,
  type TimerData,
} from './solveSessions'
import './SolveTimer.css'

const timerColors = {
  idle: 'text-cube-ink',
  holding: 'text-cube-hold',
  ready: 'text-cube-ready',
}

function SolveTimer() {
  const [data, setData] = useState(() => readTimerData({
    getItem: (key) => window.localStorage.getItem(key),
  }))
  const [showSessionForm, setShowSessionForm] = useState(false)
  const [sessionName, setSessionName] = useState('')
  const [storageError, setStorageError] = useState(false)
  const { scramble, loading, requestScramble } = useScramble()
  const [startedAt, setStartedAt] = useState<number | null>(null)

  const session = data.sessions.find(({ id }) => id === data.activeId) ?? data.sessions[0]
  const history = session.solves
  const running = startedAt !== null
  const { readiness, holdMs, changeHoldMs, buttonRef } = useSpaceTimer(
    scramble !== null, running, toggleTimer,
  )
  const best = history.reduce(
    (fastest, solve) => Math.min(fastest, solveTime(solve)),
    Infinity,
  )
  const stats = [
    { label: 'Solves', value: String(history.length) },
    { label: 'Best single', value: formatTime(Number.isFinite(best) ? best : null) },
    { label: 'Current ao5', value: formatTime(averageOf(history, 5)) },
    { label: 'Current ao12', value: formatTime(averageOf(history, 12)) },
  ]

  function save(nextData: TimerData) {
    setData(nextData)
    try {
      window.localStorage.setItem(sessionsKey, JSON.stringify(nextData))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  function updateSolves(solves: typeof history) {
    save({
      ...data,
      sessions: data.sessions.map((item) =>
        item.id === session.id ? { ...item, solves } : item,
      ),
    })
  }

  function createSession() {
    const name = sessionName.trim()
    if (running || !name) return

    const id = Math.max(...data.sessions.map((item) => item.id)) + 1
    save({ activeId: id, sessions: [...data.sessions, { id, name, solves: [] }] })
    requestScramble()
    setSessionName('')
    setShowSessionForm(false)
  }

  function switchSession(id: number) {
    save({ ...data, activeId: id })
    requestScramble()
  }

  function changePenalty(index: number, penalty: Penalty) {
    updateSolves(history.map((solve, position) =>
      position === index ? { ...solve, penalty } : solve,
    ))
  }

  function deleteSolve(index: number) {
    const solve = history[index]
    if (running || !solve) return

    const time = formatTime(solveTime(solve))
    if (window.confirm(`Delete solve ${history.length - index} (${time}) from “${session.name}”?`)) {
      updateSolves(history.filter((_, position) => position !== index))
    }
  }

  function toggleTimer() {
    if (!scramble) return

    const now = performance.now()
    if (startedAt === null) {
      setStartedAt(now)
      return
    }

    const durationMs = Math.round(now - startedAt)
    updateSolves([
      { durationMs, scramble, recordedAt: Date.now(), penalty: 'ok' },
      ...history,
    ])
    setStartedAt(null)
    requestScramble()
  }

  return (
    <div className="solve-timer workspace-page">
      <header className="workspace-header">
        <h1 className="workspace-title">
          3×3 timer
        </h1>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <label className="flex min-w-0 max-w-full items-center gap-2.5 text-sm text-cube-muted">
            Session
            <select
              className="ui-field min-w-0 max-w-52"
              value={session.id}
              onChange={(event) => switchSession(Number(event.target.value))}
              disabled={running}
            >
              {data.sessions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <button
            type="button"
            aria-expanded={showSessionForm}
            aria-controls="new-session-form"
            disabled={running}
            onClick={() => setShowSessionForm(!showSessionForm)}
            className="ui-button"
          >
            <Plus size={16} aria-hidden="true" />
            New session
          </button>
        </div>
      </header>

      <form
        id="new-session-form"
        hidden={!showSessionForm}
        onSubmit={(event) => {
          event.preventDefault()
          createSession()
        }}
        className="mb-4 rounded-control border border-cube-rule bg-cube-panel p-4"
      >
        <label htmlFor="session-name" className="text-sm font-medium text-cube-ink">Session name</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            id="session-name"
            name="session-name"
            autoComplete="off"
            className="ui-field min-w-0 flex-1"
            maxLength={48}
            value={sessionName}
            onChange={(event) => setSessionName(event.target.value)}
            disabled={running}
            required
          />
          <button
            type="submit"
            disabled={running || !sessionName.trim()}
            className="ui-button ui-primary"
          >
            Create session
          </button>
        </div>
      </form>

      <div className="solve-console">
        <section aria-labelledby="scramble-heading" className="solve-console-scramble">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="scramble-heading" className="font-semibold text-cube-ink">Scramble</h2>
            <button
              type="button"
              disabled={running || loading}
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
            {scramble && <ScramblePreview scramble={scramble} />}
          </div>
        </section>

        <section aria-label="Timer" className="solve-console-clock" data-state={running ? 'running' : readiness}>
          <div className="solve-clock-display">
            <p className={`solve-clock-value ${running ? 'text-cube-accent' : timerColors[readiness]}`}>
              {startedAt !== null
                ? <ElapsedTime startedAt={startedAt} />
                : formatTime(history.length ? solveTime(history[0]) : 0)}
            </p>
            <p
              aria-live="polite"
              className={`solve-clock-status ${readiness === 'ready' ? 'text-cube-ready' : readiness === 'holding' ? 'text-cube-hold' : 'text-cube-muted'}`}
            >
              {running ? <>Press <kbd>Space</kbd> to stop</> : readiness === 'ready'
                ? <>Release <kbd>Space</kbd> to start</>
                : readiness === 'holding'
                  ? <>Keep holding <kbd>Space</kbd></>
                  : <>Hold <kbd>Space</kbd> until green, then release</>}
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
              {running ? 'Stop solve' : 'Start solve'}
            </button>
            <label className="flex items-center gap-2.5 text-sm text-cube-muted">
              Space hold
              <select
                className="ui-field"
                value={holdMs}
                disabled={running}
                onChange={(event) => changeHoldMs(Number(event.target.value))}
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
        <h2 id="history-heading" className="mb-3 text-xl font-semibold tracking-tight text-cube-ink">Solve history</h2>
        {storageError && (
          <p role="status" className="mt-3 text-sm text-cube-hold">
            Browser storage is unavailable. Recent solves may be lost when you leave this page.
          </p>
        )}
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
                      title={solve.penalty === 'ok' ? undefined : `Raw time ${formatTime(solve.durationMs)}`}
                      className="solve-ledger-time"
                    >
                      {formatTime(solveTime(solve))}{solve.penalty === '+2' && '+'}
                    </span>
                    <p className="solve-ledger-scramble">{solve.scramble}</p>
                    <div className="solve-ledger-actions">
                      <select
                        aria-label={`Penalty for solve ${history.length - index}`}
                        className="ui-field"
                        disabled={running}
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
                        disabled={running}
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

function ElapsedTime({ startedAt }: { startedAt: number }) {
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

  return formatTime(elapsed)
}

export default SolveTimer
