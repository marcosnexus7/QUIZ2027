'use client'

import type { PublicQuestion } from '@/lib/questions/types'

interface OpenAnswerQuestionProps {
  question: PublicQuestion
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  disabled?: boolean
}

export function OpenAnswerQuestion({
  question,
  value,
  onChange,
  onBlur,
  disabled = false,
}: OpenAnswerQuestionProps) {
  const maxLength = question.maxLength ?? 500
  const textareaId = `answer-${question.id}`
  const counterId = `${textareaId}-counter`

  return (
    <div>
      <label htmlFor={textareaId} className="sr-only">
        {question.text}
      </label>
      <textarea
        id={textareaId}
        value={value}
        onChange={(event) => onChange(event.target.value.slice(0, maxLength))}
        onBlur={onBlur}
        maxLength={maxLength}
        rows={6}
        placeholder={question.placeholder ?? 'Escreva com as suas palavras...'}
        disabled={disabled}
        aria-describedby={counterId}
        className="w-full resize-none rounded-2xl border border-ink/15 bg-paper px-5 py-4 text-base leading-relaxed text-ink shadow-[inset_0_1px_2px_rgba(59,24,32,0.06)] outline-none transition placeholder:text-ink/35 focus:border-wine focus:ring-2 focus:ring-gold/50 disabled:opacity-60"
      />
      <div className="mt-2.5 flex items-start justify-between gap-4 text-xs text-ink/50">
        <p className="leading-relaxed">
          Suas respostas são privadas e usadas apenas para personalizar a sua leitura.
        </p>
        <p id={counterId} aria-live="polite" className="shrink-0 font-semibold tabular-nums text-ink/60">
          {value.length}/{maxLength}
        </p>
      </div>
    </div>
  )
}
