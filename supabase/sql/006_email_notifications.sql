alter table public.app_users
add column if not exists notify_by_email boolean not null default true;

update public.app_users
set notify_by_email = true
where notify_by_email is null;
