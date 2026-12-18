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
  if (pathname.startsWith('/app/start')) return null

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
                className={`mx-1 flex flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-semibold ${
                  active ? 'bg-[#E7F3EF] text-[#0F6E56]' : 'text-[#8A9692]'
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
