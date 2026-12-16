import { lazy, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { defaultPuzzle, isPuzzleAvailable, puzzles } from '../../data/puzzles'
import ReferenceSelectors from '../algorithms/ReferenceSelectors'
import { algorithms } from '../../data/algorithms'
import { learningStates } from '../../data/workspace'
import { useWorkspace } from '../../data/workspaceContext'
import type { AlgorithmCategory } from '../../types/algorithm'
import AlgorithmVisualization from '../algorithms/AlgorithmVisualization'
import CasePages from '../algorithms/CasePages'
import { caseListUrl, drillUrl } from '../algorithms/caseNavigation'
import CrossLearningGuide from '../algorithms/CrossLearningGuide'
import AlgorithmTrainer from './AlgorithmTrainer'
import LearningStatus from './LearningStatus'
import { caseCategories, learningLabels } from './learningOptions'

const PuzzleReference = lazy(() => import('../algorithms/PuzzleReference'))

const categories = ['Cross', ...caseCategories] as const

export default function LearningPage() {
  const { workspace: { settings: { showLegacyPuzzles } } } = useWorkspace()
  const [params] = useSearchParams()
  const requested = params.get('puzzle')
  const puzzle = isPuzzleAvailable(requested, showLegacyPuzzles) ? requested : defaultPuzzle
  const guide = puzzles['333'].methods.some(({ id }) => id !== 'cfop' && id === params.get('method'))
  return puzzle === '333' && !guide ? <CfopLearning /> : <PuzzleReference puzzle={puzzle} learning />
}

function CfopLearning() {
  const { workspace: { learning } } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const [selection, setSelection] = useState<string[]>([])
  const trainer = params.get('view') === 'trainer'
  const initial = algorithms.find(({ id }) => id === params.get('case'))
  const selected = initial ? [...new Set([...selection, initial.id])] : selection
  const requested = params.get('category')
  const category = caseCategories.find(value => value === requested) ?? 'Cross'
  const cases = algorithms.filter(algorithm => algorithm.category === category)
  const learnUrl = caseListUrl(params)
  const trainerUrl = learnUrl + (learnUrl.includes('?') ? '&' : '?') + 'view=trainer'

  function showCategory(value: 'Cross' | AlgorithmCategory) {
    setParams(value === 'Cross' ? {} : { category: value }, { replace: true })
  }

  return (
    <div className="workspace-page">
      <header className="workspace-header">
        <h1 className="workspace-title">Learning</h1>
        <ReferenceSelectors puzzle="333" method="cfop" onPuzzle={value => setParams(trainer ? { puzzle: value, view: 'trainer' } : { puzzle: value }, { replace: true })} onMethod={method => setParams(trainer ? { method, view: 'trainer' } : { method }, { replace: true })} />
        <nav aria-label="Learning views" className="flex gap-2">
          <Link aria-current={!trainer ? 'page' : undefined} className={`ui-button ${!trainer ? 'ui-primary' : ''}`}
            to={learnUrl}>Learn</Link>
          <Link aria-current={trainer ? 'page' : undefined} className={`ui-button ${trainer ? 'ui-primary' : ''}`} to={trainerUrl}>Trainer</Link>
        </nav>
      </header>
      {trainer ? <AlgorithmTrainer key={initial?.id ?? 'random'} selected={selected} initial={initial} learnUrl={learnUrl}
        collection={category === 'Cross' ? algorithms : cases} /> : (
        <>
          <div className="mb-5 grid grid-cols-2 gap-px border-y border-cube-rule bg-cube-rule sm:grid-cols-4" role="group" aria-label="Learning categories">
            {categories.map(value => {
              const ids = value === 'Cross' ? ['cross'] : algorithms.filter(item => item.category === value).map(({ id }) => id)
              const progress = learningStates.map(state => ids.filter(id => (learning[id] ?? 'not-learned') === state).length)
              return (
                <button type="button" key={value} aria-pressed={category === value} onClick={() => showCategory(value)}
                  className={`border-b-2 px-3 py-3 text-left hover:bg-cube-hover ${category === value ? 'border-cube-accent bg-cube-panel' : 'border-transparent bg-cube-base'}`}>
                  <span className="block font-semibold">{value}</span>
                  <span className="mt-1 block text-xs text-cube-muted tabular-nums">
                    {progress.map((count, index) => (
                      <span key={learningStates[index]} className="mr-2 inline-block">{count} {learningLabels[learningStates[index]].toLowerCase()}</span>
                    ))}
                  </span>
                </button>
              )
            })}
          </div>
          {category === 'Cross' ? <div className="space-y-4">
            <CrossLearningGuide />
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span>Cross progress</span>
              <LearningStatus id="cross" name="Cross" />
              <Link to="/timer" className="ui-button">Practice With a Scramble</Link>
            </div>
          </div> : (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">{category} Cases</h2>
                <span className="text-sm text-cube-muted tabular-nums" role="status">{selection.length} selected for training</span>
                {selection.length > 0 && <Link className="ui-button" to="/learning?view=trainer">Practice Selection</Link>}
              </div>
              <CasePages key={category} cases={cases}>{items => (
                <ul className="grid gap-px border-y border-cube-rule bg-cube-rule xl:grid-cols-2">
                {items.map(algorithm => (
                  <li key={algorithm.id} className="learning-row grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 bg-cube-base p-3">
                    <AlgorithmVisualization algorithm={algorithm} />
                    <div className="min-w-0 space-y-1.5">
                      <h3 className="text-sm font-semibold">{algorithm.name}{algorithm.nickname?.[0] ? ` (${algorithm.nickname[0]})` : ''}</h3>
                      <p className="font-data text-sm wrap-break-word" translate="no">{algorithm.notation}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <LearningStatus id={algorithm.id} name={algorithm.name} />
                        <Link to={drillUrl(params, algorithm.id, 'learning')} className="text-sm text-cube-accent hover:underline"
                          aria-label={`Practice ${algorithm.name}`}>Practice</Link>
                        <label className="flex min-h-9 items-center gap-2 text-sm">
                          <input type="checkbox" name="selected-case" value={algorithm.id} checked={selection.includes(algorithm.id)}
                            className="size-4 accent-cube-accent" onChange={event => {
                              const enabled = event.target.checked
                              setSelection(ids => enabled ? [...ids, algorithm.id] : ids.filter(id => id !== algorithm.id))
                            }} />
                          <span>Select <span className="sr-only">{algorithm.name} for training</span></span>
                        </label>
                      </div>
                    </div>
                  </li>
                ))}
                </ul>
              )}</CasePages>
            </>
          )}
        </>
      )}
    </div>
  )
}
