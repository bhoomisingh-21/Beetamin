'use client'

import { useAuth } from '@clerk/nextjs'
import { useEffect, useRef } from 'react'

import { isMetaPixelEnabledClient, trackMetaPurchaseVerified } from '@/lib/meta-pixel'

/** Polls server for a verified PayU purchase signal — never trusts URL query params alone. */
export function MetaPurchaseConsumer() {
  const { isLoaded, isSignedIn } = useAuth()
  const ran = useRef(false)

  useEffect(() => {
    if (!isLoaded || !isSignedIn || ran.current) return
    if (!isMetaPixelEnabledClient()) return

    ran.current = true

    void (async () => {
      try {
        const res = await fetch('/api/analytics/meta-purchase-event', {
          credentials: 'include',
          cache: 'no-store',
        })
        const json = (await res.json()) as {
          event?: {
            eventId: string
            value: number
            currency: string
            contentName: string
          } | null
        }
        if (json.event) {
          trackMetaPurchaseVerified(json.event)
        }
      } catch {
        /* non-blocking */
      }
    })()
  }, [isLoaded, isSignedIn])

  return null
}