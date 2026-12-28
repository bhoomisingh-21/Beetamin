import Link from 'next/link'
import { currentUser } from '@clerk/nextjs/server'
import { ArrowRight, CalendarDays, ClipboardList, FlaskConical, Utensils } from 'lucide-react'
import { loadPatientBundle } from '@/lib/app-patient-data'
import { CORE_PLAN_PRICING } from '@/lib/pricing-promo'

const NUTRIENTS = [
  { name: 'Vitamin D', note: 'Bones, mood, immunity' },
  { name: 'Iron', note: 'Energy and fatigue' },
  { name: 'B12', note: 'Focus and nerves' },
  { name: 'Omega-3', note: 'Brain and inflammation' },
]

const PATH = [
  { day: 'Day 1', title: 'Free deficiency check', body: 'Seven questions. Instant gaps for Vitamin D, Iron, B12 and Omega-3.' },
  { day: 'Week 1', title: 'Nutritionist consult', body: 'A 30-minute call to map symptoms, diet and goals.' },
  { day: 'Week 2', title: 'Your recovery plan', body: 'Indian meals and a supplement protocol built for you.' },
  { day: '90 days', title: 'Follow-through', body: 'Six sessions, plan updates, and WhatsApp support.' },
]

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
  const sessionsLeft = bundle?.client?.sessions_remaining

  return (
    <div className="space-y-5">
      <header className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1B6B4A] text-base font-semibold text-white">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold">{name}</p>
          <p className="text-[12px] text-[#8A8A8A]">India&apos;s deficiency recovery platform</p>
        </div>
        <Link
          href="/app/sessions"
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#1B6B4A] shadow-sm"
          aria-label="Sessions"
        >
          <CalendarDays className="h-5 w-5" />
        </Link>
      </header>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#1B6B4A]">We measure what matters</p>
        <h1 className="mt-2 text-[26px] font-bold leading-tight tracking-tight">
          Tired all day.
          <br />
          <span className="text-[#1B6B4A]">We know exactly why.</span>
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-[#5C5C5C]">
          Free 2-minute health assessment. See your Vitamin D, Iron, B12 and Omega-3 gaps, then get a 12-page recovery plan and an Indian meal plan.
        </p>
        <Link
          href={report ? `/report/${report.report_id}` : '/assessment'}
          className="mt-4 flex h-12 items-center justify-center rounded-xl bg-[#1B6B4A] text-[15px] font-semibold text-white"
        >
          {report ? 'Open my report' : 'Take your free assessment'}
        </Link>
      </section>

      <section>
        <h2 className="text-[20px] font-semibold">Your recovery</h2>
        <div className="mt-3 rounded-3xl bg-white p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full border border-[#E7F3EF] text-[#1B6B4A]">
              <FlaskConical className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Nutrient gaps</p>
              <p className="text-[13px] text-[#8A8A8A]">The four deficiencies we start with</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {NUTRIENTS.map((item) => (
              <div key={item.name} className="rounded-2xl bg-[#F4F7F5] px-3 py-3">
                <p className="text-[14px] font-semibold">{item.name}</p>
                <p className="mt-0.5 text-[12px] text-[#6B6B6B]">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Link href="/app/plan" className="block rounded-3xl bg-[#E7F3EF] px-4 py-4">
        <div className="flex items-center gap-3">
          <Utensils className="h-5 w-5 text-[#1B6B4A]" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[#1B6B4A]">
              {planTitle ? 'Your diet plan is ready' : 'Your personalised diet plan'}
            </p>
            <p className="text-[13px] text-[#3D5C50]">
              {planTitle || 'Built after your assessment and nutritionist consult.'}
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#1B6B4A]" />
        </div>
      </Link>

      <section className="space-y-3">
        {PATH.map((item) => (
          <article key={item.day} className="rounded-3xl bg-white px-4 py-4 shadow-sm">
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[#1B6B4A]">{item.day}</p>
            <p className="mt-1 font-semibold">{item.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#6B6B6B]">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="rounded-3xl bg-[#1B6B4A] p-5 text-white">
        <p className="text-[13px] font-medium text-white/80">90-day recovery plan</p>
        <p className="mt-1 text-[28px] font-bold">₹{CORE_PLAN_PRICING.priceInr.toLocaleString('en-IN')}</p>
        <p className="mt-1 text-[13px] text-white/80">One time. 6 nutritionist sessions. No subscription.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat value="50K+" label="Assessed" />
          <Stat value="94%" label="Success" />
          <Stat value="12 pg" label="PDF" />
        </div>
        <Link
          href="/booking/checkout"
          className="mt-4 flex h-11 items-center justify-center rounded-xl bg-white text-[14px] font-semibold text-[#1B6B4A]"
        >
          See the 90-day plan
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Link href="/app/sessions" className="rounded-3xl bg-white p-4 shadow-sm">
          <ClipboardList className="h-5 w-5 text-[#1B6B4A]" />
          <p className="mt-3 font-semibold">Sessions</p>
          <p className="mt-1 text-[13px] text-[#6B6B6B]">
            {next
              ? `${next.scheduled_date}`
              : sessionsLeft
                ? `${sessionsLeft} left`
                : 'Book a consult'}
          </p>
        </Link>
        <Link href={report ? `/report/${report.report_id}` : '/assessment'} className="rounded-3xl bg-white p-4 shadow-sm">
          <FlaskConical className="h-5 w-5 text-[#1B6B4A]" />
          <p className="mt-3 font-semibold">Report</p>
          <p className="mt-1 text-[13px] text-[#6B6B6B]">{report ? 'Latest report ready' : 'Start free check'}</p>
        </Link>
      </section>
    </div>
  )
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-2 py-2">
      <p className="text-[16px] font-bold">{value}</p>
      <p className="text-[11px] text-white/75">{label}</p>
    </div>
  )
}
