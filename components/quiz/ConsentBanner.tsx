'use client'

import { motion } from 'framer-motion'

import { focusRing } from './styles'

interface ConsentBannerProps {
  onDecide: (granted: boolean) => void
}

export function ConsentBanner({ onDecide }: ConsentBannerProps) {
  return (
    <motion.aside
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      aria-label="Preferências de privacidade"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-2xl border border-gold/30 bg-bordeaux p-4 text-cream shadow-[0_30px_60px_-20px_rgba(59,24,32,0.8)] sm:flex-row sm:items-center sm:gap-5 sm:p-5"
    >
      <p className="flex-1 text-[13px] leading-relaxed text-cream/80">
        Com sua autorização, usamos cookies de análise para medir visitas e ações gerais. Suas respostas abertas e alternativas não são enviadas ao Google Analytics ou Meta Pixel; ficam na sessão privada do quiz por até 30 dias para gerar e recuperar seu resultado.
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onDecide(false)}
          className={`rounded-full px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-cream/75 transition-colors hover:text-cream ${focusRing}`}
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => onDecide(true)}
          className={`rounded-full bg-gold px-5 py-2.5 text-[12px] font-bold uppercase tracking-[0.14em] text-bordeaux transition-colors hover:bg-cream ${focusRing}`}
        >
          Aceitar
        </button>
      </div>
    </motion.aside>
  )
}
