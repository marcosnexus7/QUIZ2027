import { NextResponse } from 'next/server'

import { getQuestionById } from '@/lib/questions/catalog'
import { SESSION_COOKIE, SESSION_COOKIE_OPTIONS } from '@/lib/quiz/cookies'
import { createSession, getCurrentSession, toClientState } from '@/lib/quiz/session-service'
import { QUESTIONS_PER_SESSION } from '@/lib/quiz/randomizer'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Inicia a experiência: cria a sessão, seleciona as 5 perguntas e grava o cookie httpOnly. */
export async function POST() {
  try {
    const existing = await getCurrentSession()
    if (
      existing &&
      existing.questionIds.length === QUESTIONS_PER_SESSION &&
      existing.questionIds.every((id) => Boolean(getQuestionById(id)))
    ) {
      return NextResponse.json({ state: toClientState(existing) })
    }

    const session = await createSession()
    const response = NextResponse.json({ state: toClientState(session) })
    response.cookies.set(SESSION_COOKIE, session.id, SESSION_COOKIE_OPTIONS)
    return response
  } catch (error) {
    console.error('[quiz] Falha ao iniciar sessão:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível iniciar a experiência agora. Tente novamente em instantes.' },
      { status: 500 },
    )
  }
}
