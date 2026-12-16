import Link from 'next/link'
import { currentUser } from '@clerk/nextjs/server'
import { loadPatientBundle } from '@/lib/app-patient-data'

export default async function AppHomePage() {
  const user = await currentUser()
  const bundle = await loadPatientBundle()
  const name = user?.firstName || bundle?.client?.name?.split(' ')[0] || 'there'
  const upcoming = (bundle?.appointments ?? []).filter(
    (a) => a.status === 'pending' || a.status === 'confirmed',
  )
  const planTitle = bundle?.mealPlans?.[0]?.title || bundle?.dietPlans?.[0]?.title
  const report = bundle?.latestReadyReport

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-[#6B7280]">TheBeetamin</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight">Hello, {name}</h1>
      </header>

      <section className="rounded-3xl bg-[#143028] p-5 text-white">
        <p className="text-xs uppercase tracking-[0.16em] text-emerald-200">Your care</p>
        <p className="mt-2 text-lg font-semibold">
          {bundle?.client
            ? `${bundle.client.sessions_remaining} session${bundle.client.sessions_remaining === 1 ? '' : 's'} remaining`
            : 'No active plan on this account yet'}
        </p>
        <p className="mt-1 text-sm text-white/70">
          {bundle?.purchaseSessions?.detailLabel || bundle?.client?.status || 'Start with a deficiency assessment'}
        </p>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">Diet plan</h2>
        <p className="mt-2 text-base font-semibold">{planTitle || 'No published plan yet'}</p>
        <Link href="/app/plan" className="mt-3 inline-block text-sm font-semibold text-[#0F766E]">
          Open My Plan
        </Link>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">Next session</h2>
        {upcoming[0] ? (
          <p className="mt-2 text-base font-semibold">
            {upcoming[0].scheduled_date} · {upcoming[0].scheduled_time}
            {upcoming[0].nutritionists?.name ? ` · ${upcoming[0].nutritionists.name}` : ''}
          </p>
        ) : (
          <p className="mt-2 text-sm text-[#6B7280]">No upcoming appointment.</p>
        )}
        <Link href="/app/sessions" className="mt-3 inline-block text-sm font-semibold text-[#0F766E]">
          View sessions
        </Link>
      </section>

      <section className="rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="text-sm font-bold uppercase tracking-wide text-[#6B7280]">Latest report</h2>
        {report ? (
          <Link href={`/report/${report.report_id}`} className="mt-2 block font-semibold text-[#0F766E]">
            {report.status} · open report
          </Link>
        ) : (
          <Link href="/assessment" className="mt-2 block text-sm font-semibold text-[#0F766E]">
            Take the deficiency assessment
          </Link>
        )}
      </section>
    </div>
  )
}
