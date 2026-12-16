'use client'

import { SignIn, SignUp, useUser } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect } from 'react'
import Link from 'next/link'

const appearance = {
  layout: { logoPlacement: 'none' as const, socialButtonsVariant: 'blockButton' as const },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full shadow-none',
    card: 'w-full shadow-none bg-transparent p-0 gap-3',
    header: 'hidden',
    footer: 'hidden',
    socialButtonsBlockButton:
      'border border-[#E4DFD4] bg-white rounded-full h-12 font-semibold text-sm text-[#1A1A1A]',
    dividerRow: 'my-2',
    dividerText: 'text-[#9CA3AF] text-xs',
    formFieldLabel: 'text-[#374151] text-sm font-semibold',
    formFieldInput:
      'border border-[#E4DFD4] rounded-2xl px-4 h-12 text-[#1A1A1A] text-sm focus:border-[#10B981] focus:ring-2 focus:ring-emerald-100',
    formButtonPrimary:
      'bg-[#10B981] hover:bg-[#059669] text-[#052E16] font-bold rounded-full h-12 text-sm normal-case',
    footerAction: 'hidden',
    identityPreviewEditButtonIcon: 'hidden',
    alertText: 'text-red-600 text-sm',
  },
}

function AuthCard() {
  const params = useSearchParams()
  const mode = params.get('mode') === 'signup' ? 'signup' : 'signin'
  const { isLoaded, isSignedIn } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace('/app/enter')
  }, [isLoaded, isSignedIn, router])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center bg-[#F4F7F5] px-5 py-8 text-[#10231C]">
      <img src="/brand-mark.png" alt="" className="h-[4.5rem] w-[4.5rem]" />
      <h1 className="mt-3 text-center text-[1.65rem] font-black tracking-tight">TheBeetamin</h1>
      <p className="mt-1 text-center text-sm text-[#5F6F68]">
        {mode === 'signup' ? 'Create your account' : 'Welcome back'}
      </p>

      <div className="mt-5 grid w-full grid-cols-2 rounded-full bg-white p-1 text-sm font-semibold shadow-sm">
        <Link
          href="/app/login"
          className={`rounded-full py-2.5 text-center ${mode === 'signin' ? 'bg-[#10231C] text-white' : 'text-[#5F6F68]'}`}
        >
          Sign in
        </Link>
        <Link
          href="/app/login?mode=signup"
          className={`rounded-full py-2.5 text-center ${mode === 'signup' ? 'bg-[#10231C] text-white' : 'text-[#5F6F68]'}`}
        >
          Sign up
        </Link>
      </div>

      <div className="mt-4 w-full rounded-[28px] bg-white px-4 py-5 shadow-sm">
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

      <Link href="/sign-in" className="mt-5 text-sm font-semibold text-[#0F766E]">
        Nutritionist sign-in
      </Link>
    </div>
  )
}

export default function AppLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#F4F7F5]" />}>
      <AuthCard />
    </Suspense>
  )
}
