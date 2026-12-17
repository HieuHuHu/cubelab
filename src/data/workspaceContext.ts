import { createContext, useContext } from 'react'
import type { Workspace } from './workspace'
import type { SaveError, SaveMode } from './workspaceSave'

export const WorkspaceContext = createContext<{
  workspace: Workspace
  storageError: SaveError | null
  update: (change: (current: Workspace) => Workspace, mode?: SaveMode) => Promise<boolean>
} | null>(null)

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('Workspace provider is missing')
  return context
}
