export const SESSION_COOKIE = 'v0_quiz_session'
export const CONSENT_COOKIE = 'v0_quiz_consent'

export type ConsentValue = 'granted' | 'denied'

const isProduction = process.env.NODE_ENV === 'production'

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProduction,
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
}

export const CONSENT_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProduction,
  path: '/',
  maxAge: 60 * 60 * 24 * 180,
}

export function parseConsent(value: string | undefined): ConsentValue | null {
  return value === 'granted' || value === 'denied' ? value : null
}
