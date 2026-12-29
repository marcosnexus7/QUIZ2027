import { MULTIPLE_CHOICE_A } from './multiple-choice-a'
import { MULTIPLE_CHOICE_B } from './multiple-choice-b'
import { OPEN_QUESTIONS } from './open'
import {
  CATEGORY_IDS,
  CATEGORY_LABELS,
  CLOSED_INTENT_ORDER,
  THEME_TAGS,
  type CategoryId,
  type MultipleChoiceQuestion,
  type OpenQuestion,
  type PublicQuestion,
  type QuizQuestion,
} from './types'

/** Banco fechado: 12 categorias x 6 perguntas = 72 perguntas de múltipla escolha. */
export const MULTIPLE_CHOICE_QUESTIONS: MultipleChoiceQuestion[] = [
  ...MULTIPLE_CHOICE_A,
  ...MULTIPLE_CHOICE_B,
]

/** Banco aberto: 32 perguntas dissertativas. */
export const OPEN_QUESTION_BANK: OpenQuestion[] = OPEN_QUESTIONS

/** Banco completo (104 perguntas). Novas perguntas podem ser adicionadas aos arquivos de origem livremente. */
export const ALL_QUESTIONS: QuizQuestion[] = [...MULTIPLE_CHOICE_QUESTIONS, ...OPEN_QUESTION_BANK]

const QUESTIONS_BY_ID = new Map<string, QuizQuestion>(ALL_QUESTIONS.map((question) => [question.id, question]))

export function getQuestionById(id: string): QuizQuestion | undefined {
  return QUESTIONS_BY_ID.get(id)
}

export function toPublicQuestion(question: QuizQuestion): PublicQuestion {
  const base: PublicQuestion = {
    id: question.id,
    type: question.type,
    category: question.category,
    categoryLabel: CATEGORY_LABELS[question.category],
    text: question.text,
  }

  if (question.type === 'multiple-choice') {
    return {
      ...base,
      options: question.options.map(({ id, label }) => ({ id, label })),
    }
  }

  return { ...base, placeholder: question.placeholder, maxLength: question.maxLength }
}

/** Confere a integridade do banco. Retorna a lista de problemas encontrados (vazia quando está tudo certo). */
export function validateQuestionBank(): string[] {
  const errors: string[] = []
  const validTags = new Set<string>(THEME_TAGS)
  const validCategories = new Set<string>(CATEGORY_IDS)
  const validIntents = new Set<string>(CLOSED_INTENT_ORDER)
  const ids = new Set<string>()
  const clusters = new Set<string>()

  if (ALL_QUESTIONS.length < 100) errors.push(`Banco com ${ALL_QUESTIONS.length} perguntas; o mínimo é 100.`)
  if (OPEN_QUESTION_BANK.length < 30) errors.push(`Apenas ${OPEN_QUESTION_BANK.length} perguntas abertas; o mínimo é 30.`)

  for (const question of ALL_QUESTIONS) {
    if (ids.has(question.id)) errors.push(`ID duplicado: ${question.id}`)
    ids.add(question.id)

    if (clusters.has(question.cluster)) errors.push(`Cluster duplicado: ${question.cluster} (${question.id})`)
    clusters.add(question.cluster)

    if (!validCategories.has(question.category)) errors.push(`Categoria inválida em ${question.id}: ${question.category}`)
    if (!Number.isFinite(question.weight) || question.weight < 1 || question.weight > 3) {
      errors.push(`Peso inválido em ${question.id}: ${question.weight}`)
    }
    for (const tag of question.tags) {
      if (!validTags.has(tag)) errors.push(`Tag inválida em ${question.id}: ${tag}`)
    }
    if (question.type === 'multiple-choice') {
      if (!validIntents.has(question.intent)) errors.push(`Intenção inválida em ${question.id}: ${question.intent}`)
      if (question.options.length < 4 || question.options.length > 6) {
        errors.push(`Pergunta ${question.id} deve ter de 4 a 6 alternativas.`)
      }
      const optionIds = new Set<string>()
      for (const option of question.options) {
        if (optionIds.has(option.id)) errors.push(`Alternativa duplicada em ${question.id}: ${option.id}`)
        optionIds.add(option.id)
        if (!option.label.trim()) errors.push(`Alternativa vazia em ${question.id}`)
        for (const tag of option.tags) {
          if (!validTags.has(tag)) errors.push(`Tag inválida na alternativa ${option.id}: ${tag}`)
        }
      }
    } else {
      if (question.maxLength !== 500) errors.push(`Pergunta aberta ${question.id} deve ter maxLength 500.`)
      if (!question.placeholder.trim()) errors.push(`Placeholder vazio em ${question.id}`)
    }
  }

  for (const category of CATEGORY_IDS) {
    const closedInCategory = MULTIPLE_CHOICE_QUESTIONS.filter((question) => question.category === category)
    if (closedInCategory.length === 0) errors.push(`Categoria sem perguntas fechadas: ${category}`)
    const intents = new Set(closedInCategory.map((question) => question.intent))
    for (const intent of CLOSED_INTENT_ORDER) {
      if (!intents.has(intent)) errors.push(`Categoria ${category} sem pergunta de intenção "${intent}".`)
    }
  }

  const openCategories = new Set<CategoryId>(OPEN_QUESTION_BANK.map((question) => question.category))
  for (const category of CATEGORY_IDS) {
    if (!openCategories.has(category)) errors.push(`Categoria sem pergunta aberta: ${category}`)
  }

  return errors
}
