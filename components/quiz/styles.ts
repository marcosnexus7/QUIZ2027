/** Classes compartilhadas pelos componentes da experiência. */

export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background'

export const primaryButtonClass = `inline-flex items-center justify-center gap-2.5 rounded-full bg-wine px-8 py-4 text-[13px] font-bold uppercase tracking-[0.18em] text-cream shadow-[0_20px_44px_-20px_rgba(100,30,43,0.85)] transition-all duration-200 ease-out hover:bg-bordeaux active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${focusRing}`

export const goldButtonClass = `inline-flex items-center justify-center gap-2.5 rounded-full bg-gold px-8 py-4 text-[13px] font-bold uppercase tracking-[0.18em] text-bordeaux shadow-[0_20px_44px_-20px_rgba(184,138,74,0.75)] transition-all duration-200 ease-out hover:bg-cream hover:shadow-[0_24px_50px_-18px_rgba(184,138,74,0.9)] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${focusRing}`

export const ghostButtonClass = `inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink/60 transition-all duration-200 hover:text-wine active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-35 disabled:active:scale-100 ${focusRing}`

export const eyebrowClass = 'text-[11px] font-bold uppercase tracking-[0.3em]'
