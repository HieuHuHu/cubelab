import type { LearningState } from '../../data/workspace'
import type { AlgorithmCategory } from '../../types/algorithm'

export const caseCategories: AlgorithmCategory[] = ['F2L', 'OLL', 'PLL']

export const learningLabels: Record<LearningState, string> = {
  'not-learned': 'Not Learned',
  learning: 'Learning',
  mastered: 'Mastered',
}
