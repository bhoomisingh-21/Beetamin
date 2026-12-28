'use client'

import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { WelcomeBack } from '@/components/app-shell/WelcomeBack'
import { appProfileReady } from '@/lib/app-onboarding'

export default function AppEnterPage() {
  const { isLoaded, isSignedIn, user } = useUser()
  const router = useRouter()
  const [ready, setReady] = useState<boolean | null>(null)

  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      router.replace('/app/login?mode=signin')
      return
    }
    let cancelled = false
    appProfileReady()
      .then((ok) => {
        if (!cancelled) setReady(ok)
      })
      .catch(() => {
        if (!cancelled) setReady(false)
      })
    return () => {
      cancelled = true
    }
  }, [isLoaded, isSignedIn, router])

  const go = useCallback(() => {
    router.replace(ready ? '/app/home' : '/app/start')
  }, [ready, router])

  if (!isLoaded || !isSignedIn || ready === null) {
    return <div className="app-patient min-h-dvh bg-[#F7F7F7]" />
  }

  const name = user?.firstName || user?.fullName?.split(' ')[0] || 'there'
  return <WelcomeBack name={name} onDone={go} />
}