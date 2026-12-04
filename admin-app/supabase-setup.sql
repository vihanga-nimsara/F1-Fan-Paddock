-- ===========================================================================
-- F1 Paddock SL — blog publishing setup
-- Run this once in your Supabase project: SQL Editor → New query → Run.
--
-- It is written to be safe on an existing project: the `blogs` table is
-- created only if missing, and every policy is dropped/recreated by name.
-- ===========================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Posts table (the same table the website's /stories page reads)
-- ---------------------------------------------------------------------------
create table if not exists public.blogs (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  slug       text not null unique,
  excerpt    text,
  content    text not null,
  image      text,
  author     text,
  published  boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blogs_created_at_idx on public.blogs (created_at desc);
create index if not exists blogs_published_idx  on public.blogs (published);

-- Keep updated_at fresh on edits.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists blogs_set_updated_at on public.blogs;
create trigger blogs_set_updated_at
  before update on public.blogs
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Admin check
--    Only users whose app_metadata has { "role": "admin" } can write.
--    Set it in: Authentication → Users → (user) → app_metadata
--    { "role": "admin" }
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- ---------------------------------------------------------------------------
-- 3. Row Level Security
-- ---------------------------------------------------------------------------
alter table public.blogs enable row level security;

drop policy if exists "Published blogs are public" on public.blogs;
create policy "Published blogs are public"
  on public.blogs for select
  using (published = true);

drop policy if exists "Admins manage blogs" on public.blogs;
create policy "Admins manage blogs"
  on public.blogs for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Cover image storage
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Blog images are public" on storage.objects;
create policy "Blog images are public"
  on storage.objects for select
  using (bucket_id = 'blog-images');

drop policy if exists "Admins upload blog images" on storage.objects;
create policy "Admins upload blog images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog-images' and public.is_admin());

drop policy if exists "Admins update blog images" on storage.objects;
create policy "Admins update blog images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'blog-images' and public.is_admin());

drop policy if exists "Admins delete blog images" on storage.objects;
create policy "Admins delete blog images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog-images' and public.is_admin());
