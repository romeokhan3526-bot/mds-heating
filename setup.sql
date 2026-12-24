create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table if not exists public.site_docs (key text primary key check (key in ('draft','published')), data jsonb not null default '{}');
create table if not exists public.versions (id bigint generated always as identity primary key, data jsonb not null, created_at timestamptz not null default now());
create table if not exists public.submissions (id bigint generated always as identity primary key, data jsonb not null check (pg_column_size(data) < 10000), created_at timestamptz not null default now());
-- initial data: khali {} = maujooda website bilkul waisi
insert into public.site_docs (key) values ('published') on conflict do nothing;

alter table public.admins enable row level security;
alter table public.site_docs enable row level security;
alter table public.versions enable row level security;
alter table public.submissions enable row level security;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.admins where user_id = (select auth.uid())) $$;

revoke all on public.admins, public.site_docs, public.versions, public.submissions from anon, authenticated;
grant select on public.site_docs to anon, authenticated;
grant insert, update on public.site_docs to authenticated;
grant select, insert on public.versions to authenticated;
grant insert (data) on public.submissions to anon, authenticated;
grant select, delete on public.submissions to authenticated;

drop policy if exists "public published" on public.site_docs;
create policy "public published" on public.site_docs for select using (key = 'published');
drop policy if exists "admin docs" on public.site_docs;
create policy "admin docs" on public.site_docs for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin versions" on public.versions;
create policy "admin versions" on public.versions for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "anyone submit" on public.submissions;
create policy "anyone submit" on public.submissions for insert to anon, authenticated with check (true);
drop policy if exists "admin read leads" on public.submissions;
create policy "admin read leads" on public.submissions for select to authenticated using (public.is_admin());
drop policy if exists "admin delete leads" on public.submissions;
create policy "admin delete leads" on public.submissions for delete to authenticated using (public.is_admin());

create or replace function public.publish_site(d jsonb) returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  insert into public.site_docs (key, data) values ('published', d), ('draft', d)
    on conflict (key) do update set data = excluded.data;
  insert into public.versions (data) values (d);
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images','site-images',true,5242880,array['image/jpeg','image/png','image/webp']) on conflict (id) do nothing;
drop policy if exists "admin upload site images" on storage.objects;
drop policy if exists "admin images" on storage.objects;
create policy "admin images" on storage.objects for all to authenticated
using (bucket_id = 'site-images' and public.is_admin()) with check (bucket_id = 'site-images' and public.is_admin());

-- User banane ke baad alag se chalayein:
-- insert into public.admins (user_id) select id from auth.users where email = 'YOUR_ADMIN_EMAIL' on conflict do nothing;
