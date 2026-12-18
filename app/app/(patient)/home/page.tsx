import Link from 'next/link'
import { currentUser } from '@clerk/nextjs/server'
import { CalendarDays, ClipboardList, Utensils } from 'lucide-react'
import { loadPatientBundle } from '@/lib/app-patient-data'

export default async function AppHomePage() {
  const user = await currentUser()
  const bundle = await loadPatientBundle()
  const name = user?.firstName || bundle?.client?.name?.split(' ')[0] || 'there'
  const initial = name.slice(0, 1).toUpperCase()
  const upcoming = (bundle?.appointments ?? []).filter(
    (a) => a.status === 'pending' || a.status === 'confirmed',
  )
  const planTitle = bundle?.mealPlans?.[0]?.title || bundle?.dietPlans?.[0]?.title
  const report = bundle?.latestReadyReport
  const next = upcoming[0]

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#0F6E56] text-base font-bold text-white">
          {initial}
        </span>
        <div>
          <p className="text-sm text-[#5C6B66]">Hello</p>
          <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
        </div>
      </header>

      <section>
        <h2 className="text-base font-bold">Today</h2>
        <div className="mt-3 space-y-3">
          <Link href="/app/plan" className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E7F3EF] text-[#0F6E56]">
              <Utensils className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold">Diet plan</span>
              <span className="block text-sm text-[#5C6B66]">{planTitle || 'No plan published yet'}</span>
            </span>
          </Link>
          <Link href="/app/sessions" className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E7F3EF] text-[#0F6E56]">
              <CalendarDays className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold">Next session</span>
              <span className="block text-sm text-[#5C6B66]">
                {next
                  ? `${next.scheduled_date} · ${next.scheduled_time}`
                  : 'Nothing booked'}
              </span>
            </span>
          </Link>
          <Link
            href={report ? `/report/${report.report_id}` : '/assessment'}
            className="flex items-center gap-3 rounded-3xl bg-white p-4 shadow-sm"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#E7F3EF] text-[#0F6E56]">
              <ClipboardList className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-semibold">Assessment</span>
              <span className="block text-sm text-[#5C6B66]">
                {report ? 'Open your latest report' : 'Start your deficiency check'}
              </span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  )
}
