-- Daniel Hughes Tattoos visual homepage editor.
-- Isolated from INKSIGHTS CMS and enquiry data. Apply only after reviewing the editor PR.
create table if not exists public.tattoo_site_pages (
  slug text primary key check (slug in ('home')),
  draft_html text not null default '',
  draft_css text not null default '',
  published_html text,
  published_css text,
  updated_by uuid references auth.users(id) on delete set null,
  published_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.tattoo_site_pages enable row level security;
revoke all on public.tattoo_site_pages from public, anon, authenticated;
grant select on public.tattoo_site_pages to anon, authenticated;
grant insert, update, delete on public.tattoo_site_pages to authenticated;

create policy "Public reads published tattoo homepage"
  on public.tattoo_site_pages for select to anon, authenticated
  using (slug = 'home' and published_html is not null);

-- The existing Dan Hughes account is the sole editor. No other authenticated
-- user can read drafts, create content, edit, publish or delete this record.
create policy "Owner reads all tattoo page versions"
  on public.tattoo_site_pages for select to authenticated
  using (auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid);

create policy "Owner creates tattoo page drafts"
  on public.tattoo_site_pages for insert to authenticated
  with check (auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid
    and updated_by = auth.uid());

create policy "Owner updates tattoo page drafts"
  on public.tattoo_site_pages for update to authenticated
  using (auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid)
  with check (auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid
    and updated_by = auth.uid());

create policy "Owner deletes tattoo page drafts"
  on public.tattoo_site_pages for delete to authenticated
  using (auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tattoo-site-media', 'tattoo-site-media', true, 10485760,
        array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy "Public reads tattoo site media"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'tattoo-site-media');

create policy "Owner uploads tattoo site media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'tattoo-site-media'
    and auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid);

create policy "Owner updates tattoo site media"
  on storage.objects for update to authenticated
  using (bucket_id = 'tattoo-site-media'
    and auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid)
  with check (bucket_id = 'tattoo-site-media'
    and auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid);

create policy "Owner deletes tattoo site media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'tattoo-site-media'
    and auth.uid() = '3da0b9cd-1dee-4c46-99ae-ff43b2087605'::uuid);
