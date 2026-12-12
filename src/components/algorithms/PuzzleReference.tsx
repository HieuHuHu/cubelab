import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { additionalCases } from '../../data/algorithms/additionalCases'
import { methodProgressId } from '../../data/algorithms/caseIds'
import { methodGuides } from '../../data/algorithms/methodGuides'
import { puzzles, type PuzzleId } from '../../data/puzzles'
import { useWorkspace } from '../../data/workspaceContext'
import { selectPuzzle } from '../timer/solveSessions'
import type { PuzzleCase } from '../../types/algorithm'
import AlgorithmTrainer from '../learning/AlgorithmTrainer'
import LearningStatus from '../learning/LearningStatus'
import AlgorithmVisualization from './AlgorithmVisualization'
import AlgorithmCard from './AlgorithmCard'
import AlgorithmDetail from './AlgorithmDetail'
import AlgorithmSearch from './AlgorithmSearch'
import ReferenceSelectors from './ReferenceSelectors'

export default function PuzzleReference({ puzzle, learning }: { puzzle: Exclude<PuzzleId, '333'>; learning?: boolean }) {
  const [params, setParams] = useSearchParams()
  const methods = puzzles[puzzle].methods
  const method = methods.find(item => item.id === params.get('method')) ?? methods[0]
  const trainer = learning && params.get('view') === 'trainer'
  const form = <ReferenceSelectors puzzle={puzzle} method={method.id}
    onPuzzle={id => setParams(trainer ? { puzzle: id, view: 'trainer' } : { puzzle: id }, { replace: true })}
    onMethod={id => setParams(trainer ? { puzzle, method: id, view: 'trainer' } : { puzzle, method: id }, { replace: true })} />
  return <MethodReference key={`${puzzle}:${method.id}`} puzzle={puzzle} method={method.id} methodName={method.name}
    learning={learning} trainer={trainer} initialId={params.get('case')} selectors={form} />
}

