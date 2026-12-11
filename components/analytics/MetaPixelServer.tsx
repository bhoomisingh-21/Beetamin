import { headers } from 'next/headers'
import Script from 'next/script'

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
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '${metaPixelId}');
        fbq('track', 'PageView');
      `}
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