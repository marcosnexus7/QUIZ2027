import {
  BARRIER_TAGS,
  THEME_TAGS,
  type BarrierTag,
  type MultipleChoiceQuestion,
  type OpenQuestion,
  type ThemeTag,
} from '@/lib/questions/types'
import { createSeededRandom } from '@/lib/quiz/randomizer'

import { analyzeOpenText, extractEchoQuote } from './open-text'
import {
  FALLBACK_PROFILE,
  PROFILES,
  getProfilePrimaryTag,
  type PersonalityProfile,
} from './profiles'
import { THEME_COPY } from './themes'
import type { FocusArea, PersonalResult } from './types'

export interface ClosedAnswerInput {
  question: MultipleChoiceQuestion
  optionId: string
}

export interface OpenAnswerInput {
  question: OpenQuestion
  text: string
}

export interface PersonalizationInput {
  closedAnswers: ClosedAnswerInput[]
  openAnswers: OpenAnswerInput[]
  /** Seed da sessão: garante que a mesma sessão gere sempre o mesmo resultado. */
  seed: number
}

const BARRIER_SET = new Set<string>(BARRIER_TAGS)

const BARRIER_LINES: Record<BarrierTag, string> = {
  procrastinacao: 'a vontade de adiar o que importa tem pesado mais do que você gostaria',
  medo: 'o medo de errar tem segurado alguns dos seus próximos passos',
  tempo: 'a sensação de que falta tempo para você tem aparecido com frequência',
  sobrecarga: 'o excesso de responsabilidades tem deixado pouco espaço para o que é seu',
  apoio: 'a sensação de estar fazendo tudo sozinha tem pesado na sua rotina',
}

const BARRIER_PREFIXES = [
  'E há um detalhe importante: ',
  'As suas respostas também revelam que ',
  'Além disso, ',
]

const CLOSINGS = [
  'Talvez 2027 não precise ser o ano em que você faz tudo de uma vez. Talvez seja o ano em que você começa a fazer por você aquilo que sempre deixou para depois.',
  'Você não precisa ter o mapa inteiro. Precisa apenas de um próximo passo honesto — e de lembrar que a sua vida também merece lugar na sua lista de prioridades.',
  '2027 não vai acontecer de repente. Ele vai se construir em decisões pequenas, repetidas com carinho, até que um dia você olhe para trás e perceba o quanto caminhou.',
  'Transformação não é sobre virar outra pessoa. É sobre parar de adiar a pessoa que você já sabe que pode ser.',
  'Se as suas respostas têm algo em comum, é isto: existe uma versão sua que já sabe o que precisa ser diferente. E ela merece ser ouvida.',
  'Um ano é tempo suficiente para mudar uma história. Especialmente quando ela começa a ser escrita com mais intenção, menos cobrança e mais escolha.',
  'Que 2027 seja menos sobre dar conta de tudo e mais sobre dar conta do que realmente importa para você.',
]

const NEUTRAL_BRIDGE =
  'As suas respostas mostram uma vontade real de viver um novo capítulo com mais intenção e menos cobrança.'

function addScore(scores: Map<ThemeTag, number>, tags: readonly ThemeTag[], amount: number) {
  for (const tag of tags) {
    scores.set(tag, (scores.get(tag) ?? 0) + amount)
  }
}

/** Cruza tags das alternativas, das perguntas e das respostas abertas em um mapa de temas. */
export function computeThemeScores(input: PersonalizationInput): Map<ThemeTag, number> {
  const scores = new Map<ThemeTag, number>()

  for (const { question, optionId } of input.closedAnswers) {
    const option = question.options.find((candidate) => candidate.id === optionId)
    if (!option) continue
    addScore(scores, option.tags, question.weight)
    addScore(scores, question.tags, question.weight * 0.3)
  }

  for (const { question, text } of input.openAnswers) {
    if (!text.trim()) continue
    const { tags } = analyzeOpenText(text)
    addScore(scores, tags, question.weight * 1.1)
    addScore(scores, question.tags, question.weight * 0.5)
  }

  return scores
}

