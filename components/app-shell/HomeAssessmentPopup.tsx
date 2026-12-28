'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'

const KEY = 'tb-home-39-popup'

export function HomeAssessmentPopup({ hasReport }: { hasReport: boolean }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (hasReport) return
    try {
      if (sessionStorage.getItem(KEY) === '1') return
    } catch {
      /* private mode */
    }
    const timer = window.setTimeout(() => setOpen(true), 700)
    return () => window.clearTimeout(timer)
  }, [hasReport])

  function close() {
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* private mode */
    }
    setOpen(false)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-[#1A1020]/50 px-4 pb-24">
      <div className="relative w-full overflow-hidden rounded-[28px] bg-[linear-gradient(165deg,#FF6B4A_0%,#E23D6A_48%,#6D4DFF_100%)] p-5 text-white shadow-2xl">
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/20"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/80">Today only in the app</p>
        <h2 className="mt-3 text-[30px] font-black leading-tight">
          Your 12-page
          <br />
          recovery report
        </h2>
        <p className="mt-3 text-[40px] font-black leading-none">₹39</p>
        <p className="mt-2 text-[14px] text-white/90">Free assessment first. Then unlock the PDF meal and recovery plan.</p>
        <Link
          href="/assessment"
          onClick={close}
          className="mt-5 flex h-12 items-center justify-center rounded-full bg-white text-[15px] font-bold text-[#C2410C]"
        >
          Start free, unlock for ₹39
        </Link>
        <button type="button" onClick={close} className="mt-3 w-full text-center text-[13px] font-medium text-white/80">
          Maybe later
        </button>
      </div>
    </div>
  )
}
