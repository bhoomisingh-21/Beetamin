'use server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { assessmentMetaString, normalizeFreeAssessment } from '@/lib/assessment-profile-fields'
import { persistFreeAssessmentForClerkUser } from '@/lib/persist-free-assessment'
import { triggerReferralReward } from './referral-trigger'
import { formatPurchaseSessionsLabel, getActivePurchaseForSessions } from './plan-access'
import { getSessionBookingAccess } from './session-booking-access'
import { supabaseAdmin } from './supabase-admin'
import { Resend } from 'resend'
import type {
  AppointmentRow,
  ClientDocumentCustomerDTO,
  ClientRow,
  ClientSessionsDashboard,
  CreateClientProfileResult,
  DashboardBundle,
  NutritionistRow,
  PaidReportSummary,
  ProgressLogRow,
} from './booking-types'

const resend = new Resend(process.env.RESEND_API_KEY)

const CREATE_CLIENT_PROFILE_ERROR_MESSAGE =
  'We could not save your profile. Please try again in a moment.'

// ─── Client helpers ───────────────────────────────────────────────────────────

export async function getClientByClerkId(clerkUserId: string): Promise<ClientRow | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('clients')
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle()
    if (error) {
      console.error('[getClientByClerkId]', error)
      return null
    }
    return data as ClientRow | null
  } catch (e) {
    console.error('[getClientByClerkId]', e)
    return null
  }
}

function mapSharedDocuments(
  rows: {
    id: unknown
    file_name: unknown
    description?: unknown
    file_type?: unknown
    uploaded_at: unknown
    nutritionistName?: string | null
  }[],
): ClientDocumentCustomerDTO[] {
  return rows.map((d) => ({
    id: String(d.id),
    file_name: String(d.file_name),
    description: d.description != null ? String(d.description) : null,
    file_type: d.file_type != null ? String(d.file_type) : null,
    uploaded_at: String(d.uploaded_at),
    nutritionistName: d.nutritionistName ?? null,
  }))
}

async function loadClientSharedDocuments(clientId: string, clientEmail: string) {
  const email = clientEmail.toLowerCase().trim()
  const cols = 'id, file_name, description, file_type, uploaded_at, nutritionist_id'

  const [byIdRes, byEmailRes] = await Promise.all([
    supabaseAdmin.from('client_documents').select(cols).eq('client_id', clientId),
    email
      ? supabaseAdmin.from('client_documents').select(cols).eq('client_email', email)
      : Promise.resolve({ data: [] as Record<string, unknown>[], error: null }),
  ])

  if (byIdRes.error) console.error('[loadClientSharedDocuments] id', byIdRes.error)
  if ('error' in byEmailRes && byEmailRes.error) {
    console.error('[loadClientSharedDocuments] email', byEmailRes.error)
  }

  const merged = new Map<string, Record<string, unknown>>()
  for (const row of [...(byIdRes.data || []), ...((byEmailRes.data || []) as Record<string, unknown>[])]) {
    const id = String(row.id ?? '')
    if (id) merged.set(id, row)
  }

  const raw = [...merged.values()].sort((a, b) => {
    const ta = new Date(String(a.uploaded_at ?? 0)).getTime()
    const tb = new Date(String(b.uploaded_at ?? 0)).getTime()
    return tb - ta
  })

  const nutIds = [
    ...new Set(raw.map((r) => String(r.nutritionist_id ?? '')).filter((id) => id.length > 0)),
  ]
  const nameByNut: Record<string, string> = {}
  if (nutIds.length > 0) {
    const { data: nuts } = await supabaseAdmin.from('nutritionists').select('id, name').in('id', nutIds)
    for (const n of nuts ?? []) {
      nameByNut[String(n.id)] = String(n.name)
    }
  }

  return mapSharedDocuments(
    raw.map((r) => ({
      id: r.id,
      file_name: r.file_name,
      description: r.description,
      file_type: r.file_type,
      uploaded_at: r.uploaded_at,
      nutritionistName: nameByNut[String(r.nutritionist_id ?? '')] ?? null,
    })),
  )
}

export async function checkClientEligibility(clerkUserId: string) {
  const sessionBooking = await getSessionBookingAccess(clerkUserId)
  if (!sessionBooking.allowed) {
    const client = await getClientByClerkId(clerkUserId)
    return {
      eligible: false,
      reason: 'session_plan_tier' as const,
      client,
      sessionBooking,
    }
  }

  const client = await getClientByClerkId(clerkUserId)
  if (!client) return { eligible: false, reason: 'no_plan', client: null, sessionBooking }

  const now = new Date()
  const endDate = new Date(client.plan_end_date)

  if (now > endDate) {
    await supabaseAdmin.from('clients').update({ status: 'expired' }).eq('id', client.id)
    return { eligible: false, reason: 'expired', client, sessionBooking }
  }
  if (client.sessions_remaining <= 0) {
    await supabaseAdmin.from('clients').update({ status: 'completed' }).eq('id', client.id)
    return { eligible: false, reason: 'no_sessions', client, sessionBooking }
  }
  return { eligible: true, reason: 'ok', client, sessionBooking }
}

