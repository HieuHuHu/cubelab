import { useEffect, useRef, useState, type ReactNode } from 'react'
import { parseBackup, readWorkspace, workspaceKey, type Workspace } from '../../data/workspace'
import { appendSolve, commitSnapshot, type SaveError, type SaveMode } from '../../data/workspaceSave'
import { useWorkspace, WorkspaceContext } from '../../data/workspaceContext'
import { download } from '../../data/download'

const draftKey = workspaceKey + ':draft'

function rememberDraft(raw: string | null) {
  try {
    if (raw === null) sessionStorage.removeItem(draftKey)
    else sessionStorage.setItem(draftKey, raw)
  } catch { /* A tab with blocked or full storage still has its in-memory copy. */ }
}

function loadSnapshot() {
  let raw: string | null = null
  let error: SaveError | null = null
  let workspace: Workspace
  try {
    raw = localStorage.getItem(workspaceKey)
    workspace = raw === null
      ? readWorkspace({ getItem: key => key === workspaceKey ? null : localStorage.getItem(key) })
      : parseBackup(raw)
  } catch {
    // Do not overwrite unreadable data with the legacy fallback.
    error = 'storage'
    workspace = readWorkspace({ getItem: key => localStorage.getItem(key) })
  }
  try {
    const draft = sessionStorage.getItem(draftKey)
    if (draft && draft !== raw) {
      workspace = parseBackup(draft)
      error ??= 'conflict'
    }
  } catch { /* Session storage is optional. */ }
  return { raw, workspace, error }
}

export default function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadSnapshot)
  const [workspace, setWorkspace] = useState(initial.workspace)
  const [storageError, setStorageError] = useState(initial.error)
  const snapshot = useRef<{ workspace: Workspace; raw: string | null }>(initial)
  const queue = useRef(Promise.resolve(!initial.error))
  const theme = workspace.settings.theme

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)')
    function applyTheme() {
      const light = theme === 'light' || (theme === 'system' && media.matches)
      document.documentElement.dataset.theme = light ? 'light' : 'dark'
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f6f7f5' : '#121313')
    }
    applyTheme()
    if (theme === 'system') media.addEventListener('change', applyTheme)
    return () => media.removeEventListener('change', applyTheme)
  }, [theme])

  function update(change: (current: Workspace) => Workspace, mode?: SaveMode) {
    const previous = snapshot.current
    const workspace = change(previous.workspace)
    const next = { workspace, raw: JSON.stringify(workspace) }
    // Navigation shortcuts and rapid edits need the new local state immediately.
    // Imports, however, must never replace the visible workspace before success.
    if (mode !== 'import') {
      snapshot.current = next
      setWorkspace(workspace)
      rememberDraft(next.raw)
    }

    queue.current = queue.current.then(async canSave => {
      if (!canSave) return false
      const result = await commitSnapshot(navigator.locks, {
        getItem: key => localStorage.getItem(key),
        setItem: (key, value) => localStorage.setItem(key, value),
      }, workspaceKey, previous.raw, next, mode && mode !== 'import'
        ? raw => appendSolve(parseBackup(raw), mode)
        : undefined)
      if (typeof result === 'string') {
        setStorageError(result)
        return false
      }
      if (snapshot.current === (mode === 'import' ? previous : next)) {
        snapshot.current = result
        setWorkspace(result.workspace)
        rememberDraft(null)
      }
      return true
    })
    return queue.current
  }

  return (
    <WorkspaceContext.Provider value={{ workspace, storageError, update }}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function WorkspaceWarning() {
  const { workspace, storageError } = useWorkspace()
  if (!storageError) return null

  function reload() {
    if (!window.confirm('Discard unsaved changes in this tab and reload the saved workspace? Download a copy first to keep them.')) return
    rememberDraft(null)
    window.location.reload()
  }

  return (
    <section role="alert" className="sticky top-0 z-10 space-y-2 border-b border-cube-rule bg-cube-panel px-4 py-3 text-sm">
      <p className="font-semibold text-cube-hold">
        {storageError === 'conflict' ? 'The saved workspace changed. This tab has an unsaved copy.'
          : storageError === 'unsupported' ? 'Safe saving requires Web Locks. Use a supported browser on HTTPS or localhost.'
            : 'Could not read or save the workspace. Check browser storage and available space.'}
      </p>
      <p>Saving is paused. Download this tab’s copy before closing or reloading. To recover solves, review the file and merge it in Settings after reloading. A merge can bring back deleted solves. Reapply other edits manually.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="ui-button ui-primary" onClick={() => download('cubelab-unsaved.json', JSON.stringify(workspace, null, 2), 'application/json')}>Download unsaved copy</button>
        <button type="button" className="ui-button" onClick={reload}>Reload saved workspace</button>
      </div>
    </section>
  )
}
