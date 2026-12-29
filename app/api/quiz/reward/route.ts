import { NextResponse } from 'next/server'

import {
  ServiceError,
  spinWheel,
  getCurrentSession,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Registra uma tentativa; a segunda é a recompensa garantida. */
export async function POST() {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ error: 'Sessão não encontrada. Recarregue a página.' }, { status: 401 })
    }

    const updated = await spinWheel(session)
    return NextResponse.json({
      attempt: updated.wheelSpins,
      segmentIndex: updated.reward?.segmentIndex ?? 1,
      reward: updated.reward,
      stage: updated.stage,
    })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[quiz] Falha ao registrar recompensa:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível registrar a sua recompensa. Tente novamente.' },
      { status: 500 },
    )
  }
}
