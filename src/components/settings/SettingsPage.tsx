import { useState, type ChangeEvent } from 'react'
import { defaultSettings, holdOptions, mergeBackup, parseBackup, solveCsv, type Settings, type Workspace } from '../../data/workspace'
import { puzzles } from '../../data/puzzles'
import { useWorkspace } from '../../data/workspaceContext'

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function SettingsPage() {
  const { workspace, update } = useWorkspace()
  const { settings, timer } = workspace
  const [backup, setBackup] = useState<Workspace | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function changeSettings(changes: Partial<Settings>) {
    update(current => ({ ...current, settings: { ...current.settings, ...changes } }))
  }

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBackup(null)
    setMessage('')
    setLoading(true)
    try {
      const incoming = parseBackup(await file.text())
      setBackup(incoming)
      const solves = incoming.timer.sessions.reduce((sum, session) => sum + session.solves.length, 0)
      setMessage(`Validated ${incoming.timer.sessions.length} sessions and ${solves} solves. Choose how to apply the backup.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not read the backup. Try choosing the file again.')
    } finally {
      setLoading(false)
    }
  }

  function importBackup(mode: 'merge' | 'replace') {
    if (!backup) return
    const question = mode === 'merge'
      ? 'Merge these sessions, solves, favorites, and learning progress into your workspace? Local settings and conflicting records are kept.'
      : 'Replace all local sessions, solves, favorites, learning progress, and settings with this backup? Export first to keep a copy.'
    if (!window.confirm(question)) return
    const saved = update(current => mode === 'merge' ? mergeBackup(current, backup) : backup, true)
    setMessage(saved
      ? (mode === 'merge' ? 'Backup merged.' : 'Workspace restored from backup.')
      : 'Could not save the backup. Free browser storage or enable site storage, then try again.')
    if (saved) setBackup(null)
  }

  return (
    <div className="workspace-page max-w-4xl">
      <header className="workspace-header"><h1 className="workspace-title">Settings</h1></header>
      <section aria-labelledby="practice-settings">
        <h2 id="practice-settings" className="workspace-section-title">Practice</h2>
        <div className="divide-y divide-cube-rule border-y border-cube-rule">
          <label className="settings-row">Space hold
            <select className="ui-field" name="hold" value={settings.holdMs} onChange={event => changeSettings({ holdMs: Number(event.target.value) })}>
              {holdOptions.map(ms => <option key={ms} value={ms}>{ms} ms</option>)}
            </select>
          </label>
          <label className="settings-row">
            <span>15-second inspection <small className="block text-cube-muted">Apply +2 at 15 seconds and DNF at 17 seconds.</small></span>
            <input className="size-4 accent-cube-accent" name="inspection" type="checkbox" checked={settings.inspection} onChange={event => changeSettings({ inspection: event.target.checked })} />
          </label>
          <label className="settings-row">Timer precision
            <select className="ui-field" name="precision" value={settings.precision} onChange={event => changeSettings({ precision: Number(event.target.value) as Settings['precision'] })}>
              <option value={1}>1 decimal</option><option value={2}>2 decimals</option><option value={3}>3 decimals</option>
            </select>
          </label>
          <label className="settings-row">Default session
            <select className="ui-field min-w-0 max-w-52" name="defaultSession" value={settings.defaultSession ?? ''} onChange={event => changeSettings({ defaultSession: event.target.value === '' ? null : Number(event.target.value) })}>
              <option value="">Last used session</option>
              {timer.sessions.map(({ id, name, puzzle }) => <option key={id} value={id}>{puzzles[puzzle].name} / {name}</option>)}
            </select>
          </label>
          <label className="settings-row">Theme
            <select className="ui-field" name="theme" value={settings.theme} onChange={event => changeSettings({ theme: event.target.value as Settings['theme'] })}>
              <option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option>
            </select>
          </label>
        </div>
        <button type="button" className="ui-button mt-3" onClick={() => {
          if (window.confirm('Restore the default settings? Your practice data will be kept.')) {
            update(current => ({ ...current, settings: { ...defaultSettings } }))
          }
        }}>Restore Defaults</button>
      </section>
      <section aria-labelledby="backup-settings" className="mt-8">
        <h2 id="backup-settings" className="workspace-section-title">Data Management</h2>
        <div className="space-y-4 border-y border-cube-rule py-4 text-sm">
          <p className="text-cube-muted">Save a JSON backup to restore CubeLab in another browser. Use CSV to review solve history in a spreadsheet.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="ui-button" onClick={() => download('cubelab-backup.json', JSON.stringify(workspace, null, 2), 'application/json')}>Export JSON Backup</button>
            <button type="button" className="ui-button" onClick={() => download('cubelab-solves.csv', solveCsv(timer), 'text/csv;charset=utf-8')}>Export Solves as CSV</button>
          </div>
          <label className="grid gap-2">Import JSON backup
            <input type="file" name="backup" accept=".json,application/json" disabled={loading} onChange={readFile} className="ui-field w-full max-w-sm py-1.5 file:mr-2" />
          </label>
          <p role="status" className="text-cube-muted">{loading ? 'Validating backup…' : message}</p>
          {backup && <div className="flex flex-wrap gap-2">
            <button type="button" className="ui-button ui-primary" onClick={() => importBackup('merge')}>Merge Backup</button>
            <button type="button" className="ui-button" onClick={() => importBackup('replace')}>Replace Workspace</button>
          </div>}
        </div>
      </section>
    </div>
  )
}
