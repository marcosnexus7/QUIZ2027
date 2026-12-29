/**
 * Configuração comercial central da experiência 2027.
 * Altere aqui os valores — os componentes e o cálculo de preço leem tudo deste arquivo.
 * Todos os valores monetários são tratados em centavos para evitar erros de precisão.
 */
export const offerConfig = {
  productName: 'O ano que você se escolhe',
  productEdition: '2027 — O ANO EM QUE VOCÊ SE ESCOLHE',
  /** Checkout oficial Cakto. O parâmetro sck=whatsapp identifica a origem e nunca deve ser removido. */
  checkoutUrl: 'https://pay.cakto.com.br/n8szq5t_1572869?sck=whatsapp',
  /** URL Cakto validada: aplica o desconto automático de 20% e preserva a origem no parâmetro sck. */
  discountedCheckoutUrl: 'https://pay.cakto.com.br/n8szq5t_1572869?sck=whatsapp',
  originalPriceCents: 1490,
  discountPercentage: 20,
  /** Código existente na Cakto, se houver. O código sozinho não aplica desconto no link. */
  discountCode: '',
  /** Ex.: "suporte@seudominio.com" — exibido no rodapé apenas quando preenchido. */
  supportContact: '',
  /**
   * Complementos opcionais que já existem no checkout da Cakto.
   * Apenas referência de documentação: nunca são somados ao preço principal nem anunciados no quiz.
   */
  upsells: [
    { name: 'Transformação Total: Corpo, Mente e Renda', priceCents: 990 },
    {
      name: '40 Receitas Detox Metabólicas — Refeições e Shakes Rápidos + Plano de 7 Dias',
      priceCents: 990,
    },
  ],
} as const

export type OfferConfig = typeof offerConfig

/** A promoção só aparece quando existe uma URL de checkout com preço reduzido validada. */
export const isPromotionLive = Boolean(offerConfig.discountedCheckoutUrl)

export interface OfferPricing {
  originalPriceCents: number
  discountPercentage: number
  promotionalPriceCents: number
  savingsCents: number
  promotionLive: boolean
  /** Preço que será efetivamente exibido como valor final ao visitante. */
  displayPriceCents: number
}

export function getOfferPricing(): OfferPricing {
  const originalPriceCents = offerConfig.originalPriceCents
  const discountPercentage = offerConfig.discountPercentage
  const promotionalPriceCents = Math.round((originalPriceCents * (100 - discountPercentage)) / 100)

  return {
    originalPriceCents,
    discountPercentage,
    promotionalPriceCents,
    savingsCents: originalPriceCents - promotionalPriceCents,
    promotionLive: isPromotionLive,
    displayPriceCents: isPromotionLive ? promotionalPriceCents : originalPriceCents,
  }
}
