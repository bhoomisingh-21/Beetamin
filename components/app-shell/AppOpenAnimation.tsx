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
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0F6E56] text-white">
          <img src="/brand-mark.png" alt="" className="h-16 w-16 brightness-0 invert" />
          <p className="mt-4 text-3xl font-black tracking-tight">TheBeetamin</p>
        </div>
      ) : null}
    </>
  )
}
