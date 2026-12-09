import { Check, Copy, ExternalLink, X } from 'lucide-react'
import { useState, type KeyboardEvent } from 'react'
import AlgorithmVisualization from './AlgorithmVisualization'
import type { AlgorithmCase } from '../../types/algorithm'

type AlgorithmDetailProps = {
  algorithm: AlgorithmCase
  onClose: () => void
}

function AlgorithmDetail({ algorithm, onClose }: AlgorithmDetailProps) {
  const [copiedNotation, setCopiedNotation] = useState<string | null>(null)
  const [copyError, setCopyError] = useState(false)

  async function copyNotation(notation: string) {
    try {
      await navigator.clipboard.writeText(notation)
      setCopiedNotation(notation)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="algorithm-detail-title"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-xl border border-white/10 bg-[#10141a] p-5 shadow-2xl sm:rounded-xl sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-400">
              {algorithm.category} case
            </p>
            <h2
              id="algorithm-detail-title"
              className="mt-2 text-xl font-semibold text-white"
            >
              {algorithm.name}
            </h2>
            {algorithm.nickname && (
              <p className="mt-1 text-sm text-slate-500">
                {algorithm.nickname.join(' · ')}
              </p>
            )}
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close algorithm details"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-slate-500 transition-colors hover:bg-white/[0.06] hover:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Case state
          </h3>
          <div className="mt-2 flex flex-col items-center rounded-md border border-white/[0.07] bg-[#0b0e12] p-4">
            <AlgorithmVisualization algorithm={algorithm} size="detail" />
          </div>
        </section>

        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Main algorithm
          </h3>
          <div className="mt-2 flex items-start justify-between gap-3 rounded-md border border-white/[0.07] bg-[#0b0e12] p-4">
            <code className="min-w-0 break-words font-mono text-sm leading-7 text-slate-200">
              {algorithm.notation}
            </code>
            <CopyButton
              label="Copy main algorithm"
              copied={copiedNotation === algorithm.notation}
              onClick={() => copyNotation(algorithm.notation)}
            />
          </div>
        </section>

        <section className="mt-6">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
            Recognition
          </h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">
            {algorithm.recognition}
          </p>
        </section>

        {algorithm.alternatives && algorithm.alternatives.length > 0 && (
          <section className="mt-6">
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Alternative algorithms
            </h3>
            <ul className="mt-2 space-y-2">
              {algorithm.alternatives.map((notation, index) => (
                <li
                  key={notation}
                  className="flex items-start justify-between gap-3 rounded-md border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <code className="min-w-0 break-words font-mono text-xs leading-6 text-slate-300">
                    {notation}
                  </code>
                  <CopyButton
                    label={`Copy alternative ${index + 1}`}
                    copied={copiedNotation === notation}
                    onClick={() => copyNotation(notation)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {copyError && (
          <p role="status" className="mt-4 text-sm text-rose-300">
            Clipboard access is unavailable. Check your browser permissions and
            try again.
          </p>
        )}
        {copiedNotation && !copyError && (
          <p role="status" className="mt-4 text-sm text-emerald-300">
            Notation copied to clipboard.
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <span
            className={`text-xs ${
              algorithm.verificationStatus === 'source-verified'
                ? 'text-emerald-300'
                : 'text-amber-300'
            }`}
          >
            {algorithm.verificationStatus === 'source-verified'
              ? 'Algorithm listed by reference source'
              : 'Algorithm is unverified'}
          </span>
          <a
            href={algorithm.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
          >
            Source reference
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  )
}

type CopyButtonProps = {
  label: string
  copied: boolean
  onClick: () => void
}

function CopyButton({ label, copied, onClick }: CopyButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={copied ? `Copied: ${label}` : label}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-white/[0.08] text-slate-400 transition-colors hover:border-cyan-400/30 hover:text-cyan-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
    >
      {copied ? (
        <Check size={14} aria-hidden="true" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
    </button>
  )
}

export default AlgorithmDetail
