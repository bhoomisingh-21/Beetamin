import nextEnv from '@next/env'

const projectDir = process.cwd()
nextEnv.loadEnvConfig(projectDir, true)

const publishable = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? ''

if (publishable.startsWith('pk_live_')) {
  console.error(`
Clerk error: production keys (pk_live_…) do not work on http://localhost:3000.

Fix (pick one):
  1. Add Development keys to .env.development.local (overrides .env.local in dev):
     npx clerk auth login && npx clerk link && npx clerk env pull --file .env.development.local

  2. Or paste pk_test_… / sk_test_… from Clerk Dashboard → Development → API Keys
     into .env.development.local, then restart npm run dev.

Keep pk_live_ / sk_live_ on Vercel only (production).
`)
  process.exit(1)
}