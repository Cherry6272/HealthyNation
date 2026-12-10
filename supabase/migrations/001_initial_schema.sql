create extension if not exists pgcrypto;

create type public.app_role as enum ('admin','staff');
create type public.wallet_txn_type as enum ('subscription_credit','bonus_credit','order_debit','refund_credit','adjustment_credit','adjustment_debit');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.app_role not null default 'staff',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.current_role()
returns public.app_role language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid() and active = true $$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select coalesce(public.current_role() = 'admin', false) $$;

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  customer_code text not null unique,
  full_name text not null,
  phone text not null unique,
  email text,
  consent_whatsapp boolean not null default false,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wallets (
  customer_id uuid primary key references public.customers(id) on delete restrict,
  paid_balance_paise bigint not null default 0 check (paid_balance_paise >= 0),
  bonus_balance_paise bigint not null default 0 check (bonus_balance_paise >= 0),
  updated_at timestamptz not null default now()
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price_paise bigint not null check (price_paise > 0),
  bonus_paise bigint not null default 0 check (bonus_paise >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  plan_id uuid not null references public.subscription_plans(id),
  paid_paise bigint not null check (paid_paise > 0),
  bonus_paise bigint not null default 0 check (bonus_paise >= 0),
  payment_method text not null check (payment_method in ('cash','upi','card','other')),
  payment_reference text,
  activated_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  active boolean not null default true
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.menu_categories(id),
  name text not null,
  description text,
  price_paise bigint not null check (price_paise >= 0),
  protein_g numeric(7,2),
  calories_kcal numeric(8,2),
  carbs_g numeric(7,2),
  fat_g numeric(7,2),
  image_path text,
  dietary_tags text[] not null default '{}',
  available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_id uuid not null references public.customers(id),
  subtotal_paise bigint not null check (subtotal_paise >= 0),
  tax_paise bigint not null default 0 check (tax_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  paid_wallet_used_paise bigint not null default 0 check (paid_wallet_used_paise >= 0),
  bonus_wallet_used_paise bigint not null default 0 check (bonus_wallet_used_paise >= 0),
  created_by uuid not null references public.profiles(id),
  idempotency_key uuid not null unique,
  status text not null default 'completed' check (status in ('completed','refunded','partially_refunded')),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  menu_item_id uuid references public.menu_items(id),
  item_name_snapshot text not null,
  unit_price_paise bigint not null check (unit_price_paise >= 0),
  quantity integer not null check (quantity > 0),
  line_total_paise bigint not null check (line_total_paise >= 0),
  protein_g_snapshot numeric(7,2),
  calories_snapshot numeric(8,2)
);

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id),
  order_id uuid references public.orders(id),
  subscription_id uuid references public.subscriptions(id),
  transaction_type public.wallet_txn_type not null,
  paid_delta_paise bigint not null default 0,
  bonus_delta_paise bigint not null default 0,
  note text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now(),
  check (paid_delta_paise <> 0 or bonus_delta_paise <> 0)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  order_id uuid references public.orders(id),
  subscription_id uuid references public.subscriptions(id),
  amount_paise bigint not null check (amount_paise > 0),
  method text not null check (method in ('cash','upi','card','other')),
  reference text,
  status text not null check (status in ('confirmed','pending','failed')),
  recorded_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  amount_paise bigint not null check (amount_paise > 0),
  reason text not null,
  approved_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.whatsapp_logs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id),
  order_id uuid references public.orders(id),
  message_type text not null,
  status text not null default 'prepared' check (status in ('prepared','opened','sent_confirmed','failed')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index customers_phone_idx on public.customers(phone);
create index customers_name_idx on public.customers using gin (to_tsvector('simple', full_name));
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index wallet_txn_customer_created_idx on public.wallet_transactions(customer_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.wallets enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.whatsapp_logs enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles self or admin read" on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "admin manage profiles" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "staff read customers" on public.customers for select to authenticated using (public.current_role() in ('admin','staff'));
create policy "staff create customers" on public.customers for insert to authenticated with check (public.current_role() in ('admin','staff'));
create policy "admin update customers" on public.customers for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "staff read wallets" on public.wallets for select to authenticated using (public.current_role() in ('admin','staff'));
create policy "admin manage wallets" on public.wallets for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public read active plans" on public.subscription_plans for select to anon, authenticated using (active = true);
create policy "admin manage plans" on public.subscription_plans for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "public read categories" on public.menu_categories for select to anon, authenticated using (active = true);
create policy "admin manage categories" on public.menu_categories for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "public read available menu" on public.menu_items for select to anon, authenticated using (available = true);
create policy "admin manage menu" on public.menu_items for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "staff read subscriptions" on public.subscriptions for select to authenticated using (public.current_role() in ('admin','staff'));
create policy "admin read orders" on public.orders for select to authenticated using (public.is_admin());
create policy "staff read own orders" on public.orders for select to authenticated using (created_by = auth.uid() and public.current_role() = 'staff');
create policy "staff read order items" on public.order_items for select to authenticated using (exists(select 1 from public.orders o where o.id=order_id and (o.created_by=auth.uid() or public.is_admin())));
create policy "staff read wallet transactions" on public.wallet_transactions for select to authenticated using (public.current_role() in ('admin','staff'));
create policy "admin read payments" on public.payments for select to authenticated using (public.is_admin());
create policy "admin read refunds" on public.refunds for select to authenticated using (public.is_admin());
create policy "staff read whatsapp logs" on public.whatsapp_logs for select to authenticated using (public.current_role() in ('admin','staff'));
create policy "admin read audit logs" on public.audit_logs for select to authenticated using (public.is_admin());

-- Direct inserts/updates on financial tables are intentionally not granted by RLS policies.
-- Implement reviewed SECURITY DEFINER RPCs for activation, atomic order deduction and refunds before launch.