export async function saveAssessmentToProfile(input: {
  clerkUserId: string
  assessmentResult: unknown
  assessmentMeta: unknown | null
}) {
  const { userId } = await auth()
  if (!userId || userId !== input.clerkUserId) throw new Error('Not authenticated')
  const normalized = normalizeFreeAssessment(input.assessmentResult)
  if (!normalized) {
    throw new Error('Invalid assessment result')
  }

  await persistFreeAssessmentForClerkUser({
    clerkUserId: userId,
    freeAssessment: normalized,
    assessmentMeta: input.assessmentMeta,
  })
}

export async function createClientProfile(data: {
  name: string
  phone: string
  goal?: string
}): Promise<CreateClientProfileResult> {
  try {
    const { userId } = await auth()
    if (!userId) {
      return { success: false, message: 'Please sign in again to complete setup.' }
    }

    const existing = await getClientByClerkId(userId)
    const clerkUser = await currentUser()
    const nameFromForm = data.name?.trim()
    const displayName =
      nameFromForm || clerkUser?.fullName || clerkUser?.firstName || existing?.name || 'User'

    if (existing) {
      const { data: updated, error } = await supabaseAdmin
        .from('clients')
        .update({
          name: displayName,
          phone: data.phone,
          ...(data.goal !== undefined && data.goal !== '' ? { assessment_goal: data.goal } : {}),
        })
        .eq('clerk_user_id', userId)
        .select()
        .single()

      if (error) {
        console.error('[createClientProfile] update', error)
        return { success: false, message: CREATE_CLIENT_PROFILE_ERROR_MESSAGE }
      }
      return { success: true, client: updated as ClientRow }
    }

    // Fetch the actual email from Clerk so we don't violate the unique constraint
    const email = clerkUser?.primaryEmailAddress?.emailAddress ?? `noemail_${userId}@beetamin.internal`

    const startDate = new Date()
    const endDate = new Date()
    endDate.setMonth(endDate.getMonth() + 3)

    const { data: client, error } = await supabaseAdmin
      .from('clients')
      .upsert(
        {
          clerk_user_id: userId,
          name: displayName,
          email,
          phone: data.phone,
          plan_start_date: startDate.toISOString().split('T')[0],
          plan_end_date: endDate.toISOString().split('T')[0],
          assessment_goal: data.goal,
          status: 'active',
          sessions_total: 6,
          sessions_used: 0,
          sessions_remaining: 6,
        },
        { onConflict: 'email' },
      )
      .select()
      .single()

    if (error) {
      console.error('[createClientProfile] upsert', error)
      return { success: false, message: CREATE_CLIENT_PROFILE_ERROR_MESSAGE }
    }
    if (!client) {
      return { success: false, message: CREATE_CLIENT_PROFILE_ERROR_MESSAGE }
    }
    return { success: true, client: client as ClientRow }
  } catch (e) {
    console.error('[createClientProfile]', e)
    return { success: false, message: CREATE_CLIENT_PROFILE_ERROR_MESSAGE }
  }
}

// ─── Check if current user is a nutritionist ──────────────────────────────────
export async function checkIfNutritionist(): Promise<boolean> {
  const { userId } = await auth()
  if (!userId) return false
  const clerkUser = await currentUser()
  const email = clerkUser?.primaryEmailAddress?.emailAddress
  if (!email) return false
  const { data } = await supabaseAdmin
    .from('nutritionists')
    .select('id')
    .eq('email', email)
    .maybeSingle()
  return !!data
}

// ─── Nutritionists ────────────────────────────────────────────────────────────

export async function getNutritionists(): Promise<NutritionistRow[]> {
  const { data } = await supabaseAdmin
    .from('nutritionists')
    .select('id, clerk_user_id, name, email, bio')
    .eq('is_active', true)
    .order('name')
  return data || []
}

// ─── Availability ─────────────────────────────────────────────────────────────

type AvailabilityRow = {
  day_of_week: number
  start_time: string
  end_time: string
}

function generateSlots(start: string, end: string): string[] {
  const slots: string[] = []
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  let h = sh
  let m = sm
  while (h < eh || (h === eh && m < em)) {
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    m += 30
    if (m >= 60) { h++; m -= 60 }
  }
  return slots
}

