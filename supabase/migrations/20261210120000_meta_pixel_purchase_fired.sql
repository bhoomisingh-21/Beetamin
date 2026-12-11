-- One-time Meta Purchase event consumption per successful PayU txn (atomic UPDATE … IS NULL).

alter table public.purchases
  add column if not exists meta_pixel_purchase_fired_at timestamptz;

alter table public.paid_reports
  add column if not exists meta_pixel_purchase_fired_at timestamptz;

create index if not exists purchases_meta_pixel_purchase_fired_at_idx
  on public.purchases (txnid)
  where meta_pixel_purchase_fired_at is null;

create index if not exists paid_reports_meta_pixel_purchase_fired_at_idx
  on public.paid_reports (txnid)
  where meta_pixel_purchase_fired_at is null;