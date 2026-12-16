import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'

const pageSize = 24

export default function CasePages<T>({ cases, children }: { cases: readonly T[]; children: (items: T[]) => ReactNode }) {
  const [params, setParams] = useSearchParams()
  const requestedPage = Number(params.get('page'))
  const totalPages = Math.max(1, Math.ceil(cases.length / pageSize))
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, totalPages) : 1
  const start = (page - 1) * pageSize
  function setPage(value: number) {
    const next = new URLSearchParams(params)
    if (value === 1) next.delete('page')
    else next.set('page', String(value))
    setParams(next, { replace: true })
  }
  return (
    <>
      {totalPages > 1 && (
        <nav aria-label="Case pages" className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="text-cube-muted tabular-nums" aria-live="polite">{start + 1}–{Math.min(start + pageSize, cases.length)} of {cases.length}</p>
          <div className="flex gap-2">
            <button type="button" className="ui-button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            <button type="button" className="ui-button" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </nav>
      )}
      {children(cases.slice(start, start + pageSize))}
    </>
  )
}