export async function getAvailableSlots(
  nutritionistId: string,
  date: string
): Promise<string[]> {
  const dayOfWeek = new Date(date).getDay()

  const { data: avail } = await supabaseAdmin
    .from('availability')
    .select('start_time, end_time')
    .eq('nutritionist_id', nutritionistId)
    .eq('day_of_week', dayOfWeek)
    .eq('is_active', true)

  if (!avail || avail.length === 0) return []

  const allSlots: string[] = []
  for (const block of avail as AvailabilityRow[]) {
    allSlots.push(...generateSlots(block.start_time, block.end_time))
  }

  const { data: booked } = await supabaseAdmin
    .from('appointments')
    .select('scheduled_time')
    .eq('nutritionist_id', nutritionistId)
    .eq('scheduled_date', date)
    .in('status', ['pending', 'confirmed'])

  const bookedTimes = new Set((booked || []).map((b: { scheduled_time: string }) => b.scheduled_time.slice(0, 5)))
  return allSlots.filter((s) => !bookedTimes.has(s))
}

// ─── Appointment request (CarePulse style) ────────────────────────────────────

export async function requestAppointment(data: {
  nutritionistId: string
  scheduledDate: string
  scheduledTime: string
  reason?: string
}) {
  const { userId } = await auth()
  if (!userId) throw new Error('Not authenticated')

  const client = await getClientByClerkId(userId)
  if (!client) throw new Error('No active plan found')
  if (client.status !== 'active') throw new Error('Plan is not active')
  if (client.sessions_remaining <= 0) throw new Error('No sessions remaining')

  const bookingAccess = await getSessionBookingAccess(userId)
  if (!bookingAccess.allowed) {
    throw new Error(
      'Session booking is included in the ₹3,999 Full Recovery Plan or the ₹499 pack (1+1: one session + one 10-min trial). Your current plan includes your personalised report only.',
    )
  }

  // Block if there's already a pending/confirmed appointment
  const { data: existing } = await supabaseAdmin
    .from('appointments')
    .select('id')
    .eq('client_id', client.id)
    .in('status', ['pending', 'confirmed'])
    .single()

  if (existing) throw new Error('You already have an active session request. Wait for it to complete before booking another.')

  const sessionNumber = client.sessions_used + 1

  const { data: appt, error } = await supabaseAdmin
    .from('appointments')
    .insert({
      client_id: client.id,
      nutritionist_id: data.nutritionistId,
      session_number: sessionNumber,
      scheduled_date: data.scheduledDate,
      scheduled_time: data.scheduledTime,
      reason: data.reason,
      status: 'pending',
    })
    .select('*, nutritionists(name, email)')
    .single()

  if (error) throw new Error(error.message)

  // Email the nutritionist
  const { data: nutritionist } = await supabaseAdmin
    .from('nutritionists')
    .select('name, email')
    .eq('id', data.nutritionistId)
    .single()

  if (nutritionist) {
    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL!,
      to: nutritionist.email,
      subject: `New Session Request from ${client.name} — ${new Date(data.scheduledDate).toLocaleDateString('en-IN')}`,
      html: `
        <div style="font-family:Inter,sans-serif;max-width:600px;margin:0 auto;background:#0A0F14;color:white;padding:40px;border-radius:16px;">
          <h1 style="color:#10B981;">New Session Request 📅</h1>
          <div style="background:#111820;border-radius:12px;padding:24px;margin:24px 0;">
            <p style="color:white;margin:0;">👤 Client: <strong>${client.name}</strong></p>
            <p style="color:white;margin:8px 0;">📅 Date: <strong>${new Date(data.scheduledDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></p>
            <p style="color:white;margin:0;">⏰ Time: <strong>${data.scheduledTime}</strong></p>
            <p style="color:white;margin:8px 0;">📋 Session: <strong>#${sessionNumber}</strong></p>
            ${data.reason ? `<p style="color:white;margin:0;">💬 Reason: <em>${data.reason}</em></p>` : ''}
          </div>
          <a href="https://thebeetamin.com/nutritionist"
             style="background:#10B981;color:black;padding:16px 32px;border-radius:50px;text-decoration:none;font-weight:bold;display:inline-block;">
            Review in Dashboard →
          </a>
          <p style="color:#6B7280;font-size:12px;margin-top:32px;">TheBeetamin · Nutritionist Portal</p>
        </div>
      `,
    })
  }

  return appt
}

// ─── Availability days (server-safe, no client-side supabase) ────────────────

