import {
  CATEGORY_IDS,
  CLOSED_INTENT_ORDER,
  type CategoryId,
  type ClosedIntent,
  type MultipleChoiceQuestion,
  type OpenIntent,
  type OpenQuestion,
} from '@/lib/questions/types'

export const CLOSED_PER_SESSION = 3
export const OPEN_PER_SESSION = 2
export const QUESTIONS_PER_SESSION = CLOSED_PER_SESSION + OPEN_PER_SESSION

/** Gerador pseudoaleatório determinístico (mulberry32): mesma seed, mesma sequência. */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0

  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Transforma qualquer texto (ex.: ID da sessão) em uma seed de 32 bits bem distribuída. */
export function hashSeed(input: string): number {
  let hash = 2166136261 >>> 0
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  hash ^= hash >>> 16
  return hash >>> 0
}

/** Embaralha uma cópia da lista com Fisher-Yates usando o gerador informado. */
export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1))
    ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
  }
  return result
}

/**
 * Padrões de intercalação das 2 perguntas abertas entre as 3 fechadas.
 * Todos começam com fechadas e terminam com uma pergunta aberta para fechar a reflexão.
 */
const OPEN_SLOT_ARCS: ReadonlyArray<ReadonlyArray<'closed' | 'open'>> = [
  ['closed', 'open', 'closed', 'closed', 'open'],
  ['closed', 'closed', 'open', 'closed', 'open'],
  ['closed', 'closed', 'closed', 'open', 'open'],
]

function pickClosedQuestions(
  bank: readonly MultipleChoiceQuestion[],
  rng: () => number,
): MultipleChoiceQuestion[] {
  const categories = shuffle(CATEGORY_IDS, rng)
  const picked: MultipleChoiceQuestion[] = []
  const usedIntents = new Set<ClosedIntent>()
  const usedClusters = new Set<string>()

  for (const category of categories) {
    if (picked.length >= CLOSED_PER_SESSION) break

    const available = bank.filter(
      (question) => question.category === category && !usedClusters.has(question.cluster),
    )
    if (available.length === 0) continue

    const freshIntent = shuffle(
      available.filter((question) => !usedIntents.has(question.intent)),
      rng,
    )
    const candidate = freshIntent[0] ?? shuffle(available, rng)[0]

    picked.push(candidate)
    usedIntents.add(candidate.intent)
    usedClusters.add(candidate.cluster)
  }

  // Arco emocional: onde estou → o que mais importa → o que desejo → o que me trava → como quero terminar.
  return picked.sort(
    (a, b) => CLOSED_INTENT_ORDER.indexOf(a.intent) - CLOSED_INTENT_ORDER.indexOf(b.intent),
  )
}

function pickOpenQuestions(
  bank: readonly OpenQuestion[],
  rng: () => number,
  closedCategories: ReadonlySet<CategoryId>,
  closedClusters: ReadonlySet<string>,
): OpenQuestion[] {
  const usedCategories = new Set<CategoryId>()
  const usedClusters = new Set<string>(closedClusters)
  const usedIds = new Set<string>()
  const picked: OpenQuestion[] = []

  // 1ª aberta: sonho ou sentido; 2ª: obstáculo para avançar.
  const firstIntent: OpenIntent = rng() < 0.5 ? 'dream' : 'meaning'
  const slotIntents: OpenIntent[] = [firstIntent, 'obstacle']

  for (const intent of slotIntents) {
    const isAvailable = (question: OpenQuestion) =>
      !usedIds.has(question.id) &&
      !usedClusters.has(question.cluster) &&
      !usedCategories.has(question.category)

    const sameIntent = bank.filter((question) => question.intent === intent && isAvailable(question))

    // Preferência: categoria que ainda não apareceu nas fechadas (complementa o tema).
    const complementary = sameIntent.filter((question) => !closedCategories.has(question.category))

    const pool =
      complementary.length > 0
        ? complementary
        : sameIntent.length > 0
          ? sameIntent
          : bank.filter(
              (question) => isAvailable(question) && !closedCategories.has(question.category),
            ).length > 0
            ? bank.filter(isAvailable)
            : bank.filter((question) => !usedIds.has(question.id))

    const choice = shuffle(pool, rng)[0]
    if (!choice) continue

    picked.push(choice)
    usedIds.add(choice.id)
    usedClusters.add(choice.cluster)
    usedCategories.add(choice.category)
  }

  return picked
}

export interface SelectedQuestionSet {
  /** Sequência completa de 5 IDs (3 fechadas + 2 abertas) na ordem de apresentação. */
  ids: string[]
  closedIds: string[]
  openIds: string[]
}

/**
 * Motor de randomização: escolhe 3 fechadas (categorias distintas, intenções distintas) e
 * 2 abertas complementares, com categorias/clusters exclusivos, e monta o arco de apresentação.
 * É determinístico para a mesma seed — a sessão persiste a seleção, então recarregar a página
 * mantém exatamente as mesmas perguntas.
 */
export function selectSessionQuestions(
  closedBank: readonly MultipleChoiceQuestion[],
  openBank: readonly OpenQuestion[],
  seed: number,
): SelectedQuestionSet {
  const rng = createSeededRandom(seed)

  const closed = pickClosedQuestions(closedBank, rng)
  const open = pickOpenQuestions(
    openBank,
    rng,
    new Set(closed.map((question) => question.category)),
    new Set(closed.map((question) => question.cluster)),
  )

  // Nunca deve faltar pergunta: se o banco for reduzido no futuro, completa com qualquer sobra.
  const usedIds = new Set([...closed.map((question) => question.id), ...open.map((question) => question.id)])
  while (closed.length < CLOSED_PER_SESSION) {
    const extra = closedBank.find((question) => !usedIds.has(question.id))
    if (!extra) throw new Error('Banco de perguntas fechadas insuficiente.')
    closed.push(extra)
    usedIds.add(extra.id)
  }
  while (open.length < OPEN_PER_SESSION) {
    const extra = openBank.find((question) => !usedIds.has(question.id))
    if (!extra) throw new Error('Banco de perguntas abertas insuficiente.')
    open.push(extra)
    usedIds.add(extra.id)
  }

  const arc = OPEN_SLOT_ARCS[Math.floor(rng() * OPEN_SLOT_ARCS.length)]
  const ids: string[] = []
  let closedIndex = 0
  let openIndex = 0

  for (const slot of arc) {
    if (slot === 'closed') {
      ids.push(closed[closedIndex].id)
      closedIndex += 1
    } else {
      ids.push(open[openIndex].id)
      openIndex += 1
    }
  }

  return {
    ids,
    closedIds: closed.map((question) => question.id),
    openIds: open.map((question) => question.id),
  }
}
