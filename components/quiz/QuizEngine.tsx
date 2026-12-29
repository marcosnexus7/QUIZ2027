'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, LoaderCircle } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

import { track } from '@/lib/analytics'
import { scrollPageToTop } from '@/lib/scroll'
import type { PublicQuestion } from '@/lib/questions/types'
import type { ClientAnswer } from '@/lib/quiz/types'

import { MultipleChoiceQuestion } from './MultipleChoiceQuestion'
import { OpenAnswerQuestion } from './OpenAnswerQuestion'
import { QuestionCard } from './QuestionCard'
import { EASE_OUT, eyebrowClass, ghostButtonClass, primaryButtonClass } from './styles'

interface QuizEngineProps {
  questions: PublicQuestion[]
  initialAnswers: Record<string, ClientAnswer>
  initialIndex: number
  /** Chamado depois que a última resposta foi salva com sucesso. */
  onFinished: () => void | Promise<void>
}

type PersistibleAnswer = ClientAnswer

async function postJson(url: string, body: Record<string, unknown>): Promise<void> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null
    throw new Error(data?.error ?? 'Não foi possível salvar. Verifique a sua conexão e tente novamente.')
  }
}

export function QuizEngine({
  questions,
  initialAnswers,
  initialIndex,
  onFinished,
}: QuizEngineProps) {
  const total = questions.length
  const [index, setIndex] = useState(() => Math.min(Math.max(initialIndex, 0), total - 1))
  const [answers, setAnswers] = useState<Record<string, ClientAnswer>>(initialAnswers)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [direction, setDirection] = useState(1)
  const busyRef = useRef(false)
  const saveChainRef = useRef<Promise<void>>(Promise.resolve())
  const debounceRef = useRef<number | null>(null)

  const question = questions[index]
  const currentAnswer = answers[question.id]

  // Serializa as gravações (autosave + navegação) para que uma resposta nunca sobrescreva outra fora de ordem.
  function enqueueSave(task: () => Promise<void>): Promise<void> {
    const next = saveChainRef.current.then(task, task)
    saveChainRef.current = next.catch(() => {})
    return next
  }

  function clearPendingDebounce() {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current)
    }
  }, [])

  function setAnswer(answer: ClientAnswer) {
    setAnswers((previous) => ({ ...previous, [question.id]: answer }))
    setError(null)
  }

  async function persistAnswer(
    target: PublicQuestion,
    answer: PersistibleAnswer,
    nextIndex: number,
  ): Promise<void> {
    if (target.type === 'multiple-choice') {
      await postJson('/api/quiz/answer', {
        questionId: target.id,
        optionId: answer.optionId,
        quizIndex: nextIndex,
      })
      return
    }

    await postJson('/api/quiz/answer', {
      questionId: target.id,
      text: answer.skipped ? '' : (answer.text ?? ''),
      skipped: Boolean(answer.skipped),
      quizIndex: nextIndex,
    })
  }

  /** Salva a alternativa e avança sem exigir um segundo toque. */
  async function handleSelectOption(optionId: string) {
    if (busyRef.current) return
    const answer: ClientAnswer = { kind: 'choice', optionId }
    setAnswer(answer)
    busyRef.current = true
    setBusy(true)

    const target = question
    const nextIndex = Math.min(index + 1, total - 1)

    try {
      await enqueueSave(() => persistAnswer(target, answer, nextIndex))
      track('question_answered', {
        questionNumber: index + 1,
        questionType: target.type,
        category: target.category,
      })
      if (index === total - 1) {
        await onFinished()
      } else {
        setDirection(1)
        setIndex(nextIndex)
        scrollPageToTop()
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível salvar. Escolha novamente para tentar.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  /** Salva o texto enquanto a pessoa escreve (com pausa) e ao sair do campo. */
  function handleTextChange(text: string) {
    const answer: ClientAnswer = { kind: 'open', text, skipped: false }
    setAnswer(answer)
    clearPendingDebounce()

    const target = question
    const targetIndex = index
    if (text.trim().length === 0) return

    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null
      void enqueueSave(() => persistAnswer(target, { kind: 'open', text, skipped: false }, targetIndex)).catch(
        () => {},
      )
    }, 600)
  }

  function handleTextBlur() {
    clearPendingDebounce()
    const text = (currentAnswer?.text ?? '').trim()
    if (!text || currentAnswer?.skipped) return
    const target = question
    const targetIndex = index
    const answer: ClientAnswer = { kind: 'open', text, skipped: false }
    void enqueueSave(() => persistAnswer(target, answer, targetIndex)).catch(() => {})
  }

  function canContinue(): boolean {
    if (question.type === 'multiple-choice') {
      return Boolean(currentAnswer?.optionId)
    }
    return (currentAnswer?.text ?? '').trim().length > 0
  }

  async function handleContinue() {
    if (busyRef.current) return

    if (!canContinue()) {
      setError(
        question.type === 'multiple-choice'
          ? 'Escolha uma alternativa para continuar.'
          : 'Escreva algumas palavras ou escolha “Prefiro não responder”.',
      )
      return
    }

    busyRef.current = true
    setBusy(true)
    setError(null)

    const nextIndex = Math.min(index + 1, total - 1)

    try {
      clearPendingDebounce()
      await enqueueSave(() => persistAnswer(question, currentAnswer, nextIndex))
      track('question_answered', {
        questionNumber: index + 1,
        questionType: question.type,
        category: question.category,
      })

      if (index === total - 1) {
        await onFinished()
      } else {
        setDirection(1)
        setIndex(nextIndex)
        scrollPageToTop()
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  async function handleSkip() {
    if (busyRef.current || question.type !== 'open') return

    busyRef.current = true
    setBusy(true)
    setError(null)

    const skipped: ClientAnswer = { kind: 'open', text: '', skipped: true }
    const nextIndex = Math.min(index + 1, total - 1)

    try {
      clearPendingDebounce()
      setAnswers((previous) => ({ ...previous, [question.id]: skipped }))
      await enqueueSave(() => persistAnswer(question, skipped, nextIndex))
      track('question_answered', {
        questionNumber: index + 1,
        questionType: question.type,
        category: question.category,
      })

      if (index === total - 1) {
        await onFinished()
      } else {
        setDirection(1)
        setIndex(nextIndex)
        scrollPageToTop()
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível salvar. Tente novamente.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  async function handleBack() {
    if (index === 0 || busyRef.current) return

    busyRef.current = true
    setBusy(true)
    setError(null)

    const previousIndex = index - 1
    const hasAnswer =
      question.type === 'multiple-choice'
        ? Boolean(currentAnswer?.optionId)
        : Boolean(currentAnswer?.text?.trim()) || Boolean(currentAnswer?.skipped)

    try {
      clearPendingDebounce()
      if (hasAnswer && currentAnswer) {
        await enqueueSave(() => persistAnswer(question, currentAnswer, previousIndex))
      } else {
        await enqueueSave(() => postJson('/api/quiz/position', { quizIndex: previousIndex }))
      }
      setDirection(-1)
      setIndex(previousIndex)
      scrollPageToTop()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Não foi possível voltar. Tente novamente.')
    } finally {
      busyRef.current = false
      setBusy(false)
    }
  }

  const footer = (
    <div>
      <AnimatePresence>
        {error ? (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="mb-4 rounded-xl border border-wine/25 bg-wine/5 px-4 py-3 text-sm text-wine"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <button
            type="button"
            onClick={handleBack}
            disabled={index === 0 || busy}
            className={ghostButtonClass}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar
          </button>

          {question.type === 'open' ? (
            <button
              type="button"
              onClick={handleSkip}
              disabled={busy}
              className={`${ghostButtonClass} whitespace-nowrap`}
            >
              Prefiro não responder
            </button>
          ) : null}
        </div>

        {question.type === 'open' ? (
          <button
            type="button"
            onClick={handleContinue}
            disabled={busy || !canContinue()}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            {busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
            {index === total - 1 ? 'Concluir' : 'Continuar'}
            {!busy ? <ArrowRight aria-hidden="true" className="size-4" /> : null}
          </button>
        ) : null}
      </div>
    </div>
  )

  return (
    <motion.main
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: EASE_OUT }}
      className="paper-grain relative min-h-dvh overflow-hidden bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-48 z-0 h-[640px] w-[640px] bg-[radial-gradient(circle,rgba(184,138,74,0.16),transparent_64%)]"
      />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 py-5 sm:px-8 sm:py-10">
        <QuestionCard
          question={question}
          index={index}
          total={total}
          direction={direction}
          footer={footer}
        >
          {question.type === 'multiple-choice' ? (
            <MultipleChoiceQuestion
              question={question}
              selectedOptionId={currentAnswer?.optionId}
              onSelect={handleSelectOption}
              disabled={busy}
            />
          ) : (
            <OpenAnswerQuestion
              question={question}
              value={currentAnswer?.text ?? ''}
              onChange={handleTextChange}
              onBlur={handleTextBlur}
              disabled={busy}
            />
          )}
        </QuestionCard>

        <p className={`${eyebrowClass} mt-8 text-center text-ink/35`}>
          Você pode voltar e ajustar suas respostas a qualquer momento
        </p>
      </div>
    </motion.main>
  )
}
