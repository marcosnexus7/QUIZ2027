import { NextResponse } from 'next/server'

import {
  ServiceError,
  advanceToWheel,
  getCurrentSession,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Avança do resultado para a roleta (única transição manual permitida). */
export async function POST(request: Request) {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ error: 'Sessão não encontrada. Recarregue a página.' }, { status: 401 })
    }

    let payload: { stage?: unknown }
    try {
      payload = (await request.json()) as { stage?: unknown }
    } catch {
      return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
    }

    if (payload.stage !== 'wheel') {
      return NextResponse.json({ error: 'Etapa inválida.' }, { status: 400 })
    }

    const updated = await advanceToWheel(session)
    return NextResponse.json({ stage: updated.stage })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[quiz] Falha ao avançar de etapa:', error instanceof Error ? error.message : error)
    return NextResponse.json({ error: 'Não foi possível continuar. Tente novamente.' }, { status: 500 })
  }
}
