import { NextStudio } from 'next-sanity/studio'

import config from '@/sanity.config'
import { isSanityConfigured } from '@/sanity/env'

export const dynamic = 'force-static'

export { metadata, viewport } from 'next-sanity/studio'

export default function StudioPage() {
  if (!isSanityConfigured()) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-6 text-[#111111]">
        <div className="max-w-lg">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2A5340]">
            Sanity Studio
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium">Project ID missing</h1>
          <p className="mt-4 text-sm leading-relaxed text-[#333333]">
            Add <code className="rounded bg-[#F6F3EC] px-1.5 py-0.5">NEXT_PUBLIC_SANITY_PROJECT_ID</code>{' '}
            and <code className="rounded bg-[#F6F3EC] px-1.5 py-0.5">NEXT_PUBLIC_SANITY_DATASET</code> to{' '}
            <code className="rounded bg-[#F6F3EC] px-1.5 py-0.5">.env.local</code>, then restart the
            dev server. Create a project at sanity.io/manage if you do not have one yet.
          </p>
        </div>
      </main>
    )
  }

  return <NextStudio config={config} />
}
