# VarsityOffer: program directory (v1)

Searchable NCAA D1/D2 program directory. Men's soccer first, 25 programs, hand-collected from official athletics pages on 2026-11-30.

Stack (per the Build Plan): Next.js on Vercel, Supabase (Postgres).

## Run it locally (no accounts needed)

```bash
npm install
npm run dev        # http://localhost:3000
```

With no Supabase keys set, the app reads the bundled seed in `src/data/seed.json`.

## Connect Supabase

1. Create a free Supabase project.
2. In the SQL editor, run `supabase/migrations/0001_coach_database.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key.
4. `npm run dev`. The app now reads from Supabase.

After editing `src/data/seed.json`, regenerate the seed with `node scripts/build-seed.mjs`.

## Data rules (enforced in code and schema)

- Official athletics, conference and school news pages only. No aggregator or competitor data.
- Institutional emails only. The database rejects common personal domains (Gmail, Yahoo, etc.).
- Volunteer and support staff are left out.
- Every program has `last_checked` and `verified_by` (machine or human). The freshness badge reads Fresh (30 days or less), Check soon (31 to 90), Stale (over 90).
- Records are never deleted; programs and coaches are marked inactive.
- Row level security: public read, writes only with the service role.
- No athlete or family data lives in these tables.

## Not built yet

Automated collection (blocked on a legal review of site terms), rosters (needs a privacy review), basketball and football, accounts, outreach, payments, NIL hub.

## Layout

- `src/app/page.tsx`: search and filter directory
- `src/app/programs/[id]/page.tsx`: program detail (staff, how to reach, staff changes)
- `src/lib/data.ts`: data layer (Supabase or seed fallback)
- `supabase/`: schema and generated seed

## Deploys

Every push to `main` deploys to production on Vercel (varsityoffer.vercel.app). The site is behind Vercel sign-in.
