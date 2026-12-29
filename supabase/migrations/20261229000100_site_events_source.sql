-- Where a visit came from: a short label such as "google", "instagram" or "direct".
-- Additive and idempotent; rows recorded earlier keep NULL (source unknown).
alter table public.site_events
  add column if not exists source text;
