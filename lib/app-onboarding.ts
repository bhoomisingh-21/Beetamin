'use server'

import { auth, currentUser } from '@clerk/nextjs/server'
import { getClientByClerkId } from '@/lib/booking-actions'
import { supabaseAdmin } from '@/lib/supabase-admin'

export type AppOnboardingInput = {
  name: string
  goal: string
  goals?: string[]
  diet: string
  activity: string
  heightCm: number
  age?: number | null
  weightKg?: number | null
  city?: string
  language?: string
  phone?: string
  whatsapp?: boolean
  gmailUpdates?: boolean
  gender?: string
  targetWeightKg?: number | null
  conditions?: string[]
}

function profileReady(client: { assessment_meta?: unknown } | null) {
  const meta = client?.assessment_meta
  if (!meta || typeof meta !== 'object') return false
  const onboarding = (meta as { app_onboarding?: { completed_at?: string; screening_version?: number } }).app_onboarding
  return Boolean(onboarding?.completed_at) && onboarding?.screening_version === 2
}

export async function appProfileReady(): Promise<boolean> {
  const { userId } = await auth()
  if (!userId) return false
  const client = await getClientByClerkId(userId)
  return profileReady(client)
}

export async function saveAppOnboarding(input: AppOnboardingInput): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: 'Please sign in again.' }
  const name = input.name.trim()
  const goal = input.goal.trim()
  if (!name || !goal) return { ok: false, error: 'Name and goal are required.' }
  if (!input.gender?.trim()) return { ok: false, error: 'Select your biological sex.' }
  if (!input.age || input.age < 13 || input.age > 100) return { ok: false, error: 'Enter an age between 13 and 100.' }
  if (!Number.isFinite(input.heightCm) || input.heightCm < 80 || input.heightCm > 250) {
    return { ok: false, error: 'Enter a height between 80 and 250 cm.' }
  }
  if (!input.weightKg || input.weightKg < 25 || input.weightKg > 300) {
    return { ok: false, error: 'Enter a current weight between 25 and 300 kg.' }
  }

  const user = await currentUser()
  const existing = await getClientByClerkId(userId)
  const previousMeta =
    existing?.assessment_meta && typeof existing.assessment_meta === 'object'
      ? (existing.assessment_meta as Record<string, unknown>)
      : {}
  const assessment_meta = {
    ...previousMeta,
    app_onboarding: {
      diet: input.diet,
      activity: input.activity,
      age: input.age ?? null,
      weight_kg: input.weightKg ?? null,
      goals: input.goals ?? [goal],
      city: input.city?.trim() || null,
      language: input.language?.trim() || null,
      whatsapp: input.whatsapp ?? false,
      gmail_updates: input.gmailUpdates ?? true,
      gender: input.gender?.trim() || null,
      target_weight_kg: input.targetWeightKg ?? null,
      conditions: input.conditions ?? [],
      screening_version: 2,
      completed_at: new Date().toISOString(),
    },
  }

  if (existing) {
    const { error } = await supabaseAdmin
      .from('clients')
      .update({
        name,
        assessment_goal: goal,
        height_cm: input.heightCm,
        phone: input.phone?.trim() || existing.phone || '',
        assessment_meta,
      })
      .eq('clerk_user_id', userId)
    if (error) return { ok: false, error: 'Could not save your profile.' }
    return { ok: true }
  }

  const email = user?.primaryEmailAddress?.emailAddress ?? `noemail_${userId}@beetamin.internal`
  const start = new Date()
  const end = new Date()
  end.setMonth(end.getMonth() + 3)
  const { error } = await supabaseAdmin.from('clients').upsert(
    {
      clerk_user_id: userId,
      name,
      email,
      phone: input.phone?.trim() || '',
      plan_start_date: start.toISOString().split('T')[0],
      plan_end_date: end.toISOString().split('T')[0],
      assessment_goal: goal,
      height_cm: input.heightCm,
      assessment_meta,
      status: 'active',
      sessions_total: 0,
      sessions_used: 0,
      sessions_remaining: 0,
    },
    { onConflict: 'email' },
  )
  if (error) return { ok: false, error: 'Could not save your profile.' }
  return { ok: true }
}
