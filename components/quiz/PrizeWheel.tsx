'use client'

import { WHEEL_SEGMENTS, type SegmentTone } from '@/lib/rewards'

const TONE_FILL: Record<SegmentTone, string> = {
  wine: '#641E2B',
  bordeaux: '#3B1820',
  gold: '#B88A4A',
  cream: '#F7F1E8',
}

const TONE_TEXT: Record<SegmentTone, string> = {
  wine: '#F7F1E8',
  bordeaux: '#F7F1E8',
  gold: '#3B1820',
  cream: '#641E2B',
}

const SIZE = 400
const CENTER = 200
const RADIUS = 186
const SEGMENT_ANGLE = 360 / WHEEL_SEGMENTS.length

interface PrizeWheelProps {
  /** Rotação acumulada em graus. */
  rotation: number
  /** Valor CSS de transition aplicado ao giro. */
  transition: string
  /** true enquanto a roleta está girando: promove a camada só durante o giro. */
  spinning?: boolean
}

function polar(radius: number, angleInDegrees: number) {
  const radians = ((angleInDegrees - 90) * Math.PI) / 180
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER + radius * Math.sin(radians),
  }
}

function segmentPath(index: number): string {
  const start = index * SEGMENT_ANGLE
  const end = start + SEGMENT_ANGLE
  const from = polar(RADIUS, start)
  const to = polar(RADIUS, end)
  return [
    `M ${CENTER} ${CENTER}`,
    `L ${from.x.toFixed(2)} ${from.y.toFixed(2)}`,
    `A ${RADIUS} ${RADIUS} 0 0 1 ${to.x.toFixed(2)} ${to.y.toFixed(2)}`,
    'Z',
  ].join(' ')
}

function splitLabel(label: string): string[] {
  const words = label.split(' ')
  if (label.length <= 11 || words.length === 1) return [label]
  if (words.length === 2) return words
  const middle = Math.ceil(words.length / 2)
  return [words.slice(0, middle).join(' '), words.slice(middle).join(' ')]
}

/** Roleta visual (SVG) com 8 casas, ponteiro fixo no topo e cubo central. */
export function PrizeWheel({ rotation, transition, spinning = false }: PrizeWheelProps) {
  return (
    <div className="relative aspect-square w-full select-none">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label="Roleta de uma única chance com bônus surpresa garantido"
        className="h-full w-full drop-shadow-[0_36px_50px_rgba(0,0,0,0.38)]"
      >
        <circle cx={CENTER} cy={CENTER} r={198} fill="#3B1820" />

        <g
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: '200px 200px',
            transition,
            willChange: spinning ? 'transform' : undefined,
          }}
        >
          {WHEEL_SEGMENTS.map((segment, index) => {
            const lines = splitLabel(segment.label)
            const midAngle = index * SEGMENT_ANGLE + SEGMENT_ANGLE / 2
            const firstLineY = CENTER - (lines.length === 1 ? 128 : 134)

            return (
              <g key={segment.id}>
                <path
                  d={segmentPath(index)}
                  fill={TONE_FILL[segment.tone]}
                  stroke="#B88A4A"
                  strokeOpacity={0.5}
                  strokeWidth={1.2}
                />
                <g transform={`rotate(${midAngle} ${CENTER} ${CENTER})`}>
                  <text
                    x={CENTER}
                    y={firstLineY}
                    textAnchor="middle"
                    fill={TONE_TEXT[segment.tone]}
                    style={{
                      fontFamily: 'var(--font-manrope), sans-serif',
                      fontSize: 12.5,
                      fontWeight: 800,
                      letterSpacing: '0.045em',
                    }}
                  >
                    {lines.map((line, lineIndex) => (
                      <tspan key={line} x={CENTER} dy={lineIndex === 0 ? 0 : 15}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              </g>
            )
          })}

          {WHEEL_SEGMENTS.map((segment, index) => {
            const point = polar(RADIUS - 1, index * SEGMENT_ANGLE)
            return (
              <circle
                key={`dot-${segment.id}`}
                cx={point.x}
                cy={point.y}
                r={3.2}
                fill="#F7F1E8"
                stroke="#B88A4A"
                strokeWidth={1}
              />
            )
          })}
        </g>

        <circle cx={CENTER} cy={CENTER} r={RADIUS + 8.5} fill="none" stroke="#B88A4A" strokeWidth={4} />
        <circle cx={CENTER} cy={CENTER} r={54} fill="#F7F1E8" stroke="#B88A4A" strokeWidth={3} />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={44}
          fill="none"
          stroke="#B88A4A"
          strokeOpacity={0.45}
          strokeWidth={1}
        />
        <text
          x={CENTER}
          y={195}
          textAnchor="middle"
          fill="#641E2B"
          style={{ fontFamily: 'var(--font-cormorant), serif', fontSize: 32, fontWeight: 600 }}
        >
          2027
        </text>
        <text
          x={CENTER}
          y={214}
          textAnchor="middle"
          fill="#B88A4A"
          style={{
            fontFamily: 'var(--font-manrope), sans-serif',
            fontSize: 7.5,
            fontWeight: 800,
            letterSpacing: '0.24em',
          }}
        >
          CAPÍTULO
        </text>
      </svg>

      <div
        aria-hidden="true"
        className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-[62%]"
      >
        <svg
          width="36"
          height="44"
          viewBox="0 0 36 44"
          className="drop-shadow-[0_8px_12px_rgba(0,0,0,0.4)]"
        >
          <polygon
            points="18,42 3,17 9,6 18,2 27,6 33,17"
            fill="#F7F1E8"
            stroke="#B88A4A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="15" r="5" fill="#641E2B" />
        </svg>
      </div>
    </div>
  )
}
