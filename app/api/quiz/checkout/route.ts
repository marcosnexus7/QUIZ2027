import { NextResponse } from 'next/server'

import {
  ServiceError,
  getCurrentSession,
  markCheckoutClicked,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Registra que o visitante clicou no botão de compra. Não confirma pagamento algum. */
export async function POST() {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ ok: true })
    }

    await markCheckoutClicked(session)
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ ok: false }, { status: error.status })
    }
    console.error('[quiz] Falha ao registrar clique no checkout:', error instanceof Error ? error.message : error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
