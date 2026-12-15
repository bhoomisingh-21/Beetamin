import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { DEFAULT_BLOG_COVER } from '@/lib/blog-cover-fallback'

type BlogPostCardProps = {
  slug: string
  title: string
  excerpt: string | null
  imageUrl: string | null
  dateLabel: string | null
  author: string | null
}

export function BlogPostCard({
  slug,
  title,
  excerpt,
  imageUrl,
  dateLabel,
  author,
}: BlogPostCardProps) {
  const cover = imageUrl || DEFAULT_BLOG_COVER
  const byline = [dateLabel, author].filter(Boolean).join(' • ')

  return (
    <article className="group flex h-full w-[min(100%,300px)] shrink-0 snap-start flex-col sm:w-[min(100%,320px)] md:w-auto">
      <Link
        href={`/blog/${slug}`}
        className="flex h-full flex-col rounded-2xl bg-white p-3 shadow-sm ring-1 ring-[#E8E4DC]/80 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:ring-[#2A5340]/15"
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F4F1EA]">
          <Image
            src={cover}
            alt={title}
            width={640}
            height={640}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 85vw, 320px"
          />
        </div>
        <div className="flex flex-1 flex-col px-1 pb-2 pt-4">
          {byline ? (
            <p className="text-xs font-medium tracking-wide text-[#6B7280]">{byline}</p>
          ) : null}
          <h2 className="mt-2 font-serif text-xl font-medium leading-snug tracking-tight text-[#111111] line-clamp-3">
            {title}
          </h2>
          {excerpt ? (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">{excerpt}</p>
          ) : null}
          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#2A5340] transition group-hover:gap-2.5">
            Read more
            <ArrowRight className="h-4 w-4" aria-hidden />
          </span>
        </div>
      </Link>
    </article>
  )
}