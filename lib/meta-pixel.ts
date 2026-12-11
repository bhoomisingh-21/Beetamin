'use client'

import {
  isMetaPixelCanonicalHost,
  isNonProductionMetaPixelHost,
} from '@/lib/meta-pixel-host'

/**
 * Meta Pixel — standard events only. No PII, no health data, no hashed email/phone.
 * Fires only on canonical production hostnames (or when NEXT_PUBLIC_META_PIXEL_ENABLED=true).
 */

export type MetaPlanKey = 'full_plan' | 'booster' | 'report'

/** Host/env gate only — use before `fbq` exists (client bootstrap). */
export function isMetaPixelHostAllowedClient(): boolean {
  if (typeof window === 'undefined') return false

  const override = process.env.NEXT_PUBLIC_META_PIXEL_ENABLED?.trim().toLowerCase()
  if (override === 'false') return false
  if (override === 'true') return true

  const host = window.location.hostname
  if (isNonProductionMetaPixelHost(host)) return false

  return isMetaPixelCanonicalHost(host)
}

export function isMetaPixelEnabledClient(): boolean {
  if (typeof window === 'undefined') return false
  return isMetaPixelHostAllowedClient() && Boolean(window.fbq)
}

type MetaParams = Record<string, string | number | undefined>

function trackStandard(eventName: string, params?: MetaParams, options?: { eventID?: string }) {
  if (!isMetaPixelEnabledClient()) return
  const clean: Record<string, string | number> = {}
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') clean[k] = v
    }
  }
  if (options?.eventID) {
    window.fbq!('track', eventName, clean, { eventID: options.eventID })
    return
  }
  window.fbq!('track', eventName, clean)
}

export function metaContentForPlan(plan: 'upgrade' | 'booster'): {
  content_name: string
  value: number
} {
  if (plan === 'booster') {
    return { content_name: 'consultation_booster', value: 499 }
  }
  return { content_name: 'consultation_full_plan', value: 3999 }
}

/** Checkout registration page viewed (after navigation from pricing). */
export function trackMetaViewContentCheckout(plan: 'upgrade' | 'booster') {
  const { content_name, value } = metaContentForPlan(plan)
  trackStandard('ViewContent', {
    content_type: 'product',
    content_name,
    content_category: 'consultation',
    value,
    currency: 'INR',
  })
}

/**
 * OTP verified and profile saved — generic service lead (no contact fields).
 * Opt-in only: set NEXT_PUBLIC_META_LEAD_EVENT_ENABLED=true after Meta Core Setup approval.
 */
export function trackMetaLeadAfterCheckoutOtp(plan: 'upgrade' | 'booster') {
  if (process.env.NEXT_PUBLIC_META_LEAD_EVENT_ENABLED !== 'true') return

  const { content_name, value } = metaContentForPlan(plan)
  trackStandard('Lead', {
    content_name: `${content_name}_registration`,
    content_category: 'consultation',
    value,
    currency: 'INR',
  })
}

export function trackMetaInitiateCheckout(planKey: MetaPlanKey, value: number) {
  const names: Record<MetaPlanKey, string> = {
    full_plan: 'consultation_full_plan',
    booster: 'consultation_booster',
    report: 'health_report',
  }
  trackStandard('InitiateCheckout', {
    content_type: 'product',
    content_name: names[planKey],
    content_category: planKey === 'report' ? 'digital_product' : 'consultation',
    value,
    currency: 'INR',
    num_items: 1,
  })
}

/** Server-verified purchase only — call after /api/analytics/meta-purchase-event returns payload. */
export function trackMetaPurchaseVerified(input: {
  eventId: string
  value: number
  currency: string
  contentName: string
}) {
  const dedupeKey = `bt_meta_px_${input.eventId}`
  try {
    if (localStorage.getItem(dedupeKey) === '1') return
    if (sessionStorage.getItem(dedupeKey) === '1') return
    localStorage.setItem(dedupeKey, '1')
    sessionStorage.setItem(dedupeKey, '1')
  } catch {
    /* private mode */
  }

  trackStandard(
    'Purchase',
    {
      content_type: 'product',
      content_name: input.contentName,
      content_category: input.contentName === 'health_report' ? 'digital_product' : 'consultation',
      value: input.value,
      currency: input.currency,
    },
    { eventID: input.eventId },
  )
}