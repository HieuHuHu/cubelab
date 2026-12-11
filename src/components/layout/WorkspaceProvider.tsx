import { useEffect, useRef, useState, type ReactNode } from 'react'
import { readWorkspace, workspaceKey, type Workspace } from '../../data/workspace'
import { WorkspaceContext } from '../../data/workspaceContext'

export default function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [workspace, setWorkspace] = useState(() => readWorkspace({
    getItem: key => window.localStorage.getItem(key),
  }))
  const [storageError, setStorageError] = useState(false)
  const snapshot = useRef(workspace)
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

  function update(change: (current: Workspace) => Workspace, requireStorage = false) {
    const next = change(snapshot.current)
    let saved = true
    try {
      window.localStorage.setItem(workspaceKey, JSON.stringify(next))
    } catch {
      saved = false
    }
    setStorageError(!saved)
    if (saved || !requireStorage) {
      snapshot.current = next
      setWorkspace(next)
    }
    return saved
  }

  return (
    <WorkspaceContext.Provider value={{ workspace, storageError, update }}>
      {children}
    </WorkspaceContext.Provider>
  )
}
