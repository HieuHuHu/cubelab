import type { Workspace } from '../../data/workspace'
import type { ReferenceCase } from '../../types/algorithm'

export const poolLabels = {
  all: 'All Cases',
  selected: 'Selected Cases',
  favorites: 'Favorites',
  unlearned: 'Not Learned',
  review: 'Needs Review',
  verified: 'Model-Verified Cases',
}

export type Pool = keyof typeof poolLabels

export function practicePool(
  collection: ReferenceCase[],
  categories: string[],
  source: Pool,
  selected: string[],
  { favorites, learning }: Pick<Workspace, 'favorites' | 'learning'>,
) {
  return collection.filter(algorithm => {
    if (algorithm.verificationStatus === 'unverified' || !categories.includes(algorithm.category)) return false
    const status = learning[algorithm.id] ?? 'not-learned'
    switch (source) {
      case 'all': return true
      case 'verified': return algorithm.verificationStatus === 'model-verified'
      case 'unlearned': return status === 'not-learned'
      case 'review': return status === 'learning'
      case 'favorites': return favorites.includes(algorithm.id)
      case 'selected': return selected.includes(algorithm.id)
    }
  })
}
