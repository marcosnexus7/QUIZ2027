import { offerConfig } from '@/config/offer'

const CHECKOUT_SOURCE = 'whatsapp'

/**
 * Devolve o checkout oficial da Cakto garantindo que o parâmetro de origem
 * `sck=whatsapp` esteja sempre presente e intacto.
 */
export function getCheckoutUrl(): string {
  const checkoutUrl = offerConfig.discountedCheckoutUrl || offerConfig.checkoutUrl
  const url = new URL(checkoutUrl)

  if (url.searchParams.get('sck') !== CHECKOUT_SOURCE) {
    url.searchParams.set('sck', CHECKOUT_SOURCE)
  }

  return url.toString()
}
