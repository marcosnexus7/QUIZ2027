import type { ThemeTag } from '@/lib/questions/types'

/** Normaliza o texto para análise: minúsculas e sem acentos. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

interface LexiconEntry {
  tags: ThemeTag[]
  pattern: RegExp
}

/**
 * Léxico de temas para respostas abertas. O texto nunca é exposto nem enviado a analytics:
 * ele é analisado apenas no servidor para identificar temas e enriquecer a narrativa do resultado.
 */
const OPEN_TEXT_LEXICON: LexiconEntry[] = [
  {
    tags: ['financas'],
    pattern:
      /\b(dinheiro|financeir[ao]s?|financas|dividas?|poupar|poupanca|investir|investimento|salario|renda|grana|economizar|orcamento|endividad[ao]|dinheirinho)\b/,
  },
  {
    tags: ['carreira', 'financas'],
    pattern: /\b(empreender|empreendimento|negocio|meu proprio negocio|fontes? de renda)\b/,
  },
  {
    tags: ['carreira'],
    pattern:
      /\b(carreira|profissao|profissional|trabalho|trabalhar|emprego|empresa|promocao|clientes?|freelanc\w*|estagio|recolocacao)\b/,
  },
  {
    tags: ['autoestima'],
    pattern:
      /\b(autoestima|me aceitar|me amar|me valorizar|me valorizo|confianca em mim|inseguranca|amor proprio|me cuidar|me priorizar|me escolher|gostar de mim|me achar bonita|me sentir bonita|me olhar com carinho)\b/,
  },
  {
    tags: ['saude'],
    pattern:
      /\b(saude|corpo|emagrec\w*|peso|academia|exercicio|exercicios|treino|treinar|alimentac\w*|dieta|dormir|sono|energia|medico|exames?|nutri\w*)\b/,
  },
  {
    tags: ['relacionamentos'],
    pattern:
      /\b(relacionamento|relacionamentos|namor\w*|casament\w*|marido|esposa|parceir[ao]|encontro|date|dates|vida amorosa|meu amor)\b/,
  },
  {
    tags: ['familia'],
    pattern:
      /\b(familia|familiar|filho|filha|filhos|filhas|mae|pai|meus pais|irmao|irma|av[oa]s?|meu lar)\b/,
  },
  {
    tags: ['organizacao', 'planejamento'],
    pattern:
      /\b(organiz\w*|arrumar|arrumando|bagunca|agenda|agenda cheia|planej\w*|metas?|listas?|cronograma)\b/,
  },
  {
    tags: ['disciplina', 'constancia'],
    pattern: /\b(disciplina|disciplinada|constancia|constante|habito|habitos|foco|focada|rotina|construir)\b/,
  },
  {
    tags: ['procrastinacao'],
    pattern: /\b(procrastin\w*|adiar|adiando|adio|adiamos|deixando para depois|deixo para depois|empurrando|enrolo|enrolando)\b/,
  },
  {
    tags: ['sonhos', 'realizacao'],
    pattern: /\b(sonho|sonhos|sonhando|realizar|realizacao|realizada|conquistar|conquista|conquistas|objetivo|objetivos)\b/,
  },
  {
    tags: ['proposito'],
    pattern: /\b(proposito|sentido|missao|vocacao|significado|chamado|fazer diferenca)\b/,
  },
  {
    tags: ['emocional'],
    pattern:
      /\b(ansiedade|ansiosa|ansioso|depress\w*|terapia|psicolog\w*|emocoes|emocao|tristeza|triste|angustia|panico|burnout|exaust\w*|sobrepens\w*|meu mental|saude mental)\b/,
  },
  {
    tags: ['medo'],
    pattern: /\b(medo|medos|receio|vergonha|arriscar|insegura|inseguro|coragem)\b/,
  },
  {
    tags: ['equilibrio'],
    pattern: /\b(equilibrio|equilibrada|equilibrado|paz|tranquilidade|tranquil[ao]|serenidade|harmonia|calma)\b/,
  },
  {
    tags: ['qualidade-vida'],
    pattern:
      /\b(qualidade de vida|leveza|mais leve|descanso|descansar|viajar|viagem|viagens|lazer|prazer|aproveitar|viver bem|tempo livre|folga|curtir)\b/,
  },
  {
    tags: ['prioridade-propria'],
    pattern:
      /\b(me priorizar|prioridade para mim|me escolher|aprender a dizer nao|dizer nao|limites?|minha vez|meu tempo|tempo para mim|tempo pra mim|eu primeiro|cuidar de mim|me cuidar|colocar eu|por mim mesma)\b/,
  },
  {
    tags: ['recomeco'],
    pattern:
      /\b(recomec\w*|novo comeco|virar a pagina|comecar de novo|comecar do zero|do zero|nova fase|novo ciclo|uma nova eu)\b/,
  },
  {
    tags: ['estagnacao'],
    pattern: /\b(estagnad\w*|paralisad\w*|preso|presa|sair do lugar|mesmo lugar|parada|travada|travado|estacionad\w*)\b/,
  },
  {
    tags: ['tempo', 'sobrecarga'],
    pattern: /\b(falta de tempo|sem tempo|correria|corrido|ocupada|sobrecarreg\w*|sobrecarga|prazos?|muita coisa|dar conta de tudo|fazer tudo)\b/,
  },
  {
    tags: ['apoio'],
    pattern: /\b(sem apoio|ninguem me ajuda|sozinha|sozinho|pedir ajuda|meu apoio|apoio|ter ajuda)\b/,
  },
  {
    tags: ['planejamento'],
    pattern: /\b(planejar|planejamento|plano|planos|passo a passo|proximos passos)\b/,
  },
]

export interface OpenTextAnalysis {
  /** Tags identificadas no texto (sem repetição). */
  tags: ThemeTag[]
}

/** Identifica temas presentes em uma resposta aberta, sem armazenar o conteúdo. */
export function analyzeOpenText(text: string): OpenTextAnalysis {
  if (!text.trim()) return { tags: [] }

  const normalized = normalizeText(text)
  const found = new Set<ThemeTag>()

  for (const entry of OPEN_TEXT_LEXICON) {
    if (entry.pattern.test(normalized)) {
      for (const tag of entry.tags) found.add(tag)
    }
  }

  return { tags: [...found] }
}

/**
 * Cria um trecho curto e seguro da resposta aberta para ecoar no resultado
 * (“das suas próprias palavras”). Retorna null quando o texto é curto demais.
 */
export function extractEchoQuote(text: string, maxLength = 130): string | null {
  const cleaned = text
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^["“”'‘’\s]+|["“”'‘’\s]+$/g, '')
    .trim()

  if (cleaned.length < 8) return null
  if (cleaned.length <= maxLength) return cleaned

  const cut = cleaned.slice(0, maxLength)
  const lastSpace = cut.lastIndexOf(' ')
  const snippet = lastSpace > 40 ? cut.slice(0, lastSpace) : cut
  return `${snippet.replace(/[,.;:\s]+$/g, '')}…`
}
