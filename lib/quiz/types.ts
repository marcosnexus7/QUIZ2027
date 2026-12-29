import type { PublicQuestion } from '@/lib/questions/types'
import type { PersonalResult } from '@/lib/personalization/types'

export type ClientStage = 'welcome' | 'quiz' | 'result' | 'wheel' | 'offer'

export interface ClientAnswer {
  kind: 'choice' | 'open'
  optionId?: string
  text?: string
  skipped?: boolean
}

export interface ClientReward {
  segmentIndex: number
  claimedAt: string
}

/** Estado enviado do servidor para o cliente a cada carregamento de página. */
export interface ClientQuizState {
  stage: ClientStage
  quizIndex: number
  wheelSpins: number
  questions: PublicQuestion[]
  answers: Record<string, ClientAnswer>
  result: PersonalResult | null
  reward: ClientReward | null
}

export const EMPTY_CLIENT_STATE: ClientQuizState = {
  stage: 'welcome',
  quizIndex: 0,
  wheelSpins: 0,
  questions: [],
  answers: {},
  result: null,
  reward: null,
}
