'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, Home, UserRound, Utensils } from 'lucide-react'

const TABS = [
  { href: '/app/home', label: 'Home', Icon: Home },
  { href: '/app/plan', label: 'My Plan', Icon: Utensils },
  { href: '/app/sessions', label: 'Sessions', Icon: CalendarDays },
  { href: '/app/profile', label: 'Profile', Icon: UserRound },
] as const

export function AppBottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E4DC] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      aria-label="App"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4">
        {TABS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 px-2 py-3 text-[11px] font-semibold ${
                  active ? 'text-[#0F766E]' : 'text-[#9CA3AF]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.8} />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
