// Verified starting U adjustments from the canonical CFOP diagram.
// null keeps a known non-matching variant out of that view.
export const cfopAlternativeAuf: Record<string, readonly (string | null)[]> = {
  'pll-aa': [null, ''],
  'pll-ab': [null, ''],
  'pll-t': [null, ''],
  'pll-ub': ['', 'U2'],
}
