import type { MetaPurchaseCookiePayload } from '@/lib/meta-purchase-cookie'
import { supabaseAdmin } from '@/lib/supabase-admin'

export type MetaPurchaseConsumeResult =
  | { ok: true; event: { eventId: string; value: number; currency: 'INR'; contentName: MetaPurchaseCookiePayload['contentName'] } }
  | { ok: false; reason: 'disabled' | 'not_found' | 'mismatch' | 'already_consumed' | 'schema' | 'error' }

const REPORT_PAID_STATUSES = ['generating', 'ready', 'generated'] as const

function isMissingColumnError(message: string): boolean {
  const m = message.toLowerCase()
  return (
    m.includes('meta_pixel_purchase_fired_at') ||
    (m.includes('column') && m.includes('does not exist'))
  )
}

function contentNameForPurchasePlan(plan: string): MetaPurchaseCookiePayload['contentName'] | null {
  if (plan === 'full') return 'consultation_full_plan'
  if (plan === 'booster') return 'consultation_booster'
  return null
}

/**
 * Atomically marks a successful purchase as Meta-consumed in Supabase.
 * Only the first caller per txnid receives an event payload.
 */
export async function tryAtomicMetaPurchaseConsume(input: {
  userId: string
  txnid: string
  expectedContentName: MetaPurchaseCookiePayload['contentName']
}): Promise<MetaPurchaseConsumeResult> {
  if (process.env.META_PURCHASE_CONSUME_ENABLED === 'false') {
    return { ok: false, reason: 'disabled' }
  }

  const firedAt = new Date().toISOString()

  if (input.expectedContentName === 'health_report') {
    const { data: preRow, error: preErr } = await supabaseAdmin
      .from('paid_reports')
      .select('meta_pixel_purchase_fired_at')
      .eq('user_id', input.userId)
      .eq('txnid', input.txnid)
      .maybeSingle()

    if (preErr) {
      if (isMissingColumnError(preErr.message)) return { ok: false, reason: 'schema' }
      console.error('[meta-purchase-consume] paid_reports precheck', preErr.message)
      return { ok: false, reason: 'error' }
    }

    if (preRow?.meta_pixel_purchase_fired_at) {
      return { ok: false, reason: 'already_consumed' }
    }

    const { data, error } = await supabaseAdmin
      .from('paid_reports')
      .update({ meta_pixel_purchase_fired_at: firedAt })
      .eq('user_id', input.userId)
      .eq('txnid', input.txnid)
      .in('status', [...REPORT_PAID_STATUSES])
      .is('meta_pixel_purchase_fired_at', null)
      .select('id, amount')
      .maybeSingle()

    if (error) {
      if (isMissingColumnError(error.message)) return { ok: false, reason: 'schema' }
      console.error('[meta-purchase-consume] paid_reports', error.message)
      return { ok: false, reason: 'error' }
    }

    if (!data) {
      const { data: existing } = await supabaseAdmin
        .from('paid_reports')
        .select('id, meta_pixel_purchase_fired_at, status')
        .eq('user_id', input.userId)
        .eq('txnid', input.txnid)
        .maybeSingle()

      if (existing?.meta_pixel_purchase_fired_at) {
        return { ok: false, reason: 'already_consumed' }
      }
      if (!existing || !REPORT_PAID_STATUSES.includes(existing.status as (typeof REPORT_PAID_STATUSES)[number])) {
        return { ok: false, reason: 'not_found' }
      }
      return { ok: false, reason: 'already_consumed' }
    }

    return {
      ok: true,
      event: {
        eventId: input.txnid,
        value: Number(data.amount ?? 39),
        currency: 'INR',
        contentName: 'health_report',
      },
    }
  }

  const { data: prePurchase, error: prePurchaseErr } = await supabaseAdmin
    .from('purchases')
    .select('meta_pixel_purchase_fired_at')
    .eq('user_id', input.userId)
    .eq('txnid', input.txnid)
    .maybeSingle()

  if (prePurchaseErr) {
    if (isMissingColumnError(prePurchaseErr.message)) return { ok: false, reason: 'schema' }
    console.error('[meta-purchase-consume] purchases precheck', prePurchaseErr.message)
    return { ok: false, reason: 'error' }
  }

  if (prePurchase?.meta_pixel_purchase_fired_at) {
    return { ok: false, reason: 'already_consumed' }
  }

  const { data, error } = await supabaseAdmin
    .from('purchases')
    .update({ meta_pixel_purchase_fired_at: firedAt })
    .eq('user_id', input.userId)
    .eq('txnid', input.txnid)
    .eq('status', 'active')
    .is('meta_pixel_purchase_fired_at', null)
    .select('id, amount, plan')
    .maybeSingle()

  if (error) {
    if (isMissingColumnError(error.message)) return { ok: false, reason: 'schema' }
    console.error('[meta-purchase-consume] purchases', error.message)
    return { ok: false, reason: 'error' }
  }

  if (!data) {
    const { data: existing } = await supabaseAdmin
      .from('purchases')
      .select('id, meta_pixel_purchase_fired_at, status, plan')
      .eq('user_id', input.userId)
      .eq('txnid', input.txnid)
      .maybeSingle()

    if (existing?.meta_pixel_purchase_fired_at) {
      return { ok: false, reason: 'already_consumed' }
    }
    if (!existing || existing.status !== 'active') {
      return { ok: false, reason: 'not_found' }
    }
    return { ok: false, reason: 'already_consumed' }
  }

  const contentName = contentNameForPurchasePlan(String(data.plan ?? ''))
  if (!contentName || contentName !== input.expectedContentName) {
    return { ok: false, reason: 'mismatch' }
  }

  return {
    ok: true,
    event: {
      eventId: input.txnid,
      value: Number(data.amount),
      currency: 'INR',
      contentName,
    },
  }
}