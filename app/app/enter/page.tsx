import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { appProfileReady } from '@/lib/app-onboarding'

export default async function AppEnterPage() {
  const { userId } = await auth()
  if (!userId) redirect('/app/login')

  if (await appProfileReady()) redirect('/app/home')
  redirect('/app/start')
}