export async function getAvailabilityDays(nutritionistId: string): Promise<number[]> {
  const { data } = await supabaseAdmin
    .from('availability')
    .select('day_of_week')
    .eq('nutritionist_id', nutritionistId)
    .eq('is_active', true)
  return (data || []).map((r: { day_of_week: number }) => r.day_of_week)
}

// ─── Client dashboard ─────────────────────────────────────────────────────────

export async function getClientAssessmentFlags(clerkUserId: string) {
  const client = await getClientByClerkId(clerkUserId)
  const hasFreeAssessment =
    !!client?.assessment_result && typeof client.assessment_result === 'object'

  const { data: paidRows } = await supabaseAdmin
    .from('paid_reports')
    .select('report_id, status, created_at, assessment_id, deficiency_summary')
    .eq('user_id', clerkUserId)
    .order('created_at', { ascending: false })
    .limit(20)

  const rows = paidRows || []
  const recoveryReportReady = rows.find((r) => r.status === 'ready' || r.status === 'generated') || null
  const recoveryReportGenerating = rows.find((r) => r.status === 'generating') || null

  const { data: latestDetailed } = await supabaseAdmin
    .from('detailed_assessments')
    .select('id')
    .eq('user_id', clerkUserId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const latestDetailedId = latestDetailed?.id ? String(latestDetailed.id) : null
  let paidReportForLatestDetailed: { report_id: string; status: string } | null = null
  if (latestDetailedId) {
    const match = rows.find((r) => r.assessment_id && String(r.assessment_id) === latestDetailedId)
    if (match) {
      paidReportForLatestDetailed = { report_id: String(match.report_id), status: String(match.status) }
    }
  }

  return {
    hasFreeAssessment,
    recoveryReportReady: recoveryReportReady
      ? { report_id: String(recoveryReportReady.report_id), status: String(recoveryReportReady.status) }
      : null,
    recoveryReportGenerating: recoveryReportGenerating
      ? { report_id: String(recoveryReportGenerating.report_id) }
      : null,
    latestDetailedAssessmentId: latestDetailedId,
    paidReportForLatestDetailed,
  }
}

export async function getClientDashboard(clerkUserId: string): Promise<ClientSessionsDashboard> {
  const sessionBooking = await getSessionBookingAccess(clerkUserId)
  const empty: ClientSessionsDashboard = {
    client: null,
    appointments: [],
    paidReports: [],
    recoveryReportReady: null,
    recoveryReportGenerating: null,
    dietPlans: [],
    mealPlans: [],
    clientDocuments: [],
    sessionBooking,
  }
  try {
    const client = await getClientByClerkId(clerkUserId)
    if (!client) return { ...empty, sessionBooking }

    const { data: appointments, error: apErr } = await supabaseAdmin
      .from('appointments')
      .select('*, nutritionists(name)')
      .eq('client_id', client.id)
      .order('scheduled_date', { ascending: true })

    if (apErr) console.error('[getClientDashboard] appointments', apErr)

    const { data: paidRows, error: prErr } = await supabaseAdmin
      .from('paid_reports')
      .select('report_id, status, created_at, assessment_id, deficiency_summary, amount')
      .eq('user_id', clerkUserId)
      .order('created_at', { ascending: false })
      .limit(20)

    if (prErr) console.error('[getClientDashboard] paid_reports', prErr)

    const rows = paidRows || []
    const recoveryReportReady = rows.find((r) => r.status === 'ready' || r.status === 'generated') || null
    const recoveryReportGenerating = rows.find((r) => r.status === 'generating') || null
    const paidReports: PaidReportSummary[] = rows.map((r) => ({
      report_id: String(r.report_id),
      status: String(r.status),
      created_at: r.created_at ? String(r.created_at) : undefined,
      assessment_id: r.assessment_id != null ? String(r.assessment_id) : null,
      deficiency_summary: r.deficiency_summary,
      amount: r.amount != null ? Number(r.amount) : undefined,
    }))

    const { data: dietRows } = await supabaseAdmin
      .from('diet_plans')
      .select('id, title, file_name, published_at, nutritionists(name)')
      .eq('client_id', client.id)
      .eq('status', 'published')
      .order('published_at', { ascending: false })

    const dietPlans = (dietRows || []).map((d) => {
      const raw = (d as { nutritionists?: unknown }).nutritionists
      const n = (Array.isArray(raw) ? raw[0] : raw) as { name?: string } | null
      return {
        id: String(d.id),
        title: String(d.title),
        file_name: String(d.file_name),
        published_at: String(d.published_at),
        nutritionistName: n?.name ? String(n.name) : null,
      }
    })

    const { data: mealRows } = await supabaseAdmin
      .from('meal_plans')
      .select('id, title, nutritionist_notes, days, published_at, nutritionist_id')
      .eq('client_id', client.id)
      .eq('status', 'published')
      .order('published_at', { ascending: false })

    const mealNutIds = [...new Set((mealRows ?? []).map((r) => String(r.nutritionist_id)))]
    let nutNameMap: Record<string, string> = {}
    if (mealNutIds.length > 0) {
      const { data: nutRows } = await supabaseAdmin
        .from('nutritionists')
        .select('id, name')
        .in('id', mealNutIds)
      for (const n of nutRows ?? []) {
        nutNameMap[String(n.id)] = String(n.name)
      }
    }

    const mealPlans = (mealRows ?? []).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      nutritionist_notes: r.nutritionist_notes ? String(r.nutritionist_notes) : null,
      days: (r.days ?? []) as import('@/lib/meal-plan-types').MealPlanCustomerDTO['days'],
      published_at: String(r.published_at),
      nutritionist_name: nutNameMap[String(r.nutritionist_id)] ?? null,
    }))

    const clientDocuments = await loadClientSharedDocuments(client.id, client.email)

    return {
      client,
      appointments: appointments || [],
      paidReports,
      recoveryReportReady: recoveryReportReady
        ? { report_id: String(recoveryReportReady.report_id), status: String(recoveryReportReady.status) }
        : null,
      recoveryReportGenerating: recoveryReportGenerating
        ? { report_id: String(recoveryReportGenerating.report_id) }
        : null,
      dietPlans,
      mealPlans,
      clientDocuments,
      sessionBooking,
    }
  } catch (e) {
    console.error('[getClientDashboard]', e)
    return empty
  }
}

