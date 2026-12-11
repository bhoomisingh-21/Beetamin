'use client'

import Script from 'next/script'
import { useSyncExternalStore } from 'react'

import { metaPixelInlineScript } from '@/lib/meta-pixel-bootstrap'
import { isMetaPixelHostAllowedClient } from '@/lib/meta-pixel'

function subscribe() {
  return () => {}
}

function getClientShouldBootstrap(): boolean {
  return isMetaPixelHostAllowedClient() && typeof window.fbq === 'undefined'
}

function getServerShouldBootstrap(): boolean {
  return false
}

/**
 * SSG/static routes are built without a request Host, so server `MetaPixelHead` omits the snippet.
 * This loads Pixel only on canonical production hosts when `fbq` is not already present.
 */
export function MetaPixelClientBootstrap() {
  const shouldLoad = useSyncExternalStore(subscribe, getClientShouldBootstrap, getServerShouldBootstrap)
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()

  if (!shouldLoad || !pixelId) return null

  return (
    <Script id="meta-pixel-client-bootstrap" strategy="afterInteractive">
      {metaPixelInlineScript(pixelId)}
    </Script>
  )
}