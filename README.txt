SPEND TRACKER on Vercel (Postgres database, your expenses included)

1. Put this folder in a GitHub repo (or run `vercel` from this folder with the Vercel CLI).
2. In Vercel: Add New > Project > import the repo. Framework preset: Other. Deploy.
3. In your Vercel project: Storage > Create/Connect a Postgres database (Neon).
   This automatically adds the DATABASE_URL environment variable.
4. Redeploy (Deployments > ... > Redeploy). Open your site.
   On first load your 443 expenses are loaded into the empty database, once.

Environment variables
- DATABASE_URL  (added automatically by the Neon/Postgres integration; POSTGRES_URL also works)
- SPEND_PIN     (optional) Set it in Project > Settings > Environment Variables if the site is public.
                The app asks for the PIN once per browser session.

Files
- public/index.html, public/history.html   the two pages
- api/expenses.js                           saves/loads expenses in Postgres
- data/seed.json                            your previous expenses (loaded once)
