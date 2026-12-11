import { learningStates, type LearningState } from '../../data/workspace'
import { useWorkspace } from '../../data/workspaceContext'

import { learningLabels } from './learningOptions'

export default function LearningStatus({ id, name }: { id: string; name: string }) {
  const { workspace: { learning }, update } = useWorkspace()
  return (
    <select className="ui-field min-w-0" name="learning-status" aria-label={`Learning status for ${name}`}
      value={learning[id] ?? 'not-learned'} onChange={event => {
        const state = event.target.value as LearningState
        update(current => ({ ...current, learning: { ...current.learning, [id]: state } }))
      }}>
      {learningStates.map(value => <option key={value} value={value}>{learningLabels[value]}</option>)}
    </select>
  )
}
