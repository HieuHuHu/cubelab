// Keep collection filters in the hash so a drill survives refresh and browser Back.
// Destinations are local routes, never a URL supplied by the query string.
export function caseListUrl(params: URLSearchParams, library = false) {
  const list = new URLSearchParams(params)
  for (const key of ['view', 'case', 'from', 'pool']) list.delete(key)
  return (library ? '/' : '/learning') + (list.size ? '?' + list : '')
}

export function drillUrl(params: URLSearchParams, id: string, from: 'algorithms' | 'learning') {
  const drill = new URLSearchParams(params)
  drill.delete('pool')
  drill.set('view', 'trainer')
  drill.set('case', id)
  drill.set('from', from)
  return '/learning?' + drill
}

export function caseFilters(params: URLSearchParams, changes: Record<string, string>) {
  const next = new URLSearchParams(params)
  next.delete('page')
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value)
    else next.delete(key)
  }
  return next
}
