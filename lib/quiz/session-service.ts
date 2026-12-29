import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'

import {
  MULTIPLE_CHOICE_QUESTIONS,
  OPEN_QUESTION_BANK,
  getQuestionById,
  toPublicQuestion,
  validateQuestionBank,
} from '@/lib/questions/catalog'
import type { PublicQuestion, QuizQuestion } from '@/lib/questions/types'
import {
  buildPersonalResult,
  type ClosedAnswerInput,
  type OpenAnswerInput,
} from '@/lib/personalization/engine'
import { getGuaranteedReward } from '@/lib/rewards'

import { SESSION_COOKIE } from './cookies'
import { QUESTIONS_PER_SESSION, hashSeed, selectSessionQuestions } from './randomizer'
import type { QuizSession, SavedAnswer, SessionStage } from './session-model'
import { getSessionStore } from './session-store'
import { EMPTY_CLIENT_STATE, type ClientAnswer, type ClientQuizState } from './types'

export class ServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ServiceError'
  }
}

let bankValidated = false

function ensureBankIntegrity() {
  if (bankValidated) return
  const errors = validateQuestionBank()
  if (errors.length > 0) {
    throw new Error(`Banco de perguntas inconsistente: ${errors.join(' | ')}`)
  }
  bankValidated = true
}

// ─────────────────────────────── Criação e leitura ───────────────────────────────

export async function createSession(): Promise<QuizSession> {
  ensureBankIntegrity()

  const now = new Date().toISOString()
  const id = randomUUID()
  const seed = hashSeed(`${id}:${Date.now()}`)
  const selection = selectSessionQuestions(MULTIPLE_CHOICE_QUESTIONS, OPEN_QUESTION_BANK, seed)

  if (selection.ids.length !== QUESTIONS_PER_SESSION) {
    throw new Error('Não foi possível montar a sequência de perguntas da sessão.')
  }

  const session: QuizSession = {
    version: 1,
    id,
    createdAt: now,
    updatedAt: now,
    startedAt: now,
    seed,
    questionIds: selection.ids,
    answers: {},
    quizIndex: 0,
    wheelSpins: 0,
    stage: 'quiz',
  }

  await getSessionStore().set(session)
  return session
}

export async function readSessionCookie(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(SESSION_COOKIE)?.value
}

export async function getCurrentSession(): Promise<QuizSession | null> {
  const id = await readSessionCookie()
  if (!id) return null
  return getSessionStore().get(id)
}

function isSessionUsable(session: QuizSession): boolean {
  if (session.questionIds.length !== QUESTIONS_PER_SESSION) return false
  return session.questionIds.every((id) => Boolean(getQuestionById(id)))
}

function isFullyAnswered(session: QuizSession): boolean {
  return session.questionIds.every((id) => Boolean(session.answers[id]))
}

/** Carrega a sessão do cookie para renderizar a página. Sessões inválidas são descartadas. */
export async function loadSessionForPage(): Promise<QuizSession | null> {
  let session = await getCurrentSession()
  if (!session || !isSessionUsable(session)) return null

  // Se a visitante respondeu à última pergunta e recarregou antes de concluir, conclui agora.
  if (session.stage === 'quiz' && isFullyAnswered(session)) {
    session = await completeSession(session)
  }

  return session
}

// ─────────────────────────────── Respostas ───────────────────────────────

export interface SaveAnswerInput {
  questionId: string
  optionId?: string
  text?: string
  skipped?: boolean
  quizIndex?: number
}

function clampQuizIndex(value: unknown, fallback: number): number {
  const parsed = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : fallback
  return Math.min(Math.max(parsed, 0), QUESTIONS_PER_SESSION - 1)
}

export async function saveAnswer(session: QuizSession, input: SaveAnswerInput): Promise<QuizSession> {
  if (session.stage !== 'quiz') {
    throw new ServiceError(409, 'O quiz desta sessão já foi concluído.')
  }
  if (!input || typeof input.questionId !== 'string' || !session.questionIds.includes(input.questionId)) {
    throw new ServiceError(400, 'Pergunta não pertence a esta sessão.')
  }

  const question = getQuestionById(input.questionId)
  if (!question) throw new ServiceError(404, 'Pergunta não encontrada.')

  const now = new Date().toISOString()
  let saved: SavedAnswer

  if (question.type === 'multiple-choice') {
    const option = question.options.find((candidate) => candidate.id === input.optionId)
    if (!option) throw new ServiceError(400, 'Selecione uma das alternativas.')
    saved = { kind: 'choice', optionId: option.id, answeredAt: now }
  } else {
    const rawText = typeof input.text === 'string' ? input.text : ''
    if (rawText.length > question.maxLength) {
      throw new ServiceError(400, `A resposta deve ter no máximo ${question.maxLength} caracteres.`)
    }
    const text = rawText.trim()
    saved = {
      kind: 'open',
      text,
      skipped: Boolean(input.skipped) || text.length === 0,
      answeredAt: now,
    }
  }

  const updated: QuizSession = {
    ...session,
    answers: { ...session.answers, [question.id]: saved },
    quizIndex: clampQuizIndex(input.quizIndex, session.quizIndex),
    updatedAt: now,
  }

  await getSessionStore().set(updated)
  return updated
}

