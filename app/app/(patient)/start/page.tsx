'use client'

import { useEffect, useState } from 'react'
import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { Gift, MapPin, X } from 'lucide-react'
import { AppOnboardFooter, AppOption, AppProgress, AppScreen } from '@/components/app-shell/ui'
import { saveAppOnboarding } from '@/lib/app-onboarding'
import { applyReferralCode } from '@/lib/referral'

const GOALS = [
  { id: 'coach', title: 'Nutritionist guidance' },
  { id: 'assessment', title: 'Deficiency check' },
  { id: 'diet', title: 'Diet plan' },
  { id: 'weight', title: 'Weight management' },
  { id: 'energy', title: 'Steady energy' },
  { id: 'hair', title: 'Hair and skin' },
  { id: 'hormones', title: 'PCOS and hormones' },
  { id: 'gut', title: 'Gut and digestion' },
  { id: 'muscle', title: 'Muscle gain' },
]

const LANGUAGES = [
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'other', label: 'Other' },
]

const GENDERS = ['Female', 'Male', 'Other']
const ACTIVITY = [
  { id: 'sitting', title: 'Little or no exercise', detail: 'Mostly sitting through the day.' },
  { id: 'light', title: 'Lightly active', detail: 'Walks or light work most days.' },
  { id: 'moderate', title: 'Moderately active', detail: 'Exercise 3 to 5 days a week.' },
  { id: 'intense', title: 'Very active', detail: 'Hard training or physical work.' },
]
const CONDITIONS = ['None', 'Diabetes', 'Thyroid', 'PCOS', 'Hypertension', 'Anemia', 'Other']
const DIETS = ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan']

const STEPS = 11

