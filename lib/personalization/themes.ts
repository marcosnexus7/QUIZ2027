import type { ThemeTag } from '@/lib/questions/types'

export interface ThemeCopy {
  /** Rótulo curto usado nos chips de foco do resultado. */
  label: string
  /** Descrição exibida nos chips de foco. */
  description: string
  /** Trecho no infinitivo, usado em frases como “um desejo de ...”. */
  focusLine: string
}

export const THEME_COPY: Record<ThemeTag, ThemeCopy> = {
  autoconhecimento: {
    label: 'Autoconhecimento',
    description: 'Mais clareza sobre quem você é e sobre o que realmente quer.',
    focusLine: 'olhar para dentro com mais honestidade e clareza',
  },
  recomeco: {
    label: 'Recomeço',
    description: 'Virar a página com mais consciência e menos culpa.',
    focusLine: 'recomeçar com mais consciência e menos culpa',
  },
  estagnacao: {
    label: 'Sair da estagnação',
    description: 'Destravar o que parece parado e voltar a sentir movimento.',
    focusLine: 'sair do lugar e voltar a sentir movimento',
  },
  sonhos: {
    label: 'Sonhos e objetivos',
    description: 'Tirar os sonhos guardados do papel e transformá-los em passos.',
    focusLine: 'tirar os sonhos guardados do papel',
  },
  financas: {
    label: 'Vida financeira',
    description: 'Mais controle, estabilidade e liberdade com o dinheiro.',
    focusLine: 'conquistar mais controle, estabilidade e liberdade com o dinheiro',
  },
  carreira: {
    label: 'Carreira e trabalho',
    description: 'Dar um novo rumo à vida profissional e ao que você constrói nela.',
    focusLine: 'dar um novo rumo à vida profissional',
  },
  proposito: {
    label: 'Propósito',
    description: 'Viver com mais sentido e coerência com o que importa.',
    focusLine: 'viver com mais sentido e coerência com o que importa',
  },
  autoestima: {
    label: 'Autoestima',
    description: 'Voltar a se olhar com carinho, respeito e orgulho.',
    focusLine: 'voltar a se olhar com carinho, respeito e orgulho',
  },
  saude: {
    label: 'Saúde e autocuidado',
    description: 'Cuidar do corpo e da energia como parte da rotina, sem culpa.',
    focusLine: 'cuidar do corpo e da energia sem culpa',
  },
  relacionamentos: {
    label: 'Relacionamentos',
    description: 'Construir vínculos mais leves, recíprocos e saudáveis.',
    focusLine: 'construir vínculos mais leves e recíprocos',
  },
  familia: {
    label: 'Família',
    description: 'Viver a família com mais presença, limites e afeto.',
    focusLine: 'viver a família com mais presença, limites e afeto',
  },
  organizacao: {
    label: 'Organização pessoal',
    description: 'Uma rotina mais organizada para abrir espaço ao que importa.',
    focusLine: 'ter uma rotina mais organizada, com espaço para o que importa',
  },
  disciplina: {
    label: 'Disciplina',
    description: 'Transformar intenção em ação constante, sem depender só da motivação.',
    focusLine: 'transformar intenção em ação constante',
  },
  constancia: {
    label: 'Constância',
    description: 'Sustentar pequenos hábitos até que eles virem parte de você.',
    focusLine: 'sustentar pequenos hábitos até que eles virem parte de você',
  },
  emocional: {
    label: 'Saúde emocional',
    description: 'Acolher suas emoções e construir mais equilíbrio interno.',
    focusLine: 'acolher as emoções e construir mais equilíbrio interno',
  },
  equilibrio: {
    label: 'Equilíbrio',
    description: 'Harmonizar as áreas da vida sem se anular em nenhuma delas.',
    focusLine: 'harmonizar as áreas da vida sem se anular',
  },
  'qualidade-vida': {
    label: 'Qualidade de vida',
    description: 'Dias com mais leveza, presença e prazer.',
    focusLine: 'viver os dias com mais leveza, presença e prazer',
  },
  realizacao: {
    label: 'Realização pessoal',
    description: 'Sentir orgulho da pessoa que você está se tornando.',
    focusLine: 'sentir orgulho da pessoa que você está se tornando',
  },
  'prioridade-propria': {
    label: 'Priorizar a si mesma',
    description: 'Colocar você de volta no centro das suas próprias decisões.',
    focusLine: 'colocar você de volta no centro das suas próprias decisões',
  },
  planejamento: {
    label: 'Planejamento',
    description: 'Transformar desejos em planos possíveis e realistas.',
    focusLine: 'transformar desejos em planos possíveis e realistas',
  },
  procrastinacao: {
    label: 'Vencer a procrastinação',
    description: 'Dar o primeiro passo antes que o medo decida por você.',
    focusLine: 'dar o primeiro passo antes que o medo decida por você',
  },
  medo: {
    label: 'Coragem',
    description: 'Atravessar o medo com movimentos pequenos e seguros.',
    focusLine: 'atravessar o medo com movimentos pequenos e seguros',
  },
  tempo: {
    label: 'Tempo',
    description: 'Recuperar qualidade de tempo para o que realmente importa.',
    focusLine: 'recuperar qualidade de tempo para o que realmente importa',
  },
  sobrecarga: {
    label: 'Leveza e limites',
    description: 'Soltar o excesso de responsabilidades e aprender a dividir o peso.',
    focusLine: 'soltar o excesso de responsabilidades e aprender a dividir o peso',
  },
  apoio: {
    label: 'Apoio e rede',
    description: 'Permitir-se ser apoiada e pedir ajuda quando precisar.',
    focusLine: 'se permitir ser apoiada e pedir ajuda quando precisar',
  },
}
