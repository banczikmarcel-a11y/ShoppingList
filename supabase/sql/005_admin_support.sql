alter table public.app_users
add column if not exists is_admin boolean not null default false;

alter table public.item_categories
add column if not exists color_token text not null default 'stone';

update public.item_categories
set color_token = case slug
  when 'potraviny' then 'emerald'
  when 'drogeria' then 'sky'
  when 'zariadenie' then 'amber'
  else 'stone'
end
where color_token is null or color_token = 'stone';
