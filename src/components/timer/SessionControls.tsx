import { Plus } from 'lucide-react'
import { useState } from 'react'
import type { TimerData } from './solveSessions'

type SessionControlsProps = {
  sessions: TimerData['sessions']
  session: TimerData['sessions'][number]
  disabled: boolean
  onSwitch: (id: number) => void
  onCreate: (name: string) => void
  onRename: (name: string) => void
  onReset: () => void
  onDelete: () => void
}

export default function SessionControls({
  sessions, session, disabled, onSwitch, onCreate, onRename, onReset, onDelete,
}: SessionControlsProps) {
  const [form, setForm] = useState<'create' | 'rename' | null>(null)
  const [name, setName] = useState('')

  function edit(mode: 'create' | 'rename') {
    setName(mode === 'rename' ? session.name : '')
    setForm(mode)
  }

  return (
    <div className="grid min-w-0 max-w-full gap-2">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <label className="flex min-w-0 items-center gap-2 text-sm text-cube-muted">
          Session
          <select name="session" className="ui-field min-w-0 max-w-48" value={session.id}
            onChange={event => { setForm(null); onSwitch(Number(event.target.value)) }} disabled={disabled}>
            {sessions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <button type="button" className="ui-button" disabled={disabled} onClick={() => edit('create')}>
          <Plus size={15} aria-hidden="true" /> New Session
        </button>
        <button type="button" className="ui-button" disabled={disabled} onClick={() => edit('rename')}>Rename</button>
        <button type="button" className="ui-button" disabled={disabled || !session.solves.length} onClick={() => {
          if (window.confirm(`Reset “${session.name}” and delete its ${session.solves.length} solves?`)) onReset()
        }}>Reset</button>
        <button type="button" className="ui-button enabled:hover:text-cube-hold" disabled={disabled || sessions.length === 1} onClick={() => {
          if (window.confirm(`Delete “${session.name}” and its ${session.solves.length} solves?`)) {
            setForm(null)
            onDelete()
          }
        }}>Delete Session</button>
      </div>
      {form && (
        <form className="flex flex-wrap items-center gap-2" onSubmit={event => {
          event.preventDefault()
          const value = name.trim()
          if (!value || disabled) return
          if (form === 'rename') {
            if (value !== session.name && !window.confirm(`Rename “${session.name}” to “${value}”?`)) return
            onRename(value)
          } else {
            onCreate(value)
          }
          setForm(null)
        }}>
          <label className="flex flex-wrap items-center gap-2 text-sm">
            Session name
            <input className="ui-field min-w-0" autoComplete="off" name="sessionName" value={name} maxLength={40} required
              onChange={event => setName(event.target.value)} disabled={disabled} />
          </label>
          <button type="submit" className="ui-button ui-primary" disabled={disabled || !name.trim()}>{form === 'rename' ? 'Save Name' : 'Create Session'}</button>
          <button type="button" className="ui-button" onClick={() => setForm(null)}>Cancel</button>
        </form>
      )}
    </div>
  )
}
