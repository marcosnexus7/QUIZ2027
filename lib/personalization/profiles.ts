import type { ThemeTag } from '@/lib/questions/types'

export interface PersonalityProfile {
  id: string
  /** Título do perfil, exibido como manchete do resultado. */
  name: string
  /** Frase-síntese em itálico. */
  essence: string
  /** Peso de cada tema na identificação deste perfil. */
  weights: Partial<Record<ThemeTag, number>>
  /** Aberturas narrativas (a primeira variação do texto do resultado). */
  openings: string[]
}

/**
 * 16 perfis possíveis. O motor cruza as tags das respostas com estes pesos e escolhe o perfil
 * de maior afinidade; o texto final ainda varia por abertura, tema secundário, obstáculo e fechamento.
 */
export const PROFILES: PersonalityProfile[] = [
  {
    id: 'recomeco',
    name: 'A pessoa que precisa recomeçar',
    essence: 'Você não está atrasada. Está em transição.',
    weights: {
      recomeco: 3,
      estagnacao: 1.4,
      autoconhecimento: 1,
      sonhos: 1,
      'prioridade-propria': 0.9,
      procrastinacao: 0.8,
      medo: 0.6,
      realizacao: 0.5,
      sobrecarga: 0.5,
    },
    openings: [
      'As suas respostas mostram alguém que está em um ponto de virada. Não porque tudo desabou, mas porque algo dentro de você já não aceita continuar exatamente do mesmo jeito.',
      'As suas respostas indicam que 2027 começa, para você, com um desejo claro de recomeço: virar a página com mais consciência e menos culpa.',
      'Há nas suas respostas o desenho de uma nova fase. Você já entendeu que recomeçar não é apagar o que passou, e sim escolher de novo a partir de agora.',
    ],
  },
  {
    id: 'independencia-financeira',
    name: 'A pessoa que busca independência financeira',
    essence: 'Liberdade também é uma decisão que se organiza.',
    weights: {
      financas: 3,
      'prioridade-propria': 1.4,
      planejamento: 1.2,
      organizacao: 1,
      recomeco: 0.8,
      carreira: 0.8,
      sonhos: 0.6,
      emocional: 0.5,
    },
    openings: [
      'Percebemos que a sua prioridade neste momento é conquistar mais estabilidade e voltar a ter controle sobre as suas escolhas — e que isso começa por uma relação diferente com o dinheiro.',
      'Há um desejo claro nas suas respostas: mais liberdade para decidir, sem que o dinheiro seja sempre a peça que falta. E você está disposta a olhar para isso com maturidade.',
      'As suas respostas mostram alguém que quer transformar o dinheiro de fonte de preocupação em ferramenta de escolha.',
    ],
  },
  {
    id: 'autoestima-saude',
    name: 'A pessoa que deseja recuperar a autoestima',
    essence: 'Seu corpo, sua história e sua presença merecem espaço.',
    weights: {
      autoestima: 3,
      saude: 1.8,
      'prioridade-propria': 1.4,
      emocional: 1,
      'qualidade-vida': 1,
      relacionamentos: 0.6,
      medo: 0.8,
      constancia: 0.6,
    },
    openings: [
      'As suas respostas indicam alguém que está pronta para voltar a se olhar com mais carinho. Você cuidou de muita gente — e talvez agora a sua vez tenha chegado.',
      'Cuidar de você, do seu corpo e da sua imagem aparece nas suas respostas como algo que vai além da vaidade: é um compromisso com a própria felicidade.',
      'Há um desejo sincero, nas suas respostas, de reencontrar a sua melhor versão — não a versão perfeita, mas a que se olha no espelho e se reconhece.',
    ],
  },
  {
    id: 'equilibrio',
    name: 'A pessoa que precisa encontrar equilíbrio',
    essence: 'Leveza também se planeja.',
    weights: {
      equilibrio: 3,
      'qualidade-vida': 2,
      sobrecarga: 1.5,
      tempo: 1.2,
      emocional: 1.2,
      'prioridade-propria': 1,
      organizacao: 0.8,
      familia: 0.6,
    },
    openings: [
      'As suas respostas mostram alguém que carrega muito — e que sente que já passou da hora de dividir o peso entre o que importa e o que apenas consome.',
      'Você não quer mais viver no automático nem no extremo. As suas respostas falam de um desejo genuíno de equilíbrio entre conquistar e estar presente.',
      'Há nas suas respostas um pedido de pausa que não é desistência: é vontade de viver com mais harmonia entre as áreas da sua vida.',
    ],
  },
  {
    id: 'sair-da-estagnacao',
    name: 'A pessoa que deseja sair da estagnação',
    essence: 'Para sair do lugar, o primeiro movimento pode ser pequeno.',
    weights: {
      estagnacao: 3,
      recomeco: 1.4,
      disciplina: 1.3,
      procrastinacao: 1.3,
      sonhos: 1.1,
      medo: 1,
      tempo: 0.8,
      constancia: 0.8,
    },
    openings: [
      'Há nas suas respostas uma sensação desconfortável: a de saber que poderia estar em outro lugar. Não se trata de cobrança, mas do aviso de que algo em você quer se mover.',
      'As suas respostas mostram alguém cansada de ver os dias iguais — e pronta para transformar inquietação em movimento.',
      'Existe, nas suas respostas, uma vontade forte de destravar. Você não quer mais apenas pensar na mudança; quer começar a senti-la acontecendo.',
    ],
  },
  {
    id: 'disciplina',
    name: 'A pessoa que precisa desenvolver disciplina',
    essence: 'Constância é um gesto de respeito por si mesma.',
    weights: {
      disciplina: 3,
      constancia: 2.2,
      procrastinacao: 1.8,
      organizacao: 1.2,
      tempo: 1,
      medo: 0.7,
      saude: 0.6,
      realizacao: 0.6,
    },
    openings: [
      'As suas respostas mostram que você não tem falta de vontade — tem vontade demais. O que falta é um sistema que caminhe com você, mesmo nos dias em que a motivação hesitar.',
      'Você começa bem. O desafio que aparece nas suas respostas é o meio do caminho: sustentar o ritmo quando a novidade passa.',
      'Há uma consciência grande, nas suas respostas, de que o que separa você dos seus objetivos não é capacidade — é repetição. E repetição se treina.',
    ],
  },
  {
    id: 'nova-rotina',
    name: 'A pessoa que deseja construir uma nova rotina',
    essence: 'Uma nova rotina é uma nova forma de se cuidar.',
    weights: {
      constancia: 2.2,
      organizacao: 2.2,
      saude: 1.5,
      tempo: 1.3,
      'qualidade-vida': 1.3,
      disciplina: 1.3,
      sobrecarga: 0.9,
      'prioridade-propria': 0.8,
    },
    openings: [
      'As suas respostas indicam que os dias atuais já não cabem confortavelmente na sua vida — e que existe um desejo sincero de construir uma rotina que faça bem, não apenas que funcione.',
      'Existe um desejo claro, nas suas respostas, de mudar o ritmo dos seus dias: mais espaço para você, mais cuidado e menos correria.',
      'Você não quer reinventar a sua vida inteira de uma vez. Quer, dia após dia, construir uma rotina que combine com quem você está se tornando.',
    ],
  },
  {
    id: 'felicidade-prioridade',
    name: 'A pessoa que deseja priorizar a própria felicidade',
    essence: 'Escolher-se não é egoísmo. É ponto de partida.',
    weights: {
      'prioridade-propria': 3,
      autoestima: 1.6,
      'qualidade-vida': 1.6,
      sobrecarga: 1.2,
      relacionamentos: 0.9,
      equilibrio: 0.9,
      sonhos: 0.8,
      realizacao: 0.5,
    },
    openings: [
      'As suas respostas mostram alguém que passou muito tempo cuidando de todo mundo e colocando as próprias necessidades em espera. A gente recebeu o sinal: o seu nome também entra na lista do que importa.',
      'Se as suas respostas têm um pedido em comum, é este: ser vista, ser ouvida e, acima de tudo, ser levada em conta pela própria vida.',
      'Há um desejo legítimo, nas suas respostas, de parar de pedir licença para ser feliz. E ele merece ser levado a sério.',
    ],
  },
  {
    id: 'carreira-proposito',
    name: 'A pessoa que busca crescimento com propósito',
    essence: 'Trabalho bom é o que faz sentido para você.',
    weights: {
      carreira: 3,
      proposito: 1.8,
      realizacao: 1.4,
      financas: 0.9,
      medo: 0.8,
      planejamento: 0.8,
      autoestima: 0.7,
      sonhos: 0.6,
    },
    openings: [
      'As suas respostas falam de alguém com fome de crescer — mas não a qualquer custo. Você quer um trabalho que faça sentido e que caiba na vida que deseja construir.',
      'Há uma inquietação produtiva nas suas respostas: você sabe que existe outro lugar para você, mesmo que ainda não consiga nomear exatamente qual.',
      'Existe um encontro acontecendo nas suas respostas: o do seu talento com aquilo que te dá propósito. Você quer que a profissão também conte a sua história.',
    ],
  },
  {
    id: 'relacionamentos',
    name: 'A pessoa que deseja relações mais saudáveis',
    essence: 'Você também merece reciprocidade.',
    weights: {
      relacionamentos: 3,
      'prioridade-propria': 1.4,
      autoestima: 1.2,
      medo: 1,
      recomeco: 1,
      emocional: 0.9,
      sobrecarga: 0.7,
      equilibrio: 0.6,
    },
    openings: [
      'As suas respostas desenham alguém que aprendeu a amar com intensidade — e que agora deseja aprender a ser amada com a mesma intensidade.',
      'As suas respostas indicam um desejo de relações mais leves e recíprocas, em que você não precise escolher entre amar e ser você mesma.',
      'Há nas suas respostas um cuidado genuíno com os vínculos, acompanhado de uma vontade nova de se posicionar sem culpa.',
    ],
  },
  {
    id: 'familia-vida-pessoal',
    name: 'A pessoa que deseja mais presença na família',
    essence: 'Laços também se renovam.',
    weights: {
      familia: 3,
      'qualidade-vida': 1.5,
      sobrecarga: 1.3,
      'prioridade-propria': 1.1,
      tempo: 1,
      equilibrio: 1,
      relacionamentos: 0.8,
      apoio: 0.6,
    },
    openings: [
      'As suas respostas mostram que a família ocupa um lugar central no que você quer construir em 2027 — mas não ao custo de desaparecer de você mesma.',
      'Há um desejo de mais presença e mais afeto nas suas respostas, e também um sinal de que alguns limites precisam ser colocados com carinho.',
      'As suas respostas revelam alguém que ama a própria família e quer cuidar desses laços de um jeito mais leve, mais sincero e menos solitário.',
    ],
  },
  {
    id: 'organizacao',
    name: 'A pessoa que precisa organizar a vida',
    essence: 'Clareza nasce de um passo de cada vez.',
    weights: {
      organizacao: 3,
      planejamento: 1.8,
      tempo: 1.2,
      sobrecarga: 1.2,
      financas: 1,
      disciplina: 1,
      'prioridade-propria': 0.8,
      constancia: 0.8,
    },
    openings: [
      'As suas respostas mostram que você convive com muitas demandas ao mesmo tempo — e que organizar a vida, por dentro e por fora, abriria espaço para todo o resto.',
      'Existe em você um desejo real de ordem: menos listas acumuladas, menos correria e mais clareza sobre para onde vai o seu tempo.',
      'As suas respostas indicam alguém que está cansada do improviso e quer construir uma base mais firme para os seus dias.',
    ],
  },
  {
    id: 'sonhos-em-acao',
    name: 'A pessoa que deseja tirar os sonhos do papel',
    essence: 'Um sonho com plano vira caminho.',
    weights: {
      sonhos: 3,
      planejamento: 1.8,
      disciplina: 1.2,
      proposito: 1,
      medo: 1,
      recomeco: 0.8,
      carreira: 0.8,
      financas: 0.6,
    },
    openings: [
      'As suas respostas mostram alguém que tem muito a realizar — e que está cansada de ver os próprios sonhos sempre na lista do “um dia”.',
      'Há uma coleção de sonhos guardados nas suas respostas. O próximo capítulo pode ser sobre escolher alguns e começar a dar passos reais em direção a eles.',
      'As suas respostas têm gosto de começo: você já sabe que os seus sonhos merecem mais do que admiração à distância.',
    ],
  },
  {
    id: 'saude-emocional',
    name: 'A pessoa que deseja cuidar da saúde emocional',
    essence: 'Sentir também é uma forma de saber.',
    weights: {
      emocional: 3,
      autoconhecimento: 1.4,
      equilibrio: 1.4,
      medo: 1.1,
      autoestima: 1,
      sobrecarga: 1,
      'qualidade-vida': 0.9,
      apoio: 0.8,
    },
    openings: [
      'As suas respostas mostram alguém que sente muito, acolhe muito e, às vezes, sustenta um peso grande demais sozinha. Cuidar da sua saúde emocional não é frescura: é consequência de um desejo real de leveza.',
      'As suas respostas indicam que a sua mente tem pedido atenção — e ouvir esse pedido pode ser o primeiro capítulo da sua virada.',
      'Há nas suas respostas uma vontade de fazer as pazes com o que você sente. Não para calar a emoção, mas para deixar de ser governada por ela.',
    ],
  },
  {
    id: 'qualidade-de-vida',
    name: 'A pessoa que quer viver com mais leveza',
    essence: 'Vida boa também é feita de dias comuns.',
    weights: {
      'qualidade-vida': 3,
      equilibrio: 1.6,
      tempo: 1.4,
      'prioridade-propria': 1.2,
      sobrecarga: 1.2,
      saude: 1,
      realizacao: 0.6,
      familia: 0.5,
    },
    openings: [
      'As suas respostas mostram um desejo de viver com mais leveza: menos correria, mais presença e tempo para o que realmente faz sentido.',
      'Você quer que 2027 seja sobre viver, e não apenas sobre dar conta. E isso apareceu com força nas suas respostas.',
      'Há nas suas respostas um convite para desacelerar sem perder o rumo — e para aproveitar mais o caminho, não só a chegada.',
    ],
  },
  {
    id: 'realizacao-pessoal',
    name: 'A pessoa que deseja se sentir realizada',
    essence: 'Realização é reencontrar-se com a própria história.',
    weights: {
      realizacao: 3,
      proposito: 1.1,
      sonhos: 1,
      autoconhecimento: 0.7,
      autoestima: 0.6,
      carreira: 0.5,
      'prioridade-propria': 0.5,
      disciplina: 0.35,
    },
    openings: [
      'As suas respostas indicam alguém que já caminhou bastante — e que agora deseja olhar para trás e reconhecer a própria história com orgulho.',
      'O que aparece nas suas respostas é um desejo de realização que vai além de títulos e conquistas: você quer se sentir orgulhosa da pessoa que se tornou.',
      'As suas respostas falam de alguém que quer fechar o ano com a consciência tranquila de quem viveu de acordo com o que importa.',
    ],
  },
]

export const FALLBACK_PROFILE = PROFILES[0]

export function getProfileById(id: string): PersonalityProfile | undefined {
  return PROFILES.find((profile) => profile.id === id)
}

/** Tag de maior peso de cada perfil — usada para não repetir o tema principal no texto secundário. */
export function getProfilePrimaryTag(profile: PersonalityProfile): ThemeTag {
  let primary: ThemeTag = 'autoconhecimento'
  let highest = 0
  for (const [tag, weight] of Object.entries(profile.weights) as [ThemeTag, number][]) {
    if (weight > highest) {
      highest = weight
      primary = tag
    }
  }
  return primary
}