function MethodReference({
  puzzle, method, methodName, learning, trainer, initialId, selectors,
}: {
  puzzle: Exclude<PuzzleId, '333'>; method: string; methodName: string; learning?: boolean; trainer?: boolean
  initialId: string | null; selectors: React.ReactNode
}) {
  const [search, setSearch] = useState('')
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [detail, setDetail] = useState<PuzzleCase | null>(null)
  const { workspace, update } = useWorkspace()
  const query = search.trim().toLowerCase()
  const cases = additionalCases.filter(item => item.puzzle === puzzle && item.method === method)
  const visible = cases.filter(item => (!favoriteOnly || workspace.favorites.includes(item.id)) &&
    [item.name, item.category, item.notation].some(text => text.toLowerCase().includes(query)))
  const guide = methodGuides[`${puzzle}:${method}`]
  const initial = cases.find(item => item.id === initialId)
  const learnUrl = `/learning?puzzle=${puzzle}&method=${method}`
  const trainerUrl = `${learnUrl}&view=trainer`
  const guideId = methodProgressId(puzzle, method)

  function toggleFavorite(id: string) {
    update(current => ({ ...current, favorites: current.favorites.includes(id)
      ? current.favorites.filter(item => item !== id) : [...current.favorites, id] }))
  }

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <div>
          <h1 className="workspace-title">{learning ? 'Learning' : 'Algorithms'}</h1>
          <p className="mt-1 text-sm text-cube-muted">{puzzles[puzzle].name} / {methodName}</p>
        </div>
        {selectors}
      </header>
      {learning && cases.length > 0 && (
        <nav aria-label="Learning views" className="mb-5 flex gap-2">
          <Link to={learnUrl} className={`ui-button ${!trainer ? 'ui-primary' : ''}`} aria-current={!trainer ? 'page' : undefined}>Learn</Link>
          <Link to={trainerUrl} className={`ui-button ${trainer ? 'ui-primary' : ''}`} aria-current={trainer ? 'page' : undefined}>Trainer</Link>
        </nav>
      )}
      {trainer && cases.length > 0 ? (
        <AlgorithmTrainer key={initial?.id ?? 'random'} collection={cases} learnUrl={learnUrl}
          selected={initial ? [...new Set([...selected, initial.id])] : selected} initial={initial} />
      ) : (
        <>
          {(learning || !cases.length) && (
            <section aria-labelledby="guide-title" className="mb-6 border-y border-cube-rule py-4">
              <header className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="guide-title" className="text-base font-semibold">{guide.title}</h2>
                {learning && <LearningStatus id={guideId} name={methodName} />}
              </header>
              <ol className="mt-2 divide-y divide-cube-rule">
                {guide.stages.map(([name, steps], index) => (
                  <li key={name} className="grid grid-cols-[2rem_1fr] gap-2 py-3">
                    <span className="font-data text-sm text-cube-muted tabular-nums">{index + 1}.</span>
                    <div><h3 className="text-sm font-semibold">{name}</h3><p className="mt-1 max-w-prose text-sm text-cube-muted">{steps}</p></div>
                  </li>
                ))}
              </ol>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={guide.source} target="_blank" rel="noreferrer" className="ui-button">Open Source Guide</a>
                <Link to="/timer" className="ui-button" onClick={() => update(current => ({
                  ...current, timer: selectPuzzle(current.timer, puzzle),
                }))}>Practice With a Scramble</Link>
              </div>
            </section>
          )}
          {cases.length > 0 && (
            <section aria-labelledby="reference-cases">
              <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="reference-cases" className="text-base font-semibold">{learning ? 'Case Progress' : 'Practice Cases'}</h2>
                {learning ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm text-cube-muted tabular-nums" role="status">
                      {cases.filter(item => workspace.learning[item.id] === 'mastered').length} / {cases.length} mastered
                    </p>
                    {!!selected.length && <Link to={trainerUrl} className="ui-button">Practice Selection ({selected.length})</Link>}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <AlgorithmSearch value={search} onChange={setSearch} />
                    <button type="button" className={`ui-button ${favoriteOnly ? 'ui-primary' : ''}`}
                      aria-pressed={favoriteOnly} onClick={() => setFavoriteOnly(value => !value)}>Favorites</button>
                  </div>
                )}
              </header>
              {learning ? (
                <ul className="grid gap-px border-y border-cube-rule bg-cube-rule xl:grid-cols-2">
                  {cases.map(item => (
                    <li key={item.id} className="learning-row grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 bg-cube-base p-3">
                      <AlgorithmVisualization algorithm={item} />
                      <div className="min-w-0 space-y-1.5">
                        <p className="text-xs text-cube-muted">{item.category}</p>
                        <h3 className="text-sm font-semibold">{item.name}</h3>
                        <p className="font-data text-sm wrap-break-word" translate="no">{item.notation}</p>
                        <div className="flex flex-wrap items-center gap-3">
                          <LearningStatus id={item.id} name={item.name} />
                          <label className="flex min-h-9 items-center gap-2 text-sm">
                            <input type="checkbox" name="selected-case" value={item.id} checked={selected.includes(item.id)}
                              className="size-4 accent-cube-accent" onChange={event => {
                                const checked = event.target.checked
                                setSelected(ids => checked ? [...ids, item.id] : ids.filter(id => id !== item.id))
                              }} />
                            Select <span className="sr-only">{item.name} for training</span>
                          </label>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : visible.length > 0 ? (
                <div className="grid gap-px border-y border-cube-rule bg-cube-rule md:grid-cols-2">
                  {visible.map(item => <AlgorithmCard<PuzzleCase> key={item.id} algorithm={item} favorite={workspace.favorites.includes(item.id)}
                    onSelect={setDetail} onToggleFavorite={toggleFavorite} />)}
                </div>
              ) : <p className="border-y border-cube-rule py-5 text-sm text-cube-muted">No matching cases. Try a different search or clear Favorites.</p>}
            </section>
          )}
        </>
      )}
      {detail && <AlgorithmDetail algorithm={detail} onClose={() => setDetail(null)} />}
    </div>
  )
}
