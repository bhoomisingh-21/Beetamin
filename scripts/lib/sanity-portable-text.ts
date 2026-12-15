/** Minimal Portable Text block builders for Sanity blog seeding. */

export type TextSpan = { text: string; href?: string }

function genKey(): string {
  return Math.random().toString(36).slice(2, 11)
}

export function richBlock(
  style: 'normal' | 'h2' | 'h3' | 'blockquote',
  spans: TextSpan[],
  opts?: { listItem?: 'bullet' | 'number'; level?: number },
) {
  const markDefs: { _key: string; _type: 'link'; href: string }[] = []
  const children = spans.map((s) => {
    const marks: string[] = []
    if (s.href) {
      const mk = genKey()
      markDefs.push({ _key: mk, _type: 'link', href: s.href })
      marks.push(mk)
    }
    return { _type: 'span' as const, _key: genKey(), text: s.text, marks }
  })
  return {
    _type: 'block' as const,
    _key: genKey(),
    style,
    children,
    markDefs,
    ...(opts?.listItem ? { listItem: opts.listItem, level: opts.level ?? 1 } : {}),
  }
}

export function paragraph(...spans: TextSpan[]) {
  return richBlock('normal', spans)
}

export function heading2(text: string) {
  return richBlock('h2', [{ text }])
}

export function heading3(text: string) {
  return richBlock('h3', [{ text }])
}

export function bullet(...spans: TextSpan[]) {
  return richBlock('normal', spans, { listItem: 'bullet', level: 1 })
}