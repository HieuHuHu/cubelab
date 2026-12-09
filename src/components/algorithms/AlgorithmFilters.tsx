import { Heart } from 'lucide-react'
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
  const countByCategory: Record<AlgorithmCategory, number> = {
    F2L: algorithms.filter((algorithm) => algorithm.category === 'F2L').length,
    OLL: algorithms.filter((algorithm) => algorithm.category === 'OLL').length,
    PLL: algorithms.filter((algorithm) => algorithm.category === 'PLL').length,
  }

  return (
    <div className="flex flex-col gap-3 border-b border-white/[0.07] sm:flex-row sm:items-center sm:justify-between">
      <div
        role="group"
        aria-label="Algorithm categories"
        className="flex gap-1 overflow-x-auto"
      >
        {categories.map(({ id, label }) => {
          const count =
            id === 'All'
              ? algorithms.length
              : id === 'Cross'
                ? 'Guide'
                : countByCategory[id]
          const active = activeCategory === id

          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(id)}
              className={`relative -mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-400 sm:px-4 ${
                active
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-500 hover:text-slate-200'
              }`}
            >
              {label}
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] tabular-nums ${
                  active
                    ? 'bg-cyan-400/10 text-cyan-300'
                    : 'bg-white/[0.04] text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        aria-pressed={favoriteOnly}
        onClick={() => onFavoriteOnlyChange(!favoriteOnly)}
        disabled={activeCategory === 'Cross'}
        className={`mb-2 inline-flex h-8 shrink-0 items-center justify-center gap-2 self-start rounded-md border px-3 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:mb-0 sm:self-auto ${
          favoriteOnly
            ? 'border-rose-400/25 bg-rose-400/[0.08] text-rose-300'
            : 'border-white/[0.08] text-slate-500 hover:text-slate-200'
        } disabled:cursor-not-allowed disabled:opacity-40`}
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
