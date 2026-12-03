# KAFFI Website

React + Vite public website with a Supabase-backed staff/admin portal.

## Development

```bash
npm install
npm run dev
```

## Admin

- `/admin/login` — staff/admin login
- `/admin` — protected admin dashboard

See `ADMIN_SETUP.md` for Storage setup, Edge Function deployment, and testing instructions.

## Environment

Copy `.env.example` to `.env.local` and add the Supabase URL and publishable key. Never place the Supabase service-role key in frontend environment variables.
