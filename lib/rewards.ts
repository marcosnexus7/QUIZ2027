import { getOfferPricing } from '@/config/offer'

export type SegmentTone = 'wine' | 'bordeaux' | 'gold' | 'cream'

export interface WheelSegment {
  id: string
  label: string
  tone: SegmentTone
}

/** A roleta tem um único resultado possível: a recompensa anunciada. */
export const WHEEL_SEGMENTS: WheelSegment[] = [
  { id: 'mystery-reward', label: 'BÔNUS SURPRESA', tone: 'gold' },
  { id: 'next-chapter', label: 'SEU PRÓXIMO PASSO', tone: 'bordeaux' },
  { id: 'ebook-bonus', label: 'BÔNUS SURPRESA', tone: 'wine' },
  { id: 'new-habits', label: 'NOVOS HÁBITOS', tone: 'cream' },
  { id: 'personal-growth', label: 'SEU E-BOOK', tone: 'bordeaux' },
  { id: 'your-plans', label: 'PLANOS EM AÇÃO', tone: 'wine' },
  { id: 'guaranteed-bonus', label: 'BÔNUS GARANTIDO', tone: 'cream' },
  { id: 'next-step', label: 'UM NOVO CAPÍTULO', tone: 'bordeaux' },
]

export interface GuaranteedReward {
  /** Índice do segmento em que a roleta sempre para. */
  segmentIndex: number
  /** Rótulo curto do prêmio. */
  badge: string
  /** Mensagem principal da revelação. */
  title: string
  /** Texto de apoio exibido abaixo da revelação. */
  description: string
  /** Rótulo do botão que leva à página de oferta. */
  ctaLabel: string
}

/**
 * A única recompensa que existe é a definida aqui — não há sorteio nem probabilidade fictícia.
 * O desconto só é anunciado quando há um cupom configurado e a promoção foi validada.
 */
export function getGuaranteedReward(): GuaranteedReward {
  const pricing = getOfferPricing()

  if (pricing.promotionLive) {
    return {
      segmentIndex: 0,
      badge: `${pricing.discountPercentage}% DE DESCONTO`,
      title: `PARABÉNS! VOCÊ GARANTIU ${pricing.discountPercentage}% DE DESCONTO!`,
      description:
        'Sua condição especial está garantida. O desconto é aplicado ao preço do e-book no checkout.',
      ctaLabel: 'VER MINHA CONDIÇÃO ESPECIAL',
    }
  }

  return {
    segmentIndex: 7,
    badge: 'RECOMPENSA',
    title: 'PARABÉNS! VOCÊ CHEGOU AO SEU PRÓXIMO CAPÍTULO!',
    description:
      'Você concluiu a sua jornada de autoconhecimento. Agora pode conhecer o e-book que vai acompanhar o seu 2027.',
    ctaLabel: 'CONHECER MEU PRÓXIMO CAPÍTULO',
  }
}
