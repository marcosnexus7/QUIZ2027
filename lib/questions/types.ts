export const CATEGORY_IDS = [
  'autoconhecimento',
  'saude-autocuidado',
  'vida-financeira',
  'relacionamentos',
  'familia',
  'carreira-profissao',
  'organizacao-pessoal',
  'disciplina-habitos',
  'sonhos-objetivos',
  'saude-emocional',
  'qualidade-de-vida',
  'realizacao-pessoal',
] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  autoconhecimento: 'Autoconhecimento',
  'saude-autocuidado': 'Saúde e autocuidado',
  'vida-financeira': 'Vida financeira',
  relacionamentos: 'Relacionamentos',
  familia: 'Família',
  'carreira-profissao': 'Carreira e profissão',
  'organizacao-pessoal': 'Organização pessoal',
  'disciplina-habitos': 'Disciplina e hábitos',
  'sonhos-objetivos': 'Sonhos e objetivos',
  'saude-emocional': 'Saúde emocional',
  'qualidade-de-vida': 'Qualidade de vida',
  'realizacao-pessoal': 'Realização pessoal',
}

export const THEME_TAGS = [
  'autoconhecimento',
  'recomeco',
  'estagnacao',
  'sonhos',
  'financas',
  'carreira',
  'proposito',
  'autoestima',
  'saude',
  'relacionamentos',
  'familia',
  'organizacao',
  'disciplina',
  'constancia',
  'emocional',
  'equilibrio',
  'qualidade-vida',
  'realizacao',
  'prioridade-propria',
  'planejamento',
  'procrastinacao',
  'medo',
  'tempo',
  'sobrecarga',
  'apoio',
] as const

export type ThemeTag = (typeof THEME_TAGS)[number]

/** Temas que representam obstáculos percebidos e alimentam a narrativa do resultado. */
export const BARRIER_TAGS = [
  'procrastinacao',
  'medo',
  'tempo',
  'sobrecarga',
  'apoio',
] as const satisfies readonly ThemeTag[]

export type BarrierTag = (typeof BARRIER_TAGS)[number]

/**
 * Progressão emocional das perguntas fechadas, do primeiro contato até a visão de futuro.
 * O randomizador usa esta ordem para montar um arco lógico na sessão.
 */
export const CLOSED_INTENT_ORDER = [
  'situation',
  'priority',
  'desire',
  'barrier',
  'vision',
] as const

export type ClosedIntent = (typeof CLOSED_INTENT_ORDER)[number]

export type OpenIntent = 'meaning' | 'dream' | 'obstacle' | 'future-self'

export interface AnswerOption {
  id: string
  label: string
  tags: ThemeTag[]
}

interface BaseQuestion {
  id: string
  category: CategoryId
  /** Agrupador de semelhança: perguntas com o mesmo cluster nunca aparecem juntas na sessão. */
  cluster: string
  text: string
  tags: ThemeTag[]
  /** Peso (1 a 3) usado pela personalização. */
  weight: number
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice'
  intent: ClosedIntent
  options: AnswerOption[]
}

export interface OpenQuestion extends BaseQuestion {
  type: 'open'
  intent: OpenIntent
  placeholder: string
  maxLength: number
}

export type QuizQuestion = MultipleChoiceQuestion | OpenQuestion

/** Versão enxuta enviada ao navegador — sem tags nem metadados internos de personalização. */
export interface PublicQuestion {
  id: string
  type: QuizQuestion['type']
  category: CategoryId
  categoryLabel: string
  text: string
  options?: { id: string; label: string }[]
  placeholder?: string
  maxLength?: number
}
