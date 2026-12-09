export type AlgorithmCategory = 'F2L' | 'OLL' | 'PLL'

export type AlgorithmDifficulty = 'beginner' | 'intermediate' | 'advanced'

export type AlgorithmVerificationStatus = 'source-verified' | 'unverified'

export interface AlgorithmCase {
  id: string
  name: string
  category: AlgorithmCategory
  caseNumber: number | string
  nickname?: string[]
  notation: string
  visualizationSetup?: string
  alternatives?: string[]
  recognition: string
  visualization?: string
  sourceUrl: string
  difficulty?: AlgorithmDifficulty
  verificationStatus: AlgorithmVerificationStatus
}
