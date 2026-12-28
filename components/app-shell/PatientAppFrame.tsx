'use client'

import { usePathname } from 'next/navigation'
import { AppBottomNav } from '@/components/app-shell/AppBottomNav'

export function PatientAppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const onboarding = pathname.startsWith('/app/start')

  if (onboarding) {
    return <div className="app-patient min-h-dvh bg-[#F7F7F5] text-[#1A1A1A]">{children}</div>
  }

  return (
    <div className="app-patient min-h-dvh bg-[#F6F3EE] text-[#1A1A1A]">
      <div className="mx-auto min-h-dvh max-w-lg px-4 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
        {children}
      </div>
      <AppBottomNav />
    </div>
  )
}
