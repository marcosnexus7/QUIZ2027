import type {
  CategoryId,
  ClosedIntent,
  MultipleChoiceQuestion,
  OpenIntent,
  OpenQuestion,
  ThemeTag,
} from './types'

export const OPEN_ANSWER_MAX_LENGTH = 500

type OptionInput = [label: string, tags?: ThemeTag[]]

/** Cria uma pergunta fechada com alternativas numeradas automaticamente. */
export function mc(
  id: string,
  category: CategoryId,
  intent: ClosedIntent,
  cluster: string,
  weight: number,
  text: string,
  tags: ThemeTag[],
  options: OptionInput[],
): MultipleChoiceQuestion {
  return {
    id,
    type: 'multiple-choice',
    category,
    intent,
    cluster,
    weight,
    text,
    tags,
    options: options.map(([label, optionTags = []], index) => ({
      id: `${id}-o${index + 1}`,
      label,
      tags: optionTags,
    })),
  }
}

/** Cria uma pergunta aberta (limite de 500 caracteres). */
export function open(
  id: string,
  category: CategoryId,
  intent: OpenIntent,
  cluster: string,
  weight: number,
  text: string,
  placeholder: string,
  tags: ThemeTag[],
): OpenQuestion {
  return {
    id,
    type: 'open',
    category,
    intent,
    cluster,
    weight,
    text,
    placeholder,
    maxLength: OPEN_ANSWER_MAX_LENGTH,
    tags,
  }
}
