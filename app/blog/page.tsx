import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { BlogPostCard } from '@/components/blog/BlogPostCard'
import { BlogSubscribeBanner } from '@/components/blog/BlogSubscribeBanner'
import Footer from '@/components/sections/Footer'
import Navbar from '@/components/sections/Navbar'
import { buildPageMetadata } from '@/lib/seo-metadata'
import { getPosts } from '@/sanity/lib/fetch'
import { urlFor } from '@/sanity/lib/image'
import { isSanityConfigured } from '@/sanity/env'

export const revalidate = 60

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: 'Nutrition & Health Blog for India',
    description:
      'Evidence-based articles on weight, deficiencies, and Indian meal plans — sourced from NFHS, ICMR–NIN, and clinical research.',
    path: '/blog',
  })
}

function formatDate(value: string | null) {
  if (!value) return null
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export default async function BlogIndexPage() {
  const posts = await getPosts()
  const configured = isSanityConfigured()

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#111111]">
      <Navbar />
      <main className="px-4 pb-16 pt-12 sm:px-6 sm:pt-16 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <header className="max-w-3xl">
            <p className="text-sm font-medium text-[#6B7280]">Blogs</p>
            <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl md:text-[3.25rem] md:leading-[1.1]">
              Uncomfortable truths about your body — explained with data, not drama
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5563]">
              Indian nutrition stories backed by NFHS surveys, ICMR guidelines, and peer-reviewed
              research. No miracle teas. No guilt trips — just what the numbers say.
            </p>
          </header>

          {!configured ? (
            <p className="mt-14 rounded-2xl border border-[#E4DFD4] bg-white p-8 text-sm text-[#333333]">
              Connect Sanity to publish articles. Add your project ID to{' '}
              <code className="rounded bg-[#F6F3EC] px-1.5 py-0.5">.env.local</code>, then write posts
              in{' '}
              <Link href="/studio" className="text-[#2A5340] underline">
                /studio
              </Link>
              .
            </p>
          ) : posts.length === 0 ? (
            <p className="mt-14 rounded-2xl border border-[#E4DFD4] bg-white p-8 text-sm text-[#333333]">
              No articles published yet. Open{' '}
              <Link href="/studio" className="text-[#2A5340] underline">
                Sanity Studio
              </Link>{' '}
              to add the first post.
            </p>
          ) : (
            <>
              <div className="-mx-4 mt-12 flex gap-5 overflow-x-auto px-4 pb-6 pt-2 snap-x snap-mandatory md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 lg:grid-cols-3">
                {posts.map((post) => {
                  const imageUrl = post.mainImage ? urlFor(post.mainImage)?.width(900).url() : null
                  return (
                    <BlogPostCard
                      key={post._id}
                      slug={post.slug}
                      title={post.title}
                      excerpt={post.excerpt}
                      imageUrl={imageUrl ?? null}
                      dateLabel={formatDate(post.publishedAt)}
                      author={post.author ?? 'TheBeetamin Team'}
                    />
                  )
                })}
              </div>

              <div className="mt-10 flex justify-center">
                <Link
                  href="/assessment"
                  className="inline-flex items-center gap-2 rounded-full border border-[#2A5340]/25 bg-white px-6 py-3 text-sm font-semibold text-[#2A5340] transition hover:border-[#2A5340] hover:bg-[#EEF5F0]"
                >
                  View free health check
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </>
          )}

          <BlogSubscribeBanner />
        </div>
      </main>
      <Footer />
    </div>
  )
}