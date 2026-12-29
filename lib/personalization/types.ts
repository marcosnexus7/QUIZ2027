import type { ThemeTag } from '@/lib/questions/types'

export interface FocusArea {
  tag: ThemeTag
  label: string
  description: string
}

/** Resultado personalizado persistido na sessão e exibido na tela de resultado. */
export interface PersonalResult {
  profileId: string
  profileName: string
  essence: string
  /** Parágrafos da leitura personalizada. */
  narrative: string[]
  focusAreas: FocusArea[]
  /** Trecho curto da própria resposta aberta (privado, exibido apenas ao participante). */
  echo: { quote: string } | null
  generatedAt: string
}
