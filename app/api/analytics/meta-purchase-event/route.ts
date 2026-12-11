import { auth } from '@clerk/nextjs/server'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { tryAtomicMetaPurchaseConsume } from '@/lib/meta-purchase-consume'
import {
  META_PURCHASE_COOKIE,
  verifyMetaPurchaseCookie,
} from '@/lib/meta-purchase-cookie'

export const runtime = 'nodejs'

function clearMetaPurchaseCookie(res: NextResponse) {
  res.cookies.set(META_PURCHASE_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
}

/** Returns a single DB-verified Purchase payload after atomic consume; clears cookie when handled. */
export async function GET() {
  const { userId } = await auth()
  if (!userId) {
    return NextResponse.json({ event: null })
  }

  const secret = process.env.COOKIE_SECRET?.trim()
  if (!secret) {
    return NextResponse.json({ event: null })
  }

  const jar = await cookies()
  const token = jar.get(META_PURCHASE_COOKIE)?.value
  const payload = verifyMetaPurchaseCookie(token, secret)

  if (!payload || payload.userId !== userId) {
    const res = NextResponse.json({ event: null })
    if (token) clearMetaPurchaseCookie(res)
    return res
  }

  const consumed = await tryAtomicMetaPurchaseConsume({
    userId,
    txnid: payload.eventId,
    expectedContentName: payload.contentName,
  })

  const res = NextResponse.json({
    event: consumed.ok ? consumed.event : null,
    ...(consumed.ok === false && consumed.reason === 'schema'
      ? { purchaseTrackingDisabled: true as const }
      : {}),
  })

  if (consumed.ok || consumed.reason !== 'schema') {
    clearMetaPurchaseCookie(res)
  }

  if (!consumed.ok && consumed.reason === 'schema') {
    console.error(
      '[meta-purchase-event] meta_pixel_purchase_fired_at column missing — run supabase/manual/add_meta_pixel_purchase_fired_at.sql',
    )
  }

  return res
}