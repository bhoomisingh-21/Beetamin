'use client'

import { useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'

/** On the marketing homepage only: Capacitor opens the app shell instead of the landing page. */
export function NativeEntryRedirect() {
  const router = useRouter()
  const { isLoaded, isSignedIn } = useUser()

  useEffect(() => {
    let cancelled = false
    async function run() {
      const { Capacitor } = await import('@capacitor/core')
      if (!Capacitor.isNativePlatform() || cancelled || !isLoaded) return
      router.replace(isSignedIn ? '/app/enter' : '/app/login')
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [isLoaded, isSignedIn, router])

  return null
}
