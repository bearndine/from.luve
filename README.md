# From.Luve V9

Static storefront and Admin / Creative Studio for From.Luve. Built with HTML, CSS, vanilla JavaScript, Supabase, and Vercel.

## Start here

- Storefront: `index.html`
- Admin: `admin.html`
- V6 pages and journal: `page-v6.html`, `journal-v6.html`
- Google indexing and SEO setup: `docs/GOOGLE-SEO.md`
- Current V9 enhancement and QA notes: `docs/V9-STUDIO-REVIEW.md`
- Previous UI notes: `docs/V9-UI-ENHANCEMENT.md`
- Admin security setup: `ADMIN-SETUP-V5.md`
- V6 staging setup (only when staging V6 features): `docs/V6-SETUP.md`

Run locally with a static HTTP server, for example `python -m http.server 8000`, then open `http://localhost:8000/`.

## GitHub and Vercel migration

1. Sign in to GitHub as `bearndine`. Create a new feature branch from the repository's current `main` before uploading these files. Do not reuse/force-push a branch authored by another account.
2. Upload this folder's project files to that feature branch. Do not include `.git`, `.agents`, `node_modules`, `.env`, or secrets. Commit the changes while signed in as `bearndine`.
3. Connect the feature branch to a Vercel Preview deployment. Review the preview on desktop and mobile before any merge or Production deployment.
4. Preserve the existing Vercel environment variables and Supabase Production project. This UI update does not call for resetting, seeding, or migrating the Production database. Do not run `supabase/seed.sql`, `supabase/schema.sql`, or any migration against Production as part of this upload.
5. If a separate V6 staging Supabase project needs initial setup, read `docs/V6-SETUP.md` and run only the documented V6 migration against that staging project. Never put a Supabase `service_role` key in frontend code.
6. Before release, verify catalog, products, cart, WhatsApp checkout, public pages, and Admin in the correct staging environment. Keep a recoverable database backup and the previous Vercel deployment for rollback.
7. Merge through a reviewed Pull Request only after the repository owner approves the Preview. Do not force-push to `main`.

## Brand assets and data

Use the original From.Luve logo, `assets/hero.gif`, BubbleGum and Workear fonts, authentic product images, and official brand palette. The hero GIF and protected assets must remain unchanged. Do not delete or replace existing Supabase products, settings, admin users, or Storage objects as a cleanup step.

## Included project areas

- `assets/`, `fonts/`: original brand and product assets
- `css/`, `js/`: storefront, Admin, and Studio; Motion.js adds a subtle floating hero, pointer tilt, and hover feedback on public pages
- `supabase/`: existing setup SQL and migrations; do not run against Production without a reviewed migration plan
- `tests/`: automated checks
- `docs/`: review notes and staging/security guides


