/** Canonical production hosts where Meta Pixel may load (server + client must match). */
export const META_PIXEL_CANONICAL_HOSTS = new Set(['thebeetamin.com', 'www.thebeetamin.com'])

export function normalizeRequestHost(host: string | null | undefined): string {
  return (host ?? '').split(':')[0].trim().toLowerCase()
}

export function isMetaPixelCanonicalHost(host: string | null | undefined): boolean {
  const normalized = normalizeRequestHost(host)
  return META_PIXEL_CANONICAL_HOSTS.has(normalized)
}

export function isNonProductionMetaPixelHost(host: string | null | undefined): boolean {
  const normalized = normalizeRequestHost(host)
  if (!normalized) return true
  if (normalized === 'localhost' || normalized === '127.0.0.1') return true
  if (normalized.endsWith('.vercel.app')) return true
  return false
}