import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PostBody } from '@/components/blog/PostBody'
import Footer from '@/components/sections/Footer'
import Navbar from '@/components/sections/Navbar'
import { DEFAULT_BLOG_COVER } from '@/lib/blog-cover-fallback'
import { buildPageMetadata } from '@/lib/seo-metadata'
import { getPost, getPostSlugs } from '@/sanity/lib/fetch'
import { urlFor } from '@/sanity/lib/image'

export const revalidate = 60
export const dynamicParams = true

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const slugs = await getPostSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) {
    return buildPageMetadata({
      title: 'Article Not Found',
      description: 'This blog article is not available.',
      path: `/blog/${slug}`,
      noIndex: true,
    })
  }
  return buildPageMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || post.title,
    path: `/blog/${slug}`,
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

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const imageUrl =
    (post.mainImage ? urlFor(post.mainImage)?.width(1400).url() : null) ?? DEFAULT_BLOG_COVER
  const date = formatDate(post.publishedAt)
  const byline = [date, post.author ?? 'TheBeetamin Team'].filter(Boolean).join(' • ')

  return (
    <div className="min-h-screen bg-[#F6F3EC] text-[#111111]">
      <Navbar />
      <main className="px-4 py-12 sm:px-6 sm:py-16">
        <article className="mx-auto max-w-2xl">
          <Link href="/blog" className="text-sm font-medium text-[#2A5340] hover:underline">
            ← All blogs
          </Link>
          {byline ? (
            <p className="mt-8 text-sm font-medium text-[#6B7280]">{byline}</p>
          ) : null}
          <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl md:text-[2.75rem] md:leading-tight">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-5 text-lg leading-relaxed text-[#333333]">{post.excerpt}</p>
          ) : null}
          <div className="relative mt-8 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#E8E4DC] sm:aspect-[16/10]">
            <Image
              src={imageUrl}
              alt={post.title}
              width={1400}
              height={875}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <div className="mt-10">
            <PostBody value={post.body} />
          </div>
        </article>
      </main>
      <Footer />
    </div>
  )
}