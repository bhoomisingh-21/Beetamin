import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function AppScreen({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#F4F7F5] text-[#10231C]">
      {children}
    </div>
  )
}

export function AppButton({
  children,
  variant = 'primary',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' }) {
  const look =
    variant === 'primary'
      ? 'bg-[#0F6E56] text-white'
      : 'bg-transparent text-[#0F6E56]'
  return (
    <button
      type="button"
      {...props}
      className={`h-12 w-full rounded-full text-sm font-bold transition active:scale-[0.98] disabled:opacity-50 ${look} ${props.className ?? ''}`}
    >
      {children}
    </button>
  )
}

export function AppOption({
  selected,
  title,
  detail,
  onClick,
}: {
  selected?: boolean
  title: string
  detail?: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-2xl border px-4 py-4 text-left transition active:scale-[0.99] ${
        selected ? 'border-[#0F6E56] bg-[#E7F3EF]' : 'border-[#E6EBE8] bg-white'
      }`}
    >
      <span className="block text-base font-semibold">{title}</span>
      {detail ? <span className="mt-1 block text-sm text-[#5C6B66]">{detail}</span> : null}
    </button>
  )
}

export function AppProgress({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-[#0F6E56]' : 'bg-[#E1E7E4]'}`}
        />
      ))}
    </div>
  )
}
