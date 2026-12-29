import { NextResponse } from 'next/server'

import {
  ServiceError,
  completeSession,
  getCurrentSession,
  toClientState,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Conclui o quiz e gera (ou devolve) o resultado personalizado. Idempotente. */
export async function POST() {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ error: 'Sessão não encontrada. Recarregue a página.' }, { status: 401 })
    }

    const completed = await completeSession(session)
    return NextResponse.json({ state: toClientState(completed) })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[quiz] Falha ao concluir o quiz:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível preparar o seu resultado. Tente novamente.' },
      { status: 500 },
    )
  }
}
