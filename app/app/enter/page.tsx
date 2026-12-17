import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { appProfileReady } from '@/lib/app-onboarding'
import { isNutritionistEmail } from '@/lib/nutritionist-config'

export default async function AppEnterPage() {
  const { userId } = await auth()
  if (!userId) redirect('/app/login')

  const user = await currentUser()
  const email =
    user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? ''
  if (isNutritionistEmail(email)) redirect('/nutritionist')

  if (await appProfileReady()) redirect('/app/home')
  redirect('/app/start')
}
