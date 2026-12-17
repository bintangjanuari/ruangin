-- F1: Projects table & RLS policies for Ruangin
create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0 and char_length(title) <= 120),
  image_url text,
  geometry_json jsonb not null default '{"scale":{"pixelsPerMeter":50},"wallHeight":2.8,"walls":[],"openings":[]}'::jsonb,
  is_public boolean not null default false,
  share_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_idx on public.projects (user_id);
create index if not exists projects_share_token_idx on public.projects (share_token) where share_token is not null;

create or replace function public.set_projects_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
before update on public.projects
for each row
execute function public.set_projects_updated_at();

alter table public.projects enable row level security;

-- Owner can read their own projects; anyone can read explicitly shared public projects
create policy "projects_select_owner_or_public"
on public.projects
for select
to anon, authenticated
using (
  (select auth.uid()) = user_id
  or (is_public = true and share_token is not null)
);

create policy "projects_insert_owner"
on public.projects
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy "projects_update_owner"
on public.projects
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "projects_delete_owner"
on public.projects
for delete
to authenticated
using ((select auth.uid()) = user_id);

