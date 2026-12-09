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
import { algorithmCounts, algorithms } from './data/algorithms'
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
    <div className="min-h-screen bg-[#0b0e12] text-slate-100 lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1">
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
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-10">
        <div className="flex h-14 items-center border-b border-white/[0.07] text-xs font-medium tracking-[0.12em] text-slate-500">
          <span>LIBRARY</span>
          <span className="mx-3 text-slate-700">/</span>
          <span className="text-slate-300">3×3 CFOP</span>
        </div>

        <header className="flex flex-col gap-6 pb-7 pt-9 sm:flex-row sm:items-end sm:justify-between sm:pt-12">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-400">
              3x3 CFOP reference
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-[2.15rem]">
              3x3 Algorithms
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              A complete CFOP reference, with a guide for Cross and source
              references for every algorithm case.
            </p>
          </div>
          <div className="w-full sm:max-w-sm">
            <AlgorithmSearch value={searchQuery} onChange={setSearchQuery} />
          </div>
        </header>

        <section
          aria-label="CFOP library summary"
          className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <SummaryItem label="CFOP cases" value={algorithms.length.toString()} />
          <SummaryItem
            label="F2L / OLL / PLL"
            value={`${algorithmCounts.F2L} / ${algorithmCounts.OLL} / ${algorithmCounts.PLL}`}
          />
          <SummaryItem
            label="Source-checked algorithms"
            value={algorithms
              .filter(
                (algorithm) =>
                  algorithm.verificationStatus === 'source-verified',
              )
              .length.toString()}
          />
        </section>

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
            <div className="mb-4 mt-6 flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-300">
                {activeCategory === 'All'
                  ? 'All CFOP cases'
                  : `${activeCategory} cases`}
              </h2>
              <p className="text-xs text-slate-500" aria-live="polite">
                {filteredAlgorithms.length}{' '}
                {filteredAlgorithms.length === 1 ? 'case' : 'cases'}
              </p>
            </div>

            {filteredAlgorithms.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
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
              <div className="rounded-lg border border-dashed border-white/10 bg-[#10141a] px-6 py-14 text-center">
                <div className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-500">
                  <span aria-hidden="true" className="font-mono text-lg">
                    ∅
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-slate-200">
                  No cases found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another search, clear the favorites filter, or choose a
                  different category.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 text-sm font-medium text-cyan-400 transition-colors hover:text-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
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

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-[76px] items-center justify-between rounded-lg border border-white/[0.07] bg-[#10141a] px-4 py-3">
      <span className="text-xs font-medium text-slate-500 sm:text-sm">
        {label}
      </span>
      <span className="text-base font-semibold tabular-nums text-slate-100">
        {value}
      </span>
    </div>
  )
}

export default App
