import { Heart } from 'lucide-react'
import { algorithmCounts } from '../../data/algorithms'
import type { AlgorithmCategory, AlgorithmCase } from '../../types/algorithm'

export type AlgorithmCategoryFilter = 'All' | 'Cross' | AlgorithmCategory

type AlgorithmFiltersProps = {
  activeCategory: AlgorithmCategoryFilter
  onCategoryChange: (category: AlgorithmCategoryFilter) => void
  favoriteOnly: boolean
  onFavoriteOnlyChange: (favoriteOnly: boolean) => void
  favoriteCount: number
  algorithms: AlgorithmCase[]
}

const categories: { id: AlgorithmCategoryFilter; label: string }[] = [
  { id: 'All', label: 'All cases' },
  { id: 'Cross', label: 'Cross' },
  { id: 'F2L', label: 'F2L' },
  { id: 'OLL', label: 'OLL' },
  { id: 'PLL', label: 'PLL' },
]

function AlgorithmFilters({
  activeCategory,
  onCategoryChange,
  favoriteOnly,
  onFavoriteOnlyChange,
  favoriteCount,
  algorithms,
}: AlgorithmFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-cube-rule pb-1">
      <div
        role="group"
        aria-label="Algorithm categories"
        className="flex min-w-0 flex-wrap items-center gap-1"
      >
        {categories.map(({ id, label }) => {
          const count =
            id === 'All'
              ? algorithms.length
              : id === 'Cross'
                ? null
                : algorithmCounts[id]
          const active = activeCategory === id

          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(id)}
              className={`flex min-h-9 items-center gap-2 border-b-2 px-2.5 text-sm font-medium ${
                active
                  ? 'border-cube-accent text-cube-ink'
                  : 'border-transparent text-cube-muted hover:bg-cube-panel hover:text-cube-ink'
              }`}
            >
              {label}
              {count !== null && <span className="text-xs text-cube-muted tabular-nums">{count}</span>}
            </button>
          )
        })}
      </div>

      <button
        type="button"
        aria-pressed={favoriteOnly}
        onClick={() => onFavoriteOnlyChange(!favoriteOnly)}
        disabled={activeCategory === 'Cross'}
        className={`ui-button mb-1 ${favoriteOnly ? 'border-cube-accent text-cube-accent' : ''}`}
      >
        <Heart
          size={14}
          fill={favoriteOnly ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
        Favorites
        <span className="text-[10px] tabular-nums">{favoriteCount}</span>
      </button>
    </div>
  )
}

export default AlgorithmFilters
