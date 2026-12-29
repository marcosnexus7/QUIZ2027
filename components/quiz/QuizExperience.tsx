'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { AnimatePresence, MotionConfig } from 'framer-motion'

import { getOfferPricing } from '@/config/offer'
import { initAnalytics, setAnalyticsConsent, track } from '@/lib/analytics'
import type { ConsentValue } from '@/lib/quiz/cookies'
import { scrollPageToTop } from '@/lib/scroll'
import type { ClientQuizState, ClientReward, ClientStage } from '@/lib/quiz/types'

import { ConsentBanner } from './ConsentBanner'
import { ProcessingScreen } from './ProcessingScreen'
import { QuizEngine } from './QuizEngine'
import { ResultScreen } from './ResultScreen'
import { WelcomeScreen } from './WelcomeScreen'

// As etapas finais viram chunks separados: a primeira dobra carrega menos JavaScript.
// Os chunks são pré-carregados durante a tela de preparação para a troca ser instantânea.
const WheelScreen = dynamic(() => import('./WheelScreen').then((module) => module.WheelScreen), {
  loading: () => <div aria-hidden="true" className="min-h-dvh bg-bordeaux" />,
})

const OfferScreen = dynamic(() => import('./OfferScreen').then((module) => module.OfferScreen), {
  loading: () => <div aria-hidden="true" className="min-h-dvh bg-background" />,
})

function preloadFinalStages() {
  void Promise.all([import('./WheelScreen'), import('./OfferScreen')]).catch(() => {})
}

type View = ClientStage | 'processing'

interface QuizExperienceProps {
  initialState: ClientQuizState
  initialConsent: ConsentValue | null
}

const PROCESSING_MIN_MS = 3200

