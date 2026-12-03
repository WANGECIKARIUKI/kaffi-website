-- Review this against existing Supabase Storage policies before applying.
-- Creates a private bucket for KAFFI gallery files.
insert into storage.buckets (id, name, public)
values ('kaffi-gallery', 'kaffi-gallery', false)
on conflict (id) do nothing;

-- Public can read only photos marked published in albums marked published.
create policy "Public read published KAFFI gallery images"
on storage.objects for select
to anon, authenticated
using (
  bucket_id = 'kaffi-gallery'
  and exists (
    select 1
    from public.gallery_photos p
    join public.gallery_albums a on a.id = p.album_id
    where p.storage_path = storage.objects.name
      and p.is_published = true
      and a.status = 'published'
  )
);

-- Active staff may upload files to this bucket.
create policy "Active KAFFI staff upload gallery images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'kaffi-gallery'
  and public.is_active_staff()
);

-- Active staff can view unpublished files while working in the admin.
create policy "Active KAFFI staff view gallery images"
on storage.objects for select
to authenticated
using (
  bucket_id = 'kaffi-gallery'
  and public.is_active_staff()
);

-- Only administrators may remove gallery storage files.
create policy "KAFFI admins delete gallery images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'kaffi-gallery'
  and public.is_admin()
);
