'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

const ITEM = 56

export function WheelColumn({
  values,
  value,
  onChange,
  suffix = '',
}: {
  values: number[]
  value: number
  onChange: (next: number) => void
  suffix?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const lock = useRef(false)
  const index = Math.max(0, values.indexOf(value))

  useEffect(() => {
    const el = ref.current
    if (!el) return
    lock.current = true
    el.scrollTop = index * ITEM
    const timer = window.setTimeout(() => {
      lock.current = false
    }, 80)
    return () => window.clearTimeout(timer)
  }, [index, values])

  function handleScroll() {
    const el = ref.current
    if (!el || lock.current) return
    const nextIndex = Math.min(values.length - 1, Math.max(0, Math.round(el.scrollTop / ITEM)))
    const next = values[nextIndex]
    if (next !== value) onChange(next)
  }

  return (
    <div className="relative h-[280px] w-full">
      <div className="pointer-events-none absolute inset-x-3 top-1/2 z-10 h-14 -translate-y-1/2 rounded-2xl bg-[#EEF6F2]" />
      <div
        ref={ref}
        onScroll={handleScroll}
        className="app-wheel relative z-20 h-full snap-y snap-mandatory overflow-y-auto"
      >
        <div className="h-[112px]" />
        {values.map((item) => {
          const active = item === value
          return (
            <div
              key={item}
              className={`flex h-14 snap-center items-center justify-center ${
                active ? 'text-[40px] font-bold text-[#1A1A1A]' : 'text-[26px] font-medium text-[#C5C5C5]'
              }`}
            >
              {item}
              {suffix}
            </div>
          )
        })}
        <div className="h-[112px]" />
      </div>
    </div>
  )
}

export function NumberWheel({
  min,
  max,
  value,
  onChange,
  suffix,
}: {
  min: number
  max: number
  value: number
  onChange: (next: number) => void
  suffix?: string
}) {
  const values = useMemo(() => Array.from({ length: max - min + 1 }, (_, i) => min + i), [min, max])
  const safe = Math.min(max, Math.max(min, value))
  return <WheelColumn values={values} value={safe} onChange={onChange} suffix={suffix} />
}

function cmToFeet(cm: number) {
  const inches = Math.round(cm / 2.54)
  return { feet: Math.floor(inches / 12), inches: inches % 12 }
}

function feetToCm(feet: number, inches: number) {
  return Math.round((feet * 12 + inches) * 2.54)
}

export function HeightWheel({
  cm,
  onChange,
}: {
  cm: number
  onChange: (next: number) => void
}) {
  const [unit, setUnit] = useState<'ft' | 'cm'>('ft')
  const parsed = cmToFeet(cm || 165)
  const feetValues = useMemo(() => [3, 4, 5, 6, 7], [])
  const inchValues = useMemo(() => Array.from({ length: 12 }, (_, i) => i), [])
  const cmValues = useMemo(() => Array.from({ length: 171 }, (_, i) => 80 + i), [])

  return (
    <div className="mt-6">
      {unit === 'ft' ? (
        <div className="grid grid-cols-2 gap-2">
          <WheelColumn
            values={feetValues}
            value={Math.min(7, Math.max(3, parsed.feet))}
            suffix="'"
            onChange={(feet) => onChange(feetToCm(feet, parsed.inches))}
          />
          <WheelColumn
            values={inchValues}
            value={parsed.inches}
            suffix={'"'}
            onChange={(inches) => onChange(feetToCm(parsed.feet, inches))}
          />
        </div>
      ) : (
        <WheelColumn values={cmValues} value={Math.min(250, Math.max(80, cm || 165))} onChange={onChange} />
      )}
      <div className="mt-6 flex justify-center">
        <div className="flex rounded-full bg-[#EEF1EF] p-1">
          <button
            type="button"
            onClick={() => setUnit('ft')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${
              unit === 'ft' ? 'bg-[#1B6B4A] text-white' : 'text-[#6B6B6B]'
            }`}
          >
            Ft/In
          </button>
          <button
            type="button"
            onClick={() => setUnit('cm')}
            className={`rounded-full px-4 py-1.5 text-[13px] font-semibold ${
              unit === 'cm' ? 'bg-[#1B6B4A] text-white' : 'text-[#6B6B6B]'
            }`}
          >
            Cm
          </button>
        </div>
      </div>
    </div>
  )
}
