-- Proyecto exclusivo del regalo. Una única fila separa el autor de la invitación.
create table public.estrellas_2027 (
  id integer primary key default 1 check (id=1),
  owner_id uuid unique references auth.users(id) on delete restrict,
  activation uuid unique default gen_random_uuid(),
  invitation uuid not null unique default gen_random_uuid(),
  revision integer not null default 0,
  story jsonb not null default '{"chapters":[],"song":"","phone":"","message":""}'::jsonb,
  constraint claimed_once check ((owner_id is null) = (activation is not null)),
  constraint short_story check (jsonb_typeof(story)='object' and octet_length(story::text)<1500000)
);
alter table public.estrellas_2027 enable row level security;
revoke all on public.estrellas_2027 from public, anon, authenticated;
grant select, update(story,revision) on public.estrellas_2027 to authenticated;
grant select, update on public.estrellas_2027 to service_role;
create policy autor_lee on public.estrellas_2027 for select to authenticated
  using ((select auth.uid())=owner_id);
create policy autor_edita on public.estrellas_2027 for update to authenticated
  using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
insert into public.estrellas_2027(id) values (1);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values ('estrellas-2027','estrellas-2027',false,8388608,array['image/jpeg','image/webp','image/png']);
create policy estrellas_sube on storage.objects for insert to authenticated
  with check (bucket_id='estrellas-2027' and exists
    (select 1 from public.estrellas_2027 where owner_id=(select auth.uid())));
create policy estrellas_lee on storage.objects for select to authenticated
  using (bucket_id='estrellas-2027' and exists
    (select 1 from public.estrellas_2027 where owner_id=(select auth.uid())));
create policy estrellas_borra on storage.objects for delete to authenticated
  using (bucket_id='estrellas-2027' and exists
    (select 1 from public.estrellas_2027 where owner_id=(select auth.uid())));
