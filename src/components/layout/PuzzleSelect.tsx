import { isPuzzleId, puzzleIds, puzzles, type PuzzleId } from '../../data/puzzles'

export default function PuzzleSelect({
  value, onChange, disabled,
}: { value: PuzzleId; onChange: (puzzle: PuzzleId) => void; disabled?: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm text-cube-muted">
      Puzzle
      <select name="puzzle" className="ui-field" value={value} disabled={disabled}
        onChange={event => { if (isPuzzleId(event.target.value)) onChange(event.target.value) }}>
        {puzzleIds.map(id => <option key={id} value={id}>{puzzles[id].name}</option>)}
      </select>
    </label>
  )
}
