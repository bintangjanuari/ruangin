-- F2: Supabase Storage bucket & RLS policies for floor plan images
insert into storage.buckets (id, name, public)
values ('floor-plans', 'floor-plans', true)
on conflict (id) do nothing;

-- Users can manage files only inside their own {user_id}/ folder
create policy "floor_plans_select_own"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'floor-plans'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "floor_plans_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'floor-plans'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "floor_plans_update_own"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'floor-plans'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'floor-plans'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "floor_plans_delete_own"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'floor-plans'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

