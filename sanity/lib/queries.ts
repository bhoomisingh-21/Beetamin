export const POSTS_QUERY = `*[_type == "post" && defined(slug.current) && (!defined(publishedAt) || publishedAt <= now())] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  author,
  publishedAt,
  mainImage
}`

export const POST_QUERY = `*[_type == "post" && slug.current == $slug][0] {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  author,
  publishedAt,
  mainImage,
  body,
  seoTitle,
  seoDescription
}`

export const POST_SLUGS_QUERY = `*[_type == "post" && defined(slug.current)]{"slug": slug.current}`
