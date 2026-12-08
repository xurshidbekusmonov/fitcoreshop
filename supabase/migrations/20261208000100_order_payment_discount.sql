-- Additive migration: store payment method, subtotal, and online payment discount on orders.
begin;

alter table public.orders
  add column if not exists payment_method text not null default 'cash',
  add column if not exists subtotal_amount numeric,
  add column if not exists discount_amount numeric not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_payment_method_check'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_payment_method_check
      check (payment_method in ('cash', 'card', 'click', 'payme'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'orders_discount_amount_check'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_discount_amount_check
      check (discount_amount >= 0);
  end if;
end
$$;

commit;
