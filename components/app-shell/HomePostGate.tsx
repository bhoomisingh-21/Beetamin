'use client'

import { useEffect, useState } from 'react'
import { PostOnboarding } from '@/components/app-shell/PostOnboarding'

const KEY = 'tb-post-v1'

export function markPostOnboardingDone() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    /* private mode */
  }
}

export function HomePostGate({
  name,
  weightKg,
  targetWeightKg,
  children,
}: {
  name: string
  weightKg: number
  targetWeightKg: number
  children: React.ReactNode
}) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY) !== '1') setShow(true)
    } catch {
      setShow(true)
    }
  }, [])

  if (show) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-white">
        <PostOnboarding
          name={name}
          weightKg={weightKg}
          targetWeightKg={targetWeightKg}
          onDone={() => {
            markPostOnboardingDone()
            setShow(false)
          }}
        />
      </div>
    )
  }

  return children
}
