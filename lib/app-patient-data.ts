import { auth } from '@clerk/nextjs/server'
import { getDashboardBundle } from '@/lib/booking-actions'
import type { DashboardBundle } from '@/lib/booking-types'

export async function loadPatientBundle(): Promise<DashboardBundle | null> {
  const { userId } = await auth()
  if (!userId) return null
  return getDashboardBundle(userId)
}
