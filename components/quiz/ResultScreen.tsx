'use client'

import { motion, type Variants } from 'framer-motion'
import { ArrowRight, Gift, LoaderCircle, Quote, RotateCcw, Sparkles } from 'lucide-react'

import type { PersonalResult } from '@/lib/personalization/types'

import { EASE_OUT, eyebrowClass, ghostButtonClass, primaryButtonClass } from './styles'

interface ResultScreenProps {
  result: PersonalResult
  pending: boolean
  error: string | null
  onContinue: () => void
  onRestart: () => void
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_OUT } },
}

const listContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
}

const listItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT } },
}

export function ResultScreen({
  result,
  pending,
  error,
  onContinue,
  onRestart,
}: ResultScreenProps) {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="paper-grain relative min-h-dvh overflow-hidden bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-16 z-0 h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(184,138,74,0.16),transparent_64%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-4xl px-5 py-7 sm:px-8 sm:py-10">
        <header className="flex items-center justify-between gap-4 border-b border-ink/10 pb-5">
          <div className="flex items-center gap-3">
            <span className="font-serif text-3xl font-semibold leading-none text-wine">2027</span>
            <span aria-hidden="true" className="h-6 w-px bg-gold/60" />
            <span className="font-serif text-[15px] italic leading-tight text-ink/70">
              O ano em que você se escolhe
            </span>
          </div>
          <span className={`${eyebrowClass} hidden text-ink/40 sm:block`}>Seu resultado</span>
        </header>

        <motion.section variants={container} initial="hidden" animate="show" className="mt-9">
          <motion.p variants={item} className={`${eyebrowClass} text-gold`}>
            Uma leitura das suas respostas
          </motion.p>
          <motion.h1
            variants={item}
            className="mt-4 text-balance font-serif text-4xl font-semibold leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]"
          >
            {result.profileName}
          </motion.h1>
          <motion.p
            variants={item}
            className="mt-4 font-serif text-xl italic leading-snug text-wine sm:text-2xl"
          >
            {result.essence}
          </motion.p>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.25, ease: EASE_OUT }}
          className="mt-9 rounded-[1.75rem] bg-bordeaux p-6 text-cream shadow-[0_45px_90px_-50px_rgba(59,24,32,0.85)] sm:p-10"
        >
          <Quote aria-hidden="true" className="size-7 text-gold/80" />
          <div className="mt-5 space-y-5">
            {result.narrative.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'font-serif text-xl leading-relaxed text-cream sm:text-2xl sm:leading-[1.45]'
                    : 'text-[15px] leading-relaxed text-cream/80 sm:text-base'
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          {result.echo ? (
            <figure className="mt-8 border-t border-gold/25 pt-6">
              <figcaption className={`${eyebrowClass} text-gold`}>Das suas palavras</figcaption>
              <blockquote className="mt-3 font-serif text-xl italic leading-snug text-cream sm:text-2xl">
                “{result.echo.quote}”
              </blockquote>
            </figure>
          ) : null}
        </motion.section>

        <section className="mt-11">
          <div className="flex items-center gap-4">
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Seus focos para 2027
            </h2>
            <span aria-hidden="true" className="h-px flex-1 bg-ink/10" />
          </div>
          <p className="mt-2 text-sm text-ink/55">Os temas que mais apareceram nas suas respostas.</p>

          <motion.ol
            variants={listContainer}
            initial="hidden"
            animate="show"
            className="mt-5 grid gap-4 sm:grid-cols-3"
          >
            {result.focusAreas.map((area, index) => (
              <motion.li
                key={area.tag}
                variants={listItem}
                whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
                className="rounded-2xl border border-ink/10 bg-paper p-5 shadow-[0_18px_45px_-36px_rgba(59,24,32,0.55)]"
              >
                <span className="text-[11px] font-bold tracking-[0.24em] text-gold">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-serif text-xl font-semibold leading-tight text-wine">
                  {area.label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{area.description}</p>
              </motion.li>
            ))}
          </motion.ol>
        </section>

        <div className="mt-11 flex flex-col items-start gap-4 sm:items-center">
          {error ? (
            <p
              role="alert"
              className="w-full rounded-xl border border-wine/25 bg-wine/5 px-4 py-3 text-center text-sm text-wine sm:w-auto"
            >
              {error}
            </p>
          ) : null}

          <button
            type="button"
            onClick={onContinue}
            disabled={pending}
            className={`${primaryButtonClass} group w-full sm:w-auto`}
          >
            {pending ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Gift aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:-rotate-6" />
            )}
            Colocar essa descoberta em prática
            {!pending ? (
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            ) : null}
          </button>

          <p className="flex items-center gap-2 text-xs text-ink/50">
            <Sparkles aria-hidden="true" className="size-3.5 text-gold" />
            Falta apenas um passo para desbloquear a sua recompensa.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-ink/45">
            Esta é uma leitura reflexiva construída a partir das suas respostas. Não se trata de
            avaliação psicológica nem de diagnóstico, e não substitui o acompanhamento de um
            profissional de saúde mental.
          </p>
          <button type="button" onClick={onRestart} className={`${ghostButtonClass} shrink-0`}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Refazer a experiência
          </button>
        </div>
      </div>
    </motion.main>
  )
}
