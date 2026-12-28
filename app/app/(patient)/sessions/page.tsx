import Link from 'next/link'
import { loadPatientBundle } from '@/lib/app-patient-data'

export default async function AppSessionsPage() {
  const bundle = await loadPatientBundle()
  const rows = [...(bundle?.appointments ?? [])].sort((a, b) =>
    `${b.scheduled_date} ${b.scheduled_time}`.localeCompare(`${a.scheduled_date} ${a.scheduled_time}`),
  )
  const upcoming = rows.filter((a) => a.status === 'pending' || a.status === 'confirmed')
  const past = rows.filter((a) => a.status !== 'pending' && a.status !== 'confirmed')

  return (
    <div className="space-y-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm text-[#8A8A8A]">Consultations</p>
          <h1 className="mt-1 text-[28px] font-bold tracking-tight">Sessions</h1>
        </div>
        <Link
          href="/booking/new"
          className="rounded-full bg-[#1B6B4A] px-4 py-2 text-sm font-semibold text-white"
        >
          Book
        </Link>
      </header>

      <Section title="Upcoming" empty="No upcoming sessions." rows={upcoming} />
      <Section title="Previous" empty="No past sessions yet." rows={past} />
    </div>
  )
}

function Section({
  title,
  empty,
  rows,
}: {
  title: string
  empty: string
  rows: {
    id: string
    scheduled_date: string
    scheduled_time: string
    status: string
    nutritionists?: { name: string; email: string }
    meet_link?: string | null
  }[]
}) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">{title}</h2>
      {rows.length === 0 ? (
        <p className="rounded-3xl bg-white p-5 text-sm text-[#6B7280] shadow-sm">{empty}</p>
      ) : (
        rows.map((row) => (
          <article key={row.id} className="rounded-3xl bg-white p-4 shadow-sm">
            <p className="font-semibold">
              {row.scheduled_date} · {row.scheduled_time}
            </p>
            <p className="mt-1 text-sm text-[#6B7280]">
              {row.nutritionists?.name || 'Nutritionist'} · {row.status}
            </p>
            {row.meet_link ? (
              <a href={row.meet_link} className="mt-2 inline-block text-sm font-semibold text-[#0F766E]">
                Join meeting
              </a>
            ) : null}
          </article>
        ))
      )}
    </section>
  )
}
