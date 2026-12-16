import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { AppBottomNav } from '@/components/app-shell/AppBottomNav'
import { isAdmin } from '@/lib/admin'
import { isNutritionistEmail } from '@/lib/nutritionist-config'

export default async function PatientAppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/app/login')

  const email =
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses[0]?.emailAddress ??
    ''
  if (isAdmin(email)) redirect('/admin')
  if (isNutritionistEmail(email)) redirect('/nutritionist')

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#1A1A1A]">
      <div className="mx-auto min-h-screen max-w-lg px-5 pb-28 pt-[max(1.25rem,env(safe-area-inset-top))]">
        {children}
      </div>
      <AppBottomNav />
    </div>
  )
}
