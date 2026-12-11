import { supabaseAdmin } from '@/lib/supabase-admin'

function isMissingColumnError(message: string, code?: string) {
  return (
    code === 'PGRST204' ||
    /column.*does not exist/i.test(message) ||
    /Could not find the '/i.test(message)
  )
}

type PurchaseFilters = {
  id: string
  userId: string
  txnid: string
  plan: string
}

/** Activate a purchase row; retry without optional session columns if the DB schema is older. */
export async function activatePurchaseRowWithPayment(
  filters: PurchaseFilters,
  sessionsTotal: number,
  paymentId: string | null,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const now = new Date().toISOString()

  const attempts: Array<Record<string, unknown>> = [
    {
      status: 'active',
      payment_id: paymentId,
      updated_at: now,
      sessions_total: sessionsTotal,
      sessions_used: 0,
    },
    {
      status: 'active',
      payment_id: paymentId,
      updated_at: now,
    },
  ]

  let lastMessage = 'Unknown error'

  for (const patch of attempts) {
    const { error } = await supabaseAdmin
      .from('purchases')
      .update(patch)
      .eq('id', filters.id)
      .eq('user_id', filters.userId)
      .eq('txnid', filters.txnid)
      .eq('plan', filters.plan)

    if (!error) return { ok: true }

    lastMessage = error.message ?? lastMessage
    if (isMissingColumnError(lastMessage, error.code)) {
      continue
    }

    console.error('[activatePurchaseRowWithPayment]', {
      plan: filters.plan,
      code: error.code,
      message: error.message,
    })
    return { ok: false, message: lastMessage }
  }

  return { ok: false, message: lastMessage }
}