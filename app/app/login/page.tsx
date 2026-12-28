'use client'

import { SignIn, SignUp, useClerk, useUser } from '@clerk/nextjs'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { EmailMark, GoogleMark } from '@/components/app-shell/BrandIcons'

const appearance = {
  layout: { logoPlacement: 'none' as const, socialButtonsVariant: 'iconButton' as const },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full shadow-none',
    card: 'w-full shadow-none bg-transparent p-0 gap-4',
    headerTitle: 'hidden',
    headerSubtitle: 'hidden',
    header: 'hidden',
    socialButtons: 'hidden',
    socialButtonsRoot: 'hidden',
    socialButtonsIconButton: 'hidden',
    socialButtonsBlockButton: 'hidden',
    dividerRow: 'hidden',
    formFieldLabel: 'text-sm font-medium text-[#1A1A1A]',
    formFieldInput:
      'h-12 rounded-none border-0 border-b border-[#1A1A1A] bg-transparent px-0 text-base text-[#1A1A1A] shadow-none focus:border-[#1B6B4A] focus:ring-0',
    formButtonPrimary:
      'h-12 rounded-xl bg-[#1B6B4A] text-sm font-semibold text-white normal-case shadow-none hover:bg-[#165A3E]',
    footer: 'hidden',
    footerAction: 'hidden',
    logoBox: 'hidden',
    alertText: 'text-sm text-red-600',
  },
}

function isGmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

function Splash() {
  return (
    <div className="app-patient fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-[#1B6B4A] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#2E8B68_0%,#1B6B4A_55%,#14553A_100%)]" />
      <div className="relative flex flex-col items-center">
        <img
          src="/brand-mark.png"
          alt=""
          className="h-16 w-16 animate-[app-intro-logo_0.7s_ease-out] brightness-0 invert"
        />
        <p className="mt-4 animate-[app-intro-word_0.7s_ease-out_0.15s_both] text-[32px] font-extrabold tracking-tight">
          TheBeetamin
        </p>
        <span className="mt-8 h-1 w-16 animate-[app-intro-line_0.8s_ease-out_0.35s_both] rounded-full bg-white/80" />
        <p className="mt-10 max-w-[240px] animate-[app-intro-word_0.7s_ease-out_0.45s_both] text-center text-[17px] font-medium leading-snug">
          Your complete guide to fixing nutrient deficiencies
        </p>
      </div>
    </div>
  )
}

