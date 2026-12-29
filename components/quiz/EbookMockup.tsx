'use client'

import { motion } from 'framer-motion'

import { EASE_OUT } from './styles'

/** Mockup do e-book em CSS puro, com a identidade vinho, bege e dourado. */
export function EbookMockup() {
  return (
    <div className="relative mx-auto flex w-full max-w-[300px] items-center justify-center pb-8 pt-6">
      <motion.div
        className="relative aspect-[2/3] w-[76%]"
        initial={{ opacity: 0, y: 26, rotate: -3 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.85, ease: EASE_OUT }}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ y: [0, -7, 0], rotate: [0, -0.5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
        >
          {/* Borda das páginas */}
          <div
            aria-hidden="true"
            className="absolute inset-y-[7px] right-[-9px] w-[12px] rounded-r-[3px] bg-[repeating-linear-gradient(to_bottom,#ffffff_0px,#ffffff_2px,#d9cfc0_2px,#d9cfc0_4px)] shadow-[4px_6px_14px_-6px_rgba(59,24,32,0.45)]"
          />

          {/* Capa */}
          <div className="absolute inset-0 overflow-hidden rounded-l-[4px] rounded-r-[8px] bg-[linear-gradient(135deg,#6f2231_0%,#641e2b_45%,#3b1820_100%)] p-[7%] shadow-[0_38px_60px_-28px_rgba(59,24,32,0.75),0_12px_22px_-14px_rgba(59,24,32,0.55)]">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[10px] bg-[linear-gradient(to_right,rgba(0,0,0,0.3),rgba(255,255,255,0.06))]"
            />
            <div aria-hidden="true" className="absolute inset-y-0 left-[14px] w-px bg-gold/30" />

            <div className="relative flex h-full flex-col rounded-[3px] border border-gold/60 px-[9%] py-[11%] text-center">
              <span className="font-serif text-[10px] italic leading-snug tracking-wide text-cream/70 sm:text-[11px]">
                Uma experiência de autoconhecimento
              </span>
              <div aria-hidden="true" className="mx-auto mt-3 h-px w-10 bg-gold/70" />
              <span className="mt-3 font-serif text-[3.3rem] font-semibold leading-none text-gold sm:mt-4 sm:text-[4rem]">
                2027
              </span>
              <span className="mt-3 font-serif text-[1.1rem] uppercase leading-tight tracking-[0.08em] text-cream sm:text-[1.3rem]">
                O ano em que você se escolhe
              </span>
              <div className="mt-auto pt-4">
                <span className="inline-block rounded-full border border-gold/60 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.24em] text-cream/85">
                  E-book digital
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute bottom-2 left-1/2 h-5 w-[68%] -translate-x-1/2 rounded-[100%] bg-bordeaux/25 blur-xl"
      />
    </div>
  )
}
