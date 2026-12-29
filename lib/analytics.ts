import type { ConsentValue } from '@/lib/quiz/cookies'

export type AnalyticsEventName =
  | 'quiz_started'
  | 'question_answered'
  | 'quiz_completed'
  | 'personalized_result_viewed'
  | 'wheel_started'
  | 'reward_revealed'
  | 'offer_viewed'
  | 'checkout_clicked'
  | 'purchase_completed'

type Params = Record<string, string | number | boolean | undefined>

/**
 * `purchase_completed` só pode ser disparado por uma integração confiável do checkout
 * (webhook/API da Cakto) depois da confirmação real do pagamento. Por isso ele é bloqueado aqui:
 * o navegador nunca deve simular uma compra.
 */
const CLIENT_BLOCKED_EVENTS: ReadonlySet<AnalyticsEventName> = new Set(['purchase_completed'])

/** Apenas estes campos podem sair do navegador — nunca respostas, textos ou dados pessoais. */
const ALLOWED_PARAM_KEYS = new Set([
  'questionNumber',
  'questionType',
  'category',
  'profileId',
  'discountPercentage',
  'value',
  'currency',
  'source',
])

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}

let consent: ConsentValue | null = null
let scriptsLoaded = false

function loadTrackingScripts() {
  if (scriptsLoaded || typeof window === 'undefined') return
  scriptsLoaded = true

  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID

  if (gaId) {
    window.dataLayer = window.dataLayer ?? []
    window.gtag =
      window.gtag ??
      function gtag(...args: unknown[]) {
        window.dataLayer?.push(args)
      }
    window.gtag('js', new Date())
    window.gtag('config', gaId, { anonymize_ip: true })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`
    document.head.appendChild(script)
  }

  if (metaPixelId) {
    window.fbq =
      window.fbq ??
      function fbq(...args: unknown[]) {
        const queue = (window.fbq as unknown as { queue?: unknown[] }).queue
        if (queue) queue.push(args)
      }
    ;(window.fbq as unknown as { queue?: unknown[] }).queue = []
    ;(window.fbq as unknown as { loaded?: boolean; version?: string }).loaded = true
    ;(window.fbq as unknown as { version?: string }).version = '2.0'
    window.fbq('init', metaPixelId)
    window.fbq('track', 'PageView')
    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }
}

export function initAnalytics(initialConsent: ConsentValue | null) {
  consent = initialConsent
  if (consent === 'granted') loadTrackingScripts()
}

export function setAnalyticsConsent(value: ConsentValue) {
  consent = value
  if (value === 'granted') loadTrackingScripts()
}

function sanitize(params: Params | undefined): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {}
  if (!params) return clean
  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED_PARAM_KEYS.has(key)) continue
    if (value === undefined) continue
    if (typeof value === 'string') clean[key] = value.slice(0, 80)
    else clean[key] = value
  }
  return clean
}

/** Envia um evento aos adaptadores ativos (GA4 e Meta Pixel), somente com consentimento. */
export function track(event: AnalyticsEventName, params?: Params) {
  if (typeof window === 'undefined') return
  if (consent !== 'granted') return
  if (CLIENT_BLOCKED_EVENTS.has(event)) return

  const clean = sanitize(params)

  window.gtag?.('event', event, clean)

  if (window.fbq) {
    if (event === 'checkout_clicked') {
      window.fbq('track', 'InitiateCheckout', {
        value: clean.value,
        currency: clean.currency ?? 'BRL',
      })
    } else if (event === 'offer_viewed') {
      window.fbq('track', 'ViewContent', {
        content_name: '2027 — O Ano em Que Você Se Escolhe',
        value: clean.value,
        currency: clean.currency ?? 'BRL',
      })
    } else {
      window.fbq('trackCustom', event, clean)
    }
  }
}