/** Atualiza apenas a posição de navegação (usado ao voltar para uma pergunta ainda sem resposta). */
export async function setQuizIndex(session: QuizSession, quizIndex: number): Promise<QuizSession> {
  if (session.stage !== 'quiz') {
    throw new ServiceError(409, 'O quiz desta sessão já foi concluído.')
  }
  if (typeof quizIndex !== 'number' || !Number.isFinite(quizIndex)) {
    throw new ServiceError(400, 'Posição inválida.')
  }

  const updated: QuizSession = {
    ...session,
    quizIndex: clampQuizIndex(quizIndex, session.quizIndex),
    updatedAt: new Date().toISOString(),
  }
  await getSessionStore().set(updated)
  return updated
}

// ─────────────────────────────── Conclusão e personalização ───────────────────────────────

export async function completeSession(session: QuizSession): Promise<QuizSession> {
  if (session.result && session.completedAt) return session

  if (!isFullyAnswered(session)) {
    throw new ServiceError(409, 'Ainda faltam respostas para concluir a sua jornada.')
  }

  const closedAnswers: ClosedAnswerInput[] = []
  const openAnswers: OpenAnswerInput[] = []

  for (const questionId of session.questionIds) {
    const question = getQuestionById(questionId)
    const answer = session.answers[questionId]
    if (!question || !answer) continue

    if (question.type === 'multiple-choice' && answer.kind === 'choice' && answer.optionId) {
      closedAnswers.push({ question, optionId: answer.optionId })
    }
    if (question.type === 'open' && answer.kind === 'open') {
      openAnswers.push({ question, text: answer.text ?? '' })
    }
  }

  const now = new Date().toISOString()
  const result = buildPersonalResult({ closedAnswers, openAnswers, seed: session.seed })

  const updated: QuizSession = {
    ...session,
    result,
    completedAt: session.completedAt ?? now,
    stage: session.stage === 'quiz' ? 'result' : session.stage,
    quizIndex: QUESTIONS_PER_SESSION - 1,
    updatedAt: now,
  }

  await getSessionStore().set(updated)
  return updated
}

// ─────────────────────────────── Roleta e oferta ───────────────────────────────

function requireCompleted(session: QuizSession) {
  if (!session.completedAt || !session.result) {
    throw new ServiceError(409, 'Conclua o quiz antes de acessar a recompensa.')
  }
}

export async function advanceToWheel(session: QuizSession): Promise<QuizSession> {
  requireCompleted(session)
  if (session.stage !== 'result') return session

  const updated: QuizSession = {
    ...session,
    stage: 'wheel' satisfies SessionStage,
    updatedAt: new Date().toISOString(),
  }
  await getSessionStore().set(updated)
  return updated
}

/** Registra um único giro e libera a recompensa garantida de forma idempotente. */
export async function spinWheel(session: QuizSession): Promise<QuizSession> {
  requireCompleted(session)

  if ((session.wheelSpins ?? 0) >= 1 && session.reward) return session
  if (session.stage !== 'wheel') {
    throw new ServiceError(409, 'A roleta não está disponível nesta etapa.')
  }

  const now = new Date().toISOString()
  const guaranteed = getGuaranteedReward()
  const updated: QuizSession = {
    ...session,
    wheelSpins: 1,
    reward: { segmentIndex: guaranteed.segmentIndex, claimedAt: now },
    stage: 'offer',
    updatedAt: now,
  }
  await getSessionStore().set(updated)
  return updated
}

export async function markCheckoutClicked(session: QuizSession): Promise<QuizSession> {
  requireCompleted(session)
  if (session.checkoutClickedAt) return session

  const updated: QuizSession = {
    ...session,
    checkoutClickedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  await getSessionStore().set(updated)
  return updated
}

// ─────────────────────────────── Serialização para o cliente ───────────────────────────────

function toPublicQuestionList(questionIds: string[]): PublicQuestion[] {
  const questions: PublicQuestion[] = []
  for (const id of questionIds) {
    const question: QuizQuestion | undefined = getQuestionById(id)
    if (question) questions.push(toPublicQuestion(question))
  }
  return questions
}

export function toClientState(session: QuizSession | null): ClientQuizState {
  if (!session || !isSessionUsable(session)) return EMPTY_CLIENT_STATE

  const answers: Record<string, ClientAnswer> = {}
  for (const [questionId, answer] of Object.entries(session.answers)) {
    answers[questionId] =
      answer.kind === 'choice'
        ? { kind: 'choice', optionId: answer.optionId }
        : { kind: 'open', text: answer.text ?? '', skipped: answer.skipped }
  }

  return {
    stage: session.stage,
    quizIndex: session.quizIndex,
    wheelSpins: session.wheelSpins ?? 0,
    questions: toPublicQuestionList(session.questionIds),
    answers,
    result: session.result ?? null,
    reward: session.reward
      ? { segmentIndex: session.reward.segmentIndex, claimedAt: session.reward.claimedAt }
      : null,
  }
}
