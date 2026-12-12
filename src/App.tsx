import { lazy, Suspense, useMemo, useState } from 'react'
import { Route, Routes, useSearchParams } from 'react-router-dom'
import AlgorithmCard from './components/algorithms/AlgorithmCard'
import AlgorithmDetail from './components/algorithms/AlgorithmDetail'
import AlgorithmFilters, {
  type AlgorithmCategoryFilter,
} from './components/algorithms/AlgorithmFilters'
import AlgorithmSearch from './components/algorithms/AlgorithmSearch'
import CasePages from './components/algorithms/CasePages'
import { defaultPuzzle, isPuzzleAvailable, puzzles } from './data/puzzles'
import ReferenceSelectors from './components/algorithms/ReferenceSelectors'
import CrossLearningGuide from './components/algorithms/CrossLearningGuide'
import { useWorkspace } from './data/workspaceContext'
import WorkspaceProvider from './components/layout/WorkspaceProvider'
import Sidebar from './components/layout/Sidebar'
import SolveTimer from './components/timer/SolveTimer'
import { algorithms } from './data/algorithms'
import type { AlgorithmCase } from './types/algorithm'

const PuzzleReference = lazy(() => import('./components/algorithms/PuzzleReference'))
const LearningPage = lazy(() => import('./components/learning/LearningPage'))
const DashboardPage = lazy(() => import('./components/dashboard/DashboardPage'))
const StatisticsPage = lazy(() => import('./components/statistics/StatisticsPage'))
const SettingsPage = lazy(() => import('./components/settings/SettingsPage'))

function App() {
  return <WorkspaceProvider><WorkspaceLayout /></WorkspaceProvider>
}

function WorkspaceLayout() {
  const { storageError } = useWorkspace()
  return (
    <div className="min-h-screen lg:flex">
      <a href="#workspace-main" onClick={(event) => {
        event.preventDefault()
        document.getElementById('workspace-main')?.focus()
      }} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:bg-cube-panel focus:p-2">
        Skip to content
      </a>
      <Sidebar />
      <main id="workspace-main" tabIndex={-1} className="min-w-0 flex-1">
        {storageError && <p role="status" className="border-b border-cube-rule px-4 py-2 text-sm text-cube-hold">Browser storage is unavailable. Export a backup to keep your changes.</p>}
        <Suspense fallback={<p role="status" className="workspace-page text-sm text-cube-muted">Loading…</p>}>
          <Routes>
            <Route path="/learning" element={<LearningPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/statistics" element={<StatisticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/timer" element={<SolveTimer />} />
            <Route path="*" element={<AlgorithmLibrary />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  )
}

function AlgorithmLibrary() {
  const { workspace: { settings: { showLegacyPuzzles } } } = useWorkspace()
  const [params, setParams] = useSearchParams()
  const requested = params.get('puzzle')
  const puzzle = isPuzzleAvailable(requested, showLegacyPuzzles) ? requested : defaultPuzzle
  const guide = puzzles['333'].methods.some(({ id }) => id !== 'cfop' && id === params.get('method'))
  if (puzzle !== '333' || guide) return <PuzzleReference puzzle={puzzle} />
  return <CfopLibrary onPuzzle={value => setParams({ puzzle: value }, { replace: true })} />
}

function CfopLibrary({ onPuzzle }: { onPuzzle: (puzzle: import('./data/puzzles').PuzzleId) => void }) {
  const [, setParams] = useSearchParams()
  const [activeCategory, setActiveCategory] =
    useState<AlgorithmCategoryFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const { workspace: { favorites: favoriteIds }, update } = useWorkspace()
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmCase | null>(null)

  const filteredAlgorithms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const favorites = new Set(favoriteIds)

    return algorithms.filter((algorithm) => {
      const matchesCategory =
        activeCategory === 'All' ||
        activeCategory === 'Cross' ||
        algorithm.category === activeCategory
      const searchableText = [
        algorithm.name,
        algorithm.notation,
        ...(algorithm.nickname ?? []),
      ]
        .join(' ')
        .toLowerCase()
      const matchesSearch = !query || searchableText.includes(query)
      const matchesFavorites = !favoriteOnly || favorites.has(algorithm.id)

      return matchesCategory && matchesSearch && matchesFavorites
    })
  }, [activeCategory, favoriteIds, favoriteOnly, searchQuery])

  function changeCategory(category: AlgorithmCategoryFilter) {
    setActiveCategory(category)
    if (category === 'Cross') {
      setFavoriteOnly(false)
    }
  }

  function toggleFavorite(id: string) {
    update(current => ({
      ...current,
      favorites: current.favorites.includes(id)
        ? current.favorites.filter(favoriteId => favoriteId !== id)
        : [...current.favorites, id],
    }))
  }

  function clearFilters() {
    setSearchQuery('')
    setActiveCategory('All')
    setFavoriteOnly(false)
  }

  return (
    <>
      <div className="workspace-page">
        <header className="workspace-header">
          <div>
            <h1 className="workspace-title">Algorithms</h1>
            <p className="mt-1 text-sm text-cube-muted">3×3 CFOP reference</p>
          </div>
          <ReferenceSelectors puzzle="333" method="cfop" onPuzzle={onPuzzle} onMethod={method => setParams({ method }, { replace: true })} />
          <div role="search" className="w-full sm:max-w-xs">
            <AlgorithmSearch value={searchQuery} onChange={setSearchQuery} />
          </div>
        </header>

        <section aria-label="Filter algorithms">
          <AlgorithmFilters
            activeCategory={activeCategory}
            onCategoryChange={changeCategory}
            favoriteOnly={favoriteOnly}
            onFavoriteOnlyChange={setFavoriteOnly}
            favoriteCount={favoriteIds.length}
            algorithms={algorithms}
          />
        </section>

        {activeCategory === 'Cross' ? (
          <div className="mt-6">
            <CrossLearningGuide />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 py-3">
              <h2 className="text-sm font-medium text-cube-ink">
                {activeCategory === 'All'
                  ? 'All CFOP cases'
                  : `${activeCategory} cases`}
              </h2>
              <p className="text-xs text-cube-muted tabular-nums" aria-live="polite">
                {filteredAlgorithms.length}{' '}
                {filteredAlgorithms.length === 1 ? 'case' : 'cases'}
              </p>
            </div>

            {filteredAlgorithms.length > 0 ? (
              <CasePages key={[activeCategory, searchQuery, favoriteOnly].join(':')} cases={filteredAlgorithms}>{items => (
                <div className="grid gap-px border-y border-cube-rule bg-cube-rule md:grid-cols-2">
                {items.map((algorithm) => (
                  <AlgorithmCard<AlgorithmCase>
                    key={algorithm.id}
                    algorithm={algorithm}
                    favorite={favoriteIds.includes(algorithm.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={setSelectedAlgorithm}
                  />
                ))}
                </div>
              )}</CasePages>
            ) : (
              <div className="border-y border-cube-rule py-8">
                <h3 className="text-sm font-semibold">
                  No cases found
                </h3>
                <p className="mt-1 text-sm text-cube-muted">
                  Try another search, clear the favorites filter, or choose a
                  different category.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ui-button mt-4"
                >
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedAlgorithm && (
        <AlgorithmDetail
          algorithm={selectedAlgorithm}
          onClose={() => setSelectedAlgorithm(null)}
        />
      )}
    </>
  )
}

export default App
