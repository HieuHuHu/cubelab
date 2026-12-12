import type { PuzzleId } from '../data/puzzles'
import type { AdditionalCaseId } from '../data/algorithms/caseIds'

export type AlgorithmCategory = 'F2L' | 'OLL' | 'PLL'

export type AlgorithmDifficulty = 'beginner' | 'intermediate' | 'advanced'

export type AlgorithmVerificationStatus = 'model-verified' | 'source-verified' | 'unverified'

export interface AlgorithmCase {
  id: string
  name: string
  category: AlgorithmCategory
  caseNumber: number | string
  nickname?: string[]
  notation: string
  visualizationSetup?: string
  startingOrientation?: string
  expectedResult?: string
  alternatives?: string[]
  recognition: string
  visualization?: string
  sourceUrl: string
  attribution?: string
  difficulty?: AlgorithmDifficulty
  verificationStatus: AlgorithmVerificationStatus
}

export interface PuzzleCase extends Omit<AlgorithmCase, 'category' | 'id'> {
  id: AdditionalCaseId
  puzzle: Exclude<PuzzleId, '333'>
  method: string
  category: string
}

export type ReferenceCase = AlgorithmCase | PuzzleCase