function AccountSheet() {
  const params = useSearchParams()
  const mode = params.get('mode') === 'signup' ? 'signup' : params.get('mode') === 'signin' ? 'signin' : 'signup'
  const { isLoaded, isSignedIn } = useUser()
  const clerk = useClerk()
  const router = useRouter()
  const [splash, setSplash] = useState(true)
  const [gmail, setGmail] = useState('')
  const [gmailUpdates, setGmailUpdates] = useState(true)
  const [emailOpen, setEmailOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace('/app/enter')
  }, [isLoaded, isSignedIn, router])

  useEffect(() => {
    if (sessionStorage.getItem('tb-intro') === '1') {
      setSplash(false)
      return
    }
    const hide = window.setTimeout(() => {
      setSplash(false)
      sessionStorage.setItem('tb-intro', '1')
    }, 2400)
    return () => window.clearTimeout(hide)
  }, [])

  function persistGmail() {
    const value = gmail.trim().toLowerCase()
    if (isGmail(value)) {
      sessionStorage.setItem('tb-gmail', value)
      sessionStorage.setItem('tb-gmail-updates', gmailUpdates ? '1' : '0')
    }
  }

  function sendCode() {
    setError('')
    if (!isGmail(gmail)) {
      setError('Enter a valid Gmail address.')
      return
    }
    persistGmail()
    setEmailOpen(true)
  }

  async function connectGoogle() {
    setError('')
    persistGmail()
    sessionStorage.setItem('tb-gmail-updates', gmailUpdates ? '1' : '0')
    try {
      const client = clerk.client
      if (!client) {
        setError('Google sign-in is still loading. Try again.')
        return
      }
      await client.signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: '/app/login',
        redirectUrlComplete: '/app/enter',
      })
    } catch {
      setError('Google sign-in could not start. Use Gmail instead.')
    }
  }

  if (!isLoaded || isSignedIn) {
    return <div className="min-h-dvh bg-[#1B6B4A]" />
  }

  return (
    <div className="app-patient relative min-h-dvh bg-[#1B6B4A]">
      {splash ? <Splash /> : null}
      <div className="flex min-h-dvh flex-col bg-[#1B6B4A]">
        <div className="flex items-center justify-between px-5 pt-[max(1.1rem,env(safe-area-inset-top))] text-[15px] font-medium text-white">
          <Link href="/sign-in">Nutritionist?</Link>
          <Link href={mode === 'signup' ? '/app/login?mode=signin' : '/app/login?mode=signup'}>
            {mode === 'signup' ? 'Already a user?' : 'Create account'}
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-end">
          <div className="mb-10 flex items-center gap-2.5">
            <img src="/brand-mark.png" alt="" className="h-11 w-11 brightness-0 invert" />
            <p className="text-[28px] font-semibold text-white">TheBeetamin</p>
          </div>

          <section className="w-full max-w-md rounded-t-[28px] bg-white px-6 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-7 text-[#1A1A1A]">
            <h1 className="text-center text-[22px] font-semibold">
              {mode === 'signup' ? "Let's Create Your Account" : 'Welcome back'}
            </h1>

            {emailOpen ? (
              <div className="app-gmail-auth mt-5">
                {isGmail(gmail) ? (
                  <p className="mb-3 text-center text-[13px] text-[#8A8A8A]">
                    Continue with {gmail.trim().toLowerCase()}
                  </p>
                ) : null}
                {mode === 'signup' ? (
                  <SignUp
                    routing="hash"
                    signInUrl="/app/login?mode=signin"
                    forceRedirectUrl="/app/enter"
                    fallbackRedirectUrl="/app/enter"
                    appearance={appearance}
                    initialValues={{ emailAddress: gmail.trim().toLowerCase() }}
                  />
                ) : (
                  <SignIn
                    routing="hash"
                    signUpUrl="/app/login?mode=signup"
                    forceRedirectUrl="/app/enter"
                    fallbackRedirectUrl="/app/enter"
                    appearance={appearance}
                    initialValues={{ emailAddress: gmail.trim().toLowerCase() }}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setEmailOpen(false)}
                  className="mt-4 w-full text-center text-sm font-medium text-[#1B6B4A]"
                >
                  Back to Gmail
                </button>
              </div>
            ) : (
              <>
                <div className="mt-7">
                  <input
                    value={gmail}
                    onChange={(e) => setGmail(e.target.value)}
                    inputMode="email"
                    autoComplete="email"
                    placeholder="Enter your Gmail"
                    className="h-10 w-full border-b border-[#1A1A1A] bg-transparent text-[16px] outline-none placeholder:text-[#B0B0B0]"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setGmailUpdates((v) => !v)}
                  className="mt-5 flex items-center gap-2 text-left text-[13px] text-[#8A8A8A]"
                >
                  <span
                    className={`grid h-[18px] w-[18px] place-items-center rounded-[4px] border ${
                      gmailUpdates ? 'border-[#1B6B4A] bg-[#1B6B4A] text-white' : 'border-[#C8C8C8] bg-white'
                    }`}
                  >
                    {gmailUpdates ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                  </span>
                  Receive updates and reminders on Gmail
                </button>

                <button
                  type="button"
                  onClick={sendCode}
                  disabled={!isGmail(gmail)}
                  className={`mt-6 h-12 w-full rounded-xl text-[15px] font-medium ${
                    isGmail(gmail) ? 'bg-[#1B6B4A] text-white' : 'bg-[#D9D9D9] text-[#8A8A8A]'
                  }`}
                >
                  Send Verification Code
                </button>
                {error ? <p className="mt-2 text-center text-sm text-red-600">{error}</p> : null}

                <p className="mt-5 text-center text-[13px] text-[#B0B0B0]">or connect with</p>

                <div className="mt-4 flex items-start justify-center gap-10">
                  <button
                    type="button"
                    onClick={() => void connectGoogle()}
                    className="flex w-[72px] flex-col items-center gap-2"
                  >
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]">
                      <GoogleMark />
                    </span>
                    <span className="text-[13px] font-medium text-[#1A1A1A]">Google</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      persistGmail()
                      setEmailOpen(true)
                    }}
                    className="flex w-[72px] flex-col items-center gap-2"
                  >
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-[0_4px_14px_rgba(0,0,0,0.08)]">
                      <EmailMark />
                    </span>
                    <span className="text-[13px] font-medium text-[#1A1A1A]">Gmail</span>
                  </button>
                </div>
              </>
            )}

            <p className="mt-6 text-center text-[12px] leading-relaxed text-[#8A8A8A]">
              By signing up, I agree to the{' '}
              <Link href="/terms" className="text-[#E07A3D]">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-[#E07A3D]">
                Privacy Policy
              </Link>
              , including usage of Cookies
            </p>
            <p className="mt-6 text-center text-[13px] text-[#8A8A8A]">
              Need help? Contact{' '}
              <a href="mailto:hi@thebeetamin.com" className="text-[#1B6B4A]">
                hi@thebeetamin.com
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default function AppLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#1B6B4A]" />}>
      <AccountSheet />
    </Suspense>
  )
}
