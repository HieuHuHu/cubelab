import { createContext, useContext } from 'react'
import type { Workspace } from './workspace'

export const WorkspaceContext = createContext<{
  workspace: Workspace
  storageError: boolean
  update: (change: (current: Workspace) => Workspace, requireStorage?: boolean) => boolean
} | null>(null)

export function useWorkspace() {
  const context = useContext(WorkspaceContext)
  if (!context) throw new Error('Workspace provider is missing')
  return context
}
