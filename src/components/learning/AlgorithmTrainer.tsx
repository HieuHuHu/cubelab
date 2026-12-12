import { useState } from 'react'
import { Link } from 'react-router-dom'
import { algorithms } from '../../data/algorithms'
import { useWorkspace } from '../../data/workspaceContext'
import type { ReferenceCase } from '../../types/algorithm'
import AlgorithmVisualization from '../algorithms/AlgorithmVisualization'
import LearningStatus from './LearningStatus'

import { caseCategories } from './learningOptions'

export default function AlgorithmTrainer({
  selected, initial, collection = algorithms, learnUrl = '/learning',
}: { selected: string[]; initial: ReferenceCase | undefined; collection?: ReferenceCase[]; learnUrl?: string }) {
  const { workspace: { favorites, learning } } = useWorkspace()
  const availableCategories = collection === algorithms ? caseCategories : [...new Set(collection.map(item => item.category))]
  const [categories, setCategories] = useState<string[]>(availableCategories)
  const [source, setSource] = useState<'all' | 'verified' | 'selected' | 'favorites' | 'unlearned'>(initial || selected.length ? 'selected' : 'all')
  const [current, setCurrent] = useState<ReferenceCase | null>(initial ?? null)
  const [revealed, setRevealed] = useState(false)
  const pool = collection.filter(algorithm => {
    if (algorithm.verificationStatus === 'unverified' || !categories.includes(algorithm.category)) return false
    if (source === 'verified') return algorithm.verificationStatus === 'model-verified'
    if (source === 'unlearned') return (learning[algorithm.id] ?? 'not-learned') === 'not-learned'
    if (source === 'all') return true
    return (source === 'favorites' ? favorites : selected).includes(algorithm.id)
  })
  const shown = pool.some(({ id }) => id === current?.id) ? current : null

  function drawCase() {
    const choices = pool.length > 1 ? pool.filter(({ id }) => id !== current?.id) : pool
    setCurrent(choices[Math.floor(Math.random() * choices.length)] ?? null)
    setRevealed(false)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="space-y-5">
        <fieldset className="border-t border-cube-rule pt-2">
          <legend className="pr-2 text-sm font-medium">Categories</legend>
          <div className="grid gap-1">
            {availableCategories.map(category => <label key={category} className="flex min-h-8 items-center gap-2 px-1 text-sm">
              <input type="checkbox" name="category" value={category} className="size-4 accent-cube-accent"
                checked={categories.includes(category)} onChange={event => {
                  const enabled = event.target.checked
                  setCategories(values => enabled ? [...values, category] : values.filter(value => value !== category))
                  setCurrent(null)
                  setRevealed(false)
                }} />
              {category}
            </label>)}
          </div>
        </fieldset>
        <label className="grid gap-2 text-sm">Case pool
          <select name="pool" className="ui-field" value={source} onChange={event => {
            setSource(event.target.value as typeof source)
            setCurrent(null)
            setRevealed(false)
          }}>
            <option value="all">All Cases</option>
            <option value="selected">Selected Cases</option>
            <option value="favorites">Favorites</option>
            <option value="unlearned">Not Learned</option>
            {collection.some(algorithm => algorithm.verificationStatus === 'model-verified') &&
              <option value="verified">Model-Verified Cases</option>}
          </select>
        </label>
        <p className="text-sm text-cube-muted tabular-nums" role="status">{pool.length} eligible {pool.length === 1 ? 'case' : 'cases'}</p>
        <Link to={learnUrl} className="text-sm text-cube-accent hover:underline">Choose Cases in Learn</Link>
      </div>
      <section aria-labelledby="practice-case-heading" className="min-w-0 rounded-control border border-cube-rule bg-cube-recess">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-b border-cube-rule px-4 py-2">
          <h2 id="practice-case-heading" className="text-sm font-semibold">{shown ? `${shown.category} Practice` : 'Case Practice'}</h2>
          <button type="button" className="ui-button" disabled={!pool.length} onClick={drawCase}>{shown ? 'Next Case' : 'Draw Case'}</button>
        </div>
        {shown ? (
          <div className="grid gap-5 p-4 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <AlgorithmVisualization key={shown.id} algorithm={shown} size="trainer" />
            <div className="min-w-0">
              {shown.startingOrientation && <p className="mb-2 text-sm text-cube-muted">Hold yellow on top and white on the bottom.</p>}
              {revealed ? <div className="space-y-2">
                <h3 className="text-base font-semibold">{shown.name}{shown.nickname?.[0] ? ` (${shown.nickname[0]})` : ''}</h3>
                <p className="font-data text-base leading-7 wrap-break-word" translate="no">{shown.notation}</p>
                <p className="text-sm text-cube-muted">{shown.recognition}</p>
                <LearningStatus id={shown.id} name={shown.name} />
              </div> : <p className="text-sm text-cube-muted">Identify the case, then reveal its algorithm.</p>}
              <button type="button" className="ui-button ui-primary mt-4" onClick={() => setRevealed(value => !value)}
                aria-expanded={revealed}>{revealed ? 'Hide Algorithm' : 'Reveal Algorithm'}</button>
            </div>
          </div>
        ) : <p className="px-4 py-10 text-sm text-cube-muted">
          {pool.length ? 'Draw a case to practice recognition.' : 'Choose a category and a pool with matching cases. Add favorites in Algorithms or select cases in Learn.'}
        </p>}
      </section>
    </div>
  )
}
