Spend Tracker

A simple, private expense tracker that works in the browser and installs on your phone like an app. Track daily spending, see monthly summaries by category, browse your history, and export it as a PDF.

Built as a static site on Vercel with Supabase (Postgres + Auth) for storage. There is no server code to maintain.

Features
Add and delete expenses with an amount, date, category and optional note
Monthly total, category breakdown (with Food grouped into Lunch, Dinner and Snacks) and a six-month chart
History page with month, category and text filters
Download as PDF of the filtered list, with totals and page numbers
Email and password accounts. Each user sees only their own data (Postgres Row Level Security)
Installable as an app on Android, iPhone and desktop (PWA)
Light and dark mode, mobile-first layout, currency switcher (₹ $ € £)
Tech stack
Layer	Choice
Frontend	Plain HTML, CSS and JavaScript (no build step)
Database and auth	Supabase (Postgres, Row Level Security, email and password auth)
Hosting	Vercel (static)
PDF export	Built-in generator, no libraries
Offline shell	Service worker + web app manifest
Project structure
.
├── public/                    # Everything the website serves
│   ├── index.html             # Add & summary page
│   ├── history.html           # History, filters, PDF download
│   ├── auth.js                # Supabase client (bundled), sign-in, data calls
│   ├── config.js              # Supabase URL + anon key (+ optional auto-login)
│   ├── sw.js                  # Service worker
│   ├── manifest.webmanifest   # App name, colors, icons
│   └── *.png                  # App icons
├── supabase/
│   ├── schema.sql             # Table + Row Level Security policies
│   └── import_expenses.sql    # Optional one-time data import (keep private)
├── vercel.json                # Serves the public/ folder
└── README.md
Getting started
1. Supabase
Create a project at supabase.com.
Open SQL Editor > New query, paste supabase/schema.sql, and run it.
Go to Project Settings > API and copy the Project URL and the anon / publishable key. Never use the service_role or secret key in this project.
Go to Authentication > Sign In / Providers > Email:
Turn Allow new users to sign up on.
Turn Confirm email off to avoid Supabase's low email rate limit. To keep confirmation on, add your own SMTP provider under Authentication > SMTP Settings and set Authentication > URL Configuration > Site URL to your deployed address.
2. Configure

Edit public/config.js:

js
window.SUPABASE_URL = "https://YOUR-PROJECT-REF.supabase.co";
window.SUPABASE_ANON_KEY = "YOUR-ANON-OR-PUBLISHABLE-KEY";

// Leave empty so people see the sign-in / create-account screen.
window.APP_EMAIL = "";
window.APP_PASSWORD = "";

The anon key is designed to be public. Row Level Security is what keeps each user's data private.

3. Run locally

Any static server works:

bash
cd public
python3 -m http.server 3000
# open http://localhost:3000
4. Deploy to Vercel
Push this repo to GitHub.
In Vercel choose Add New > Project, import the repo, and set Framework Preset to Other.
Deploy. No environment variables are needed, and vercel.json already serves the public folder.

Every push to the main branch redeploys automatically.

Usage
Sign up from the sign-in screen, or create users yourself in Supabase under Authentication > Users > Add user (tick Auto Confirm User).
Add expenses on the home page. Tap a bar in the six-month chart to jump to that month.
History: filter, then tap Download as PDF. Rupee amounts appear as Rs. because the PDF's built-in font has no ₹ symbol.
Install as an app: Android Chrome menu > Install app; iPhone Safari Share > Add to Home Screen.
Importing existing data (optional)

supabase/import_expenses.sql loads a list of earlier expenses into one user's account. Create the user first, change the email in the file, and run it once in the SQL Editor. Running it twice creates duplicates.

Single-account mode (optional)

If only one person uses the site, set APP_EMAIL and APP_PASSWORD in public/config.js. The app then signs in silently and shows no login screen. Anyone who opens /config.js can read those credentials, so only use this on a private, unshared site.

Security notes
The anon key and project URL in config.js are public by design. Protection comes from Row Level Security in schema.sql.
Do not commit a service_role key, real passwords, or personal data to a public repository.
Keep supabase/import_expenses.sql out of public repos (see .gitignore), and never place data files inside public/, because everything there is served to the internet.
Anyone with sign-up enabled can create an account. Turn Allow new users to sign up off in Supabase if you want to control who gets in.
Troubleshooting
Message	Cause and fix
Supabase is not configured	public/config.js still has placeholders, or the deployed copy is old.
Invalid login credentials	Wrong email or password, or the user is unconfirmed.
Could not find the table 'public.expenses'	Run supabase/schema.sql.
email rate limit exceeded	Turn Confirm email off, or add custom SMTP.
Signups not allowed	Turn Allow new users to sign up on.
Old page still showing after an update	Clear the site's data or reinstall the app, to drop the cached service worker.
License

Add a license of your choice (for example MIT) before making the repository public.
