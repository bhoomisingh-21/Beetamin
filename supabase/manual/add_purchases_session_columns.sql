-- Run in Supabase SQL Editor if booster/full checkout fails with missing sessions_* on purchases.
alter table public.purchases
  add column if not exists mode text,
  add column if not exists sessions_used integer default 0,
  add column if not exists sessions_total integer default 0,
  add column if not exists updated_at timestamptz default now();