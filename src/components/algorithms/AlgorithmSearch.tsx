import { Search, X } from 'lucide-react'

type AlgorithmSearchProps = {
  value: string
  onChange: (value: string) => void
}

function AlgorithmSearch({ value, onChange }: AlgorithmSearchProps) {
  return (
    <label className="relative block">
      <span className="sr-only">
        Search by case name, algorithm notation, or nickname
      </span>
      <Search
        size={17}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search cases, moves or nicknames..."
        className="h-10 w-full appearance-none rounded-md border border-white/[0.09] bg-[#10141a] pl-10 pr-10 text-sm text-slate-100 outline-none placeholder:text-slate-600 transition-colors focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/10"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          <X size={14} aria-hidden="true" />
        </button>
      )}
    </label>
  )
}

export default AlgorithmSearch
