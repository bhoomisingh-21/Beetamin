'use client'

import {
  PortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from '@portabletext/react'
import Image from 'next/image'

import { urlFor } from '@/sanity/lib/image'

const components: PortableTextComponents = {
  types: {
    image: ({ value }) => {
      const src = value ? urlFor(value)?.width(1200).url() : null
      if (!src) return null
      return (
        <figure className="my-8">
          <Image
            src={src}
            alt={value?.alt || ''}
            width={1200}
            height={750}
            className="h-auto w-full rounded-2xl object-cover"
          />
          {value?.alt ? (
            <figcaption className="mt-2 text-center text-sm text-[#6B7280]">{value.alt}</figcaption>
          ) : null}
        </figure>
      )
    },
  },
  block: {
    h2: ({ children }) => (
      <h2 className="mt-10 font-serif text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="mt-8 font-serif text-xl font-medium tracking-tight text-[#111111]">{children}</h3>
    ),
    blockquote: ({ children }) => (
      <blockquote className="my-6 border-l-2 border-[#2A5340] pl-4 text-[#333333] italic">
        {children}
      </blockquote>
    ),
    normal: ({ children }) => (
      <p className="mt-4 text-base leading-relaxed text-[#333333]">{children}</p>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="mt-4 list-disc space-y-2 pl-5 text-[#333333]">{children}</ul>
    ),
    number: ({ children }) => (
      <ol className="mt-4 list-decimal space-y-2 pl-5 text-[#333333]">{children}</ol>
    ),
  },
  marks: {
    link: ({ children, value }) => (
      <a
        href={value?.href}
        className="text-[#2A5340] underline decoration-[#2A5340]/30 underline-offset-2 hover:decoration-[#2A5340]"
        rel="noreferrer noopener"
      >
        {children}
      </a>
    ),
    strong: ({ children }) => <strong className="font-semibold text-[#111111]">{children}</strong>,
  },
}

export function PostBody({ value }: { value: PortableTextProps['value'] }) {
  if (value == null || (Array.isArray(value) && value.length === 0)) return null
  return <PortableText value={value} components={components} />
}
