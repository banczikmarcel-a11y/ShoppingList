create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.app_users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  is_active boolean not null default true,
  is_admin boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists app_users_email_lower_uidx
  on public.app_users (lower(email));

create table if not exists public.item_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  color_token text not null default 'stone',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint item_categories_slug_key unique (slug),
  constraint item_categories_name_key unique (name)
);

create index if not exists item_categories_active_sort_idx
  on public.item_categories (is_active, sort_order, name);

create table if not exists public.item_units (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint item_units_slug_key unique (slug),
  constraint item_units_name_key unique (name)
);

create index if not exists item_units_active_sort_idx
  on public.item_units (is_active, sort_order, name);

create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  app_user_id uuid not null references public.app_users (id) on delete cascade,
  category_id uuid not null references public.item_categories (id) on delete restrict,
  unit_id uuid not null references public.item_units (id) on delete restrict,
  name text not null,
  note text,
  quantity numeric(10, 2) not null default 1,
  is_completed boolean not null default false,
  sort_order integer not null default 0,
  completed_at timestamptz,
  bought_at timestamptz,
  bought_by_user_id uuid references public.app_users (id) on delete set null,
  purchased_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint shopping_items_name_not_blank check (char_length(trim(name)) > 0),
  constraint shopping_items_quantity_positive check (quantity > 0)
);

create index if not exists shopping_items_user_status_sort_idx
  on public.shopping_items (app_user_id, is_completed, sort_order, created_at desc);

create index if not exists shopping_items_user_category_idx
  on public.shopping_items (app_user_id, category_id);

create index if not exists shopping_items_user_name_idx
  on public.shopping_items (app_user_id, lower(name));

create index if not exists shopping_items_unit_idx
  on public.shopping_items (unit_id);

create index if not exists shopping_items_bought_by_user_idx
  on public.shopping_items (bought_by_user_id, bought_at desc);

drop trigger if exists set_updated_at_app_users on public.app_users;
create trigger set_updated_at_app_users
before update on public.app_users
for each row
execute function public.set_updated_at();

drop trigger if exists set_updated_at_item_categories on public.item_categories;
create trigger set_updated_at_item_categories
before update on public.item_categories
for each row
execute function public.set_updated_at();

drop trigger if exists set_updated_at_item_units on public.item_units;
create trigger set_updated_at_item_units
before update on public.item_units
for each row
execute function public.set_updated_at();

drop trigger if exists set_updated_at_shopping_items on public.shopping_items;
create trigger set_updated_at_shopping_items
before update on public.shopping_items
for each row
execute function public.set_updated_at();

alter table public.app_users enable row level security;
alter table public.item_categories enable row level security;
alter table public.item_units enable row level security;
alter table public.shopping_items enable row level security;

drop policy if exists "app_users_select_own" on public.app_users;
create policy "app_users_select_own"
on public.app_users
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "app_users_insert_own" on public.app_users;
create policy "app_users_insert_own"
on public.app_users
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "app_users_update_own" on public.app_users;
create policy "app_users_update_own"
on public.app_users
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "app_users_delete_own" on public.app_users;
create policy "app_users_delete_own"
on public.app_users
for delete
to authenticated
using (auth.uid() = id);

drop policy if exists "app_users_admin_read_all" on public.app_users;
create policy "app_users_admin_read_all"
on public.app_users
for select
to authenticated
using (
  exists (
    select 1
    from public.app_users admin_user
    where admin_user.id = auth.uid()
      and admin_user.is_admin = true
  )
);

drop policy if exists "app_users_admin_update_all" on public.app_users;
create policy "app_users_admin_update_all"
on public.app_users
for update
to authenticated
using (
  exists (
    select 1
    from public.app_users admin_user
    where admin_user.id = auth.uid()
      and admin_user.is_admin = true
  )
)
with check (
  exists (
    select 1
    from public.app_users admin_user
    where admin_user.id = auth.uid()
      and admin_user.is_admin = true
  )
);

drop policy if exists "item_categories_read_all" on public.item_categories;
create policy "item_categories_read_all"
on public.item_categories
for select
to anon, authenticated
using (true);

drop policy if exists "item_units_read_all" on public.item_units;
create policy "item_units_read_all"
on public.item_units
for select
to anon, authenticated
using (true);

drop policy if exists "shopping_items_select_own" on public.shopping_items;
create policy "shopping_items_select_own"
on public.shopping_items
for select
to authenticated
using (auth.uid() = app_user_id);

drop policy if exists "shopping_items_insert_own" on public.shopping_items;
create policy "shopping_items_insert_own"
on public.shopping_items
for insert
to authenticated
with check (auth.uid() = app_user_id);

drop policy if exists "shopping_items_update_own" on public.shopping_items;
create policy "shopping_items_update_own"
on public.shopping_items
for update
to authenticated
using (auth.uid() = app_user_id)
with check (auth.uid() = app_user_id);

drop policy if exists "shopping_items_delete_own" on public.shopping_items;
create policy "shopping_items_delete_own"
on public.shopping_items
for delete
to authenticated
using (auth.uid() = app_user_id);
