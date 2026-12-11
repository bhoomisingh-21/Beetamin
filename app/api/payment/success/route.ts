import { waitUntil } from '@vercel/functions'
import { NextRequest, NextResponse } from 'next/server'

import { paymentAppBaseUrl } from '@/lib/payment-app-base-url'
import { rupeesForPaymentMode, verifyPayUResponseHash } from '@/lib/payu'
import { runPaidReportGeneration } from '@/lib/run-paid-report-generation'
import { sendFullPlanConfirmationEmail } from '@/lib/send-plan-confirmation-email'
import { BOOSTER_TRIAL_PLAN } from '@/lib/booster-plan'
import {
  attachMetaPurchaseCookie,
  type MetaPurchaseCookiePayload,
} from '@/lib/meta-purchase-cookie'
import { activatePurchaseRowWithPayment } from '@/lib/purchase-activation'
import { supabaseAdmin } from '@/lib/supabase-admin'

export const runtime = 'nodejs'
export const maxDuration = 300

async function parsePayUPost(req: NextRequest): Promise<Record<string, string>> {
  const p: Record<string, string> = {}
  const ct = req.headers.get('content-type') ?? ''
  if (ct.includes('application/x-www-form-urlencoded')) {
    const text = await req.text()
    new URLSearchParams(text).forEach((v, k) => {
      p[k.trim().toLowerCase()] = v
    })
  } else {
    const fd = await req.formData()
    fd.forEach((v, k) => {
      if (typeof v === 'string') p[k.trim().toLowerCase()] = v
    })
  }
  return p
}

export async function GET() {
  const base = paymentAppBaseUrl()
  return NextResponse.redirect(`${base}/sessions`, { status: 302 })
}

function redirectAfterVerifiedPurchase(
  destination: string,
  meta?: {
    userId: string
    txnid: string
    value: number
    contentName: MetaPurchaseCookiePayload['contentName']
  },
) {
  const res = NextResponse.redirect(destination, { status: 302 })
  if (meta) {
    attachMetaPurchaseCookie(res, {
      userId: meta.userId,
      eventId: meta.txnid,
      value: meta.value,
      contentName: meta.contentName,
    })
  }
  return res
}

