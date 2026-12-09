import { Check, Copy, Heart } from 'lucide-react'
import { useState } from 'react'
import AlgorithmVisualization from './AlgorithmVisualization'
import type { AlgorithmCase } from '../../types/algorithm'

type AlgorithmCardProps = {
  algorithm: AlgorithmCase
  favorite: boolean
  onToggleFavorite: (id: string) => void
  onSelect: (algorithm: AlgorithmCase) => void
}

const categoryStyles: Record<AlgorithmCase['category'], string> = {
  F2L: 'border-blue-400/20 bg-blue-400/[0.08] text-blue-300',
  OLL: 'border-amber-400/20 bg-amber-400/[0.08] text-amber-300',
  PLL: 'border-violet-400/20 bg-violet-400/[0.08] text-violet-300',
}

function AlgorithmCard({
  algorithm,
  favorite,
  onToggleFavorite,
  onSelect,
}: AlgorithmCardProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle')

  async function copyNotation() {
    try {
      await navigator.clipboard.writeText(algorithm.notation)
      setCopyState('copied')
      window.setTimeout(() => setCopyState('idle'), 1800)
    } catch {
      setCopyState('error')
    }
  }

  const copyLabel =
    copyState === 'copied'
      ? 'Copied'
      : copyState === 'error'
        ? 'Copy failed'
        : 'Copy algorithm'

  return (
    <article className="group min-w-0 rounded-lg border border-white/[0.08] bg-[#10141a] p-4 transition-colors hover:border-white/[0.14] sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${categoryStyles[algorithm.category]}`}
          >
            {algorithm.category}
          </span>
          <h3 className="mt-2 truncate text-[15px] font-semibold text-slate-100">
            <button
              type="button"
              onClick={() => onSelect(algorithm)}
              aria-haspopup="dialog"
              className="text-left transition-colors hover:text-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              {algorithm.name}
            </button>
          </h3>
          {algorithm.nickname?.[0] && (
            <p className="mt-0.5 text-xs text-slate-500">
              {algorithm.nickname[0]}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onToggleFavorite(algorithm.id)}
          aria-label={`${favorite ? 'Remove from' : 'Add to'} favorites: ${algorithm.name}`}
          aria-pressed={favorite}
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400 ${
            favorite
              ? 'text-rose-300 hover:bg-rose-400/[0.08]'
              : 'text-slate-600 hover:bg-white/[0.05] hover:text-slate-300'
          }`}
        >
          <Heart
            size={16}
            strokeWidth={1.8}
            fill={favorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="mt-4 flex min-h-[92px] items-center justify-between gap-3 rounded-md border border-white/[0.05] bg-[#0b0e12] px-3 py-2">
        <p className="min-w-0 break-words font-mono text-[13px] leading-6 tracking-wide text-slate-300">
          {algorithm.notation}
        </p>
        <AlgorithmVisualization algorithm={algorithm} />
      </div>

      <p className="mt-3 min-h-10 text-xs leading-5 text-slate-500">
        {algorithm.recognition}
      </p>

      <div className="mt-3 flex min-h-8 items-center justify-between gap-2">
        <p
          aria-live="polite"
          className={`text-xs ${
            copyState === 'error' ? 'text-rose-300' : 'text-slate-500'
          }`}
        >
          {copyState === 'copied'
            ? 'Notation copied'
            : copyState === 'error'
              ? 'Clipboard unavailable'
              : 'Source-checked'}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSelect(algorithm)}
            className="h-8 rounded-md px-2 text-xs font-medium text-slate-500 transition-colors hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            Details
          </button>
          <button
            type="button"
            onClick={copyNotation}
            aria-label={`${copyLabel}: ${algorithm.name}`}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
              copyState === 'copied'
                ? 'border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300'
                : copyState === 'error'
                  ? 'border-rose-400/20 bg-rose-400/[0.08] text-rose-300'
                  : 'border-white/[0.09] text-slate-400 hover:border-cyan-400/30 hover:text-cyan-300'
            }`}
          >
            {copyState === 'copied' ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            {copyLabel}
          </button>
        </div>
      </div>
    </article>
  )
}

export default AlgorithmCard
