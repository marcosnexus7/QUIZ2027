'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, LoaderCircle, Sparkles } from 'lucide-react'

import { getOfferPricing } from '@/config/offer'
import { track } from '@/lib/analytics'
import type { ClientReward } from '@/lib/quiz/types'
import { WHEEL_SEGMENTS } from '@/lib/rewards'

import { Confetti } from './Confetti'
import { EASE_OUT, eyebrowClass, goldButtonClass } from './styles'
import { PrizeWheel } from './PrizeWheel'

interface WheelScreenProps {
  initialSpins: number
  onWheelAttempt: (attempt: number) => void
  onRewardClaimed: (reward: ClientReward) => void
  onProceed: () => void
}

type WheelPhase = 'idle' | 'spinning' | 'revealed'
const SEGMENT_ANGLE = 360 / WHEEL_SEGMENTS.length

function finalRotationFor(currentRotation: number, segmentIndex: number): number {
  const target = (360 - (segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2)) % 360
  const minimum = currentRotation + 360 * 4
  return target + Math.ceil((minimum - target) / 360) * 360
}

export function WheelScreen({ onWheelAttempt, onRewardClaimed, onProceed }: WheelScreenProps) {
  const pricing = getOfferPricing()
  const reducedMotion = useReducedMotion()
  const [phase, setPhase] = useState<WheelPhase>('idle')
  const [rotation, setRotation] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const busyRef = useRef(false)
  const aliveRef = useRef(true)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    aliveRef.current = true
    return () => {
      aliveRef.current = false
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const spin = useCallback(async () => {
    if (busyRef.current || phase !== 'idle') return
    busyRef.current = true
    setError(null)

    try {
      const response = await fetch('/api/quiz/reward', { method: 'POST' })
      const data = (await response.json().catch(() => null)) as
        | { attempt?: number; segmentIndex?: number; reward?: ClientReward | null; error?: string }
        | null
      if (!response.ok || !data || data.attempt !== 1 || !data.reward || typeof data.segmentIndex !== 'number') {
        throw new Error(data?.error ?? 'Não foi possível liberar o seu desconto. Tente novamente.')
      }
      if (data.segmentIndex < 0 || data.segmentIndex >= WHEEL_SEGMENTS.length) {
        throw new Error('Não foi possível validar a recompensa. Atualize a página e tente novamente.')
      }

      onWheelAttempt(1)
      track('wheel_started', { source: 'wheel' })
      setPhase('spinning')
      setRotation((current) => finalRotationFor(current, data.segmentIndex!))
      timerRef.current = window.setTimeout(() => {
        if (!aliveRef.current) return
        setPhase('revealed')
        onRewardClaimed(data.reward!)
        track('reward_revealed', { discountPercentage: pricing.discountPercentage, source: 'wheel' })
        busyRef.current = false
      }, reducedMotion ? 80 : 3600)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível girar a roleta. Tente novamente.')
      busyRef.current = false
    }
  }, [onRewardClaimed, onWheelAttempt, phase, pricing.discountPercentage, reducedMotion])

  const isSpinning = phase === 'spinning'
  const transition = isSpinning
    ? `transform ${reducedMotion ? 80 : 3600}ms cubic-bezier(0.08, 0.74, 0.16, 1)`
    : 'none'

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE_OUT }}
      className="relative flex min-h-dvh flex-col overflow-hidden bg-bordeaux text-cream"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(184,138,74,0.16),transparent_58%)]" />
      {phase === 'revealed' ? <Confetti /> : null}

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 pb-8 pt-6 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between border-b border-gold/20 pb-5">
          <span className="font-serif text-3xl font-semibold leading-none text-gold">2027</span>
          <span className={`${eyebrowClass} text-cream/50`}>Uma recompensa pelo que você descobriu</span>
        </header>

        <section className="mx-auto mt-7 max-w-2xl text-center sm:mt-9">
          <h1 className="text-balance font-serif text-[1.75rem] font-semibold uppercase leading-[1.08] tracking-[0.02em] text-cream sm:text-4xl">
            Transforme sua descoberta em um próximo passo.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-sm leading-relaxed text-cream/75 sm:text-base">
            Gire uma vez para revelar a condição especial do e-book que ajuda você a colocar suas prioridades, hábitos e planos em prática.
          </p>
        </section>

        <div className="mx-auto mt-4 w-full max-w-[260px] px-2 sm:mt-8 sm:max-w-[380px]">
          <motion.div
            className="relative"
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
          >
            <PrizeWheel rotation={rotation} transition={transition} spinning={isSpinning} />
          </motion.div>
        </div>

        <p aria-live="polite" className="sr-only">
          {isSpinning
            ? 'Roleta girando para revelar seu bônus'
            : phase === 'revealed'
              ? pricing.promotionLive
                ? `Recompensa revelada: você ganhou ${pricing.discountPercentage}% de desconto`
                : 'Recompensa surpresa revelada'
              : ''}
        </p>

        {phase === 'revealed' ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT }}
            className="mx-auto mt-3 max-w-xl text-center sm:mt-7"
          >
            <p className={`${eyebrowClass} text-gold`}>Recompensa desbloqueada</p>
            <h2 className="mt-2 text-balance font-serif text-3xl font-semibold uppercase leading-tight text-cream sm:text-4xl">
              {pricing.promotionLive
                ? `Seus próximos passos com ${pricing.discountPercentage}% de desconto.`
                : 'Seu próximo passo para colocar tudo em prática.'}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-pretty text-sm leading-relaxed text-cream/75 sm:text-base">
              {pricing.promotionLive
                ? 'Leve sua leitura personalizada para a prática com o e-book. Sua condição especial está pronta para o checkout.'
                : 'Leve sua leitura personalizada para a prática com o e-book e conheça os detalhes no checkout oficial.'}
            </p>
            <button type="button" onClick={onProceed} className={`${goldButtonClass} group mt-5 w-full sm:w-auto`}>
              {pricing.promotionLive ? 'Resgatar meu desconto' : 'Ver o e-book'}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </motion.section>
        ) : (
          <div className="mx-auto mt-6 flex w-full max-w-xl flex-col items-center gap-3 text-center sm:mt-8">
            {error ? <p role="alert" className="w-full rounded-xl border border-gold/30 bg-cream/5 px-4 py-3 text-sm text-cream/85">{error}</p> : null}
            <button type="button" onClick={spin} disabled={isSpinning} className={`${goldButtonClass} group w-full sm:w-auto`}>
              {isSpinning ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Sparkles aria-hidden="true" className="size-4" />}
              {isSpinning ? 'Revelando seu bônus...' : 'Revelar meu bônus surpresa'}
              {!isSpinning ? <ArrowRight aria-hidden="true" className="size-4" /> : null}
            </button>
            <p className="text-xs leading-relaxed text-cream/60">Uma única rodada. O bônus é garantido.</p>
          </div>
        )}
      </div>
    </motion.main>
  )
}