// ─── Update client profile ────────────────────────────────────────────────────

export async function updateClientProfile(clerkUserId: string, data: {
  phone?: string
  assessment_goal?: string
  height_cm?: number | null
}) {
  const { error } = await supabaseAdmin
    .from('clients')
    .update(data)
    .eq('clerk_user_id', clerkUserId)
  if (error) throw new Error(error.message)
}

export async function updateClientGoalsProgress(
  clerkUserId: string,
  goalsProgress: Record<string, boolean>,
): Promise<{ ok: boolean }> {
  try {
    const { userId } = await auth()
    if (!userId || userId !== clerkUserId) return { ok: false }
    const { error } = await supabaseAdmin
      .from('clients')
      .update({ goals_progress: goalsProgress })
      .eq('clerk_user_id', clerkUserId)
    if (error) {
      console.error('[updateClientGoalsProgress]', error)
      return { ok: false }
    }
    return { ok: true }
  } catch (e) {
    console.error('[updateClientGoalsProgress]', e)
    return { ok: false }
  }
}

/** Idempotent completion: increments sessions_used / decrements sessions_remaining. */
export async function markAppointmentCompleteById(
  appointmentId: string,
  notes?: string | null,
  opts?: { allowPending?: boolean },
): Promise<{ ok: true; alreadyDone?: boolean } | { ok: false; reason: string }> {
  const { data: appt, error } = await supabaseAdmin
    .from('appointments')
    .select(
      'id, status, session_number, clients(id, sessions_used, sessions_remaining, email, name)',
    )
    .eq('id', appointmentId)
    .maybeSingle()

  if (error || !appt) {
    return { ok: false, reason: 'not_found' }
  }

  const status = String(appt.status)
  if (status === 'completed') {
    return { ok: true, alreadyDone: true }
  }
  const canComplete = status === 'confirmed' || (opts?.allowPending === true && status === 'pending')
  if (!canComplete) {
    return { ok: false, reason: 'not_confirmed' }
  }

  const rawClients = appt.clients as unknown
  const clients = (Array.isArray(rawClients) ? rawClients[0] : rawClients) as {
    id: string
    sessions_used: number
    sessions_remaining: number
    email: string
    name: string
  } | null
  if (!clients?.id) {
    return { ok: false, reason: 'not_found' }
  }

  const newUsed = clients.sessions_used + 1
  const newRemaining = clients.sessions_remaining - 1

  const { error: u1 } = await supabaseAdmin
    .from('appointments')
    .update({ status: 'completed', notes: notes ?? null })
    .eq('id', appointmentId)

  if (u1) {
    return { ok: false, reason: 'update_failed' }
  }

  const { error: u2 } = await supabaseAdmin
    .from('clients')
    .update({
      sessions_used: newUsed,
      sessions_remaining: newRemaining,
      status: newRemaining === 0 ? 'completed' : 'active',
    })
    .eq('id', clients.id)

  if (u2) {
    return { ok: false, reason: 'client_update_failed' }
  }

  try {
    await triggerReferralReward(appointmentId, clients.id)
  } catch (e) {
    console.error('[markAppointmentCompleteById] referral reward', e)
  }

  return { ok: true }
}

