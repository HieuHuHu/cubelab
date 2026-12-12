import { puzzles, type PuzzleId } from '../../data/puzzles'
import PuzzleSelect from '../layout/PuzzleSelect'

export default function ReferenceSelectors({
  puzzle, method, onPuzzle, onMethod,
}: {
  puzzle: PuzzleId; method: string
  onPuzzle: (puzzle: PuzzleId) => void; onMethod: (method: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-cube-muted">
      <PuzzleSelect value={puzzle} onChange={onPuzzle} />
      <label className="flex items-center gap-2">Method
        <select name="method" className="ui-field" value={method} disabled={puzzles[puzzle].methods.length === 1} onChange={event => onMethod(event.target.value)}>
          {puzzles[puzzle].methods.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
    </div>
  )
}
