import { NextResponse } from 'next/server'

import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from '@/lib/quiz/cookies'
import { createSession, toClientState } from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Refaz a experiência: cria uma nova sessão (novo sorteio de perguntas) e substitui o cookie. */
export async function POST() {
  try {
    const session = await createSession()
    const response = NextResponse.json({ state: toClientState(session) })
    response.cookies.set(SESSION_COOKIE, session.id, SESSION_COOKIE_OPTIONS)
    return response
  } catch (error) {
    console.error('[quiz] Falha ao reiniciar sessão:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível reiniciar a experiência. Tente novamente.' },
      { status: 500 },
    )
  }
}
