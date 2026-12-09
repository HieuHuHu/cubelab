import { useEffect, useMemo, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import AlgorithmCard from './components/algorithms/AlgorithmCard'
import AlgorithmDetail from './components/algorithms/AlgorithmDetail'
import AlgorithmFilters, {
  type AlgorithmCategoryFilter,
} from './components/algorithms/AlgorithmFilters'
import AlgorithmSearch from './components/algorithms/AlgorithmSearch'
import CrossLearningGuide from './components/algorithms/CrossLearningGuide'
import Sidebar from './components/layout/Sidebar'
import SolveTimer from './components/timer/SolveTimer'
import { algorithms } from './data/algorithms'
import type { AlgorithmCase } from './types/algorithm'

const favoritesStorageKey = 'cubelab:algorithm-favorites'

function readFavoriteIds() {
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(favoritesStorageKey) ?? '[]',
    )
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : []
  } catch {
    return []
  }
}

function App() {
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
        <Routes>
          <Route path="/timer" element={<SolveTimer />} />
          <Route path="*" element={<AlgorithmLibrary />} />
        </Routes>
      </main>
    </div>
  )
}

function AlgorithmLibrary() {
  const [activeCategory, setActiveCategory] =
    useState<AlgorithmCategoryFilter>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds)
  const [selectedAlgorithm, setSelectedAlgorithm] =
    useState<AlgorithmCase | null>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(
        favoritesStorageKey,
        JSON.stringify(favoriteIds),
      )
    } catch {
      // Keep favorites usable for the current visit when storage is blocked.
    }
  }, [favoriteIds])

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
    setFavoriteIds((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id],
    )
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
              <div className="grid gap-px border-y border-cube-rule bg-cube-rule md:grid-cols-2">
                {filteredAlgorithms.map((algorithm) => (
                  <AlgorithmCard
                    key={algorithm.id}
                    algorithm={algorithm}
                    favorite={favoriteIds.includes(algorithm.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={setSelectedAlgorithm}
                  />
                ))}
              </div>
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
