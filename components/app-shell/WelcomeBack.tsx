'use client'

import { useEffect } from 'react'

const PIECES = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(i * 17) % 100}%`,
  delay: `${(i % 9) * 0.12}s`,
  duration: `${2.4 + (i % 5) * 0.25}s`,
  color: i % 3 === 0 ? '#F4A3A8' : i % 3 === 1 ? '#E85A6A' : '#F07A72',
  rotate: `${(i * 37) % 360}deg`,
  size: 6 + (i % 5),
}))

export function WelcomeBack({ name, onDone }: { name: string; onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 2400)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <div className="app-patient relative flex min-h-dvh flex-col items-center overflow-hidden bg-[#F7F7F7] px-6 pt-[max(5.5rem,env(safe-area-inset-top))] text-center">
      <p className="text-[22px] font-medium text-[#2A2A2A]">Welcome back</p>
      <h1 className="mt-1 text-[42px] font-bold tracking-tight text-[#1A1A1A]">{name}!</h1>
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {PIECES.map((piece) => (
          <span
            key={piece.id}
            className="absolute top-[-12px] animate-[app-confetti_linear_forwards]"
            style={{
              left: piece.left,
              width: piece.size,
              height: piece.size * (piece.id % 2 === 0 ? 1.6 : 1),
              background: piece.color,
              borderRadius: piece.id % 4 === 0 ? '999px' : '2px',
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              transform: `rotate(${piece.rotate})`,
            }}
          />
        ))}
      </div>
    </div>
  )
}
