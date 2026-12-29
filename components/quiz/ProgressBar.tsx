'use client'

import { motion } from 'framer-motion'

import { EASE_OUT } from './styles'

interface ProgressBarProps {
  /** Índice da pergunta atual (base zero). */
  current: number
  total: number
  categoryLabel: string
}

export function ProgressBar({ current, total, categoryLabel }: ProgressBarProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink/55">
          {String(current + 1).padStart(2, '0')}
          <span className="text-ink/30"> / {String(total).padStart(2, '0')}</span>
        </p>
        <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
          {categoryLabel}
        </p>
      </div>
      <div
        className="relative mt-3 h-[3px] w-full overflow-hidden rounded-full bg-ink/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current + 1}
        aria-valuetext={`Pergunta ${current + 1} de ${total}`}
        aria-label="Progresso do quiz"
      >
        {/* Transform (scaleX) em vez de width: anima na GPU sem recalcular layout a cada quadro. */}
        <motion.div
          className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-wine to-gold"
          initial={false}
          animate={{ scaleX: (current + 1) / total }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
        />
      </div>
    </div>
  )
}
