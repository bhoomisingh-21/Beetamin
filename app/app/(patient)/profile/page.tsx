import Link from 'next/link'
import { SignOutButton } from '@clerk/nextjs'
import { currentUser } from '@clerk/nextjs/server'
import { AppLanguageSetting } from '@/components/app-shell/AppLanguageSetting'
import { isAdmin } from '@/lib/admin'
import { loadPatientBundle } from '@/lib/app-patient-data'

const LINKS = [
  { href: '/profile', label: 'Personal details' },
  { href: '/profile/documents', label: 'Reports and documents' },
  { href: '/profile/reports', label: 'Assessment history' },
  { href: '/profile/deficiency', label: 'Health details' },
  { href: '/sessions', label: 'Payments and plan' },
  { href: '/contact', label: 'Support' },
] as const

export default async function AppProfilePage() {
  const user = await currentUser()
  const bundle = await loadPatientBundle()
  const email = user?.primaryEmailAddress?.emailAddress ?? bundle?.client?.email ?? ''

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-[#8A8A8A]">Account</p>
        <h1 className="mt-1 text-[28px] font-bold tracking-tight">
          {user?.fullName || bundle?.client?.name || 'Profile'}
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">{email}</p>
        {bundle?.client?.phone ? (
          <p className="text-sm text-[#6B7280]">{bundle.client.phone}</p>
        ) : null}
      </header>

      <AppLanguageSetting />

      {isAdmin(email) ? (
        <Link href="/admin" className="block rounded-3xl bg-white px-5 py-4 text-sm font-semibold shadow-sm">
          Admin tools
        </Link>
      ) : null}

      <ul className="overflow-hidden rounded-3xl bg-white shadow-sm">
        {LINKS.map((item) => (
          <li key={item.href} className="border-b border-[#F3F0EA] last:border-0">
            <Link href={item.href} className="block px-5 py-4 text-sm font-semibold">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <SignOutButton redirectUrl="/app/login">
        <button
          type="button"
          className="w-full rounded-full border border-[#E8E4DC] bg-white py-3 text-sm font-bold"
        >
          Log out
        </button>
      </SignOutButton>
    </div>
  )
}
