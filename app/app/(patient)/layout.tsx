import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { PatientAppFrame } from '@/components/app-shell/PatientAppFrame'

export default async function PatientAppLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/app/login')

  return <PatientAppFrame>{children}</PatientAppFrame>
}