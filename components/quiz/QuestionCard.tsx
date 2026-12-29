'use client'

import type { ReactNode } from 'react'
import { AnimatePresence, motion, type Variants } from 'framer-motion'

import type { PublicQuestion } from '@/lib/questions/types'

import { ProgressBar } from './ProgressBar'
import { EASE_OUT, eyebrowClass } from './styles'

interface QuestionCardProps {
  question: PublicQuestion
  index: number
  total: number
  /** 1 = avançando, -1 = voltando: define o sentido do deslize entre perguntas. */
  direction: number
  children: ReactNode
  footer?: ReactNode
}

const slideVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction >= 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE_OUT } },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -32 : 32,
    transition: { duration: 0.2, ease: 'easeIn' },
  }),
}

export function QuestionCard({
  question,
  index,
  total,
  direction,
  children,
  footer,
}: QuestionCardProps) {
  const typeLabel = question.type === 'multiple-choice' ? 'Múltipla escolha' : 'Resposta livre'

  return (
    <div className="flex w-full flex-col">
      <div className="flex items-center justify-between">
        <p className="font-serif text-2xl font-semibold tracking-tight text-wine">2027</p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-ink/45">
          O ano em que você se escolhe
        </p>
      </div>

      <div className="mt-8">
        <ProgressBar current={index} total={total} categoryLabel={question.categoryLabel} />
      </div>

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={question.id}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          className="mt-8 flex flex-1 flex-col"
        >
          <p className={`${eyebrowClass} text-gold`}>
            Pergunta {String(index + 1).padStart(2, '0')}
            <span className="mx-2 text-ink/25">·</span>
            <span className="text-ink/50">{typeLabel}</span>
          </p>

          <h1 className="mt-4 max-w-2xl text-balance font-serif text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
            {question.text}
          </h1>

          <div className="mt-8">{children}</div>
        </motion.div>
      </AnimatePresence>

      {footer ? <div className="mt-10">{footer}</div> : null}
    </div>
  )
}
