import { getEventStatus, isPuzzleAvailable, puzzleIds, puzzles, type PuzzleId } from '../../data/puzzles'
import { useWorkspace } from '../../data/workspaceContext'

export default function PuzzleSelect({
  value, onChange, disabled,
}: { value: PuzzleId; onChange: (puzzle: PuzzleId) => void; disabled?: boolean }) {
  const { workspace: { settings: { showLegacyPuzzles } } } = useWorkspace()
  return (
    <label className="flex items-center gap-2 text-sm text-cube-muted">
      Puzzle
      <select name="puzzle" className="ui-field" value={value} disabled={disabled}
        onChange={event => { if (isPuzzleAvailable(event.target.value, showLegacyPuzzles)) onChange(event.target.value) }}>
        {puzzleIds.filter(id => isPuzzleAvailable(id, showLegacyPuzzles)).map(id => {
          const status = getEventStatus(id)
          return <option key={id} value={id}>{puzzles[id].name}{status === 'Official' ? '' : ` (${status})`}</option>
        })}
      </select>
    </label>
  )
}
