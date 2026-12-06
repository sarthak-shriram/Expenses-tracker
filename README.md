#Spend Tracker

A personal expense tracker you can install on your phone as an app. Static site on Vercel, data in Supabase (Postgres). No server code and no environment variables on Vercel.

Add & summary page: monthly total, category breakdown, six-month chart, add and delete expenses.
History page: filter by month, category or note, and download a CSV.
Data is stored per user with Row Level Security, so one account can never read another's expenses.
