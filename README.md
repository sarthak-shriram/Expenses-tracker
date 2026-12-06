# Spend Tracker (Vercel + Supabase, private per user)

Static site. No server code, no environment variables on Vercel.

## 1. Supabase (5 min)
1. Create a project at supabase.com.
2. SQL Editor > New query > paste `supabase/schema.sql` > Run.
3. Project Settings > API: copy the **Project URL** and the **anon public key**.
4. Open `public/config.js` and paste both values.
5. Authentication > Sign In / Providers > Email is on by default.
   - Optional (easier testing): turn **Confirm email** off.
   - If you keep it on: Authentication > URL Configuration, set **Site URL** to your Vercel URL
     (e.g. https://your-app.vercel.app) so the confirmation link lands on your site.

## 2. Deploy to Vercel
- Put this folder in a GitHub repo and import it in Vercel (Framework preset: **Other**), or run `vercel` in this folder.
- No env vars needed. Done.

## 3. First use
Open the site, create an account, sign in. The empty account shows an
**Import your previous expenses** card: click it once to load your 443 expenses
(from `public/data/seed.json`) into *your* account. Each person who signs up gets
their own empty, private list.

## Files
- `public/index.html`, `public/history.html`  the two pages
- `public/auth.js`  login screen + Supabase calls (replaces the old `/api/expenses`)
- `public/config.js`  your Supabase URL + anon key
- `public/data/seed.json`  one-time import data
- `supabase/schema.sql`  table + Row Level Security
