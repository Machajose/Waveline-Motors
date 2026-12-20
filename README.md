# Waveline Motors

Automotive media and marketplace site for Kenya.

**Stack:** React 19, Vite, Tailwind v4, React Router, Framer Motion, Supabase (Postgres, Auth, Storage, Edge Functions), Vercel.

## Run locally
```
npm install
cp .env.example .env   # then fill in the two values
npm run dev
```
Only the public anon key goes in `.env`. Never put the service_role key in the frontend.

## Environment
- Vercel / `.env`: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (redeploy after changing them).
- Supabase function secrets: `GROQ_API_KEY` (chat), `GOOGLE_SCRIPT_URL`, `GOOGLE_SCRIPT_TOKEN` (contact).
- GitHub Actions secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (keep-alive workflow that stops the free project pausing).

## Layout
- `src/pages` public pages, `src/pages/admin` admin screens (login at `/admin/login`)
- `src/lib/queries` all Supabase calls
- `supabase/functions` Edge Functions: `chat`, `contact`
- `supabase/migrations` SQL, run in order in the Supabase SQL Editor

## Admin
Vehicles, evolution timelines, articles, brands, and Terms and Conditions are all managed from `/admin`.

## Deploy functions
```
supabase functions deploy chat
supabase functions deploy contact
```

## Back up the database schema
```
supabase db dump --schema public -f supabase/schema.sql
```
Commit the result so the project can be rebuilt if it is ever lost.
