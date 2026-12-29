import { NextResponse } from 'next/server'

import {
  ServiceError,
  getCurrentSession,
  saveAnswer,
} from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

/** Salva a resposta da pergunta atual (alternativa ou texto) e o índice de navegação. */
export async function POST(request: Request) {
  try {
    const session = await getCurrentSession()
    if (!session) {
      return NextResponse.json({ error: 'Sessão não encontrada. Recarregue a página.' }, { status: 401 })
    }

    let payload: Record<string, unknown>
    try {
      payload = (await request.json()) as Record<string, unknown>
    } catch {
      return NextResponse.json({ error: 'Requisição inválida.' }, { status: 400 })
    }

    const updated = await saveAnswer(session, {
      questionId: typeof payload.questionId === 'string' ? payload.questionId : '',
      optionId: typeof payload.optionId === 'string' ? payload.optionId : undefined,
      text: typeof payload.text === 'string' ? payload.text : undefined,
      skipped: payload.skipped === true,
      quizIndex: typeof payload.quizIndex === 'number' ? payload.quizIndex : undefined,
    })

    return NextResponse.json({ quizIndex: updated.quizIndex })
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('[quiz] Falha ao salvar resposta:', error instanceof Error ? error.message : error)
    return NextResponse.json(
      { error: 'Não foi possível salvar sua resposta. Tente novamente.' },
      { status: 500 },
    )
  }
}
