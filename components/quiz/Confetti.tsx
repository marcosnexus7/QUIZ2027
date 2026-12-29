'use client'

import { useEffect, useRef } from 'react'

interface ConfettiProps {
  durationMs?: number
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  spin: number
  color: string
  shape: 'rect' | 'circle'
}

const COLORS = ['#B88A4A', '#F7F1E8', '#641E2B', '#3B1820']

/** Chuva de confetes em canvas (cores da identidade), sem dependências externas. */
export function Confetti({ durationMs = 3600 }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    const context = canvas.getContext('2d')
    if (!context) return

    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const originX = width / 2
    const originY = height * 0.36

    const particles: Particle[] = Array.from({ length: width < 640 ? 55 : 100 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 5 + Math.random() * 10
      return {
        x: originX + (Math.random() - 0.5) * 70,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 7,
        size: 5 + Math.random() * 7,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
      }
    })

    const startedAt = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const elapsed = now - startedAt
      context.clearRect(0, 0, width, height)

      const fade = elapsed > durationMs - 900 ? Math.max(0, (durationMs - elapsed) / 900) : 1

      for (const particle of particles) {
        particle.vy += 0.24
        particle.vx *= 0.992
        particle.x += particle.vx
        particle.y += particle.vy
        particle.rotation += particle.spin

        context.save()
        context.globalAlpha = fade
        context.translate(particle.x, particle.y)
        context.rotate(particle.rotation)
        context.fillStyle = particle.color
        if (particle.shape === 'circle') {
          context.beginPath()
          context.arc(0, 0, particle.size / 2, 0, Math.PI * 2)
          context.fill()
        } else {
          context.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2)
        }
        context.restore()
      }

      if (elapsed < durationMs) {
        frame = requestAnimationFrame(tick)
      } else {
        context.clearRect(0, 0, width, height)
      }
    }

    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [durationMs])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  )
}
