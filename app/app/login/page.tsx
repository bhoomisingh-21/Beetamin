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
    <div className="min-h-screen bg-[#F6F3EC] px-6 pb-10 pt-16 text-[#1A1A1A]">
      <div className="mx-auto w-full max-w-sm">
        <img src="/logo.png" alt="TheBeetamin" className="mx-auto h-16 w-auto" />
        <h1 className="mt-8 text-center text-3xl font-black tracking-tight">Welcome back</h1>
        <p className="mt-2 text-center text-sm text-[#6B7280]">
          Sign in to your plan, sessions, and reports.
        </p>
        <div className="mt-8 rounded-3xl bg-white p-5 shadow-sm">
          <SignIn
            routing="virtual"
            forceRedirectUrl="/app/enter"
            fallbackRedirectUrl="/app/enter"
            appearance={patientClerkAppearance}
          />
        </div>
        <p className="mt-6 text-center text-sm text-[#6B7280]">
          Nutritionist?{' '}
          <Link href="/sign-in" className="font-semibold text-[#0F766E]">
            Open the clinic sign-in
          </Link>
        </p>
      </div>
    </div>
  )
}
