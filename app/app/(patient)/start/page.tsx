'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppButton, AppOption, AppProgress, AppScreen } from '@/components/app-shell/ui'
import { saveAppOnboarding } from '@/lib/app-onboarding'

const GOALS = [
  { id: 'deficiency', title: 'Understand my nutrition gaps' },
  { id: 'energy', title: 'More steady energy' },
  { id: 'weight', title: 'Weight management' },
  { id: 'hair-skin', title: 'Hair and skin nutrition' },
  { id: 'general', title: 'A clearer daily diet' },
]

const DIETS = ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan']
const ACTIVITY = [
  { id: 'sitting', title: 'Mostly sitting', detail: 'Desk work, little movement.' },
  { id: 'standing', title: 'Often standing', detail: 'On your feet through the day.' },
  { id: 'walking', title: 'Regular walking', detail: 'You move most days.' },
  { id: 'intense', title: 'Physically intense', detail: 'Hard work or daily training.' },
]

const STEPS = 5

export default function AppStartPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [diet, setDiet] = useState('')
  const [activity, setActivity] = useState('')
  const [height, setHeight] = useState('165')
  const [age, setAge] = useState('')
  const [weight, setWeight] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function next() {
    setError('')
    if (step === 0 && name.trim().length < 2) {
      setError('Enter your name.')
      return
    }
    if (step === 1 && !goal) {
      setError('Choose one goal.')
      return
    }
    if (step === 2 && !diet) {
      setError('Choose how you eat.')
      return
    }
    if (step === 3) {
      const cm = Number(height)
      if (!Number.isFinite(cm) || cm < 80 || cm > 250) {
        setError('Enter a height between 80 and 250 cm.')
        return
      }
    }
    if (step === 4 && !activity) {
      setError('Choose an activity level.')
      return
    }
    setStep((s) => Math.min(s + 1, STEPS))
  }

  async function finish() {
    setSaving(true)
    setError('')
    const result = await saveAppOnboarding({
      name,
      goal,
      diet,
      activity,
      heightCm: Number(height),
      age: age ? Number(age) : null,
      weightKg: weight ? Number(weight) : null,
    })
    setSaving(false)
    if (!result.ok) {
      setError(result.error || 'Could not save.')
      return
    }
    router.replace('/app/home')
  }

  return (
    <AppScreen>
      <div className="flex flex-1 flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
        <AppProgress step={step + 1} total={STEPS + 1} />
        <div key={step} className="mt-8 flex-1 animate-[app-step_0.28s_ease-out]">
          {step === 0 ? (
            <>
              <h1 className="text-2xl font-bold">What should we call you?</h1>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-6 h-12 w-full rounded-2xl border border-[#E6EBE8] bg-white px-4 text-base outline-none focus:border-[#0F6E56]"
                placeholder="Your name"
                autoComplete="name"
              />
            </>
          ) : null}
          {step === 1 ? (
            <>
              <h1 className="text-2xl font-bold">What do you want help with?</h1>
              <p className="mt-2 text-sm text-[#5C6B66]">This shapes your plan. It is not a diagnosis.</p>
              <div className="mt-5 space-y-3">
                {GOALS.map((item) => (
                  <AppOption
                    key={item.id}
                    title={item.title}
                    selected={goal === item.title}
                    onClick={() => setGoal(item.title)}
                  />
                ))}
              </div>
            </>
          ) : null}
          {step === 2 ? (
            <>
              <h1 className="text-2xl font-bold">How do you usually eat?</h1>
              <div className="mt-5 space-y-3">
                {DIETS.map((item) => (
                  <AppOption key={item} title={item} selected={diet === item} onClick={() => setDiet(item)} />
                ))}
              </div>
            </>
          ) : null}
          {step === 3 ? (
            <>
              <h1 className="text-2xl font-bold">A few body details</h1>
              <p className="mt-2 text-sm text-[#5C6B66]">Age and weight are optional.</p>
              <label className="mt-5 block text-sm font-semibold">
                Height (cm)
                <input
                  value={height}
                  inputMode="decimal"
                  onChange={(e) => setHeight(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#E6EBE8] bg-white px-4 outline-none focus:border-[#0F6E56]"
                />
              </label>
              <label className="mt-4 block text-sm font-semibold">
                Age
                <input
                  value={age}
                  inputMode="numeric"
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#E6EBE8] bg-white px-4 outline-none focus:border-[#0F6E56]"
                />
              </label>
              <label className="mt-4 block text-sm font-semibold">
                Weight (kg)
                <input
                  value={weight}
                  inputMode="decimal"
                  onChange={(e) => setWeight(e.target.value)}
                  className="mt-2 h-12 w-full rounded-2xl border border-[#E6EBE8] bg-white px-4 outline-none focus:border-[#0F6E56]"
                />
              </label>
            </>
          ) : null}
          {step === 4 ? (
            <>
              <h1 className="text-2xl font-bold">How active is your day?</h1>
              <div className="mt-5 space-y-3">
                {ACTIVITY.map((item) => (
                  <AppOption
                    key={item.id}
                    title={item.title}
                    detail={item.detail}
                    selected={activity === item.title}
                    onClick={() => setActivity(item.title)}
                  />
                ))}
              </div>
            </>
          ) : null}
          {step === 5 ? (
            <>
              <h1 className="text-2xl font-bold">Review</h1>
              <ul className="mt-5 space-y-2 text-sm">
                <li className="rounded-2xl bg-white px-4 py-3">{name}</li>
                <li className="rounded-2xl bg-white px-4 py-3">{goal}</li>
                <li className="rounded-2xl bg-white px-4 py-3">{diet}</li>
                <li className="rounded-2xl bg-white px-4 py-3">{height} cm</li>
                <li className="rounded-2xl bg-white px-4 py-3">{activity}</li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-[#5C6B66]">
                We use this to personalise your diet plan and sessions. You can change it later from Profile.
              </p>
            </>
          ) : null}
          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </div>
        <div className="mt-6 flex items-center gap-3">
          {step > 0 ? (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="text-sm font-bold text-[#0F6E56]">
              Back
            </button>
          ) : (
            <span />
          )}
          <div className="ml-auto w-40">
            {step < STEPS ? (
              <AppButton onClick={next}>Next</AppButton>
            ) : (
              <AppButton disabled={saving} onClick={() => void finish()}>
                {saving ? 'Saving…' : 'Finish'}
              </AppButton>
            )}
          </div>
        </div>
      </div>
    </AppScreen>
  )
}
