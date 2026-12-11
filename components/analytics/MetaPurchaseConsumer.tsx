'use client'

import { useAuth } from '@clerk/nextjs'
import { useEffect, useRef } from 'react'

import { hasMetaPurchaseRedirectParam } from '@/lib/meta-purchase-redirect'
import {
  isMetaPixelHostAllowedClient,
  trackMetaPurchaseVerified,
} from '@/lib/meta-pixel'

function waitForFbq(timeoutMs: number): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false)
  if (window.fbq) return Promise.resolve(true)

  return new Promise((resolve) => {
    const started = Date.now()
    const tick = () => {
      if (window.fbq) {
        resolve(true)
        return
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(false)
        return
      }
      window.setTimeout(tick, 50)
    }
    tick()
  })
}

/**
 * Consumes the server-signed purchase cookie only after a PayU success redirect.
 * Normal report access (profile, sessions, refresh) must not call the consume API.
 */
export function MetaPurchaseConsumer() {
  const { isLoaded, isSignedIn } = useAuth()
  const ran = useRef(false)

  useEffect(() => {
    if (!isLoaded || !isSignedIn || ran.current) return
    if (!isMetaPixelHostAllowedClient()) return
    if (!hasMetaPurchaseRedirectParam(window.location.search)) return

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
        if (!json.event) return

        const fbqReady = await waitForFbq(8000)
        if (!fbqReady) return

        trackMetaPurchaseVerified(json.event)
      } catch {
        /* non-blocking */
      }
    })()
  }, [isLoaded, isSignedIn])

  return null
}