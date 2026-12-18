'use client'

import { SignIn, SignUp, useUser } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'

const appearance = {
  layout: { logoPlacement: 'none' as const, socialButtonsVariant: 'iconButton' as const },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full shadow-none',
    card: 'w-full shadow-none bg-transparent p-0 gap-4',
    headerTitle: 'text-xl font-bold text-[#10231C] text-center',
    headerSubtitle: 'hidden',
    socialButtons: 'flex justify-center gap-4',
    socialButtonsIconButton:
      'h-14 w-14 rounded-full border border-[#E6EBE8] bg-white shadow-none',
    dividerRow: 'my-1',
    dividerText: 'text-xs text-[#8A9692]',
    formFieldLabel: 'text-sm font-semibold text-[#10231C]',
    formFieldInput:
      'h-12 rounded-2xl border border-[#E6EBE8] px-4 text-base text-[#10231C] focus:border-[#0F6E56] focus:ring-0',
    formButtonPrimary:
      'h-12 rounded-full bg-[#0F6E56] text-sm font-bold text-white normal-case shadow-none hover:bg-[#0C5B47]',
    footer: 'hidden',
    footerAction: 'hidden',
    alertText: 'text-sm text-red-600',
  },
}

function AccountSheet() {
  const params = useSearchParams()
  const mode = params.get('mode') === 'signup' ? 'signup' : 'signin'
  const { isLoaded, isSignedIn } = useUser()
  const router = useRouter()
  const [stage, setStage] = useState<'leaf' | 'word' | 'sheet'>('sheet')

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace('/app/enter')
  }, [isLoaded, isSignedIn, router])

  useEffect(() => {
    if (isSignedIn) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (sessionStorage.getItem('tb-intro') === '1') return
    setStage('leaf')
    const word = window.setTimeout(() => setStage('word'), 650)
    const sheet = window.setTimeout(() => {
      setStage('sheet')
      sessionStorage.setItem('tb-intro', '1')
    }, 1500)
    return () => {
      window.clearTimeout(word)
      window.clearTimeout(sheet)
    }
  }, [isSignedIn])

  const open = stage !== 'sheet'

  if (!isLoaded || isSignedIn) {
    return <div className="min-h-dvh bg-[#F4F7F5]" />
  }

  return (
    <div className="relative min-h-dvh bg-[#F7F8F7]">
      <div
        className={`fixed inset-0 z-30 flex items-center justify-center bg-[#0F6E56] text-white transition-transform duration-700 ease-out ${
          open ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <img
            src="/brand-mark.png"
            alt=""
            className="h-16 w-16 brightness-0 invert animate-[app-pop_0.7s_ease-out]"
          />
          <p
            className="text-3xl font-black tracking-tight transition-all duration-500 ease-out"
            style={{
              opacity: stage === 'leaf' ? 0 : 1,
              transform: stage === 'leaf' ? 'translateX(28px)' : 'translateX(0)',
            }}
          >
            TheBeetamin
          </p>
        </div>
      </div>
    <div className="flex min-h-dvh flex-col bg-[#0F6E56]">
      <div className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] text-sm font-semibold text-white">
        <span />
        <Link href={mode === 'signup' ? '/app/login' : '/app/login?mode=signup'}>
          {mode === 'signup' ? 'Already a user?' : 'Create account'}
        </Link>
      </div>
      <div className="flex flex-1 flex-col items-center justify-end">
        <img src="/brand-mark.png" alt="" className="mb-2 h-12 w-12 brightness-0 invert" />
        <p className="mb-6 text-2xl font-black text-white">TheBeetamin</p>
        <section className="w-full max-w-md rounded-t-[28px] bg-[#F7F8F7] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-7 text-[#10231C]">
          <h1 className="text-center text-xl font-bold">
            {mode === 'signup' ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-center text-sm text-[#5C6B66]">
            Your plan, sessions, and reports stay on this account.
          </p>
          <div className="mt-5">
            {mode === 'signup' ? (
              <SignUp
                routing="hash"
                signInUrl="/app/login"
                forceRedirectUrl="/app/enter"
                fallbackRedirectUrl="/app/enter"
                appearance={appearance}
              />
            ) : (
              <SignIn
                routing="hash"
                signUpUrl="/app/login?mode=signup"
                forceRedirectUrl="/app/enter"
                fallbackRedirectUrl="/app/enter"
                appearance={appearance}
              />
            )}
          </div>
          <p className="mt-4 text-center text-xs leading-relaxed text-[#5C6B66]">
            By continuing you agree to the{' '}
            <Link href="/terms" className="font-semibold text-[#0F6E56]">Terms</Link> and{' '}
            <Link href="/privacy" className="font-semibold text-[#0F6E56]">Privacy Policy</Link>.
          </p>
          <Link href="/sign-in" className="mt-4 block text-center text-sm font-semibold text-[#0F6E56]">
            Nutritionist sign-in
          </Link>
        </section>
      </div>
    </div>
    </div>
  )
}

export default function AppLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#0F6E56]" />}>
      <AccountSheet />
    </Suspense>
  )
}
