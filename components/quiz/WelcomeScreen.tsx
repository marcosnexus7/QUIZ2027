'use client'

import Image from 'next/image'
import { motion, type Variants } from 'framer-motion'
import { ArrowRight, Clock3, ListChecks, LoaderCircle, Sparkles } from 'lucide-react'

import { EASE_OUT, eyebrowClass, primaryButtonClass } from './styles'

interface WelcomeScreenProps {
  onStart: () => void
  pending: boolean
  error: string | null
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
}

const HIGHLIGHTS = [
  { icon: ListChecks, label: 'Apenas 5 perguntas' },
  { icon: Clock3, label: 'Aproximadamente 2 minutos' },
  { icon: Sparkles, label: 'Resultado personalizado' },
]

export function WelcomeScreen({ onStart, pending, error }: WelcomeScreenProps) {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="paper-grain relative flex min-h-dvh flex-col overflow-hidden bg-background"
    >
      {/* Gradiente radial estático no lugar de filtro de desfoque: mesmo visual, pintura mais barata. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-[18%] z-0 h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(184,138,74,0.16),transparent_64%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 pb-10 pt-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between gap-4 border-b border-ink/10 pb-5">
          <div className="flex items-center gap-3">
            <span className="font-serif text-3xl font-semibold leading-none text-wine">2027</span>
            <span aria-hidden="true" className="h-6 w-px bg-gold/60" />
            <span className="font-serif text-[15px] italic leading-tight text-ink/70">
              O ano em que você se escolhe
            </span>
          </div>
          <span className={`${eyebrowClass} hidden text-ink/40 lg:block`}>
            Uma experiência de autoconhecimento
          </span>
        </header>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-14"
        >
          <div>
            <motion.p
              variants={item}
              className={`${eyebrowClass} flex items-center gap-3 text-gold`}
            >
              <span aria-hidden="true" className="h-px w-8 bg-gold" />
              Uma experiência de autoconhecimento
            </motion.p>

            <motion.h1
              variants={item}
              className="mt-5 text-balance font-serif text-[2.3rem] font-semibold leading-[1.02] tracking-tight text-ink sm:text-[3.3rem] lg:text-[4rem]"
            >
              2027 PODE SER O ANO DA <em className="italic text-wine">SUA VIRADA.</em>
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-ink/75 sm:text-lg"
            >
              Mas antes de começar um novo capítulo, precisamos entender onde você está, o que
              deseja mudar e a vida que realmente quer construir.
            </motion.p>

            <motion.p
              variants={item}
              className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-ink/60"
            >
              Responda a algumas perguntas e descubra quais áreas da sua vida merecem mais atenção
              neste novo ciclo.
            </motion.p>

            <motion.div variants={item} className="mt-8 flex flex-col items-start gap-3">
              <button
                type="button"
                onClick={onStart}
                disabled={pending}
                className={`${primaryButtonClass} group w-full sm:w-auto`}
              >
                {pending ? (
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                ) : null}
                Quero começar
                {!pending ? (
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                ) : null}
              </button>
              {error ? (
                <p role="alert" className="text-sm text-wine">
                  {error}
                </p>
              ) : null}
            </motion.div>

            <motion.ul
              variants={item}
              className="mt-10 grid gap-3 border-t border-ink/10 pt-6 text-sm text-ink/65 sm:grid-cols-3"
            >
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-gold" strokeWidth={1.8} />
                  <span>{label}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          <motion.figure variants={item} className="mx-auto w-full max-w-md pb-6 lg:max-w-none">
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2.25rem] border border-gold/35"
              />
              <div className="relative aspect-[5/4] overflow-hidden rounded-[1.9rem] bg-bordeaux shadow-[0_45px_90px_-45px_rgba(59,24,32,0.6)]">
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.6, ease: EASE_OUT }}
                >
                  <Image
                    src="/images/hero-editorial.webp"
                    alt="Caderno de capa vinho sobre papel bege, ao lado de uma caneta dourada e de um ramo seco de capim-dourado, sob luz suave da manhã"
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 92vw"
                    className="object-cover"
                  />
                </motion.div>
              </div>
              <motion.div
                className="absolute -bottom-5 left-5 right-5 flex items-center justify-between gap-3 rounded-full bg-bordeaux px-5 py-3 text-cream shadow-[0_18px_35px_-18px_rgba(59,24,32,0.7)] sm:left-8 sm:right-auto sm:gap-6"
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
              >
                <span className={`${eyebrowClass} text-[10px] text-gold`}>
                  Planejar · Escolher · Recomeçar
                </span>
                <span className="font-serif text-lg italic leading-none text-cream">2027</span>
              </motion.div>
            </div>
          </motion.figure>
        </motion.div>

        <footer className="border-t border-ink/10 pt-5 text-center text-xs leading-relaxed text-ink/45 sm:text-left">
          Um convite para olhar com carinho para onde você está — e para o que você quer construir
          a seguir.
        </footer>
      </div>
    </motion.main>
  )
}
