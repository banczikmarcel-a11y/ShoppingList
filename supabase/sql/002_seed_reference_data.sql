insert into public.item_categories (slug, name, color_token, sort_order)
values
  ('potraviny', 'Potraviny', 'emerald', 10),
  ('drogeria', 'Drogeria', 'sky', 20),
  ('zariadenie', 'Zariadenie', 'amber', 30),
  ('ine', 'Ine', 'stone', 40)
on conflict (slug) do update
set
  name = excluded.name,
  color_token = excluded.color_token,
  sort_order = excluded.sort_order,
  is_active = true,
  updated_at = timezone('utc', now());

insert into public.item_units (slug, name, sort_order)
values
  ('ks', 'ks', 10),
  ('kg', 'kg', 20),
  ('l', 'l', 30),
  ('balenie', 'balenie', 40)
on conflict (slug) do update
set
  name = excluded.name,
  sort_order = excluded.sort_order,
  is_active = true,
  updated_at = timezone('utc', now());