const EMPTY_DASHBOARD_BUNDLE: DashboardBundle = {
  client: null,
  appointments: [],
  paidReports: [],
  progressLogs: [],
  latestReadyReport: null,
  assessmentDates: {},
  purchaseSessions: undefined,
  dietPlans: [],
  mealPlans: [],
  clientDocuments: [],
}

/** Copy quiz / Clerk contact fields onto the client row when top-level columns are empty. */
export async function hydrateClientProfileFromMeta(clerkUserId: string): Promise<boolean> {
  const { userId } = await auth()
  if (!userId || userId !== clerkUserId) return false

  const client = await getClientByClerkId(clerkUserId)
  if (!client) return false

  const updates: Record<string, string> = {}

  if (!String(client.phone || '').trim()) {
    const fromMeta = assessmentMetaString(client.assessment_meta, 'phone')
    if (fromMeta) updates.phone = fromMeta
  }

  if (!String(client.assessment_goal || '').trim()) {
    const fromMeta = assessmentMetaString(client.assessment_meta, 'goal')
    if (fromMeta) updates.assessment_goal = fromMeta
  }

  if (!String(client.phone || '').trim() && !updates.phone) {
    const clerkUser = await currentUser()
    const clerkPhone = clerkUser?.phoneNumbers?.[0]?.phoneNumber
    if (clerkPhone) updates.phone = clerkPhone
  }

  if (!String(client.name || '').trim()) {
    const clerkUser = await currentUser()
    const clerkName =
      clerkUser?.fullName ||
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ').trim()
    if (clerkName) updates.name = clerkName
  }

  if (Object.keys(updates).length === 0) return false

  const { error } = await supabaseAdmin
    .from('clients')
    .update(updates)
    .eq('clerk_user_id', clerkUserId)

  if (error) {
    console.error('[hydrateClientProfileFromMeta]', error)
    return false
  }
  return true
}

