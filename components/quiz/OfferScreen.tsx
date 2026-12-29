'use client'

import type { MouseEvent } from 'react'
import { motion, type Variants } from 'framer-motion'
import {
  ArrowUpRight,
  Compass,
  LayoutList,
  LockKeyhole,
  Repeat,
  RotateCcw,
  Sparkles,
  Sunrise,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react'

import { offerConfig, getOfferPricing } from '@/config/offer'
import { track } from '@/lib/analytics'
import { getCheckoutUrl } from '@/lib/checkout'
import { formatBRL } from '@/lib/format'

import { EbookMockup } from './EbookMockup'
import { EASE_OUT, eyebrowClass, ghostButtonClass, goldButtonClass } from './styles'

interface OfferScreenProps {
  onRestart: () => void
  restarting: boolean
  restartError: string | null
}

const BENEFITS = [
  { icon: LayoutList, label: 'Aprenda a organizar sua vida' },
  { icon: Target, label: 'Defina objetivos possíveis' },
  { icon: Repeat, label: 'Desenvolva hábitos melhores' },
  { icon: Wallet, label: 'Organize suas finanças' },
  { icon: Compass, label: 'Estabeleça novas prioridades' },
  { icon: Sunrise, label: 'Construa uma rotina equilibrada' },
  { icon: TrendingUp, label: 'Acompanhe sua evolução pessoal' },
]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
}

const benefitsContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } },
}

const benefitItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
}

