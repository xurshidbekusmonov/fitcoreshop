-- Stage 1a: Additive schema changes for orders, products (BILLZ + enrichment), sync state, and analytics.
-- Backwards-compatible with the live storefront; safe and idempotent.

begin;

-- 1. Orders: idempotency request_id and created_at
alter table public.orders
  add column if not exists request_id uuid;

alter table public.orders
  add column if not exists created_at timestamptz not null default now();

create unique index if not exists orders_request_id_key
  on public.orders (request_id);

-- 2. Products: enrichment (goal, subcategory, descriptions) and BILLZ inventory fields
alter table public.products
  add column if not exists goal text,
  add column if not exists subcategory text,
  add column if not exists description text,
  add column if not exists description_ru text,
  add column if not exists stock integer,
  add column if not exists in_stock boolean not null default true,
  add column if not exists billz_id uuid,
  add column if not exists sku text,
  add column if not exists barcode text,
  add column if not exists billz_updated_at timestamptz,
  add column if not exists needs_enrichment boolean not null default false;

create unique index if not exists products_billz_id_key
  on public.products (billz_id)
  where billz_id is not null;

create index if not exists products_category_subcategory_idx
  on public.products (category, subcategory);

-- 3. BILLZ sync cursor / state (server-only)
create table if not exists public.billz_sync_state (
  id text primary key,
  last_updated_cursor text,
  last_synced_at timestamptz,
  last_status text,
  last_message text,
  synced_count integer not null default 0
);

-- 4. Storefront analytics events (calendar reports in admin)
create table if not exists public.site_events (
  id bigserial primary key,
  event_type text not null check (event_type in ('page_view', 'search', 'product_view')),
  visitor_id text not null,
  session_id text,
  path text,
  search_query text,
  results_count integer,
  product_id text,
  product_title text,
  created_at timestamptz not null default now()
);

create index if not exists site_events_created_at_idx
  on public.site_events (created_at desc);

create index if not exists site_events_type_created_at_idx
  on public.site_events (event_type, created_at desc);

commit;