export default function QuizExperience({ initialState, initialConsent }: QuizExperienceProps) {
  const [state, setState] = useState<ClientQuizState>(initialState)
  const [view, setView] = useState<View>(initialState.stage)
  const [consent, setConsent] = useState<ConsentValue | null>(initialConsent)
  const [actionError, setActionError] = useState<string | null>(null)
  const [processingError, setProcessingError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [restarting, setRestarting] = useState(false)

  const busyRef = useRef(false)

  useEffect(() => {
    initAnalytics(initialConsent)
  }, [initialConsent])

  useEffect(() => {
    if (view === 'result' && state.result) {
      track('personalized_result_viewed', { profileId: state.result.profileId })
    }
  }, [view, state.result])

  useEffect(() => {
    if (view === 'offer') {
      track('offer_viewed', {
        value: getOfferPricing().displayPriceCents / 100,
        currency: 'BRL',
        source: 'offer',
      })
    }
  }, [view])

  const handleConsent = useCallback(async (granted: boolean) => {
    const value: ConsentValue = granted ? 'granted' : 'denied'
    setConsent(value)
    setAnalyticsConsent(value)
    try {
      await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analytics: granted }),
      })
    } catch {
      // A decisão continua valendo para esta visita.
    }
  }, [])

  const handleStart = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setPending(true)
    setActionError(null)

    try {
      const response = await fetch('/api/quiz/start', { method: 'POST' })
      const data = (await response.json().catch(() => null)) as
        | { state?: ClientQuizState; error?: string }
        | null

      if (!response.ok || !data?.state) {
        throw new Error(data?.error ?? 'Não foi possível iniciar a experiência agora.')
      }

      setState(data.state)
      setView(data.state.stage)
      if (data.state.stage === 'quiz') {
        track('quiz_started', { source: 'welcome' })
      }
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : 'Não foi possível iniciar a experiência agora.',
      )
    } finally {
      busyRef.current = false
      setPending(false)
    }
  }, [])

  const handleFinished = useCallback(async () => {
    setView('processing')
    setProcessingError(null)
    preloadFinalStages()
    const startedAt = Date.now()

    try {
      const response = await fetch('/api/quiz/complete', { method: 'POST' })
      const data = (await response.json().catch(() => null)) as
        | { state?: ClientQuizState; error?: string }
        | null

      if (!response.ok || !data?.state) {
        throw new Error(data?.error ?? 'Não foi possível preparar o seu resultado.')
      }

      track('quiz_completed', { source: 'quiz' })

      const remaining = Math.max(PROCESSING_MIN_MS - (Date.now() - startedAt), 700)
      await new Promise((resolve) => window.setTimeout(resolve, remaining))

      setState(data.state)
      setView('result')
      scrollPageToTop()
    } catch (caught) {
      setProcessingError(
        caught instanceof Error
          ? caught.message
          : 'Não foi possível preparar o seu resultado. Tente novamente.',
      )
    }
  }, [])

  const handleToWheel = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setPending(true)
    setActionError(null)

    try {
      const response = await fetch('/api/quiz/stage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'wheel' }),
      })
      const data = (await response.json().catch(() => null)) as
        | { stage?: string; error?: string }
        | null

      if (!response.ok) {
        throw new Error(data?.error ?? 'Não foi possível continuar. Tente novamente.')
      }

      setState((previous) => ({ ...previous, stage: 'wheel' }))
      setView('wheel')
      scrollPageToTop()
    } catch (caught) {
      setActionError(
        caught instanceof Error ? caught.message : 'Não foi possível continuar. Tente novamente.',
      )
    } finally {
      busyRef.current = false
      setPending(false)
    }
  }, [])

  const handleWheelAttempt = useCallback((wheelSpins: number) => {
    setState((previous) => ({ ...previous, wheelSpins }))
  }, [])

  const handleRewardClaimed = useCallback((reward: ClientReward) => {
    setState((previous) => ({ ...previous, wheelSpins: 1, reward, stage: 'offer' }))
  }, [])

  const handleProceedToOffer = useCallback(() => {
    setView('offer')
    scrollPageToTop()
  }, [])

  const handleRestart = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setRestarting(true)
    setActionError(null)

    try {
      const response = await fetch('/api/quiz/restart', { method: 'POST' })
      const data = (await response.json().catch(() => null)) as
        | { state?: ClientQuizState; error?: string }
        | null

      if (!response.ok || !data?.state) {
        throw new Error(data?.error ?? 'Não foi possível reiniciar a experiência.')
      }

      setState(data.state)
      setView(data.state.stage)
      setProcessingError(null)
      scrollPageToTop()
    } catch (caught) {
      setActionError(
        caught instanceof Error
          ? caught.message
          : 'Não foi possível reiniciar a experiência.',
      )
    } finally {
      busyRef.current = false
      setRestarting(false)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh bg-background">
        <AnimatePresence mode="wait" initial={false}>
          {view === 'welcome' ? (
            <WelcomeScreen
              key="welcome"
              onStart={handleStart}
              pending={pending}
              error={actionError}
            />
          ) : null}

          {view === 'quiz' ? (
            <QuizEngine
              key="quiz"
              questions={state.questions}
              initialAnswers={state.answers}
              initialIndex={state.quizIndex}
              onFinished={handleFinished}
            />
          ) : null}

          {view === 'processing' ? (
            <ProcessingScreen key="processing" error={processingError} onRetry={handleFinished} />
          ) : null}

          {view === 'result' && state.result ? (
            <ResultScreen
              key="result"
              result={state.result}
              pending={pending}
              error={actionError}
              onContinue={handleToWheel}
              onRestart={handleRestart}
            />
          ) : null}

          {view === 'wheel' ? (
            <WheelScreen
              key="wheel"
              initialSpins={state.wheelSpins}
              onWheelAttempt={handleWheelAttempt}
              onRewardClaimed={handleRewardClaimed}
              onProceed={handleProceedToOffer}
            />
          ) : null}

          {view === 'offer' ? (
            <OfferScreen
              key="offer"
              onRestart={handleRestart}
              restarting={restarting}
              restartError={actionError}
            />
          ) : null}
        </AnimatePresence>

        {consent === null ? <ConsentBanner onDecide={handleConsent} /> : null}
      </div>
    </MotionConfig>
  )
}
