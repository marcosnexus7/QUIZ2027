import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import './globals.css'

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
})

// Manrope é variável: um único arquivo cobre todos os pesos usados na interface.
const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '2027 — O Ano em Que Você Se Escolhe | Experiência de autoconhecimento',
  description:
    'Responda 5 perguntas e descubra quais áreas da sua vida merecem mais atenção em 2027. Resultado personalizado, uma recompensa especial e o próximo capítulo da sua virada.',
  generator: 'v0.app',
  openGraph: {
    title: '2027 — O Ano em Que Você Se Escolhe',
    description:
      'Uma experiência de autoconhecimento em 5 perguntas. Descubra suas prioridades para 2027 e desbloqueie sua condição especial.',
    type: 'website',
    locale: 'pt_BR',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#641E2B',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${manrope.variable} bg-background`}>
      <body className="font-sans antialiased">
        <link rel="preconnect" href="https://pay.cakto.com.br" />
        {children}
      </body>
    </html>
  )
}
