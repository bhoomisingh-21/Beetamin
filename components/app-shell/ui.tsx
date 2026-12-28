import type { ButtonHTMLAttributes, ReactNode } from 'react'

export const APP_GREEN = '#1B6B4A'

export function AppScreen({ children }: { children: ReactNode }) {
  return (
    <div className="app-patient mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#F7F7F5] text-[#1A1A1A]">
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
      ? 'bg-[#1B6B4A] text-white'
      : 'bg-transparent text-[#1B6B4A]'
  return (
    <button
      type="button"
      {...props}
      className={`h-12 w-full rounded-xl text-sm font-semibold transition active:scale-[0.98] disabled:opacity-50 ${look} ${props.className ?? ''}`}
    >
      {children}
    </button>
  )
}

export function AppOption({
  selected,
  title,
  detail,
  icon,
  onClick,
}: {
  selected?: boolean
  title: string
  detail?: string
  icon?: ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition active:scale-[0.99] ${
        selected ? 'ring-2 ring-[#1B6B4A]' : ''
      }`}
    >
      {icon ? <span className="grid h-8 w-8 shrink-0 place-items-center text-[#1A1A1A]">{icon}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-[#1A1A1A]">{title}</span>
        {detail ? <span className="mt-0.5 block text-sm text-[#8A8A8A]">{detail}</span> : null}
      </span>
      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border ${
          selected ? 'border-[#1B6B4A] bg-[#1B6B4A] text-white' : 'border-[#C8C8C8] bg-white'
        }`}
        aria-hidden
      >
        {selected ? (
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <path d="M3.5 8.2 6.4 11l6.1-6.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        ) : null}
      </span>
    </button>
  )
}

export function AppProgress({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex justify-center gap-1.5" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`h-[5px] rounded-full ${i < step ? 'w-5 bg-[#1B6B4A]' : 'w-2.5 bg-[#D9D9D9]'}`}
        />
      ))}
    </div>
  )
}

export function AppOnboardFooter({
  onBack,
  onNext,
  nextLabel = 'Next',
  nextDisabled,
}: {
  onBack?: () => void
  onNext: () => void
  nextLabel?: string
  nextDisabled?: boolean
}) {
  return (
    <div className="mt-auto flex items-center justify-between border-t border-[#E8E8E8] bg-[#F5F5F5] px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {onBack ? (
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-[13px] font-semibold tracking-wide text-[#1B6B4A]">
          <span aria-hidden>‹</span> BACK
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="flex items-center gap-1 text-[13px] font-semibold tracking-wide text-[#1B6B4A] disabled:text-[#B5B5B5]"
      >
        {nextLabel.toUpperCase()} <span aria-hidden>›</span>
      </button>
    </div>
  )
}
