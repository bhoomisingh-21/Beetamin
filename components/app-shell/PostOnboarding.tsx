'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Bell,
  Check,
  ClipboardList,
  FlaskConical,
  Salad,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react'
import { BOOSTER_TRIAL_PLAN } from '@/lib/booster-plan'
import { CORE_PLAN_PRICING } from '@/lib/pricing-promo'

const SETUP_ITEMS = [
  { icon: Salad, label: 'Indian meal plan' },
  { icon: FlaskConical, label: 'Deficiency profile' },
  { icon: ClipboardList, label: '90-day recovery path' },
]

const WHY = [
  { title: 'Free deficiency check', body: 'See Vitamin D, Iron, B12 and Omega-3 gaps in two minutes.' },
  { title: '12-page recovery report', body: 'A clear PDF for ₹39 after the free assessment.' },
  { title: 'Indian meal plan', body: 'Foods you can buy locally, with practical vegetarian swaps.' },
  { title: 'Nutritionist sessions', body: 'Six consults across 90 days, plus plan updates.' },
  { title: 'Micronutrient focus', body: 'The plan starts with the nutrients behind fatigue, hair fall and low immunity.' },
]

export function PostOnboarding({
  name,
  weightKg,
  targetWeightKg,
  onDone,
}: {
  name: string
  weightKg: number
  targetWeightKg: number
  onDone: () => void
}) {
  const [phase, setPhase] = useState<'setup' | 'plan' | 'why' | 'assess' | 'remind' | 'last'>('setup')
  const [readyCount, setReadyCount] = useState(0)
  const [picked, setPicked] = useState<'report' | 'session' | 'full'>('full')
  const first = name.trim().split(' ')[0] || 'there'
  const delta = Math.round((weightKg - targetWeightKg) * 10) / 10
  const goalLabel =
    delta > 0.4 ? `Lose ${delta} kg` : delta < -0.4 ? `Gain ${Math.abs(delta)} kg` : 'Hold a steady weight'

  useEffect(() => {
    if (phase !== 'setup') return
    if (readyCount >= SETUP_ITEMS.length) {
      const done = window.setTimeout(() => setPhase('plan'), 700)
      return () => window.clearTimeout(done)
    }
    const tick = window.setTimeout(() => setReadyCount((n) => n + 1), 700)
    return () => window.clearTimeout(tick)
  }, [phase, readyCount])

  if (phase === 'setup') {
    return (
      <div className="flex min-h-dvh flex-col bg-white px-6 pt-[max(4.5rem,env(safe-area-inset-top))]">
        <h1 className="text-center text-[30px] font-bold leading-tight tracking-tight text-[#1A1A1A]">
          Setting up TheBeetamin
          <br />
          for {first}...
        </h1>
        <div className="mt-14 space-y-7">
          {SETUP_ITEMS.map((item, index) => {
            const Icon = item.icon
            const done = index < readyCount
            const current = index === readyCount
            return (
              <div key={item.label} className="flex items-center gap-4">
                <span
                  className={`grid h-14 w-14 place-items-center rounded-2xl ${
                    done || current ? 'bg-[#F3F4F3]' : 'border border-[#E6E6E6] bg-white'
                  }`}
                >
                  {done || current ? <Icon className="h-6 w-6 text-[#1A1A1A]" /> : <span className="text-lg font-semibold">{index + 1}</span>}
                </span>
                <p className={`text-[18px] ${done ? 'font-medium text-[#1A1A1A]' : 'text-[#B0B0B0]'}`}>
                  {done ? item.label : current ? item.label : ''}
                  {done ? <Check className="ml-2 inline h-4 w-4 text-[#1B6B4A]" /> : null}
                </p>
                {done && index === 1 ? <p className="ml-auto text-[16px] text-[#1A1A1A]">{goalLabel}</p> : null}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (phase === 'plan') {
    return (
      <div className="relative min-h-dvh bg-white pb-28">
        <button
          type="button"
          onClick={() => setPhase('why')}
          className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] grid h-9 w-9 place-items-center rounded-full bg-[#F3F3F3]"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <div className="bg-[#F4F7F4] px-5 pb-8 pt-16 text-center">
          <p className="mx-auto inline-flex rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#1B6B4A]">
            One-time plans. No subscription
          </p>
          <h1 className="mt-5 text-[32px] font-extrabold leading-tight tracking-tight text-[#143D2C]">
            Pick your
            <span className="block text-[#1B6B4A]">TheBeetamin plan</span>
          </h1>
          <p className="mt-2 text-[15px] text-[#4B6358]">
            Report ₹39 · Session pack ₹{BOOSTER_TRIAL_PLAN.priceInr} · Full plan ₹
            {CORE_PLAN_PRICING.priceInr.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="px-5">
          <p className="text-center text-[13px] font-semibold text-[#1B6B4A]">Pick the plan that fits you</p>
          <div className="mt-4 space-y-3">
            <button
              type="button"
              onClick={() => setPicked('report')}
              className={`w-full rounded-2xl border bg-white p-4 text-left ${
                picked === 'report' ? 'border-[#1B6B4A] ring-2 ring-[#1B6B4A]/20' : 'border-[#E4EBE6]'
              }`}
            >
              <span className="rounded-full bg-[#E7F3EF] px-2 py-0.5 text-[11px] font-bold text-[#1B6B4A]">Report</span>
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <p className="text-[15px] font-bold text-[#143D2C]">12-page PDF</p>
                  <p className="text-[12px] text-[#6B7280]">After the free assessment</p>
                </div>
                <p className="text-[22px] font-extrabold text-[#143D2C]">₹39</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPicked('session')}
              className={`w-full rounded-2xl border bg-white p-4 text-left ${
                picked === 'session' ? 'border-[#1B6B4A] ring-2 ring-[#1B6B4A]/20' : 'border-[#E4EBE6]'
              }`}
            >
              <span className="rounded-full bg-[#E7F3EF] px-2 py-0.5 text-[11px] font-bold text-[#1B6B4A]">1+1 sessions</span>
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <p className="text-[15px] font-bold text-[#143D2C]">Trial pack</p>
                  <p className="text-[12px] text-[#6B7280]">1 session + 1 free 10-min trial</p>
                </div>
                <div className="text-right">
                  <p className="text-[22px] font-extrabold text-[#143D2C]">₹{BOOSTER_TRIAL_PLAN.priceInr}</p>
                  <p className="text-[12px] text-[#8A8A8A] line-through">₹{BOOSTER_TRIAL_PLAN.listPriceInr}</p>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setPicked('full')}
              className={`w-full rounded-2xl border bg-white p-4 text-left ${
                picked === 'full' ? 'border-[#1B6B4A] ring-2 ring-[#1B6B4A]/20' : 'border-[#E4EBE6]'
              }`}
            >
              <span className="rounded-full bg-[#1B6B4A] px-2 py-0.5 text-[11px] font-bold text-white">Full recovery</span>
              <div className="mt-2 flex items-end justify-between">
                <div>
                  <p className="text-[15px] font-bold text-[#143D2C]">90-day plan</p>
                  <p className="text-[12px] text-[#6B7280]">6 nutritionist sessions</p>
                </div>
                <div className="text-right">
                  <p className="text-[22px] font-extrabold text-[#143D2C]">
                    ₹{CORE_PLAN_PRICING.priceInr.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[12px] text-[#8A8A8A] line-through">
                    ₹{CORE_PLAN_PRICING.listPriceInr.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <button
            type="button"
            onClick={() => setPhase('why')}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-[#1B6B4A] text-[15px] font-semibold text-white"
          >
            {picked === 'report' ? 'Continue with ₹39 report' : picked === 'session' ? 'Continue with ₹499 pack' : 'Continue with 90-day plan'}
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'why') {
    return (
      <div className="min-h-dvh bg-white pb-28">
        <div className="px-5 pt-[max(1.4rem,env(safe-area-inset-top))]">
          <p className="text-center text-[13px] font-semibold text-[#1B6B4A]">— Why people choose TheBeetamin —</p>
          <div className="mt-5 space-y-4">
            {WHY.map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E7F3EF] text-[#1B6B4A]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#6B6B6B]">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="fixed inset-x-0 bottom-0 bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <button
            type="button"
            onClick={() => setPhase('assess')}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-[#1B6B4A] text-[15px] font-semibold text-white"
          >
            Continue
          </button>
        </div>
      </div>
    )
  }

  if (phase === 'assess') {
    return (
      <div className="flex min-h-dvh flex-col bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1.4rem,env(safe-area-inset-top))]">
        <h1 className="text-center text-[30px] font-extrabold leading-tight">
          Check your gaps.
          <br />
          <span className="text-[#1B6B4A]">Then fix them.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-[280px] text-center text-[15px] leading-relaxed text-[#6B6B6B]">
          Take the free 2-minute assessment. Your Vitamin D, Iron, B12 and Omega-3 results come back instantly.
        </p>
        <div className="mx-auto mt-8 grid h-56 w-56 place-items-center rounded-[28px] bg-[#1B6B4A] text-center text-white shadow-lg">
          <div>
            <Utensils className="mx-auto h-8 w-8" />
            <p className="mt-3 text-[26px] font-extrabold leading-tight">
              Free check
              <br />
              then ₹39 report
            </p>
          </div>
        </div>
        <p className="mt-auto pt-8 text-center text-[12px] text-[#8A8A8A]">Your data stays private to you.</p>
        <button
          type="button"
          onClick={() => setPhase('remind')}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-xl bg-[#1B6B4A] text-[15px] font-semibold text-white"
        >
          Continue
        </button>
      </div>
    )
  }

  if (phase === 'remind') {
    return (
      <div className="flex min-h-dvh flex-col bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
        <div className="rounded-[28px] bg-[#F4F7F5] px-4 py-8">
          <div className="mx-auto max-w-[280px] rounded-2xl bg-white p-3 shadow-md">
            <div className="flex gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#1B6B4A] text-white">
                <Bell className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[13px] font-bold">Time for your recovery check-in</p>
                <p className="text-[12px] text-[#6B6B6B]">Log how you feel and stay on your 90-day plan.</p>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-8 text-center text-[14px] text-[#8A8A8A]">One last thing...</p>
        <h1 className="mt-2 text-center text-[30px] font-extrabold leading-tight">
          Let&apos;s bring it all together
          <br />
          with timely reminders
        </h1>
        <p className="mx-auto mt-3 max-w-[300px] text-center text-[15px] leading-relaxed text-[#6B6B6B]">
          Get Gmail updates, session reminders, and plan nudges so your deficiency recovery stays on track.
        </p>
        <p className="mt-auto pt-8 text-center text-[13px] text-[#8A8A8A]">You can adjust these settings later</p>
        <button
          type="button"
          onClick={() => {
            if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
              void Notification.requestPermission()
            }
            setPhase('last')
          }}
          className="mt-3 flex h-12 w-full items-center justify-center rounded-xl bg-[#1B6B4A] text-[15px] font-semibold text-white"
        >
          Enable Notifications
        </button>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-dvh items-end bg-[#1A1A1A]/45 px-4 pb-8">
      <div className="relative w-full overflow-hidden rounded-[28px] bg-[#143D2C] p-5 text-white shadow-2xl">
        <button
          type="button"
          onClick={onDone}
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/15"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C4A35A]">Last chance</p>
        <h2 className="mt-3 text-[32px] font-black leading-none">
          Your report
          <br />
          is ₹39 today
        </h2>
        <p className="mt-4 text-[42px] font-black leading-none text-[#C4A35A]">₹39</p>
        <ul className="mt-4 space-y-1 text-[14px] text-white/90">
          <li>12-page deficiency recovery PDF</li>
          <li>Indian meal guidance for your gaps</li>
        </ul>
        <Link
          href="/assessment"
          className="mt-5 flex h-12 items-center justify-center rounded-full bg-[#C4A35A] text-[14px] font-bold uppercase tracking-wide text-[#143D2C]"
        >
          Get the ₹39 report
        </Link>
        <button type="button" onClick={onDone} className="mt-3 w-full text-center text-[12px] font-semibold uppercase tracking-wide text-white/70">
          No thanks, take me home
        </button>
      </div>
    </div>
  )
}
