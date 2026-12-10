# Healthy Nation — Fresh Build

A clean, fresh React + TypeScript + Vite application for the Healthy Nation public website and authenticated staff/admin workspace.

## Current scope
- Public website: home, menu, approach, membership, visit.
- Separate `/staff` and `/admin` authentication entry points.
- Supabase client setup and initial PostgreSQL schema/RLS migration.
- Initial staff/admin read-only workspace views.
- No fake order submission, wallet deduction or payment completion is implemented.

## Run locally
1. Install Node.js 20 LTS or later.
2. Copy `.env.example` to `.env.local`.
3. `npm install`
4. `npm run dev`

Without Supabase credentials, public pages work and protected routes show a backend setup notice.

## Supabase setup
1. Create a Supabase project.
2. Put project URL and anon key in `.env.local`.
3. Run `supabase/migrations/001_initial_schema.sql` in Supabase SQL Editor.
4. Create the first auth user through Supabase Auth.
5. Assign the first administrator role using the one-time SQL statement in `supabase/SETUP.md`.
6. Create staff/admin profiles only after confirming the user IDs.

Never put a service-role key in frontend environment variables.

## Important before live use
- The menu and plan values in `src/App.tsx` are design starter content only. Confirm all actual product names, prices, ingredients and macros with the café.
- Replace `/public/images/*.jpg` placeholders with original, licensed, café-owned photographs. No remote image scraping is included.
- Configure tax rules with an accountant; do not assume a tax rate.
- Complete the secure transactional RPCs for order creation, subscription activation and refunds before enabling wallet redemption. The current POS deliberately does not write financial transactions.
- Add verified café address, phone, opening hours and map place URL.
- Configure role-aware route guards and test RLS with separate staff/admin accounts before production.

## Routes
- `/` public homepage
- `/menu`
- `/approach`
- `/plans`
- `/visit`
- `/staff`
- `/admin`