function pickBestProfile(scores: Map<ThemeTag, number>, rng: () => number): PersonalityProfile {
  let best: PersonalityProfile | null = null
  let bestScore = 0

  for (const profile of PROFILES) {
    let score = 0
    for (const tag of THEME_TAGS) {
      const weight = profile.weights[tag] ?? 0
      if (weight > 0) score += weight * (scores.get(tag) ?? 0)
    }
    // Ruído mínimo apenas para desempates variarem entre perfis com a mesma afinidade.
    const jittered = score > 0 ? score + rng() * 0.01 : 0
    if (jittered > bestScore) {
      bestScore = jittered
      best = profile
    }
  }

  return best ?? FALLBACK_PROFILE
}

function buildFocusAreas(
  scores: Map<ThemeTag, number>,
  profile: PersonalityProfile,
): FocusArea[] {
  const ranked = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([tag]) => tag)

  // Temas-obstáculo só entram se faltar conteúdo; o foco é sempre no que a pessoa quer construir.
  const ordered = [...ranked.filter((tag) => !BARRIER_SET.has(tag)), ...ranked]

  const selected: ThemeTag[] = []
  for (const tag of ordered) {
    if (!selected.includes(tag)) selected.push(tag)
    if (selected.length === 3) break
  }

  if (selected.length < 3) {
    const profileTags = Object.entries(profile.weights)
      .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
      .map(([tag]) => tag as ThemeTag)
    for (const tag of profileTags) {
      if (!selected.includes(tag)) selected.push(tag)
      if (selected.length === 3) break
    }
  }

  return selected.slice(0, 3).map((tag) => ({
    tag,
    label: THEME_COPY[tag].label,
    description: THEME_COPY[tag].description,
  }))
}

function buildEcho(openAnswers: OpenAnswerInput[]): { quote: string } | null {
  const candidates = openAnswers
    .map((answer) => answer.text.trim())
    .filter((text) => text.length > 0)
    .sort((a, b) => b.length - a.length)

  for (const candidate of candidates) {
    const quote = extractEchoQuote(candidate)
    if (quote) return { quote }
  }

  return null
}

/**
 * Gera o resultado personalizado a partir das respostas efetivamente fornecidas.
 * Não inventa diagnósticos nem características: tudo deriva dos temas das respostas.
 */
export function buildPersonalResult(input: PersonalizationInput): PersonalResult {
  const rng = createSeededRandom(input.seed)
  const scores = computeThemeScores(input)

  const profile = pickBestProfile(scores, rng)
  const primaryTag = getProfilePrimaryTag(profile)

  const rankedThemes = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])

  const secondary =
    rankedThemes.find(([tag]) => tag !== primaryTag && !BARRIER_SET.has(tag)) ??
    rankedThemes.find(([tag]) => tag !== primaryTag)

  const barrier = BARRIER_TAGS.reduce<BarrierTag | null>((best, tag) => {
    const score = scores.get(tag) ?? 0
    if (score <= 0) return best
    if (!best) return tag
    return score > (scores.get(best) ?? 0) ? tag : best
  }, null)

  const opening = profile.openings[Math.floor(rng() * profile.openings.length)]

  const bridgeParts: string[] = []
  if (secondary) {
    bridgeParts.push(`Também percebemos um desejo de ${THEME_COPY[secondary[0]].focusLine}.`)
  }
  if (barrier) {
    const prefix = BARRIER_PREFIXES[Math.floor(rng() * BARRIER_PREFIXES.length)]
    bridgeParts.push(`${prefix}${BARRIER_LINES[barrier]}.`)
  }
  const bridge = bridgeParts.length > 0 ? bridgeParts.join(' ') : NEUTRAL_BRIDGE

  const closing = CLOSINGS[Math.floor(rng() * CLOSINGS.length)]

  return {
    profileId: profile.id,
    profileName: profile.name,
    essence: profile.essence,
    narrative: [opening, bridge, closing],
    focusAreas: buildFocusAreas(scores, profile),
    echo: buildEcho(input.openAnswers),
    generatedAt: new Date().toISOString(),
  }
}
