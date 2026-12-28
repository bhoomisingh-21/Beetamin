import Link from 'next/link'
import { currentUser } from '@clerk/nextjs/server'
import { ArrowRight, CalendarDays, ClipboardList, FlaskConical, Utensils } from 'lucide-react'
import { loadPatientBundle } from '@/lib/app-patient-data'
import { CORE_PLAN_PRICING } from '@/lib/pricing-promo'
import { HomeAssessmentPopup } from '@/components/app-shell/HomeAssessmentPopup'
import { HomePostGate } from '@/components/app-shell/HomePostGate'

const NUTRIENTS = [
  { name: 'Vitamin D', note: 'Bones, mood, immunity', tone: 'bg-[#FFF1D6] text-[#B86A00]' },
  { name: 'Iron', note: 'Energy and fatigue', tone: 'bg-[#FFE1E6] text-[#C2415A]' },
  { name: 'B12', note: 'Focus and nerves', tone: 'bg-[#E7E4FF] text-[#5B4BDB]' },
  { name: 'Omega-3', note: 'Brain and inflammation', tone: 'bg-[#DDF6F1] text-[#0F766E]' },
]

const PATH = [
  { day: 'Day 1', title: 'Free deficiency check', body: 'Seven questions. Instant gaps for Vitamin D, Iron, B12 and Omega-3.', tone: 'bg-[#FFF6EA]' },
  { day: 'Week 1', title: 'Nutritionist consult', body: 'A 30-minute call to map symptoms, diet and goals.', tone: 'bg-[#F3EEFF]' },
  { day: 'Week 2', title: 'Your recovery plan', body: 'Indian meals and a supplement protocol built for you.', tone: 'bg-[#EAF7F1]' },
  { day: '90 days', title: 'Follow-through', body: 'Six sessions, plan updates, and WhatsApp support.', tone: 'bg-[#FFECE8]' },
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
  const meta = bundle?.client?.assessment_meta
  const onboarding =
    meta && typeof meta === 'object'
      ? (meta as { app_onboarding?: { weight_kg?: number | null; target_weight_kg?: number | null } }).app_onboarding
      : undefined
  const weightKg = onboarding?.weight_kg || 60
  const targetWeightKg = onboarding?.target_weight_kg || 55

  return (
    <HomePostGate name={name} weightKg={weightKg} targetWeightKg={targetWeightKg}>
    <div className="space-y-5">
      <HomeAssessmentPopup hasReport={Boolean(report)} />
      <header className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1B6B4A] text-base font-semibold text-white">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] font-bold tracking-tight">{name}</p>
          <p className="text-[12px] text-[#6B7280]">India&apos;s deficiency recovery platform</p>
        </div>
        <Link
          href="/app/sessions"
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#1B6B4A] shadow-sm"
          aria-label="Sessions"
        >
          <CalendarDays className="h-5 w-5" />
        </Link>
      </header>

      <section className="overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#1B6B4A_0%,#148F6A_48%,#F0A15A_100%)] p-5 text-white shadow-sm">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-white/80">We measure what matters</p>
        <h1 className="mt-2 text-[30px] font-extrabold leading-tight tracking-tight">
          Tired all day.
          <br />
          We know exactly why.
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-white/90">
          Free 2-minute health assessment. See your Vitamin D, Iron, B12 and Omega-3 gaps, then unlock the 12-page report for ₹39.
        </p>
        <Link
          href={report ? `/report/${report.report_id}` : '/assessment'}
          className="mt-4 flex h-12 items-center justify-center rounded-xl bg-white text-[15px] font-bold text-[#1B6B4A]"
        >
          {report ? 'Open my report' : 'Take your free assessment'}
        </Link>
      </section>

      <section>
        <h2 className="text-[22px] font-extrabold tracking-tight">Your recovery</h2>
        <div className="mt-3 rounded-[28px] bg-white p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#E7F3EF] text-[#1B6B4A]">
              <FlaskConical className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Nutrient gaps</p>
              <p className="text-[13px] text-[#6B7280]">The four deficiencies we start with</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {NUTRIENTS.map((item) => (
              <div key={item.name} className={`rounded-2xl px-3 py-3 ${item.tone}`}>
                <p className="text-[14px] font-bold">{item.name}</p>
                <p className="mt-0.5 text-[12px] opacity-80">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Link href="/app/plan" className="block rounded-[28px] bg-[#FFF1E4] px-4 py-4">
        <div className="flex items-center gap-3">
          <Utensils className="h-5 w-5 text-[#C56A1A]" />
          <div className="min-w-0 flex-1">
            <p className="font-bold text-[#9A4E12]">
              {planTitle ? 'Your diet plan is ready' : 'Your personalised diet plan'}
            </p>
            <p className="text-[13px] text-[#8A5A32]">
              {planTitle || 'Built after your assessment and nutritionist consult.'}
            </p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#C56A1A]" />
        </div>
      </Link>

      <section className="space-y-3">
        {PATH.map((item) => (
          <article key={item.day} className={`rounded-[28px] px-4 py-4 ${item.tone}`}>
            <p className="text-[12px] font-bold uppercase tracking-wide text-[#1B6B4A]">{item.day}</p>
            <p className="mt-1 font-bold">{item.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#4B5563]">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="rounded-[28px] bg-[#1B6B4A] p-5 text-white">
        <p className="text-[13px] font-medium text-white/80">90-day recovery plan</p>
        <p className="mt-1 text-[32px] font-extrabold">₹{CORE_PLAN_PRICING.priceInr.toLocaleString('en-IN')}</p>
        <p className="mt-1 text-[13px] text-white/80">One time. 6 nutritionist sessions. No subscription.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Stat value="50K+" label="Assessed" />
          <Stat value="94%" label="Success" />
          <Stat value="12 pg" label="PDF" />
        </div>
        <Link
          href="/booking/checkout"
          className="mt-4 flex h-11 items-center justify-center rounded-xl bg-white text-[14px] font-bold text-[#1B6B4A]"
        >
          See the 90-day plan
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Link href="/app/sessions" className="rounded-[28px] bg-white p-4 shadow-sm">
          <ClipboardList className="h-5 w-5 text-[#1B6B4A]" />
          <p className="mt-3 font-bold">Sessions</p>
          <p className="mt-1 text-[13px] text-[#6B7280]">
            {next
              ? `${next.scheduled_date}`
              : sessionsLeft
                ? `${sessionsLeft} left`
                : 'Book a consult'}
          </p>
        </Link>
        <Link href={report ? `/report/${report.report_id}` : '/assessment'} className="rounded-[28px] bg-[#FFE8F0] p-4">
          <FlaskConical className="h-5 w-5 text-[#C2415A]" />
          <p className="mt-3 font-bold">₹39 report</p>
          <p className="mt-1 text-[13px] text-[#6B7280]">{report ? 'Latest report ready' : 'Start free check'}</p>
        </Link>
      </section>
    </div>
    </HomePostGate>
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
