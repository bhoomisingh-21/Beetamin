import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export function BlogSubscribeBanner() {
  return (
    <section className="mt-20 overflow-hidden rounded-3xl bg-[#2A5340] px-6 py-12 text-center md:px-12 md:py-14">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">Free check</p>
      <h2 className="mx-auto mt-3 max-w-xl font-serif text-2xl font-medium leading-snug text-white md:text-3xl">
        Think weight gain is only about willpower? Your deficiencies might disagree.
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/80">
        Take our 7-question assessment — see Vitamin D, Iron, B12 &amp; Omega-3 gaps mapped to Indian meals.
      </p>
      <Link
        href="/assessment"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#1F3F30] transition hover:bg-[#F4F1EA]"
      >
        Start free assessment
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </section>
  )
}