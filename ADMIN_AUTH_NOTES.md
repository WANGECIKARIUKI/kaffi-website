# KAFFI Admin Authentication Checkpoint

## Routes
- `/` — public KAFFI website
- `/admin/login` — staff sign-in
- `/admin` — protected dashboard

## Authentication
- Supabase Auth email/password sign-in.
- Staff access requires a matching `public.staff_profiles` row, `is_active = true`, and role `admin` or `staff`.
- The frontend checks the profile for routing convenience. Supabase RLS remains the actual data-access enforcement layer.
- Admin and staff roles are shown in the dashboard; staff-management navigation is reserved for admin-only functionality.

## Current dashboard checkpoint
The dashboard is a placeholder with Events, Gallery, and (admin-only) Staff feature cards. Those modules are the next build stages.

## Verification limitation
The source files were updated in the working checkpoint. Dependency installation could not complete in this environment because the npm registry request timed out and offline cache was incomplete, so lint/build verification is not yet confirmed. Run `npm ci`, then `npm run lint` and `npm run build` in the project environment before deploying.
