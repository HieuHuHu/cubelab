import { useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { additionalCases } from '../../data/algorithms/additionalCases'
import { algorithms, sourceAlgorithms } from '../../data/algorithms/index'
import { fourLookAlternativeAuf, fourLookNames, getAlgorithmSets, type AlgorithmSet } from '../../data/algorithms/collections'
import { methodProgressId } from '../../data/algorithms/caseIds'
import { methodGuides, type MethodGuide } from '../../data/algorithms/methodGuides'
import { puzzles, type PuzzleId } from '../../data/puzzles'
import { learningStates } from '../../data/workspace'
import { useWorkspace } from '../../data/workspaceContext'
import { selectPuzzle } from '../timer/solveSessions'
import type { ReferenceCase } from '../../types/algorithm'
import AlgorithmTrainer from '../learning/AlgorithmTrainer'
import LearningStatus from '../learning/LearningStatus'
import { learningLabels } from '../learning/learningOptions'
import AlgorithmVisualization from './AlgorithmVisualization'
import AlgorithmCard from './AlgorithmCard'
import AlgorithmDetail from './AlgorithmDetail'
import AlgorithmSearch from './AlgorithmSearch'
import ReferenceSelectors from './ReferenceSelectors'
import CasePages from './CasePages'
import { caseFilters, caseListUrl, drillUrl } from './caseNavigation'

export default function PuzzleReference({ puzzle, learning }: { puzzle: PuzzleId; learning?: boolean }) {
  const [params, setParams] = useSearchParams()
  const methods = puzzles[puzzle].methods
  const method = methods.find(item => item.id === params.get('method')) ?? methods[0]
  const trainer = learning && params.get('view') === 'trainer'
  const selectors = <ReferenceSelectors puzzle={puzzle} method={method.id}
    onPuzzle={id => setParams(trainer ? { puzzle: id, view: 'trainer' } : { puzzle: id }, { replace: true })}
    onMethod={id => setParams(trainer ? { puzzle, method: id, view: 'trainer' } : { puzzle, method: id }, { replace: true })} />
  return <MethodReference key={puzzle + ':' + method.id} puzzle={puzzle} method={method.id}
    methodName={method.name} learning={learning} trainer={trainer} selectors={selectors} />
}

function MethodReference({ puzzle, method, methodName, learning, trainer, selectors }: {
  puzzle: PuzzleId
  method: string
  methodName: string
  learning?: boolean
  trainer?: boolean
  selectors: ReactNode
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [detail, setDetail] = useState<ReferenceCase | null>(null)
  const { workspace, update } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const search = params.get('q') ?? ''
  const favoriteOnly = params.get('favorites') === '1'
  const initialId = params.get('case')
  const sets = getAlgorithmSets(puzzle, method)
  const activeSet = sets?.find(set => set.id === params.get('set')) ??
    sets?.find(set => set.groups.some(group => group.caseIds.some(id => id === initialId))) ?? sets?.[0]
  const group = activeSet?.groups.find(item => item.name === params.get('group'))
  const mastery = learningStates.find(state => state === params.get('mastery')) ?? ''
  const puzzleCases = additionalCases.filter(item => item.puzzle === puzzle && (sets || item.method === method))
  const methodCases: ReferenceCase[] = puzzle === '333' && sets
    ? [...(method === 'four-look' ? sourceAlgorithms : algorithms), ...puzzleCases] : puzzleCases
  const byId = new Map(methodCases.map(item => [item.id, item]))
  const setIds = activeSet?.groups.flatMap(item => item.caseIds)
  const groupIds = group?.caseIds ?? setIds
  const cases = groupIds ? groupIds.flatMap(id => {
    const item = byId.get(id)
    return item ? [method === 'four-look' ? fourLookCase(item) : item] : []
  }) : methodCases
  const query = search.trim().toLowerCase()
  const visible = cases.filter(item => (!favoriteOnly || workspace.favorites.includes(item.id)) &&
    (!mastery || (workspace.learning[item.id] ?? 'not-learned') === mastery) &&
    [item.name, item.category, item.notation, ...(item.nickname ?? []), ...(item.alternatives ?? [])]
      .some(value => value.toLowerCase().includes(query)))
  const guide = methodGuides[puzzle + ':' + method]
  const initial = cases.find(item => item.id === initialId)
  const scope = new URLSearchParams({ puzzle, method })
  if (activeSet) scope.set('set', activeSet.id)
  if (group) scope.set('group', group.name)
  const learnUrl = caseListUrl(params)
  const trainerUrl = learnUrl + '&view=trainer'
  const selectedCount = cases.filter(item => selected.includes(item.id)).length
  const methodIds = new Set(sets?.flatMap(set => set.groups.flatMap(item => item.caseIds)) ?? methodCases.map(({ id }) => id))
  const mastered = (ids: Iterable<string>) => [...ids].filter(id => workspace.learning[id] === 'mastered').length

  function changeScope(field: 'set' | 'group' | 'mastery' | 'q' | 'favorites', value: string) {
    const next = caseFilters(params, { [field]: value })
    if (field === 'set') next.delete('group')
    if (field === 'set' || field === 'group') {
      next.delete('case')
      next.delete('from')
    }
    setParams(next, { replace: true })
  }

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
          <Link to={learnUrl} className={trainer ? 'ui-button' : 'ui-button ui-primary'} aria-current={!trainer ? 'page' : undefined}>Learn</Link>
          <Link to={trainerUrl} className={trainer ? 'ui-button ui-primary' : 'ui-button'} aria-current={trainer ? 'page' : undefined}>Trainer</Link>
        </nav>
      )}
      {activeSet && sets && <CollectionControls sets={sets} activeSet={activeSet} group={group?.name ?? ''} changeScope={changeScope} />}
      {trainer && cases.length > 0 ? (
        <AlgorithmTrainer key={scope.toString() + ':' + (initial?.id ?? '')} collection={cases}
          learnUrl={learnUrl} selected={initial ? [...new Set([...selected, initial.id])] : selected} initial={initial} />
      ) : (
        <>
          {guide && (learning || !cases.length) &&
            <Guide guide={guide} id={learning ? methodProgressId(puzzle, method) : undefined} methodName={methodName}
              practice={() => update(current => ({ ...current, timer: selectPuzzle(current.timer, puzzle) }))} />}
          {cases.length > 0 && (
            <section aria-labelledby="reference-cases">
              <header className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="reference-cases" className="text-base font-semibold">{learning ? 'Case Progress' : 'Practice Cases'}</h2>
                <p className="text-sm text-cube-muted tabular-nums" role="status">
                  {setIds && <>{mastered(setIds)} / {setIds.length} mastered in set. </>}
                  {mastered(methodIds)} / {methodIds.size} mastered in method.
                </p>
                {learning && selectedCount > 0 && <Link to={trainerUrl} className="ui-button">Practice Selection ({selectedCount})</Link>}
              </header>
              <div className="mb-3 flex flex-wrap items-center gap-2" role="search" aria-label="Filter cases">
                <AlgorithmSearch value={search} onChange={value => changeScope('q', value)} />
                <label className="flex items-center gap-2 text-sm text-cube-muted">Mastery
                  <select name="mastery" className="ui-field" value={mastery} onChange={event => changeScope('mastery', event.target.value)}>
                    <option value="">Any Status</option>
                    {learningStates.map(value => <option key={value} value={value}>{learningLabels[value]}</option>)}
                  </select>
                </label>
                <button type="button" className={favoriteOnly ? 'ui-button ui-primary' : 'ui-button'} aria-pressed={favoriteOnly}
                  onClick={() => changeScope('favorites', favoriteOnly ? '' : '1')}>Favorites</button>
              </div>
              {visible.length ? (
                <CasePages key={[scope, mastery, query, favoriteOnly].join(':')} cases={visible}>
                  {items => learning ? (
                    <ul className="grid gap-px border-y border-cube-rule bg-cube-rule xl:grid-cols-2">
                      {items.map(item => (
                        <li key={item.id} className="learning-row grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 bg-cube-base p-3">
                          <AlgorithmVisualization algorithm={item} />
                          <div className="min-w-0 space-y-1.5">
                            <p className="text-xs text-cube-muted">{item.category}</p>
                            <h3 className="text-sm font-semibold">{item.name}{item.nickname?.[0] && ' (' + item.nickname[0] + ')'}</h3>
                            <p className="font-data text-sm wrap-break-word" translate="no">{item.notation}</p>
                            <div className="flex flex-wrap items-center gap-3">
                              <LearningStatus id={item.id} name={item.name} />
                              {item.verificationStatus !== 'unverified' && <Link to={drillUrl(params, item.id, 'learning')}
                                className="text-sm text-cube-accent hover:underline" aria-label={`Practice ${item.name}`}>Practice</Link>}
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
                  ) : (
                    <div className="grid gap-px border-y border-cube-rule bg-cube-rule md:grid-cols-2">
                      {items.map(item => <AlgorithmCard key={item.id} algorithm={item} favorite={workspace.favorites.includes(item.id)}
                        practiceUrl={drillUrl(params, item.id, 'algorithms')}
                        onSelect={setDetail} onToggleFavorite={toggleFavorite} />)}
                    </div>
                  )}
                </CasePages>
              ) : <p className="border-y border-cube-rule py-5 text-sm text-cube-muted">No matching cases. Try a different search or adjust the filters.</p>}
            </section>
          )}
        </>
      )}
      {detail && <AlgorithmDetail algorithm={detail} practiceUrl={drillUrl(params, detail.id, 'algorithms')} onClose={() => setDetail(null)} />}
    </div>
  )
}

function fourLookCase(algorithm: ReferenceCase): ReferenceCase {
  const alias = fourLookNames[algorithm.id]
  const alignments = fourLookAlternativeAuf[algorithm.id]
  return {
    ...algorithm,
    nickname: alias ? [alias, ...(algorithm.nickname ?? [])] : algorithm.nickname,
    alternatives: algorithm.alternatives?.flatMap((notation, index) => {
      const auf = alignments?.[index]
      return auf === null ? [] : [auf ? auf + ' ' + notation : notation]
    }),
    startingOrientation: 'z2',
    verificationStatus: 'model-verified',
  }
}

function CollectionControls({ sets, activeSet, group, changeScope }: {
  sets: readonly AlgorithmSet[]
  activeSet: AlgorithmSet
  group: string
  changeScope: (field: 'set' | 'group', value: string) => void
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-cube-rule py-2.5 text-sm">
      <label className="flex flex-wrap items-center gap-2 text-cube-muted">Algorithm Set
        <select name="set" className="ui-field" value={activeSet.id} onChange={event => changeScope('set', event.target.value)}>
          {sets.map(set => <option key={set.id} value={set.id}>{set.name}</option>)}
        </select>
      </label>
      <label className="flex flex-wrap items-center gap-2 text-cube-muted">Case Group
        <select name="group" className="ui-field" value={group} onChange={event => changeScope('group', event.target.value)}>
          <option value="">All Groups</option>
          {activeSet.groups.map(item => <option key={item.name} value={item.name}>{item.name}</option>)}
        </select>
      </label>
      <a href={activeSet.sourceUrl} target="_blank" rel="noreferrer" className="text-cube-accent hover:underline">Collection Source</a>
    </div>
  )
}

function Guide({ guide, id, methodName, practice }: { guide: MethodGuide; id?: string; methodName: string; practice: () => void }) {
  return (
    <section aria-labelledby="guide-title" className="mb-6 border-y border-cube-rule py-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="guide-title" className="text-base font-semibold">{guide.title}</h2>
        {id && <LearningStatus id={id} name={methodName} />}
      </header>
      {guide.notation && <div className="mt-3 max-w-prose">
        <h3 className="text-sm font-semibold">Notation</h3>
        <p className="mt-1 text-sm text-cube-muted">{guide.notation}</p>
      </div>}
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
        <Link to="/timer" className="ui-button" onClick={practice}>Practice With a Scramble</Link>
      </div>
    </section>
  )
}