export async function getDashboardBundle(clerkUserId: string): Promise<DashboardBundle> {
  try {
    const { userId } = await auth()
    if (!userId || userId !== clerkUserId) {
      return EMPTY_DASHBOARD_BUNDLE
    }

    const client = await getClientByClerkId(clerkUserId)

    const activePurchase = await getActivePurchaseForSessions(clerkUserId)
    const purchaseSessions = formatPurchaseSessionsLabel(activePurchase)

    const [{ data: paidRows }, { data: logRows }] = await Promise.all([
      supabaseAdmin
        .from('paid_reports')
        .select('report_id, status, created_at, assessment_id, deficiency_summary')
        .eq('user_id', clerkUserId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabaseAdmin
        .from('progress_logs')
        .select('*')
        .eq('user_id', clerkUserId)
        .order('logged_at', { ascending: false }),
    ])

    let appointments: AppointmentRow[] = []
    if (client) {
      const { data: appts, error: apErr } = await supabaseAdmin
        .from('appointments')
        .select('*, nutritionists(name)')
        .eq('client_id', client.id)
        .order('scheduled_date', { ascending: true })
      if (apErr) console.error('[getDashboardBundle] appointments', apErr)
      appointments = (appts || []) as AppointmentRow[]
    }

    const paidReports: PaidReportSummary[] = (paidRows || []).map((r) => ({
      report_id: String(r.report_id),
      status: String(r.status),
      created_at: r.created_at ? String(r.created_at) : undefined,
      assessment_id: r.assessment_id != null ? String(r.assessment_id) : null,
      deficiency_summary: r.deficiency_summary,
    }))

    const latestReadyReport = paidReports.find((p) => p.status === 'ready' || p.status === 'generated') || null

    let dietPlans: DashboardBundle['dietPlans'] = []
    let mealPlans: DashboardBundle['mealPlans'] = []
    let clientDocuments: DashboardBundle['clientDocuments'] = []

    if (client) {
      const { data: dietRows } = await supabaseAdmin
        .from('diet_plans')
        .select('id, title, file_name, published_at, nutritionists(name)')
        .eq('client_id', client.id)
        .eq('status', 'published')
        .order('published_at', { ascending: false })

      dietPlans = (dietRows || []).map((d) => {
        const raw = (d as { nutritionists?: unknown }).nutritionists
        const n = (Array.isArray(raw) ? raw[0] : raw) as { name?: string } | null
        return {
          id: String(d.id),
          title: String(d.title),
          file_name: String(d.file_name),
          published_at: String(d.published_at),
          nutritionistName: n?.name ? String(n.name) : null,
        }
      })

      const { data: mealRows } = await supabaseAdmin
        .from('meal_plans')
        .select('id, title, nutritionist_notes, days, published_at, nutritionist_id')
        .eq('client_id', client.id)
        .eq('status', 'published')
        .order('published_at', { ascending: false })

      const mealNutIds = [...new Set((mealRows ?? []).map((r) => String(r.nutritionist_id)))]
      const nutNameMap: Record<string, string> = {}
      if (mealNutIds.length > 0) {
        const { data: nutRows } = await supabaseAdmin
          .from('nutritionists')
          .select('id, name')
          .in('id', mealNutIds)
        for (const n of nutRows ?? []) {
          nutNameMap[String(n.id)] = String(n.name)
        }
      }

      mealPlans = (mealRows ?? []).map((r) => ({
        id: String(r.id),
        title: String(r.title),
        nutritionist_notes: r.nutritionist_notes ? String(r.nutritionist_notes) : null,
        days: (r.days ?? []) as import('@/lib/meal-plan-types').MealPlanCustomerDTO['days'],
        published_at: String(r.published_at),
        nutritionist_name: nutNameMap[String(r.nutritionist_id)] ?? null,
      }))

      clientDocuments = await loadClientSharedDocuments(client.id, client.email)
    }

    const detailedIds = paidReports.map((p) => p.assessment_id).filter(Boolean) as string[]
    let assessmentDates: Record<string, string> = {}
    if (detailedIds.length > 0) {
      const { data: details, error: dErr } = await supabaseAdmin
        .from('detailed_assessments')
        .select('id, created_at')
        .in('id', detailedIds)
      if (dErr) console.error('[getDashboardBundle] detailed_assessments', dErr)
      for (const d of details || []) {
        assessmentDates[String((d as { id: string }).id)] = String((d as { created_at: string }).created_at)
      }
    }

    return {
      client,
      appointments,
      paidReports,
      progressLogs: (logRows || []) as ProgressLogRow[],
      latestReadyReport,
      assessmentDates,
      purchaseSessions,
      dietPlans,
      mealPlans,
      clientDocuments,
    }
  } catch (e) {
    console.error('[getDashboardBundle]', e)
    return EMPTY_DASHBOARD_BUNDLE
  }
}

type ProgressExisting = {
  weight_kg?: number | null
  energy_level?: number | null
  notes?: string | null
  water_ml?: number | null
  sleep_hours?: number | null
  sleep_quality?: string | null
  height_cm?: number | null
}

export async function upsertProgressLog(input: {
  clerkUserId: string
  weight_kg?: number | null
  energy_level?: number | null
  notes?: string | null
  logged_at: string
  height_cm?: number | null
  /** Absolute ml for the day (replaces previous water when logging water) */
  water_ml?: number | null
  sleep_hours?: number | null
  sleep_quality?: string | null
}) {
  const { userId } = await auth()
  if (!userId || userId !== input.clerkUserId) throw new Error('Not authenticated')

  const clerkUser = await currentUser()
  const clientEmail =
    clerkUser?.primaryEmailAddress?.emailAddress?.trim() || null

  if (input.height_cm != null && !Number.isNaN(Number(input.height_cm))) {
    const heightVal = Number(input.height_cm)
    if (clientEmail) {
      const { error: upErr } = await supabaseAdmin
        .from('clients')
        .update({ height_cm: heightVal })
        .eq('email', clientEmail)
      if (upErr) throw new Error(upErr.message)
    } else {
      const { error: upErr2 } = await supabaseAdmin
        .from('clients')
        .update({ height_cm: heightVal })
        .eq('clerk_user_id', userId)
      if (upErr2) throw new Error(upErr2.message)
    }
  }

  const energy =
    input.energy_level != null && input.energy_level !== undefined
      ? Math.min(10, Math.max(1, Math.round(Number(input.energy_level))))
      : null

  const weight =
    input.weight_kg != null && input.weight_kg !== undefined && !Number.isNaN(Number(input.weight_kg))
      ? Number(input.weight_kg)
      : null

  let height_cm: number | null = null
  if (input.height_cm != null && !Number.isNaN(Number(input.height_cm))) {
    height_cm = Number(input.height_cm)
  } else {
    const c = await getClientByClerkId(userId)
    height_cm = c?.height_cm != null ? Number(c.height_cm) : null
  }

  const day = input.logged_at.slice(0, 10)

  let existing: ProgressExisting | null = null
  try {
    const { data } = await supabaseAdmin
      .from('progress_logs')
      .select(
        'weight_kg, energy_level, notes, water_ml, sleep_hours, sleep_quality, height_cm',
      )
      .eq('user_id', userId)
      .eq('logged_at', day)
      .maybeSingle()
    existing = data as ProgressExisting | null
  } catch (e) {
    console.error('[upsertProgressLog] fetch existing', e)
    existing = null
  }

  const mergedWeight =
    weight ??
    (existing?.weight_kg != null && !Number.isNaN(Number(existing.weight_kg))
      ? Number(existing.weight_kg)
      : null)
  const mergedEnergy =
    energy ??
    (existing?.energy_level != null ? Number(existing.energy_level) : null)
  const notesTrim = input.notes !== undefined && input.notes !== null ? String(input.notes).trim() : undefined
  const mergedNotes =
    notesTrim !== undefined
      ? notesTrim === ''
        ? existing?.notes != null
          ? String(existing.notes)
          : null
        : notesTrim.slice(0, 280)
      : existing?.notes != null
        ? String(existing.notes)
        : null

  let mergedWater: number | null = null
  if (input.water_ml !== undefined && input.water_ml !== null) {
    mergedWater = Math.max(0, Math.round(Number(input.water_ml)))
  } else if (existing?.water_ml != null) {
    mergedWater = Number(existing.water_ml)
  } else {
    mergedWater = 0
  }

  let mergedSleepHours: number | null =
    input.sleep_hours !== undefined && input.sleep_hours !== null
      ? Math.min(12, Math.max(4, Number(input.sleep_hours)))
      : existing?.sleep_hours != null
        ? Number(existing.sleep_hours)
        : null

  let mergedSleepQuality: string | null =
    input.sleep_quality !== undefined
      ? input.sleep_quality === '' || input.sleep_quality === null
        ? existing?.sleep_quality != null
          ? String(existing.sleep_quality)
          : null
        : String(input.sleep_quality)
      : existing?.sleep_quality != null
        ? String(existing.sleep_quality)
        : null

  const heightForBmi =
    height_cm ??
    (existing?.height_cm != null && !Number.isNaN(Number(existing.height_cm))
      ? Number(existing.height_cm)
      : null)

  let bmi: number | null = null
  if (mergedWeight != null && heightForBmi != null && heightForBmi > 0) {
    const hM = heightForBmi / 100
    bmi = Math.round((mergedWeight / (hM * hM)) * 100) / 100
  }

  const row = {
    /** Clerk ID — column must be `text` in DB, not uuid */
    user_id: String(userId),
    client_email: clientEmail,
    weight_kg: mergedWeight,
    height_cm: heightForBmi,
    bmi,
    energy_level: mergedEnergy,
    notes: mergedNotes,
    water_ml: mergedWater ?? 0,
    sleep_hours: mergedSleepHours,
    sleep_quality: mergedSleepQuality,
    logged_at: day,
  }

  try {
    const { error } = await supabaseAdmin.from('progress_logs').upsert(row, {
      onConflict: 'user_id,logged_at',
    })
    if (error) throw new Error(error.message)
  } catch (e) {
    console.error('[upsertProgressLog] upsert', e)
    throw e instanceof Error ? e : new Error('Could not save progress')
  }
}

// ─── Cancel appointment ───────────────────────────────────────────────────────

export async function cancelAppointment(appointmentId: string) {
  const { userId } = await auth()
  if (!userId) throw new Error('Not authenticated')
  const client = await getClientByClerkId(userId)
  if (!client) throw new Error('Client not found')
  const { error } = await supabaseAdmin
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', appointmentId)
    .eq('client_id', client.id)
    .in('status', ['pending', 'confirmed'])
  if (error) throw new Error(error.message)
}

// ─── Lead capture ─────────────────────────────────────────────────────────────

export async function saveLead(data: {
  name: string
  email: string
  phone: string
  source: string
}) {
  await supabaseAdmin.from('leads').insert(data)

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: 'hi@thebeetamin.com',
    subject: `New Lead: ${data.name} wants The Core Transformation`,
    html: `
      <div style="font-family:Inter,sans-serif;padding:24px;background:#f9fafb;border-radius:12px;">
        <h2>New Plan Purchase Lead 🌿</h2>
        <p><strong>Name:</strong> ${data.name}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Source:</strong> ${data.source}</p>
        <p><strong>Time:</strong> ${new Date().toLocaleString('en-IN')}</p>
        <a href="https://wa.me/91${data.phone.replace(/\D/g, '')}"
           style="background:#25D366;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block;margin-top:16px;">
          Message on WhatsApp →
        </a>
      </div>
    `,
  })
}
