import { Search, X } from 'lucide-react'

type AlgorithmSearchProps = {
  value: string
  onChange: (value: string) => void
}

function AlgorithmSearch({ value, onChange }: AlgorithmSearchProps) {
  return (
    <div className="relative">
      <label htmlFor="algorithm-search" className="sr-only">
        Search by case name, algorithm notation, or nickname
      </label>
      <Search
        size={17}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-cube-muted"
      />
      <input
        type="search"
        id="algorithm-search"
        name="algorithm-search"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search cases or moves…"
        className="ui-field w-full appearance-none pr-10 pl-9 placeholder:text-cube-muted"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-control text-cube-muted hover:bg-cube-hover hover:text-cube-ink"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export default AlgorithmSearch
