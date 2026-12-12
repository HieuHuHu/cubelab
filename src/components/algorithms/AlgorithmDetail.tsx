import { Check, Copy, ExternalLink, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AlgorithmVisualization from './AlgorithmVisualization'
import type { ReferenceCase } from '../../types/algorithm'

type AlgorithmDetailProps = {
  algorithm: ReferenceCase
  onClose: () => void
  practiceUrl?: string
}

function AlgorithmDetail({ algorithm, onClose, practiceUrl }: AlgorithmDetailProps) {
  const [copiedNotation, setCopiedNotation] = useState<string | null>(null)
  const [copyError, setCopyError] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  function dismiss() {
    dialogRef.current?.close()
    onClose()
  }

  async function copyNotation(notation: string) {
    try {
      await navigator.clipboard.writeText(notation)
      setCopiedNotation(notation)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="algorithm-detail-title"
      onCancel={(event) => {
        event.preventDefault()
        dismiss()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss()
      }}
      className="m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] max-w-[55rem] overscroll-contain rounded-control border border-cube-control bg-cube-panel text-cube-ink backdrop:bg-black/75"
    >
      <div>
        <header className="flex items-start justify-between gap-4 border-b border-cube-rule px-5 py-4 sm:px-6">
          <div>
            <h2 id="algorithm-detail-title" className="text-xl font-semibold tracking-tight">{algorithm.name}</h2>
            {algorithm.nickname && <p className="mt-1 text-sm text-cube-muted">{algorithm.nickname.join(', ')}</p>}
          </div>
          <button type="button" aria-label="Close algorithm details" onClick={dismiss} className="ui-icon">
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <section aria-labelledby="case-state-heading">
            <h3 id="case-state-heading" className="mb-2 text-sm font-medium">Case state</h3>
            <AlgorithmVisualization algorithm={algorithm} size="detail" />
          </section>

          <div className="min-w-0">
            <section aria-labelledby="main-algorithm-heading">
              <h3 id="main-algorithm-heading" className="mb-2 text-sm font-medium">Main algorithm</h3>
              <div className="flex items-center justify-between gap-2.5 rounded-control border border-cube-rule bg-cube-recess px-3 py-2">
                <code translate="no" className="min-w-0 font-data text-sm leading-6 wrap-break-word">{algorithm.notation}</code>
                <CopyButton label="Copy main algorithm" copied={copiedNotation === algorithm.notation} onClick={() => copyNotation(algorithm.notation)} />
              </div>
            </section>

            <section className="mt-5" aria-labelledby="case-recognition-heading">
              <h3 id="case-recognition-heading" className="text-sm font-medium">Recognition</h3>
              <p className="mt-1 text-sm leading-relaxed text-cube-muted">{algorithm.recognition}</p>
              {algorithm.startingOrientation && <p className="mt-2 text-sm text-cube-muted">Start with yellow on top and white on the bottom.</p>}
              {algorithm.expectedResult && <p className="mt-2 text-sm text-cube-muted">{algorithm.expectedResult}</p>}
            </section>

            {algorithm.alternatives && algorithm.alternatives.length > 0 && (
              <section className="mt-5" aria-labelledby="alternative-algorithms-heading">
                <h3 id="alternative-algorithms-heading" className="mb-2 text-sm font-medium">Alternative algorithms</h3>
                <ul className="divide-y divide-cube-rule border-y border-cube-rule">
                  {algorithm.alternatives.map((notation, index) => (
                    <li key={notation} className="flex items-center justify-between gap-2.5 py-2">
                      <code translate="no" className="min-w-0 font-data text-[13px] leading-6 wrap-break-word">{notation}</code>
                      <CopyButton label={`Copy alternative ${index + 1}`} copied={copiedNotation === notation} onClick={() => copyNotation(notation)} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <p role="status" className={`mt-2 text-xs ${copyError ? 'text-cube-hold' : 'text-cube-muted'}`}>
              {copyError ? 'Clipboard unavailable. Check browser permissions and try again.' : copiedNotation && 'Notation copied.'}
            </p>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-cube-rule px-5 py-3 sm:px-6">
          <span className="text-xs text-cube-muted">
            {algorithm.verificationStatus === 'model-verified' ? 'Model verified' :
              algorithm.verificationStatus === 'source-verified' ? 'Listed by the reference source' : 'Unverified algorithm'}
          </span>
          <Link to={practiceUrl ?? `/learning?view=trainer&case=${encodeURIComponent(algorithm.id)}${'puzzle' in algorithm ? `&puzzle=${algorithm.puzzle}&method=${algorithm.method}` : ''}`} className="ui-button text-xs">Practice This Case</Link>
          <a href={algorithm.sourceUrl} target="_blank" rel="noreferrer" className="ui-button text-xs hover:bg-cube-hover">
            {algorithm.attribution ? `Source: ${algorithm.attribution}` : 'Source Reference'}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </footer>
      </div>
    </dialog>
  )
}

type CopyButtonProps = {
  label: string
  copied: boolean
  onClick: () => void
}

function CopyButton({ label, copied, onClick }: CopyButtonProps) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={copied ? 'Copied' : label} className="ui-icon">
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  )
}

export default AlgorithmDetail
