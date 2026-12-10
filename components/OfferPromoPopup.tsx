'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { usePathname, useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { BOOSTER_TRIAL_PLAN } from '@/lib/booster-plan'
import { isNutritionistEmail } from '@/lib/nutritionist-config'
import {
  CORE_PLAN_PRICING,
  PRICING_OFFER_VALID_UNTIL,
  pricingPercentOff,
} from '@/lib/pricing-promo'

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

/** Short delay so the first paint isn’t covered instantly */
const POPUP_DELAY_MS = 400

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

const corePercent = pricingPercentOff(CORE_PLAN_PRICING.priceInr, CORE_PLAN_PRICING.listPriceInr)
const boosterPercent = pricingPercentOff(
  BOOSTER_TRIAL_PLAN.priceInr,
  BOOSTER_TRIAL_PLAN.listPriceInr,
)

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

  function goToPricing() {
    markPopupShownThisSession()
    setShow(false)
    if (pathname === '/') {
      document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    router.push('/#pricing')
  }

  function goToBoosterCheckout() {
    markPopupShownThisSession()
    setShow(false)
    router.push('/booking/checkout?plan=booster')
  }

  if (!show) return null

  return (
    <>
      <div
        className="bt-offer-popup-fade fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden
      />

      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
        onClick={handleClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="offer-promo-title"
          className="bt-offer-popup-pop relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#2A5340]/15 bg-[#F6F3EC] shadow-[0_24px_80px_rgba(28,26,22,0.25)]"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="h-1 bg-gradient-to-r from-[#2A5340] via-[#C4A35A] to-[#2A5340]" />

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#1C1A16]/10 bg-white text-[#1C1A16]/70 transition hover:bg-[#2A5340] hover:text-white"
          >
            <X size={18} />
          </button>

          <div className="px-6 pb-6 pt-8 sm:px-8 sm:pb-8 sm:pt-9">
            <span className="inline-block rounded-full border border-[#EA580C]/30 bg-[#FFF7ED] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#EA580C]">
              {BOOSTER_TRIAL_PLAN.offerBadge}
            </span>

            <h2
              id="offer-promo-title"
              className="mt-4 font-serif text-2xl font-medium leading-tight text-[#1C1A16] sm:text-3xl"
            >
              Limited-time pricing on{' '}
              <span className="text-[#2A5340]">nutrition plans</span>
            </h2>
            <p className="mt-2 text-sm font-semibold text-[#EA580C]">{PRICING_OFFER_VALID_UNTIL}</p>

            <div className="mt-6 space-y-3">
              <div className="rounded-2xl bg-[#2A5340] p-4 text-white sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#C4A35A]">
                      Most popular
                    </p>
                    <p className="mt-1 font-serif text-lg font-medium">90-Day Recovery</p>
                  </div>
                  <span className="rounded-full bg-[#C4A35A] px-2.5 py-1 text-xs font-bold text-[#1A2E24]">
                    {corePercent}% off
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span className="font-serif text-3xl font-medium">
                    ₹{CORE_PLAN_PRICING.priceInr.toLocaleString('en-IN')}
                  </span>
                  <span className="text-base text-white/50 line-through">
                    ₹{CORE_PLAN_PRICING.listPriceInr.toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#C5D4CB]">6 live sessions · 90 days · one-time pay</p>
              </div>

              <div className="rounded-2xl border border-[#2A5340]/15 bg-white p-4 sm:p-5">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#EA580C]">
                  {BOOSTER_TRIAL_PLAN.offerBadge}
                </p>
                <p className="mt-1 font-serif text-lg font-medium text-[#1C1A16]">
                  {BOOSTER_TRIAL_PLAN.title} · {BOOSTER_TRIAL_PLAN.bundleLabel}
                </p>
                <div className="mt-3 flex flex-wrap items-baseline gap-2">
                  <span className="font-serif text-3xl font-medium text-[#1C1A16]">
                    ₹{BOOSTER_TRIAL_PLAN.priceInr}
                  </span>
                  <span className="text-base text-[#9CA3AF] line-through">
                    ₹{BOOSTER_TRIAL_PLAN.listPriceInr}
                  </span>
                  <span className="rounded-full bg-[#FFF7ED] px-2.5 py-1 text-xs font-bold uppercase text-[#EA580C] ring-1 ring-[#FDBA74]/60">
                    {boosterPercent}% off
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">1 on 1 + trial sessions with a nutritionist</p>
              </div>
            </div>

            <button
              type="button"
              onClick={goToPricing}
              className="mt-6 w-full rounded-full bg-[#2A5340] py-3.5 text-sm font-bold text-white transition hover:scale-[1.02] hover:bg-[#1F3F30] active:scale-[0.99] sm:py-4 sm:text-base"
            >
              View plans & book
            </button>
            <button
              type="button"
              onClick={goToBoosterCheckout}
              className="mt-3 w-full rounded-full border-2 border-[#2A5340]/25 bg-transparent py-3 text-sm font-semibold text-[#2A5340] transition hover:border-[#2A5340] hover:bg-white sm:py-3.5"
            >
              {BOOSTER_TRIAL_PLAN.cta}
            </button>

            <p className="mt-4 text-center text-xs text-[#6B7280]">
              No subscription · Secure checkout · Full refund on trial pack
            </p>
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
            transform: scale(0.96) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        .bt-offer-popup-fade {
          animation: btOfferPopupFadeIn 0.28s ease forwards;
        }
        .bt-offer-popup-pop {
          animation: btOfferPopupPopIn 0.38s cubic-bezier(0.34, 1.4, 0.64, 1) forwards;
        }
      `}</style>
    </>
  )
}