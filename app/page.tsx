import { cookies } from 'next/headers'

import QuizExperience from '@/components/quiz/QuizExperience'
import { CONSENT_COOKIE, parseConsent } from '@/lib/quiz/cookies'
import { loadSessionForPage, toClientState } from '@/lib/quiz/session-service'

export const dynamic = 'force-dynamic'

export default async function Page() {
  const cookieStore = await cookies()
  const consent = parseConsent(cookieStore.get(CONSENT_COOKIE)?.value)
  const session = await loadSessionForPage()
  const initialState = toClientState(session)

  return <QuizExperience initialState={initialState} initialConsent={consent} />
}
