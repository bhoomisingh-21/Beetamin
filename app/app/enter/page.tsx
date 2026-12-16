'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { isAdmin } from '@/lib/admin'
import { isNutritionistEmail } from '@/lib/nutritionist-config'

export default function AppEnterPage() {
  const { isLoaded, isSignedIn, user } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn || !user) {
      router.replace('/app/login')
      return
    }
    const email = user.primaryEmailAddress?.emailAddress ?? ''
    if (isAdmin(email)) {
      router.replace('/admin')
      return
    }
    if (isNutritionistEmail(email)) {
      router.replace('/nutritionist')
      return
    }
    router.replace('/app/home')
  }, [isLoaded, isSignedIn, user, router])

  return (
    <div className="grid min-h-screen place-items-center bg-[#F6F3EC] text-sm text-[#6B7280]">
      Opening your account…
    </div>
  )
}
