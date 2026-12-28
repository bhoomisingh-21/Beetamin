'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Home, UserRound, Utensils } from 'lucide-react'

const TABS = [
  { href: '/app/home', label: 'Home', Icon: Home },
  { href: '/app/plan', label: 'Plan', Icon: Utensils },
  { href: '/app/sessions', label: 'Sessions', Icon: CalendarDays },
  { href: '/app/profile', label: 'Profile', Icon: UserRound },
] as const

export function AppBottomNav() {
  const pathname = usePathname()
  if (pathname.startsWith('/app/start')) return null

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#EFEFEF] bg-white pb-[env(safe-area-inset-bottom)]"
      aria-label="App"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link href={href} className="flex flex-col items-center gap-1 py-2">
                <span
                  className={`grid h-9 w-9 place-items-center rounded-full ${
                    active ? 'bg-[#E7F3EF] text-[#1B6B4A]' : 'text-[#9A9A9A]'
                  }`}
                >
                  <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.7} />
                </span>
                <span className={`text-[11px] font-medium ${active ? 'text-[#1B6B4A]' : 'text-[#9A9A9A]'}`}>
                  {label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}