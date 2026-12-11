import { headers } from 'next/headers'
import Script from 'next/script'

import { metaPixelInlineScript } from '@/lib/meta-pixel-bootstrap'
import { getMetaPixelId } from '@/lib/meta-pixel-config'

async function resolveMetaPixelId(): Promise<string | null> {
  const h = await headers()
  const host = h.get('host')
  return getMetaPixelId(host)
}

/** Meta Pixel base code — `beforeInteractive` so fbq exists on first paint (canonical host only). */
export async function MetaPixelHead() {
  const metaPixelId = await resolveMetaPixelId()
  if (!metaPixelId) return null

  return (
    <Script id="meta-pixel" strategy="beforeInteractive">
      {metaPixelInlineScript(metaPixelId)}
    </Script>
  )
}

export async function MetaPixelNoscript() {
  const metaPixelId = await resolveMetaPixelId()
  if (!metaPixelId) return null

  return (
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        height="1"
        width="1"
        style={{ display: 'none' }}
        src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
        alt=""
      />
    </noscript>
  )
}