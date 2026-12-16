'use client'

import { useEffect, useState } from 'react'

export function AppOpenAnimation({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1700)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <>
      {children}
      {visible ? (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#F6F3EC]">
          <img
            src="/brand-mark.png"
            alt=""
            className="h-28 w-28 animate-[app-pop_1.1s_ease-out]"
          />
          <p className="mt-4 text-2xl font-black tracking-tight text-[#143028]">TheBeetamin</p>
          <p className="mt-2 text-sm text-[#6B7280]">Preparing your plan</p>
          <span className="mt-6 h-1.5 w-24 overflow-hidden rounded-full bg-[#E7F6EF]">
            <span className="block h-full w-1/2 animate-[app-bar_1s_ease-in-out_infinite] rounded-full bg-[#10B981]" />
          </span>
        </div>
      ) : null}
    </>
  )
}
