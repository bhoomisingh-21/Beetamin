'use client'

import { useState } from 'react'

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'bn', label: 'বাংলা' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'mr', label: 'मराठी' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'മലയാളം' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
]

export function AppLanguageSetting() {
  const [current, setCurrent] = useState('en')

  function onChange(code: string) {
    setCurrent(code)
    const host = window.location.hostname
    if (code === 'en') {
      document.cookie = 'googtrans=;path=/;max-age=0'
      document.cookie = `googtrans=;path=/;domain=${host};max-age=0`
    } else {
      document.cookie = `googtrans=/en/${code};path=/`
    }
    window.location.reload()
  }

  return (
    <label className="block rounded-3xl bg-white p-5 shadow-sm">
      <span className="text-sm font-semibold">Language</span>
      <span className="mt-1 block text-xs text-[#6B7280]">Used across your plan and reports.</span>
      <select
        value={current}
        onChange={(e) => onChange(e.target.value)}
        className="mt-3 w-full rounded-2xl border border-[#E8E4DC] bg-[#F6F3EC] px-4 py-3 text-sm font-semibold outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  )
}
