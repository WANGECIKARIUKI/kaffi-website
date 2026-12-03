# KAFFI Admin Portal Setup & Test Notes

## Routes
- `/admin/login` — staff sign-in
- `/admin` — protected dashboard

## Environment
Copy `.env.example` to `.env.local` and fill the Supabase URL and publishable key. Set `VITE_KAFFI_GALLERY_BUCKET` to the bucket name below.

## Gallery Storage
The admin gallery expects a private bucket named `kaffi-gallery` (or the value in `VITE_KAFFI_GALLERY_BUCKET`). Create the bucket in Supabase Storage before testing uploads.

The SQL file `supabase/gallery-storage-policies.sql` contains suggested policies. Review them against your existing policies before applying; do not blindly duplicate policies.

## Staff invitations
The staff invitation screen uses a Supabase Edge Function named `invite-staff`. It must be deployed before invitations work. Deploy with the Supabase CLI from the project root:


```sh
supabase functions deploy invite-staff
```

The function uses Supabase's built-in `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` environment variables. The service-role key is used only in the server-side Edge Function and must never be added to `.env.local`, frontend code, or a ZIP intended for public sharing.

The function checks the caller's active admin profile before sending an invite and creating/updating the staff profile.

## Roles
- Admin: manage events, albums/photos, staff, publication, and access.
- Staff: create events and albums/photos as drafts; cannot publish, delete admin-managed records, or manage staff.

## Test checklist
1. Sign in as the existing KAFFI admin.
2. Confirm dashboard counts and navigation.
3. Create an event draft; edit it; publish it; confirm it appears publicly; unpublish it; delete a test event.
4. Create a gallery album draft; upload a test image after consent review; inspect preview; publish the album/photo; confirm public display; unpublish; delete test records.
5. Deploy the `invite-staff` Edge Function; invite a test staff email; accept the invite; sign in as staff.
6. Confirm staff can create drafts but cannot publish or access Staff management.
7. Confirm admin can change role/active state and that self-removal and removal/demotion of the last active admin are blocked in the UI.
8. Check mobile layout and direct URL access to `/admin/login` and `/admin`.

## Verification status for this working checkpoint
- ESLint passed.
- Production build could not be verified because the supplied archive's `node_modules` lacks the Rolldown native optional binding. An install attempt timed out in this environment. This is an environment/dependency issue, not a verified application build failure.
- Supabase Storage bucket and policies, Edge Function deployment, and real end-to-end CRUD remain to be tested in the KAFFI Supabase project.
