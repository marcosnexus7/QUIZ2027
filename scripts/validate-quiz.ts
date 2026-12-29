/**
 * Validação do banco de perguntas, do motor de randomização e da personalização.
 * Uso: pnpm exec tsx scripts/validate-quiz.ts
 */
import {
  ALL_QUESTIONS,
  MULTIPLE_CHOICE_QUESTIONS,
  OPEN_QUESTION_BANK,
  validateQuestionBank,
} from '../lib/questions/catalog'
import { buildPersonalResult } from '../lib/personalization/engine'
import { PROFILES } from '../lib/personalization/profiles'
import {
  CLOSED_PER_SESSION,
  OPEN_PER_SESSION,
  QUESTIONS_PER_SESSION,
  createSeededRandom,
  hashSeed,
  selectSessionQuestions,
} from '../lib/quiz/randomizer'
import type { MultipleChoiceQuestion, OpenQuestion } from '../lib/questions/types'

function fail(message: string): never {
  console.error(`FALHOU: ${message}`)
  process.exit(1)
}

const errors = validateQuestionBank()
if (errors.length > 0) fail(`banco de perguntas inválido:\n- ${errors.join('\n- ')}`)

console.log(`Banco: ${ALL_QUESTIONS.length} perguntas (${MULTIPLE_CHOICE_QUESTIONS.length} fechadas, ${OPEN_QUESTION_BANK.length} abertas).`)

// ── Randomização: 1000 sessões independentes ──
const closedById = new Map<string, MultipleChoiceQuestion>(MULTIPLE_CHOICE_QUESTIONS.map((q) => [q.id, q]))
const openById = new Map<string, OpenQuestion>(OPEN_QUESTION_BANK.map((q) => [q.id, q]))

const combinations = new Set<string>()
const categoryShare = new Map<string, number>()
let sessionsWithWrongMix = 0
let sessionsWithDuplicateCategory = 0

const TOTAL_SESSIONS = 1000

for (let index = 0; index < TOTAL_SESSIONS; index += 1) {
  const seed = hashSeed(`validation-session-${index}-${Math.random()}`)
  const selection = selectSessionQuestions(MULTIPLE_CHOICE_QUESTIONS, OPEN_QUESTION_BANK, seed)

  if (selection.ids.length !== QUESTIONS_PER_SESSION) fail(`sessão com ${selection.ids.length} perguntas`)
  if (new Set(selection.ids).size !== QUESTIONS_PER_SESSION) fail('pergunta repetida na sessão')

  const closed = selection.ids.map((id) => closedById.get(id)).filter(Boolean) as MultipleChoiceQuestion[]
  const open = selection.ids.map((id) => openById.get(id)).filter(Boolean) as OpenQuestion[]

  if (closed.length !== CLOSED_PER_SESSION || open.length !== OPEN_PER_SESSION) sessionsWithWrongMix += 1

  const closedCategories = new Set(closed.map((q) => q.category))
  if (closedCategories.size !== CLOSED_PER_SESSION) sessionsWithDuplicateCategory += 1

  const openCategories = new Set(open.map((q) => q.category))
  if (openCategories.size !== open.length) sessionsWithDuplicateCategory += 1

  const allClusters = [...closed, ...open].map((q) => q.cluster)
  if (new Set(allClusters).size !== allClusters.length) fail('cluster repetido na sessão')

  if (selection.ids[QUESTIONS_PER_SESSION - 1] && !openById.has(selection.ids[QUESTIONS_PER_SESSION - 1])) {
    fail('a última pergunta deveria ser aberta')
  }

  for (const question of closed) {
    categoryShare.set(question.category, (categoryShare.get(question.category) ?? 0) + 1)
  }

  combinations.add([...closed.map((q) => q.id)].sort().join(','))
}

if (sessionsWithWrongMix > 0) fail(`${sessionsWithWrongMix} sessões sem a proporção ${CLOSED_PER_SESSION} fechadas + ${OPEN_PER_SESSION} abertas`)
if (sessionsWithDuplicateCategory > 0) fail(`${sessionsWithDuplicateCategory} sessões com categoria repetida`)
if (combinations.size < 30) fail(`apenas ${combinations.size} combinações distintas de perguntas fechadas`)

console.log(`Randomização: ${combinations.size} combinações distintas de fechadas em ${TOTAL_SESSIONS} sessões.`)
console.log(
  'Distribuição de categorias nas fechadas:',
  [...categoryShare.entries()].sort((a, b) => b[1] - a[1]).map(([category, count]) => `${category}=${count}`).join(', '),
)

// ── Determinismo: mesma seed → mesma sequência ──
const fixedSeed = hashSeed('sessao-deterministica')
const first = selectSessionQuestions(MULTIPLE_CHOICE_QUESTIONS, OPEN_QUESTION_BANK, fixedSeed).ids.join('|')
const second = selectSessionQuestions(MULTIPLE_CHOICE_QUESTIONS, OPEN_QUESTION_BANK, fixedSeed).ids.join('|')
if (first !== second) fail('a seleção não é determinística para a mesma seed')
console.log('Determinismo: ok (mesma seed mantém a mesma sequência).')

// ── Personalização: 400 combinações de respostas ──
const profileHits = new Map<string, number>()
const openTexts = [
  'Quero muito sair das dívidas e conquistar minha independência financeira em 2027.',
  'Meu maior sonho é cuidar da minha saúde, voltar a treinar e me sentir bem no espelho.',
  'Preciso aprender a dizer não e cuidar mais de mim, sem culpa.',
  'Quero ter disciplina para estudar e mudar de carreira, porque meu trabalho atual não faz mais sentido.',
  'Sinto que estou parada no mesmo lugar e precisa recomeçar com coragem.',
  'Quero viajar, ter tempo livre, paz e mais qualidade de vida com a minha família.',
  'Meu sonho é ter um relacionamento leve e recíproco, e aprender a colocar limites.',
  '',
]

for (let index = 0; index < 400; index += 1) {
  const seed = hashSeed(`personalizacao-${index}`)
  const rng = createSeededRandom(seed)
  const selection = selectSessionQuestions(MULTIPLE_CHOICE_QUESTIONS, OPEN_QUESTION_BANK, seed)

  const closedAnswers = selection.ids
    .map((id) => closedById.get(id))
    .filter((q): q is MultipleChoiceQuestion => Boolean(q))
    .map((question) => ({
      question,
      optionId: question.options[Math.floor(rng() * question.options.length)].id,
    }))

  const openAnswers = selection.ids
    .map((id) => openById.get(id))
    .filter((q): q is OpenQuestion => Boolean(q))
    .map((question) => ({
      question,
      text: openTexts[Math.floor(rng() * openTexts.length)],
    }))

  const result = buildPersonalResult({ closedAnswers, openAnswers, seed })

  if (!PROFILES.some((profile) => profile.id === result.profileId)) fail(`perfil desconhecido: ${result.profileId}`)
  if (result.focusAreas.length !== 3) fail('o resultado deve ter 3 focos')
  if (result.narrative.some((paragraph) => !paragraph || paragraph.includes('undefined'))) {
    fail('narrativa com parágrafo vazio ou inválido')
  }

  profileHits.set(result.profileId, (profileHits.get(result.profileId) ?? 0) + 1)
}

console.log('Perfis acionados nas 400 simulações:', profileHits.size < 10 ? `${profileHits.size} (atenção)` : profileHits.size)
console.log([...profileHits.entries()].sort((a, b) => b[1] - a[1]).map(([id, count]) => `${id}=${count}`).join(', '))

console.log('\nTudo certo: banco, randomizador e motor de personalização validados.')
