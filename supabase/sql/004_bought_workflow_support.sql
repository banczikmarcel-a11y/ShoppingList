alter table public.shopping_items
add column if not exists bought_at timestamptz;

alter table public.shopping_items
add column if not exists bought_by_user_id uuid references public.app_users (id) on delete set null;

create index if not exists shopping_items_bought_by_user_idx
  on public.shopping_items (bought_by_user_id, bought_at desc);

update public.shopping_items
set bought_at = coalesce(bought_at, purchased_at, completed_at)
where is_completed = true and bought_at is null;
