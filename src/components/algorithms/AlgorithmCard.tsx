import { Check, Copy, Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import AlgorithmVisualization from './AlgorithmVisualization'
import type { ReferenceCase } from '../../types/algorithm'

type AlgorithmCardProps<T extends ReferenceCase> = {
  algorithm: T
  practiceUrl: string
  favorite: boolean
  onToggleFavorite: (id: string) => void
  onSelect: (algorithm: T) => void
}

function AlgorithmCard<T extends ReferenceCase>({
  algorithm,
  practiceUrl,
  favorite,
  onToggleFavorite,
  onSelect,
}: AlgorithmCardProps<T>) {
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
    <article className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-3 bg-cube-base py-4 sm:gap-4 md:px-4">
      <AlgorithmVisualization algorithm={algorithm} />
      <div className="min-w-0">
        <div className="flex items-baseline gap-2.5">
          <h3 className="min-w-0 text-sm font-semibold wrap-anywhere">
            <button
              type="button"
              onClick={() => onSelect(algorithm)}
              aria-haspopup="dialog"
              className="text-left hover:text-cube-accent hover:underline"
            >
              {algorithm.name}
            </button>
          </h3>
          {algorithm.nickname?.[0] && <p className="truncate text-xs text-cube-muted" title={algorithm.nickname[0]}>{algorithm.nickname[0]}</p>}
        </div>
        <p className="mt-1.5 font-data text-[13px] leading-6 wrap-break-word" translate="no">
          {algorithm.notation}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-cube-muted">{algorithm.recognition}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyNotation}
            aria-label={`${copyLabel}: ${algorithm.name}`}
            className={`ui-button text-xs ${copyState === 'error' ? 'text-cube-hold' : ''}`}
          >
            {copyState === 'copied' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copyState === 'idle' ? 'Copy' : copyLabel}
          </button>
          <button
            type="button"
            onClick={() => onSelect(algorithm)}
            aria-haspopup="dialog"
            aria-label={`Details for ${algorithm.name}`}
            className="ui-button text-xs"
          >
            Details
          </button>
          {algorithm.verificationStatus !== 'unverified' && (
            <Link to={practiceUrl} className="ui-button text-xs hover:bg-cube-hover" aria-label={`Practice ${algorithm.name}`}>Practice</Link>
          )}
          <button
            type="button"
            onClick={() => onToggleFavorite(algorithm.id)}
            aria-label={`${favorite ? 'Remove from' : 'Add to'} favorites: ${algorithm.name}`}
            aria-pressed={favorite}
            title={favorite ? 'Remove from favorites' : 'Add to favorites'}
            className={`ui-icon ${favorite ? 'text-cube-accent' : 'text-cube-muted'}`}
          >
            <Heart size={15} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
        <p aria-live="polite" className="sr-only">
          {copyState === 'copied' ? 'Notation copied' : copyState === 'error' ? 'Clipboard unavailable. Check browser permissions.' : ''}
        </p>
      </div>
    </article>
  )
}

export default AlgorithmCard
