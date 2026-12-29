import { NextResponse } from 'next/server'

import { CONSENT_COOKIE, CONSENT_COOKIE_OPTIONS } from '@/lib/quiz/cookies'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Registra a decisão de consentimento para tecnologias de rastreamento (LGPD). */
export async function POST(request: Request) {
  let payload: { analytics?: unknown }
  try {
    payload = (await request.json()) as { analytics?: unknown }
  } catch {
    return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  if (typeof payload.analytics !== 'boolean') {
    return NextResponse.json({ error: 'Decisão de consentimento inválida.' }, { status: 400 })
  }

  const consent = payload.analytics ? 'granted' : 'denied'
  const response = NextResponse.json({ consent })
  response.cookies.set(CONSENT_COOKIE, consent, CONSENT_COOKIE_OPTIONS)
  return response
}
