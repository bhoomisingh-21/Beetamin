import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { buildPageMetadata } from '@/lib/seo-metadata'
import { getPosts } from '@/sanity/lib/fetch'
import { urlFor } from '@/sanity/lib/image'
import { isSanityConfigured } from '@/sanity/env'

export const revalidate = 60

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: 'Nutrition & Deficiency Blog',
    description:
      'Expert articles on Vitamin D, Iron, B12 and Omega-3 deficiency recovery for Indians. Guides, meal ideas, and clinician-reviewed nutrition tips.',
    path: '/blog',
  })
}

function formatDate(value: string | null) {
  if (!value) return null
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value))
}

export default async function BlogIndexPage() {
  const posts = await getPosts()
  const configured = isSanityConfigured()

  return (
    <main className="min-h-screen bg-[#F6F3EC] px-4 py-20 text-[#111111]">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#2A5340]">Journal</p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
          TheBeetamin Blog
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-[#333333]">
          Guides on nutrient deficiencies, Indian meal planning, and recovery — written for how
          people here actually eat.
        </p>

        {!configured ? (
          <p className="mt-10 rounded-2xl border border-[#E4DFD4] bg-white p-6 text-sm text-[#333333]">
            Connect Sanity to publish articles. Add your project ID to{' '}
            <code className="rounded bg-[#F6F3EC] px-1.5 py-0.5">.env.local</code>, then write posts
            in <Link href="/studio" className="text-[#2A5340] underline">/studio</Link>.
          </p>
        ) : posts.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-[#E4DFD4] bg-white p-6 text-sm text-[#333333]">
            No articles published yet. Open{' '}
            <Link href="/studio" className="text-[#2A5340] underline">
              Sanity Studio
            </Link>{' '}
            to add the first post.
          </p>
        ) : (
          <ul className="mt-12 space-y-6">
            {posts.map((post) => {
              const imageUrl = post.mainImage ? urlFor(post.mainImage)?.width(800).url() : null
              const date = formatDate(post.publishedAt)
              return (
                <li key={post._id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="flex gap-4 rounded-2xl border border-[#E4DFD4] bg-white p-4 transition hover:shadow-md sm:gap-6 sm:p-5"
                  >
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={post.title}
                        width={160}
                        height={120}
                        className="h-24 w-28 shrink-0 rounded-xl object-cover sm:h-28 sm:w-36"
                      />
                    ) : null}
                    <div className="min-w-0">
                      {date ? <p className="text-xs text-[#6B7280]">{date}</p> : null}
                      <h2 className="mt-1 font-serif text-xl font-medium text-[#111111]">{post.title}</h2>
                      {post.excerpt ? (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#333333]">
                          {post.excerpt}
                        </p>
                      ) : null}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        <Link href="/" className="mt-12 inline-block text-sm text-[#2A5340] hover:underline">
          ← Back to home
        </Link>
      </div>
    </main>
  )
}
