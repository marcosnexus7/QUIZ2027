'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'

import { EASE_OUT, eyebrowClass, goldButtonClass } from './styles'

interface ProcessingScreenProps {
  error: string | null
  onRetry: () => void
}

const MESSAGES = [
  'Analisando suas prioridades...',
  'Organizando seus objetivos...',
  'Identificando suas principais oportunidades...',
  'Preparando seu próximo capítulo...',
]

const DOT_DELAYS = ['0ms', '180ms', '360ms']

export function ProcessingScreen({ error, onRetry }: ProcessingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    if (error) return
    const interval = window.setInterval(() => {
      setMessageIndex((current) => (current + 1) % MESSAGES.length)
    }, 800)
    return () => window.clearInterval(interval)
  }, [error])

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT }}
      role="status"
      aria-live="polite"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-bordeaux px-6 text-center text-cream"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(184,138,74,0.22),transparent_58%)]"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
          className={`${eyebrowClass} text-gold`}
        >
          O ano em que você se escolhe
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="relative mt-9 flex size-24 items-center justify-center"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full shadow-[0_0_70px_16px_rgba(184,138,74,0.22)]"
          />
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-cream/12"
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold border-r-gold/50 [animation-duration:1.4s]"
          />
          <span className="font-serif text-2xl italic text-cream">2027</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: EASE_OUT }}
          className="mt-8 text-balance font-serif text-2xl font-semibold uppercase leading-tight tracking-[0.04em] text-cream sm:text-3xl"
        >
          Estamos preparando a sua jornada...
        </motion.h1>

        {error ? (
          <div className="mt-6 flex flex-col items-center gap-4">
            <p role="alert" className="text-sm text-cream/75">
              {error}
            </p>
            <button type="button" onClick={onRetry} className={goldButtonClass}>
              <RotateCcw aria-hidden="true" className="size-4" />
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <div className="mt-5 h-7 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={MESSAGES[messageIndex]}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="text-sm text-cream/70 sm:text-base"
                >
                  {MESSAGES[messageIndex]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
              {DOT_DELAYS.map((delay, dotIndex) => (
                <span
                  key={dotIndex}
                  className="size-1.5 animate-pulse rounded-full bg-gold/80 [animation-duration:1.2s]"
                  style={{ animationDelay: delay }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </motion.main>
  )
}
