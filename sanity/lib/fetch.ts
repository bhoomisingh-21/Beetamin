import type { PortableTextProps } from '@portabletext/react'
import type { SanityImageSource } from '@sanity/image-url'

import { isSanityConfigured } from '../env'
import { client } from './client'
import { POST_QUERY, POST_SLUGS_QUERY, POSTS_QUERY } from './queries'

export type SanityPostListItem = {
  _id: string
  title: string
  slug: string
  excerpt: string | null
  author: string | null
  publishedAt: string | null
  mainImage: SanityImageSource | null
}

export type SanityPost = SanityPostListItem & {
  body: PortableTextProps['value']
  seoTitle: string | null
  seoDescription: string | null
}

async function fetchQuery<T>(
  query: string,
  params: Record<string, string> = {},
): Promise<T | null> {
  if (!isSanityConfigured()) return null
  try {
    return await client.fetch<T>(query, params)
  } catch (error) {
    console.error('[sanity]', error)
    return null
  }
}

export async function getPosts(): Promise<SanityPostListItem[]> {
  return (await fetchQuery<SanityPostListItem[]>(POSTS_QUERY)) ?? []
}

export async function getPost(slug: string): Promise<SanityPost | null> {
  return fetchQuery<SanityPost>(POST_QUERY, { slug })
}

export async function getPostSlugs(): Promise<string[]> {
  const rows = await fetchQuery<{ slug: string }[]>(POST_SLUGS_QUERY)
  return rows?.map((row) => row.slug).filter(Boolean) ?? []
}
