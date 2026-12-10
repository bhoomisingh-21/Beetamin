'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { usePathname, useRouter } from 'next/navigation'
import { Sparkles, X } from 'lucide-react'
import { BOOSTER_TRIAL_PLAN } from '@/lib/booster-plan'
import { isNutritionistEmail } from '@/lib/nutritionist-config'
import { PRICING_OFFER_VALID_UNTIL, pricingPercentOff } from '@/lib/pricing-promo'

const BLOCKED_PATHS = [
  '/assessment',
  '/report',
  '/sessions',
  '/booking',
  '/profile',
  '/detailed-assessment',
  '/nutritionist',
  '/nutritionist-dashboard',
  '/admin',
  '/studio',
]

const SESSION_POPUP_KEY = 'beetamin.offerPromoPopupShown'
const POPUP_DELAY_MS = 400

const boosterPercent = pricingPercentOff(
  BOOSTER_TRIAL_PLAN.priceInr,
  BOOSTER_TRIAL_PLAN.listPriceInr,
)

const POPUP_FEATURES = [
  '1 on 1 session (30 min)',
  '1 free 10-min trial',
] as const

function popupAlreadyShownThisSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_POPUP_KEY) === '1'
  } catch {
    return false
  }
}

function markPopupShownThisSession(): void {
  try {
    sessionStorage.setItem(SESSION_POPUP_KEY, '1')
  } catch {
    /* private mode / blocked storage */
  }
}

export function OfferPromoPopup() {
  const [show, setShow] = useState(false)
  const { isLoaded, user } = useUser()
  const pathname = usePathname()
  const router = useRouter()
  const popupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const nutritionistEmail = user?.primaryEmailAddress?.emailAddress ?? ''
  const isNutritionistAccount = isNutritionistEmail(nutritionistEmail)
  const isOnBlockedRoute = BLOCKED_PATHS.some((p) => pathname.startsWith(p))
  const suppressPopup = isNutritionistAccount || isOnBlockedRoute

  const handleClose = useCallback(() => {
    markPopupShownThisSession()
    setShow(false)
  }, [])

  useEffect(() => {
    if (!isLoaded || suppressPopup) {
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current)
        popupTimerRef.current = null
      }
      return
    }
    if (popupAlreadyShownThisSession()) return
    if (popupTimerRef.current) return

    popupTimerRef.current = setTimeout(() => {
      popupTimerRef.current = null
      if (BLOCKED_PATHS.some((p) => window.location.pathname.startsWith(p))) return
      markPopupShownThisSession()
      setShow(true)
    }, POPUP_DELAY_MS)

    return () => {
      if (popupTimerRef.current) {
        clearTimeout(popupTimerRef.current)
        popupTimerRef.current = null
      }
    }
  }, [isLoaded, suppressPopup])

  useEffect(() => {
    if (!isLoaded) return
    if (suppressPopup) setShow(false)
  }, [isLoaded, suppressPopup])

  useEffect(() => {
    if (!show) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', handleKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = prevOverflow
    }
  }, [show, handleClose])

  function goToBoosterCheckout() {
    markPopupShownThisSession()
    setShow(false)
    router.push('/booking/checkout?plan=booster')
  }

  function goToPricing() {
    markPopupShownThisSession()
    setShow(false)
    if (pathname === '/') {
      document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    router.push('/#pricing')
  }

  if (!show) return null

  return (
    <>
      <div
        className="bt-offer-popup-fade fixed inset-0 z-[9998] bg-black/45 backdrop-blur-[2px]"
        onClick={handleClose}
        aria-hidden
      />

      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-promo-title"
          className="bt-offer-popup-pop relative w-full max-w-[min(100%,20rem)] overflow-hidden rounded-2xl border border-[#FDBA74]/40 bg-white shadow-[0_16px_48px_rgba(234,88,12,0.12),0_8px_24px_rgba(28,26,22,0.12)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-gradient-to-br from-[#FFF7ED] via-white to-[#E8EEE9]/80 px-5 pb-5 pt-5">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close"
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 text-[#9CA3AF] shadow-sm ring-1 ring-black/5 transition hover:text-[#1C1A16]"
            >
              <X size={14} />
            </button>

            <div className="flex items-start justify-between gap-2 pr-8">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-[#EA580C] ring-1 ring-[#FDBA74]/50">
                <Sparkles className="h-3 w-3" aria-hidden />
                {BOOSTER_TRIAL_PLAN.offerBadge}
              </span>
              <span className="rounded-full bg-[#2A5340] px-2.5 py-0.5 text-sm font-black tracking-tight text-white">
                {BOOSTER_TRIAL_PLAN.bundleLabel}
              </span>
            </div>

            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[#2A5340]/80">
              {BOOSTER_TRIAL_PLAN.title}
            </p>
            <h2
              id="offer-promo-title"
              className="font-serif text-lg font-medium leading-snug text-[#1C1A16]"
            >
              Try a nutritionist{' '}
              <span className="text-[#2A5340]">1 on 1</span>
            </h2>

            <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-serif text-3xl font-medium text-[#1C1A16]">
                ₹{BOOSTER_TRIAL_PLAN.priceInr}
              </span>
              <span className="text-sm text-[#9CA3AF] line-through">
                ₹{BOOSTER_TRIAL_PLAN.listPriceInr}
              </span>
              <span className="rounded-full bg-[#EA580C] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                {boosterPercent}% off
              </span>
            </div>

            <p className="mt-1.5 text-[10px] font-semibold text-[#EA580C]">{PRICING_OFFER_VALID_UNTIL}</p>

            <ul className="mt-3 space-y-1.5 rounded-xl border border-[#2A5340]/10 bg-white/70 px-3 py-2.5">
              {POPUP_FEATURES.map((line) => (
                <li key={line} className="flex items-center gap-2 text-xs text-[#374151]">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-[#2A5340]" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={goToBoosterCheckout}
              className="mt-4 w-full rounded-full bg-[#2A5340] py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F3F30] active:scale-[0.98]"
            >
              {BOOSTER_TRIAL_PLAN.cta}
            </button>

            <p className="mt-2 text-center text-[10px] font-medium leading-snug text-[#EA580C]">
              Not satisfied? Full refund.
            </p>

            <button
              type="button"
              onClick={goToPricing}
              className="mt-2 w-full text-center text-[10px] font-medium text-[#9CA3AF] underline-offset-2 hover:text-[#2A5340] hover:underline"
            >
              See all plans
            </button>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes btOfferPopupFadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes btOfferPopupPopIn {
          from {
            opacity: 0;
            transform: scale(0.92) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .bt-offer-popup-fade {
          animation: btOfferPopupFadeIn 0.25s ease forwards;
        }
        .bt-offer-popup-pop {
          animation: btOfferPopupPopIn 0.35s cubic-bezier(0.34, 1.45, 0.64, 1) forwards;
        }
      `}</style>
    </>
  )
}