export function OfferScreen({ onRestart, restarting, restartError }: OfferScreenProps) {
  const pricing = getOfferPricing()
  const checkoutUrl = getCheckoutUrl()

  function handleCheckout(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()

    track('checkout_clicked', {
      discountPercentage: pricing.discountPercentage,
      source: 'offer',
    })

    void fetch('/api/quiz/checkout', { method: 'POST', keepalive: true }).catch(() => {})

    // Dentro de iframes (ex.: preview da v0), abre o checkout em uma nova aba.
    if (window.self !== window.top) {
      window.open(checkoutUrl, '_blank', 'noopener,noreferrer')
    } else {
      window.location.href = checkoutUrl
    }
  }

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
        className="pointer-events-none absolute -left-48 top-32 z-0 h-[620px] w-[620px] bg-[radial-gradient(circle,rgba(184,138,74,0.16),transparent_64%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 sm:py-10">
        <header className="flex items-center justify-between gap-3 border-b border-ink/10 pb-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-serif text-3xl font-semibold leading-none text-wine">2027</span>
            <span aria-hidden="true" className="hidden h-6 w-px bg-gold/60 sm:block" />
            <span className="hidden font-serif text-[15px] italic leading-tight text-ink/70 sm:inline">
              O ano em que você se escolhe
            </span>
          </div>
          <button
            type="button"
            onClick={onRestart}
            disabled={restarting}
            className={`${ghostButtonClass} shrink-0`}
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span className="hidden sm:inline">Refazer a experiência</span>
            <span className="sm:hidden">Refazer</span>
          </button>
        </header>

        {restartError ? (
          <p
            role="alert"
            className="mx-auto mt-4 max-w-xl rounded-xl border border-wine/25 bg-wine/5 px-4 py-3 text-center text-sm text-wine"
          >
            {restartError}
          </p>
        ) : null}

        <motion.section
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto mt-10 max-w-3xl text-center"
        >
          <motion.p variants={item} className={`${eyebrowClass} text-gold`}>
            Seu próximo capítulo
          </motion.p>
          <motion.h1
            variants={item}
            className="mt-4 text-balance font-serif text-4xl font-semibold uppercase leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[3.7rem]"
          >
            Seu próximo capítulo <em className="italic text-wine">começa agora.</em>
          </motion.h1>
          <motion.p
            variants={item}
            className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-ink/70 sm:text-lg"
          >
            Você já identificou o que deseja transformar. Agora chegou a hora de organizar seus
            próximos passos.
          </motion.p>
        </motion.section>

        <div className="mx-auto mt-7 max-w-xl text-center">
          <a
            href={checkoutUrl}
            onClick={handleCheckout}
            rel="noopener noreferrer"
            className={`${goldButtonClass} group w-full text-center sm:w-auto`}
          >
            {pricing.promotionLive ? 'Resgatar meu desconto no checkout' : 'Conhecer o e-book no checkout'}
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <p className="mt-2 text-xs text-ink/55">
            {pricing.promotionLive
              ? `${formatBRL(pricing.displayPriceCents)} com ${pricing.discountPercentage}% de desconto aplicado.`
              : 'Preço e condições confirmados no checkout oficial.'}
          </p>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:mt-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: EASE_OUT }}
            className="lg:sticky lg:top-8"
          >
            <figure
              role="img"
              aria-label="Mockup do e-book 2027 — O ano em que você se escolhe, com capa vinho e detalhes dourados"
              className="mx-auto w-full max-w-[340px]"
            >
              <EbookMockup />
            </figure>

            {pricing.promotionLive ? (
              <p className="mx-auto -mt-1 flex w-fit max-w-full items-center gap-2 rounded-full border border-gold/45 bg-wine px-4 py-2 text-center text-[10px] font-extrabold uppercase tracking-[0.16em] text-cream sm:text-[11px]">
                <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-gold" />
                Você garantiu {pricing.discountPercentage}% de desconto!
              </p>
            ) : null}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: EASE_OUT }}
          >
            <p className={`${eyebrowClass} flex items-center gap-3 text-gold`}>
              <span aria-hidden="true" className="h-px w-6 bg-gold" />
              E-book digital
            </p>
            <h2 className="mt-3 text-balance font-serif text-3xl font-semibold uppercase leading-tight tracking-tight text-ink sm:text-4xl">
              2027 — O ano em que você se escolhe
            </h2>
            <p className="mt-4 text-pretty text-[15px] leading-relaxed text-ink/70">
              Um e-book para acompanhar você na organização da sua vida: objetivos, hábitos,
              finanças, prioridades e uma rotina que combine com a pessoa que você está se tornando.
            </p>

            <motion.ul
              variants={benefitsContainer}
              initial="hidden"
              animate="show"
              className="mt-8 grid gap-3 sm:grid-cols-2"
            >
              {BENEFITS.map(({ icon: Icon, label }) => (
                <motion.li
                  key={label}
                  variants={benefitItem}
                  whileHover={{ y: -3, transition: { duration: 0.2, ease: 'easeOut' } }}
                  className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-paper px-4 py-3.5 shadow-[0_16px_40px_-34px_rgba(59,24,32,0.55)]"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-wine/10 text-wine">
                    <Icon aria-hidden="true" className="size-[18px]" strokeWidth={1.8} />
                  </span>
                  <span className="text-sm font-medium leading-snug text-ink/80">{label}</span>
                </motion.li>
              ))}
            </motion.ul>

            <div className="mt-8 rounded-[1.75rem] bg-bordeaux p-6 text-cream shadow-[0_45px_85px_-45px_rgba(59,24,32,0.9)] sm:p-8">
              {pricing.promotionLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-bordeaux">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  Você garantiu {pricing.discountPercentage}% de desconto!
                </span>
              ) : null}

              <h3 className="mt-5 font-serif text-3xl font-semibold leading-tight text-gold sm:text-4xl">
                {pricing.promotionLive
                  ? `Você ganhou ${pricing.discountPercentage}% de desconto!`
                  : 'Comece a colocar suas descobertas em prática.'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">
                {pricing.promotionLive
                  ? `${formatBRL(pricing.displayPriceCents)} no checkout, com o desconto aplicado.`
                  : `Conheça o e-book no checkout oficial. Preço atual: ${formatBRL(pricing.originalPriceCents)}.`}
              </p>

              <a
                href={checkoutUrl}
                onClick={handleCheckout}
                rel="noopener noreferrer"
                className={`${goldButtonClass} group mt-6 w-full text-center`}
              >
                {pricing.promotionLive ? 'Resgatar meu desconto e começar' : 'Quero colocar meus planos em prática'}
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-cream/60">
                <LockKeyhole aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-gold" />
                Você será direcionada ao checkout oficial da Cakto para concluir a sua compra. Os
                complementos opcionais aparecem no checkout.
              </p>
            </div>
          </motion.div>
        </div>

        <footer className="mt-14 flex flex-col gap-2 border-t border-ink/10 pt-6 text-xs leading-relaxed text-ink/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {offerConfig.productName} · 2027 — O ano em que você se escolhe. Valores e condições
            exibidos no checkout oficial.
          </p>
          {offerConfig.supportContact ? (
            <p>
              Dúvidas?{' '}
              <a
                href={`mailto:${offerConfig.supportContact}`}
                className="font-semibold text-wine underline underline-offset-4"
              >
                {offerConfig.supportContact}
              </a>
            </p>
          ) : null}
        </footer>
      </div>
    </motion.main>
  )
}