export default function AppStartPage() {
  const router = useRouter()
  const { user } = useUser()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [referralOpen, setReferralOpen] = useState(false)
  const [referral, setReferral] = useState('')
  const [city, setCity] = useState('')
  const [language, setLanguage] = useState('')
  const [goals, setGoals] = useState<string[]>([])
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [activity, setActivity] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [targetWeight, setTargetWeight] = useState('')
  const [conditions, setConditions] = useState<string[]>([])
  const [diet, setDiet] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const stored = sessionStorage.getItem('referralCode')
    if (stored) {
      setReferral(stored)
      setReferralOpen(true)
    }
    if (user?.fullName) setName(user.fullName)
  }, [user?.fullName])

  function toggleGoal(title: string) {
    setGoals((current) =>
      current.includes(title) ? current.filter((item) => item !== title) : [...current, title],
    )
  }

  function toggleCondition(title: string) {
    setConditions((current) => {
      if (title === 'None') return current.includes('None') ? [] : ['None']
      const withoutNone = current.filter((item) => item !== 'None')
      return withoutNone.includes(title)
        ? withoutNone.filter((item) => item !== title)
        : [...withoutNone, title]
    })
  }

  function next() {
    setError('')
    if (step === 0 && name.trim().length < 2) return setError('Enter your name.')
    if (step === 1 && city.trim().length < 2) return setError('Enter your city.')
    if (step === 1 && !language) return setError('Choose a language.')
    if (step === 2 && goals.length === 0) return setError('Select at least one.')
    if (step === 3 && !gender) return setError('Select your biological sex.')
    if (step === 4) {
      const years = Number(age)
      if (!Number.isFinite(years) || years < 13 || years > 100) return setError('Enter an age between 13 and 100.')
    }
    if (step === 5 && !activity) return setError('Choose an activity level.')
    if (step === 6) {
      const cm = Number(height)
      if (!Number.isFinite(cm) || cm < 80 || cm > 250) return setError('Enter a height between 80 and 250 cm.')
    }
    if (step === 7) {
      const kg = Number(weight)
      if (!Number.isFinite(kg) || kg < 25 || kg > 300) return setError('Enter your current weight.')
    }
    if (step === 8) {
      const kg = Number(targetWeight)
      if (!Number.isFinite(kg) || kg < 25 || kg > 300) return setError('Enter your target weight.')
    }
    if (step === 9 && conditions.length === 0) return setError('Select at least one option.')
    if (step === 10 && !diet) return setError('Choose how you eat.')
    if (step < STEPS - 1) {
      setStep((s) => s + 1)
      return
    }
    void finish()
  }

  async function finish() {
    setSaving(true)
    setError('')
    const gmailUpdates = sessionStorage.getItem('tb-gmail-updates') !== '0'
    const result = await saveAppOnboarding({
      name,
      goal: goals[0] || 'A clearer daily diet',
      goals,
      diet,
      activity,
      heightCm: Number(height),
      age: Number(age),
      weightKg: Number(weight),
      targetWeightKg: Number(targetWeight),
      city,
      language,
      gender,
      conditions,
      gmailUpdates,
    })
    if (!result.ok) {
      setSaving(false)
      setError(result.error || 'Could not save.')
      return
    }
    if (referral.trim() && user?.id) {
      await applyReferralCode(user.id, referral.trim())
    }
    if (language && language !== 'other' && language !== 'en') {
      document.cookie = `googtrans=/en/${language};path=/`
    }
    router.replace('/app/home')
  }

  return (
    <AppScreen>
      <div className="flex min-h-dvh flex-col">
        <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
          <AppProgress step={step + 1} total={STEPS} />
        </div>
        <div key={step} className="flex-1 overflow-y-auto px-5 pt-8 animate-[app-step_0.28s_ease-out]">
          {step === 0 ? (
            <div className="text-center">
              <h1 className="text-[28px] font-bold tracking-tight">Hey there!</h1>
              <p className="mx-auto mt-3 max-w-[280px] text-[14px] leading-relaxed text-[#8A8A8A]">
                We&apos;re happy that you&apos;ve taken the first step towards a healthier you. We need a few details to kickstart your journey.
              </p>
              <h2 className="mt-8 text-[24px] font-bold">What is your name?</h2>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-4 h-12 w-full rounded-xl border border-[#1B6B4A] bg-white px-4 text-base outline-none"
                placeholder="Your name"
                autoComplete="name"
              />
              <button
                type="button"
                onClick={() => setReferralOpen((v) => !v)}
                className="mx-auto mt-6 flex items-center gap-2 text-[15px] font-medium text-[#1B6B4A]"
              >
                <Gift className="h-5 w-5" /> Have a referral code?
              </button>
              {referralOpen ? (
                <input
                  value={referral}
                  onChange={(e) => setReferral(e.target.value.toUpperCase())}
                  className="mt-3 h-12 w-full rounded-xl border border-[#E6E6E6] bg-white px-4 text-base outline-none"
                  placeholder="Referral code"
                />
              ) : null}
            </div>
          ) : null}

          {step === 1 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">Where are you from?</h1>
              <p className="mt-2 text-center text-[14px] text-[#8A8A8A]">This will help us personalize the app for you.</p>
              <div className="relative mt-5">
                <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1B6B4A]" />
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="h-12 w-full rounded-xl border border-[#1B6B4A] bg-white pl-9 pr-10 text-base outline-none"
                  placeholder="Your city"
                />
                {city ? (
                  <button type="button" onClick={() => setCity('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1A1A1A]">
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
              <h2 className="mt-8 text-center text-[24px] font-bold leading-tight">
                Which language do you prefer to speak in?
              </h2>
              <p className="mt-2 text-center text-[13px] text-[#8A8A8A]">This does not change your app language</p>
              <div className="mt-4 flex flex-wrap justify-center gap-3 pb-6">
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`rounded-full border bg-white px-4 py-2 text-[14px] ${
                      language === item.code ? 'border-[#1B6B4A] text-[#1B6B4A]' : 'border-[#E6E6E6] text-[#1A1A1A]'
                    }`}
                  >
                    <span className="mr-2 inline-block h-3 w-3 rounded-full border border-current align-middle" />
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">What are you looking for?</h1>
              <p className="mx-auto mt-2 max-w-[280px] text-center text-[14px] leading-relaxed text-[#8A8A8A]">
                Selecting one or more options would help us tailor your experience.
              </p>
              <div className="mt-5 space-y-3 pb-6">
                {GOALS.map((item) => (
                  <AppOption
                    key={item.id}
                    title={item.title}
                    selected={goals.includes(item.title)}
                    onClick={() => toggleGoal(item.title)}
                  />
                ))}
              </div>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">What is your biological sex?</h1>
              <p className="mt-2 text-center text-[14px] text-[#8A8A8A]">This helps us personalize your nutrition plan.</p>
              <div className="mt-5 space-y-3">
                {GENDERS.map((item) => (
                  <AppOption key={item} title={item} selected={gender === item} onClick={() => setGender(item)} />
                ))}
              </div>
            </>
          ) : null}

          {step === 4 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">How old are you?</h1>
              <Field label="Age" value={age} onChange={setAge} mode="numeric" placeholder="Years" />
            </>
          ) : null}

          {step === 5 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">How active are you?</h1>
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

          {step === 6 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">What is your height?</h1>
              <Field label="Height (cm)" value={height} onChange={setHeight} mode="decimal" placeholder="165" />
            </>
          ) : null}

          {step === 7 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">What is your current weight?</h1>
              <Field label="Weight (kg)" value={weight} onChange={setWeight} mode="decimal" placeholder="60" />
            </>
          ) : null}

          {step === 8 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">What is your target weight?</h1>
              <Field label="Target weight (kg)" value={targetWeight} onChange={setTargetWeight} mode="decimal" placeholder="55" />
            </>
          ) : null}

          {step === 9 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">Any medical conditions?</h1>
              <p className="mt-2 text-center text-[14px] text-[#8A8A8A]">Select all that apply. This is not a diagnosis.</p>
              <div className="mt-5 space-y-3 pb-6">
                {CONDITIONS.map((item) => (
                  <AppOption
                    key={item}
                    title={item}
                    selected={conditions.includes(item)}
                    onClick={() => toggleCondition(item)}
                  />
                ))}
              </div>
            </>
          ) : null}

          {step === 10 ? (
            <>
              <h1 className="text-center text-[28px] font-bold tracking-tight">How do you usually eat?</h1>
              <div className="mt-5 space-y-3">
                {DIETS.map((item) => (
                  <AppOption key={item} title={item} selected={diet === item} onClick={() => setDiet(item)} />
                ))}
              </div>
            </>
          ) : null}

          {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
        </div>
        <AppOnboardFooter
          onBack={step > 0 ? () => setStep((s) => s - 1) : undefined}
          onNext={next}
          nextLabel={step === STEPS - 1 ? (saving ? 'Saving' : 'Finish') : 'Next'}
          nextDisabled={saving}
        />
      </div>
    </AppScreen>
  )
}

function Field({
  label,
  value,
  onChange,
  mode,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  mode: 'decimal' | 'numeric'
  placeholder?: string
}) {
  return (
    <label className="mt-6 block text-sm font-medium">
      {label}
      <input
        value={value}
        inputMode={mode}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-12 w-full rounded-xl border border-[#1B6B4A] bg-white px-4 outline-none"
      />
    </label>
  )
}
