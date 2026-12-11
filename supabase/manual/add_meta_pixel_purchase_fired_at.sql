-- Run in Supabase SQL editor before enabling Meta Purchase consumption in production.
-- See supabase/migrations/20261210120000_meta_pixel_purchase_fired.sql

alter table public.purchases
  add column if not exists meta_pixel_purchase_fired_at timestamptz;

alter table public.paid_reports
  add column if not exists meta_pixel_purchase_fired_at timestamptz;