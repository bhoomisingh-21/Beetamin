'use client'

import { SignIn, useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { patientClerkAppearance } from '@/components/auth/patient-clerk-appearance'

export default function AppLoginPage() {
  const { isLoaded, isSignedIn } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace('/app/enter')
  }, [isLoaded, isSignedIn, router])

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center bg-[#F6F3EC] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] text-[#1A1A1A]">
      <img src="/brand-mark.png" alt="" className="mx-auto h-24 w-24" />
      <h1 className="mt-4 text-center text-[1.75rem] font-black leading-tight tracking-tight">
        TheBeetamin
      </h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-[#6B7280]">
        Sign in to your plan, sessions, and reports.
      </p>
      <div className="mt-6 w-full rounded-3xl bg-white p-4 shadow-sm">
        <SignIn
          routing="hash"
          forceRedirectUrl="/app/enter"
          fallbackRedirectUrl="/app/enter"
          appearance={patientClerkAppearance}
        />
      </div>
      <p className="mt-5 text-center text-sm text-[#6B7280]">
        Nutritionist?{' '}
        <Link href="/sign-in" className="font-semibold text-[#0F766E]">
          Clinic sign-in
        </Link>
      </p>
    </div>
  )
}
