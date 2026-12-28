import Link from 'next/link'
import { MEAL_SLOT_META } from '@/lib/meal-plan-types'
import { loadPatientBundle } from '@/lib/app-patient-data'

export default async function AppPlanPage() {
  const bundle = await loadPatientBundle()
  const meal = bundle?.mealPlans?.[0]
  const today = meal?.days?.find((d) => !d.skipped) ?? meal?.days?.[0]
  const pdf = bundle?.dietPlans?.[0]

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-[#8A8A8A]">Nutrition</p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight">My Plan</h1>
      </header>

      {!meal && !pdf ? (
        <div className="rounded-3xl bg-white p-5 text-sm text-[#6B7280] shadow-sm">
          Your nutritionist has not published a meal plan yet.
        </div>
      ) : null}

      {meal ? (
        <section className="space-y-3">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold">{meal.title}</h2>
            {meal.nutritionist_name ? (
              <p className="mt-1 text-sm text-[#6B7280]">By {meal.nutritionist_name}</p>
            ) : null}
            {meal.nutritionist_notes ? (
              <p className="mt-3 text-sm leading-relaxed text-[#374151]">{meal.nutritionist_notes}</p>
            ) : null}
          </div>
          {today ? (
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#6B7280]">
                Day {today.day}
                {today.plan_date ? ` · ${today.plan_date}` : ''}
              </p>
              {MEAL_SLOT_META.map((slot) => {
                const value = today.meals?.[slot.key]?.trim()
                if (!value) return null
                return (
                  <article key={slot.key} className="rounded-2xl bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs font-semibold text-[#0F766E]">
                      {slot.label} · {slot.time}
                    </p>
                    <p className="mt-1 text-sm text-[#1A1A1A]">{value}</p>
                  </article>
                )
              })}
              {today.water_target ? (
                <p className="text-sm text-[#6B7280]">Water: {today.water_target}</p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {pdf ? (
        <Link
          href="/profile/diet-plan"
          className="block rounded-3xl bg-white p-5 text-sm font-semibold text-[#0F766E] shadow-sm"
        >
          PDF plan: {pdf.title}
        </Link>
      ) : null}
    </div>
  )
}
