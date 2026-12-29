import type { PersonalResult } from '@/lib/personalization/types'

export type SessionStage = 'quiz' | 'result' | 'wheel' | 'offer'

export interface SavedAnswer {
  kind: 'choice' | 'open'
  optionId?: string
  /** Resposta aberta (privada): nunca vai para URLs, logs ou analytics. */
  text?: string
  skipped?: boolean
  answeredAt: string
}

export interface RewardRecord {
  segmentIndex: number
  claimedAt: string
}

export interface QuizSession {
  version: 1
  id: string
  createdAt: string
  updatedAt: string
  startedAt: string
  /** Seed determinística da sessão: define a seleção de perguntas e as variações do resultado. */
  seed: number
  /** IDs das 5 perguntas na ordem de apresentação (3 fechadas + 2 abertas). */
  questionIds: string[]
  answers: Record<string, SavedAnswer>
  /** Índice da pergunta atual, preservado entre recarregamentos. */
  quizIndex: number
  /** Tentativas da roleta já registradas no servidor. */
  wheelSpins: number
  stage: SessionStage
  completedAt?: string
  result?: PersonalResult
  reward?: RewardRecord
  checkoutClickedAt?: string
}
