import { useEffect, useEffectEvent, useState } from 'react'
import {
  averageOf,
  formatTime,
  readTimerData,
  sessionsKey,
  solveTime,
  type Penalty,
  type TimerData,
} from './solveSessions'

const buttonClass =
  'rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-50'
const fieldClass =
  'min-h-10 rounded-md border border-white/15 bg-[#0b0e12] px-3 text-sm text-slate-200 focus-visible:outline-2 focus-visible:outline-cyan-400 disabled:opacity-50'
const faceAxes = [['U', 'D'], ['R', 'L'], ['F', 'B']]
const turnSuffixes = ['', '2', "'"]

function generatePracticeScramble() {
  let previousAxis = -1

  return Array.from({ length: 25 }, () => {
    const availableAxes = faceAxes.filter((_, index) => index !== previousAxis)
    const axis = availableAxes[Math.floor(Math.random() * availableAxes.length)]
    previousAxis = faceAxes.indexOf(axis)
    const face = axis[Math.floor(Math.random() * axis.length)]
    const suffix = turnSuffixes[Math.floor(Math.random() * turnSuffixes.length)]
    return face + suffix
  }).join(' ')
}

function SolveTimer() {
  const [data, setData] = useState(() => readTimerData({
    getItem: (key) => window.localStorage.getItem(key),
  }))
  const [showSessionForm, setShowSessionForm] = useState(false)
  const [sessionName, setSessionName] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [scramble, setScramble] = useState(generatePracticeScramble)
  const [startedAt, setStartedAt] = useState<number | null>(null)

  const session = data.sessions.find(({ id }) => id === data.activeId) ?? data.sessions[0]
  const history = session.solves
  const running = startedAt !== null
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
    setScramble(generatePracticeScramble())
    setSessionName('')
    setShowSessionForm(false)
  }

  function switchSession(id: number) {
    save({ ...data, activeId: id })
    setScramble(generatePracticeScramble())
  }

  function changePenalty(index: number, penalty: Penalty) {
    updateSolves(history.map((solve, position) =>
      position === index ? { ...solve, penalty } : solve,
    ))
  }

  function toggleTimer() {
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
    setScramble(generatePracticeScramble())
  }

  const handleSpace = useEffectEvent((event: KeyboardEvent) => {
    if (
      event.code !== 'Space' ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      (event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest('button, input, select, textarea')))
    ) {
      return
    }

    event.preventDefault()
    if (!event.repeat) toggleTimer()
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleSpace(event)
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-12 sm:px-8 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-5 pb-7 pt-9 sm:pt-12">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-400">
            3×3 practice
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">Solve timer</h1>
        </div>
        <div className="flex min-w-0 flex-wrap items-end gap-2">
          <label className="grid min-w-0 gap-1 text-xs font-medium text-slate-400">
            Session
            <select
              className={`${fieldClass} max-w-60`}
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
            className={`${buttonClass} min-h-10 border border-white/15 text-slate-200 enabled:hover:border-cyan-400/40`}
          >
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
        className="mb-5 rounded-lg border border-white/[0.08] bg-[#10141a] p-4"
      >
        <label htmlFor="session-name" className="text-sm font-medium text-slate-200">Session name</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            id="session-name"
            className={`${fieldClass} min-w-0 flex-1`}
            maxLength={48}
            value={sessionName}
            onChange={(event) => setSessionName(event.target.value)}
            disabled={running}
            required
          />
          <button
            type="submit"
            disabled={running || !sessionName.trim()}
            className={`${buttonClass} bg-cyan-300 text-[#0b0e12] enabled:hover:bg-cyan-200`}
          >
            Create session
          </button>
        </div>
      </form>

      <section aria-labelledby="scramble-heading" className="rounded-lg border border-white/[0.08] bg-[#10141a] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="scramble-heading" className="font-medium text-slate-200">Scramble</h2>
          <button
            type="button"
            disabled={running}
            onClick={() => setScramble(generatePracticeScramble())}
            className={`${buttonClass} border border-white/10 text-slate-300 enabled:hover:border-cyan-400/40 enabled:hover:text-cyan-300`}
          >
            New scramble
          </button>
        </div>
        <p
          aria-live="polite"
          className="mt-3 font-mono text-base leading-7 text-white sm:text-lg"
        >
          {scramble}
        </p>
      </section>

      <section aria-label="Timer" className="my-5 rounded-lg border border-white/[0.08] bg-[#10141a] px-5 py-8 text-center sm:py-12">
        <p
          className={`font-mono text-5xl font-semibold tabular-nums sm:text-7xl ${running ? 'text-cyan-300' : 'text-white'}`}
        >
          {startedAt !== null
            ? <ElapsedTime startedAt={startedAt} />
            : formatTime(history.length ? solveTime(history[0]) : 0)}
        </p>
        <button
          type="button"
          onClick={toggleTimer}
          className={`${buttonClass} mt-6 min-h-11 min-w-36 bg-cyan-300 text-[#0b0e12] enabled:hover:bg-cyan-200`}
        >
          {running ? 'Stop solve' : 'Start solve'}
        </button>
        <p className="mt-3 text-sm text-slate-400">
          Press <kbd className="font-mono text-slate-300">Space</kbd> or use the button to start and stop.
        </p>
      </section>

      <dl aria-label="Session statistics" className="my-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-lg border border-white/[0.08] bg-[#10141a] px-4 py-3">
            <dt className="text-xs font-medium text-slate-400">{label}</dt>
            <dd className="mt-1 font-mono text-xl tabular-nums text-slate-100">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="history-heading" className="rounded-lg border border-white/[0.08] bg-[#10141a] p-5 sm:p-6">
        <h2 id="history-heading" className="font-medium text-slate-200">Solve history</h2>
        {storageError && (
          <p role="status" className="mt-3 text-sm text-amber-300">
            Browser storage is unavailable. Recent solves may be lost when you leave this page.
          </p>
        )}
        {history.length === 0 ? (
          <p className="mt-4 text-sm text-slate-400">Your completed solves will appear here.</p>
        ) : (
          <ul className="mt-4 divide-y divide-white/[0.08] border-t border-white/[0.08]">
            {history.map((solve, index) => (
              <li key={`${session.id}-${solve.recordedAt}-${history.length - index}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[5.5rem_1fr_auto]">
                <span
                  title={solve.penalty === 'ok' ? undefined : `Raw time ${formatTime(solve.durationMs)}`}
                  className="font-mono text-sm tabular-nums text-slate-100"
                >
                  {formatTime(solveTime(solve))}{solve.penalty === '+2' && '+'}
                </span>
                <p className="col-span-2 row-start-2 font-mono text-xs leading-6 text-slate-400 sm:col-span-1 sm:row-start-1">{solve.scramble}</p>
                <select
                  aria-label={`Penalty for solve ${history.length - index}`}
                  className={`${fieldClass} col-start-2 row-start-1 sm:col-start-3`}
                  disabled={running}
                  value={solve.penalty}
                  onChange={(event) => changePenalty(index, event.target.value as Penalty)}
                >
                  <option value="ok">OK</option>
                  <option value="+2">+2</option>
                  <option value="dnf">DNF</option>
                </select>
              </li>
            ))}
          </ul>
        )}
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
