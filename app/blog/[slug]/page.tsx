import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { PostBody } from '@/components/blog/PostBody'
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

  const imageUrl = post.mainImage ? urlFor(post.mainImage)?.width(1400).url() : null
  const date = formatDate(post.publishedAt)

  return (
    <main className="min-h-screen bg-[#F6F3EC] px-4 py-20 text-[#111111]">
      <article className="mx-auto max-w-2xl">
        <Link href="/blog" className="text-sm text-[#2A5340] hover:underline">
          ← All posts
        </Link>
        {date ? <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-[#6B7280]">{date}</p> : null}
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">{post.title}</h1>
        {post.excerpt ? (
          <p className="mt-4 text-lg leading-relaxed text-[#333333]">{post.excerpt}</p>
        ) : null}
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={post.title}
            width={1400}
            height={800}
            className="mt-8 h-auto w-full rounded-2xl object-cover"
            priority
          />
        ) : null}
        <div className="mt-8">
          <PostBody value={post.body} />
        </div>
      </article>
    </main>
  )
}
