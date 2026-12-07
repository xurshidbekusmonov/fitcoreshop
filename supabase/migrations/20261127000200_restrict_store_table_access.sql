-- Stage 1b: Strict Row Level Security (lock down all public writes & private reads).
-- Apply immediately when deploying the updated server API routes + SUPABASE_SECRET_KEY to Vercel.

begin;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.billz_sync_state enable row level security;
alter table public.site_events enable row level security;

revoke all privileges on public.products, public.orders, public.billz_sync_state, public.site_events from public, anon, authenticated;
revoke all privileges on sequence public.orders_id_seq, public.site_events_id_seq from public, anon, authenticated;

grant select on public.products to anon, authenticated;

grant select, insert, update, delete on public.products to service_role;
grant select, insert, update, delete on public.orders to service_role;
grant select, insert, update, delete on public.billz_sync_state to service_role;
grant select, insert, update, delete on public.site_events to service_role;
grant usage, select on sequence public.orders_id_seq, public.site_events_id_seq to service_role;

drop policy if exists "Allow anonymous insert into orders" on public.orders;
drop policy if exists "Read storefront products" on public.products;
create policy "Read storefront products"
  on public.products for select to anon, authenticated using (true);

commit;