export async function POST(req: NextRequest) {
  const base = paymentAppBaseUrl()

  const p = await parsePayUPost(req)
  console.log('[payment/success] params', JSON.stringify(p))

  const salt = process.env.PAYU_SALT?.trim()
  if (!salt || !process.env.PAYU_KEY?.trim()) {
    console.error('[payment/success] PayU env vars missing')
    return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
  }

  if (!verifyPayUResponseHash(p, salt)) {
    console.error('[payment/success] hash mismatch')
    return NextResponse.redirect(`${base}/sessions?error=invalid`, { status: 302 })
  }

  const statusRaw = (p.status ?? '').toLowerCase()
  const txnid = (p.txnid ?? '').trim()
  const mihpayid = (p.mihpayid ?? '').trim()
  const userId = (p.udf1 ?? '').trim()
  const udf2 = (p.udf2 ?? '').trim()
  const udf3 = (p.udf3 ?? '').trim()
  const udf4 = (p.udf4 ?? '').trim()

  const usesCurrentContract = ['new', 'retake', 'regenerate', 'upgrade', 'booster'].includes(udf2)
  const mode = usesCurrentContract ? udf2 : udf4
  const rowPk = udf3
  const assessmentId = usesCurrentContract ? udf4 : udf2

  if (!txnid || !userId || !mode) {
    return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
  }

  try {
    if (mode === 'upgrade') {
      if (statusRaw !== 'success') {
        await supabaseAdmin
          .from('purchases')
          .update({ status: 'failed', payment_id: mihpayid || null, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .eq('txnid', txnid)
        return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
      }

      if (!rowPk) {
        return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
      }

      const now = new Date()
      const endDate = new Date(now)
      endDate.setMonth(endDate.getMonth() + 3)
      const email =
        (p.email ?? '').trim().toLowerCase() ||
        `noemail_${userId.slice(-14)}@beetamin.internal`
      const name = (p.firstname ?? '').trim() || 'Patient'
      const phone = (p.phone ?? '').trim()
      const hasRealEmail = !email.endsWith('@beetamin.internal')

      // Guard so the confirmation email is sent only on the first activation,
      // even if PayU POSTs the success callback more than once.
      const { data: priorPurchase } = await supabaseAdmin
        .from('purchases')
        .select('status, meta_pixel_purchase_fired_at')
        .eq('id', rowPk)
        .eq('user_id', userId)
        .eq('txnid', txnid)
        .eq('plan', 'full')
        .maybeSingle()
      const wasAlreadyActive = priorPurchase?.status === 'active'
      const pixelAlreadyFired = priorPurchase?.meta_pixel_purchase_fired_at != null

      const purchaseActivate = await activatePurchaseRowWithPayment(
        { id: rowPk, userId, txnid, plan: 'full' },
        6,
        mihpayid || null,
      )

      if (!purchaseActivate.ok) {
        console.error('[payment/success] activate purchase', purchaseActivate.message)
        return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
      }

      const { data: existingClient } = await supabaseAdmin
        .from('clients')
        .select('id')
        .eq('clerk_user_id', userId)
        .maybeSingle()

      const clientPatch = {
        clerk_user_id: userId,
        name,
        email,
        phone,
        plan_start_date: now.toISOString().split('T')[0],
        plan_end_date: endDate.toISOString().split('T')[0],
        status: 'active',
        sessions_total: 6,
        sessions_used: 0,
        sessions_remaining: 6,
      }

      const clientResult = existingClient?.id
        ? await supabaseAdmin
            .from('clients')
            .update({
              plan_start_date: clientPatch.plan_start_date,
              plan_end_date: clientPatch.plan_end_date,
              status: clientPatch.status,
              sessions_total: clientPatch.sessions_total,
              sessions_used: clientPatch.sessions_used,
              sessions_remaining: clientPatch.sessions_remaining,
              // Only overwrite phone when PayU actually returned one.
              ...(phone ? { phone } : {}),
            })
            .eq('id', existingClient.id)
        : await supabaseAdmin.from('clients').upsert(clientPatch, { onConflict: 'email' })

      if (clientResult.error) {
        console.error('[payment/success] activate client', clientResult.error)
      }

      // Send the welcome / confirmation email once, on first activation only.
      if (!wasAlreadyActive && hasRealEmail) {
        waitUntil(
          sendFullPlanConfirmationEmail({
            to: email,
            name,
            sessionsTotal: 6,
            planEndDate: clientPatch.plan_end_date,
            bookingUrl: `${base}/booking/new`,
          }).then((res) => {
            if (!res.ok) console.error('[payment/success] confirmation email', res.error)
          }),
        )
      }

      return redirectAfterVerifiedPurchase(
        `${base}/booking?full_plan_payment_success=1`,
        !wasAlreadyActive && !pixelAlreadyFired
          ? {
              userId,
              txnid,
              value: rupeesForPaymentMode('upgrade'),
              contentName: 'consultation_full_plan',
            }
          : undefined,
      )
    }

    if (mode === 'booster') {
      if (statusRaw !== 'success') {
        await supabaseAdmin
          .from('purchases')
          .update({ status: 'failed', payment_id: mihpayid || null, updated_at: new Date().toISOString() })
          .eq('user_id', userId)
          .eq('txnid', txnid)
        return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
      }

      if (!rowPk) {
        return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
      }

      const now = new Date()
      const endDate = new Date(now)
      endDate.setMonth(endDate.getMonth() + 3)
      const email =
        (p.email ?? '').trim().toLowerCase() ||
        `noemail_${userId.slice(-14)}@beetamin.internal`
      const name = (p.firstname ?? '').trim() || 'Patient'
      const phone = (p.phone ?? '').trim()
      const hasRealEmail = !email.endsWith('@beetamin.internal')

      const { data: priorBooster } = await supabaseAdmin
        .from('purchases')
        .select('status, meta_pixel_purchase_fired_at')
        .eq('id', rowPk)
        .eq('user_id', userId)
        .eq('txnid', txnid)
        .eq('plan', 'booster')
        .maybeSingle()
      const boosterWasAlreadyActive = priorBooster?.status === 'active'
      const boosterPixelAlreadyFired = priorBooster?.meta_pixel_purchase_fired_at != null
      const boosterSessions = BOOSTER_TRIAL_PLAN.sessionCount
      const boosterGrant = boosterWasAlreadyActive ? 0 : boosterSessions

      const boosterActivate = await activatePurchaseRowWithPayment(
        { id: rowPk, userId, txnid, plan: 'booster' },
        boosterSessions,
        mihpayid || null,
      )

      if (!boosterActivate.ok) {
        console.error('[payment/success] activate booster', boosterActivate.message)
        return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
      }

      const { data: existingClient } = await supabaseAdmin
        .from('clients')
        .select('id, sessions_total, sessions_remaining, sessions_used, plan_end_date')
        .eq('clerk_user_id', userId)
        .maybeSingle()

      const { data: fullPurchase } = await supabaseAdmin
        .from('purchases')
        .select('id')
        .eq('user_id', userId)
        .eq('plan', 'full')
        .eq('status', 'active')
        .maybeSingle()

      const hasFull = !!fullPurchase?.id
      const currentTotal = Number(existingClient?.sessions_total ?? 0)
      const currentRemaining = Number(existingClient?.sessions_remaining ?? 0)
      const currentUsed = Number(existingClient?.sessions_used ?? 0)

      const clientPatch = hasFull
        ? {
            status: 'active' as const,
            sessions_total: currentTotal + boosterGrant,
            sessions_remaining: currentRemaining + boosterGrant,
            sessions_used: currentUsed,
            ...(phone ? { phone } : {}),
          }
        : {
            clerk_user_id: userId,
            name,
            email,
            phone,
            plan_start_date: now.toISOString().split('T')[0],
            plan_end_date: endDate.toISOString().split('T')[0],
            status: 'active' as const,
            sessions_total: boosterSessions,
            sessions_used: 0,
            sessions_remaining: boosterSessions,
          }

      const clientResult = existingClient?.id
        ? await supabaseAdmin
            .from('clients')
            .update(
              hasFull
                ? clientPatch
                : {
                    plan_start_date: now.toISOString().split('T')[0],
                    plan_end_date: endDate.toISOString().split('T')[0],
                    status: 'active',
                    sessions_total: boosterSessions,
                    sessions_used: 0,
                    sessions_remaining: boosterSessions,
                    ...(phone ? { phone } : {}),
                  },
            )
            .eq('id', existingClient.id)
        : await supabaseAdmin.from('clients').upsert(
            {
              clerk_user_id: userId,
              name,
              email,
              phone,
              plan_start_date: now.toISOString().split('T')[0],
              plan_end_date: endDate.toISOString().split('T')[0],
              status: 'active',
              sessions_total: boosterSessions,
              sessions_used: 0,
              sessions_remaining: boosterSessions,
            },
            { onConflict: 'email' },
          )

      if (clientResult.error) {
        console.error('[payment/success] activate booster client', clientResult.error)
      }

      if (!boosterWasAlreadyActive && hasRealEmail) {
        waitUntil(
          sendFullPlanConfirmationEmail({
            to: email,
            name,
            planType: 'booster',
            sessionsTotal: hasFull ? currentTotal + boosterGrant : boosterSessions,
            planEndDate: hasFull
              ? String(existingClient?.plan_end_date ?? endDate.toISOString().split('T')[0])
              : endDate.toISOString().split('T')[0],
            bookingUrl: `${base}/booking/new`,
          }).then((res) => {
            if (!res.ok) console.error('[payment/success] booster confirmation email', res.error)
          }),
        )
      }

      return redirectAfterVerifiedPurchase(
        `${base}/booking?booster_payment_success=1`,
        !boosterWasAlreadyActive && !boosterPixelAlreadyFired
          ? {
              userId,
              txnid,
              value: rupeesForPaymentMode('booster'),
              contentName: 'consultation_booster',
            }
          : undefined,
      )
    }

    // ── Report modes: new / retake / regenerate ───────────────────────────────
    if (!assessmentId || !rowPk) {
      return NextResponse.redirect(`${base}/sessions?error=payment_failed`, { status: 302 })
    }

    if (statusRaw !== 'success') {
      await supabaseAdmin
        .from('paid_reports')
        .update({ status: 'failed' })
        .eq('id', rowPk)
        .eq('user_id', userId)
        .eq('txnid', txnid)
      return NextResponse.redirect(
        `${base}/payment/failure?txnid=${encodeURIComponent(txnid)}&assessmentId=${encodeURIComponent(assessmentId)}`,
        { status: 302 },
      )
    }

    const { data: row, error: rowErr } = await supabaseAdmin
      .from('paid_reports')
      .select('id,user_id,report_id,status,txnid,assessment_id,meta_pixel_purchase_fired_at')
      .eq('id', rowPk)
      .eq('user_id', userId)
      .maybeSingle()

    if (rowErr || !row) {
      console.error('[payment/success] paid_reports row not found', rowErr)
      return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
    }

    if (String(row.txnid) !== txnid) {
      console.error('[payment/success] txnid mismatch')
      return NextResponse.redirect(`${base}/sessions?error=invalid`, { status: 302 })
    }

    const rowAssessmentId = row.assessment_id != null ? String(row.assessment_id) : ''
    if (rowAssessmentId && rowAssessmentId !== assessmentId) {
      console.error('[payment/success] assessment mismatch')
      return NextResponse.redirect(`${base}/sessions?error=invalid`, { status: 302 })
    }

    const reportSlug = String(row.report_id)
    const currentStatus = String(row.status ?? '')

    if (currentStatus === 'ready' || currentStatus === 'generated') {
      return redirectAfterVerifiedPurchase(
        `${base}/report/${encodeURIComponent(reportSlug)}?payment_success=1`,
      )
    }

    if (currentStatus === 'failed') {
      return NextResponse.redirect(
        `${base}/payment/failure?txnid=${encodeURIComponent(txnid)}&assessmentId=${encodeURIComponent(assessmentId)}`,
        { status: 302 },
      )
    }

    if (currentStatus === 'pending') {
      const { error: updErr } = await supabaseAdmin
        .from('paid_reports')
        .update({ status: 'generating', payment_id: mihpayid || null })
        .eq('id', rowPk)
        .eq('user_id', userId)
        .eq('txnid', txnid)
        .eq('status', 'pending')

      if (updErr) {
        console.error('[payment/success] generating update', updErr)
        return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
      }
    }

    if (currentStatus === 'pending' || currentStatus === 'generating') {
      waitUntil(
        runPaidReportGeneration({
          reportId: reportSlug,
          userId,
          detailedAssessmentId: assessmentId,
        }).catch((e) => console.error('[payment/success] background generation', e)),
      )
    }

    const reportMode = mode as 'new' | 'retake' | 'regenerate'
    const reportPixelAlreadyFired = row.meta_pixel_purchase_fired_at != null
    const fireReportPurchase = currentStatus === 'pending' && !reportPixelAlreadyFired

    return redirectAfterVerifiedPurchase(
      `${base}/report/${encodeURIComponent(reportSlug)}?payment_success=1`,
      fireReportPurchase
        ? {
            userId,
            txnid,
            value: rupeesForPaymentMode(reportMode),
            contentName: 'health_report',
          }
        : undefined,
    )
  } catch (err) {
    console.error('[payment/success] unexpected error', err)
    return NextResponse.redirect(`${base}/sessions?error=server_error`, { status: 302 })
  }
}
