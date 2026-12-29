import { NextResponse } from 'next/server'

import {
  ServiceError,
  getCurrentSession,
  setQuizIndex,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Atualiza a posição atual no quiz para que o recarregamento da página retome do mesmo ponto. */
export async function POST(request: Request) {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ error: 'Sessão não encontrada. Recarregue a página.' }, { status: 401 })
    }

    let payload: { quizIndex?: unknown }
    try {
      payload = (await request.json()) as { quizIndex?: unknown }
    } catch {
      return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
    }

    const updated = await setQuizIndex(
      session,
      typeof payload.quizIndex === 'number' ? payload.quizIndex : Number.NaN,
    )

    return NextResponse.json({ quizIndex: updated.quizIndex })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[quiz] Falha ao atualizar posição:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível continuar. Tente novamente.' },
      { status: 500 },
    )
  }
}
