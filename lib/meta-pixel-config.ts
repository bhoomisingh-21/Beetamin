import {
  isMetaPixelCanonicalHost,
  isNonProductionMetaPixelHost,
  normalizeRequestHost,
} from '@/lib/meta-pixel-host'

function readMetaPixelOverride(): boolean | null {
  const override = process.env.NEXT_PUBLIC_META_PIXEL_ENABLED?.trim().toLowerCase()
  if (override === 'false') return false
  if (override === 'true') return true
  return null
}

/**
 * Server/runtime: inject Pixel base script only on canonical production hosts
 * (plus optional NEXT_PUBLIC_META_PIXEL_ENABLED override for manual testing).
 */
export function isMetaPixelAllowedInThisDeployment(hostHeader?: string | null): boolean {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()
  if (!id) return false

  const override = readMetaPixelOverride()
  if (override === false) return false
  if (override === true) return true

  if (process.env.VERCEL_ENV === 'preview') return false
  if (process.env.NODE_ENV === 'development') return false

  const host = normalizeRequestHost(hostHeader)
  if (isNonProductionMetaPixelHost(host)) return false
  return isMetaPixelCanonicalHost(host)
}

export function getMetaPixelId(hostHeader?: string | null): string | null {
  if (!isMetaPixelAllowedInThisDeployment(hostHeader)) return null
  return process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() ?? null
}