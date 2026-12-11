import { BOOSTER_TRIAL_PLAN } from '@/lib/booster-plan'
import { makePayUTxnId } from '@/lib/payu'
import { supabaseAdmin } from '@/lib/supabase-admin'

export type ReserveBoosterResult =
  | { ok: true; id: string; txnid: string }
  | { ok: false; code: 'TABLE_MISSING' | 'INSERT_FAILED'; message: string; detail?: string }

function isMissingTableError(message: string, code?: string) {
  return (
    code === '42P01' ||
    /relation.*purchases.*does not exist/i.test(message) ||
    /Could not find the table/i.test(message)
  )
}

function isMissingColumnError(message: string, code?: string) {
  return (
    code === 'PGRST204' ||
    /column.*does not exist/i.test(message) ||
    /Could not find the '/i.test(message)
  )
}

async function findPendingBoosterPurchase(userId: string) {
  const withMode = await supabaseAdmin
    .from('purchases')
    .select('id, txnid')
    .eq('user_id', userId)
    .eq('plan', 'booster')
    .eq('status', 'pending')
    .eq('mode', 'booster')
    .order('created_at', { ascending: false })
    .limit(1)

  if (!withMode.error) return withMode

  const msg = withMode.error.message ?? ''
  if (!isMissingColumnError(msg, withMode.error.code)) return withMode

  return supabaseAdmin
    .from('purchases')
    .select('id, txnid')
    .eq('user_id', userId)
    .eq('plan', 'booster')
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(1)
}

/**
 * Reserve (or reuse) a pending ₹499 booster row before PayU redirect.
 * Retries with a slimmer row shape when optional columns are missing in the DB.
 */
export async function reserveBoosterPurchase(
  userId: string,
  amountRupees: number,
): Promise<ReserveBoosterResult> {
  const { data: pendingRows, error: findErr } = await findPendingBoosterPurchase(userId)

  if (findErr) {
    const msg = findErr.message ?? ''
    if (isMissingTableError(msg, findErr.code)) {
      return {
        ok: false,
        code: 'TABLE_MISSING',
        message:
          'Checkout database is not set up yet. Please contact hi@thebeetamin.com and we will enable payments for your account.',
      }
    }
    console.error('[reserveBoosterPurchase] find pending', findErr)
  }

  const pending = pendingRows?.[0]
  if (pending?.id && pending?.txnid) {
    return { ok: true, id: String(pending.id), txnid: String(pending.txnid) }
  }

  const amount = Math.round(amountRupees)
  const sessions = BOOSTER_TRIAL_PLAN.sessionCount

  const attempts: Array<Record<string, unknown>> = [
    {
      user_id: userId,
      plan: 'booster',
      amount,
      payment_id: null,
      status: 'pending',
      mode: 'booster',
      sessions_total: sessions,
      sessions_used: 0,
    },
    {
      user_id: userId,
      plan: 'booster',
      amount,
      payment_id: null,
      status: 'pending',
      mode: 'booster',
    },
    {
      user_id: userId,
      plan: 'booster',
      amount,
      payment_id: null,
      status: 'pending',
    },
  ]

  let lastMessage = 'Unknown error'
  let shapeIndex = 0

  for (let attempt = 0; attempt < 6; attempt++) {
    const txnid = makePayUTxnId()
    const row = { ...attempts[Math.min(shapeIndex, attempts.length - 1)], txnid }

    const { data, error } = await supabaseAdmin
      .from('purchases')
      .insert(row)
      .select('id, txnid')
      .single()

    if (!error && data?.id) {
      return {
        ok: true,
        id: String(data.id),
        txnid: String(data.txnid ?? txnid),
      }
    }

    if (!error) break

    lastMessage = error.message ?? lastMessage
    console.error('[reserveBoosterPurchase] insert', {
      attempt,
      shapeIndex,
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    })

    if (isMissingTableError(lastMessage, error.code)) {
      return { ok: false, code: 'TABLE_MISSING', message: lastMessage }
    }

    if (isMissingColumnError(lastMessage, error.code) && shapeIndex < attempts.length - 1) {
      shapeIndex++
      continue
    }

    if (error.code === '23505') {
      continue
    }

    break
  }

  return {
    ok: false,
    code: 'INSERT_FAILED',
    message: lastMessage,
    detail: 'Could not reserve your checkout. Please try again in a moment or contact hi@thebeetamin.com.',
  }
}