import crypto from 'crypto'
import type { NextResponse } from 'next/server'

export const META_PURCHASE_COOKIE = 'beetamin_meta_purchase'

export type MetaPurchaseCookiePayload = {
  userId: string
  eventId: string
  value: number
  currency: 'INR'
  contentName: 'consultation_full_plan' | 'consultation_booster' | 'health_report'
  exp: number
}

function encodePayload(payload: MetaPurchaseCookiePayload): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
}

function decodePayload(encoded: string): MetaPurchaseCookiePayload | null {
  try {
    const raw = Buffer.from(encoded, 'base64url').toString('utf8')
    const parsed = JSON.parse(raw) as MetaPurchaseCookiePayload
    if (
      !parsed?.userId ||
      !parsed?.eventId ||
      typeof parsed.value !== 'number' ||
      parsed.currency !== 'INR' ||
      !parsed.contentName ||
      typeof parsed.exp !== 'number'
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function signMetaPurchaseCookie(payload: MetaPurchaseCookiePayload, secret: string): string {
  const encoded = encodePayload(payload)
  const sig = crypto.createHmac('sha256', secret).update(encoded).digest('hex')
  return `${sig}.${encoded}`
}

export function verifyMetaPurchaseCookie(
  token: string | undefined,
  secret: string,
): MetaPurchaseCookiePayload | null {
  if (!token) return null
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const sig = token.slice(0, dot)
  const encoded = token.slice(dot + 1)
  const expected = crypto.createHmac('sha256', secret).update(encoded).digest('hex')
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))) {
      return null
    }
  } catch {
    return null
  }
  const payload = decodePayload(encoded)
  if (!payload || payload.exp < Date.now()) return null
  return payload
}

export function attachMetaPurchaseCookie(
  response: NextResponse,
  input: Omit<MetaPurchaseCookiePayload, 'exp' | 'currency'>,
): void {
  const secret = process.env.COOKIE_SECRET?.trim()
  if (!secret) return

  const payload: MetaPurchaseCookiePayload = {
    ...input,
    currency: 'INR',
    exp: Date.now() + 10 * 60 * 1000,
  }

  const token = signMetaPurchaseCookie(payload, secret)
  response.cookies.set(META_PURCHASE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  })
}

export function contentNameForPaymentMode(mode: string): MetaPurchaseCookiePayload['contentName'] | null {
  if (mode === 'upgrade') return 'consultation_full_plan'
  if (mode === 'booster') return 'consultation_booster'
  if (mode === 'new' || mode === 'retake' || mode === 'regenerate') return 'health_report'
  return null
}