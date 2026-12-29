'use client'

import { Check } from 'lucide-react'

import type { PublicQuestion } from '@/lib/questions/types'

interface MultipleChoiceQuestionProps {
  question: PublicQuestion
  selectedOptionId: string | undefined
  onSelect: (optionId: string) => void
  disabled?: boolean
}

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export function MultipleChoiceQuestion({
  question,
  selectedOptionId,
  onSelect,
  disabled = false,
}: MultipleChoiceQuestionProps) {
  const options = question.options ?? []

  return (
    <fieldset disabled={disabled} className="border-0 p-0">
      <legend className="sr-only">{question.text}</legend>
      <div className="grid gap-3">
        {options.map((option, index) => {
          const checked = selectedOptionId === option.id
          return (
            <label
              key={option.id}
              className={`group relative block transition-transform duration-150 active:scale-[0.99] ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={checked}
                onChange={() => onSelect(option.id)}
                className="peer sr-only"
              />
              <span className="flex items-start gap-4 rounded-2xl border border-ink/12 bg-paper px-4 py-4 shadow-[0_10px_30px_-24px_rgba(59,24,32,0.45)] transition-all duration-200 peer-checked:border-wine peer-checked:bg-wine peer-checked:text-cream peer-checked:shadow-[0_18px_38px_-22px_rgba(100,30,43,0.7)] peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background hover:-translate-y-0.5 hover:border-gold/70 sm:items-center sm:px-5">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full border border-ink/20 text-[11px] font-bold text-ink/55 transition-[color,background-color,border-color,transform] duration-200 group-has-[:checked]:scale-110 group-has-[:checked]:border-gold group-has-[:checked]:bg-gold group-has-[:checked]:text-bordeaux"
                >
                  {LETTERS[index] ?? index + 1}
                </span>
                <span className="flex-1 text-[15px] leading-relaxed sm:text-base">
                  {option.label}
                </span>
                <Check
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 scale-50 text-gold opacity-0 transition-all duration-200 group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100 sm:mt-0"
                  strokeWidth={3}
                />
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
