# OkGhumo · RiverRush Adventures

## What it is
An AI enquiry assistant and owner handoff dashboard for a fictional adventure operator (**RiverRush Adventures**, Rishikesh). It answers customer questions strictly from live operator/activity/slot data, remembers customer preferences across conversations, and escalates requests that need the owner.

## How to run
1. Use Node.js `>=22.22.0`.
2. Run `npm install` and `npm run dev` (or deploy to Vercel with `npm run build` / `dist`).
3. Apply `supabase/schema.sql` and `supabase/seed.sql` in the Supabase SQL Editor.

## Environment variables
Set these in `.env.local` (local) and Vercel **Settings -> Environment Variables** (server-side only, never exposed to `src/`):
- `GEMINI_API_KEY` — Google AI Studio API key
- `GEMINI_MODEL` — Gemini model ID (e.g. `gemini-3-flash-preview`)
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase `service_role` / secret key

## What is "concept"
- Fictional operator, activities, slots, and customer profiles (`aarav`, `meera`, `rohan`) with no real phone numbers or payments.
- **Demo tools** on `/chat` (customer switcher, simulated missed call, and `In`/`Out`/`Auto` office hours override) for demonstrating Saturday rush scenarios.

## What is not built yet
- Real WhatsApp Business / telephony webhook integration (simulated via `/chat` and "Simulate missed call").
- Real payment gateway or confirmed booking lock-in (assistant only notes requests).
- Operator authentication/login on `/dashboard` (open demo view).
