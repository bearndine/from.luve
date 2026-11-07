# From.Luve V9

Static storefront and Admin / Creative Studio for From.Luve. Built with HTML, CSS, vanilla JavaScript, Supabase, and Vercel.

## Start here

- Storefront: `index.html`
- Admin: `admin.html`
- V6 pages and journal: `page-v6.html`, `journal-v6.html`
- Current V9 enhancement and QA notes: `docs/V9-STUDIO-REVIEW.md`
- Previous UI notes: `docs/V9-UI-ENHANCEMENT.md`
- Admin security setup: `ADMIN-SETUP-V5.md`
- V6 staging setup (only when staging V6 features): `docs/V6-SETUP.md`

Run locally with a static HTTP server, for example `python -m http.server 8000`, then open `http://localhost:8000/`.

## Brand assets and data

Use the original From.Luve logo, `assets/hero.gif`, BubbleGum and Workear fonts, authentic product images, and official brand palette. The hero GIF and protected assets must remain unchanged. Do not delete or replace existing Supabase products, settings, admin users, or Storage objects as a cleanup step.

## Included project areas

- `assets/`, `fonts/`: original brand and product assets
- `css/`, `js/`: storefront, Admin, and Studio
- `supabase/`: existing setup SQL and migrations; do not run against Production without a reviewed migration plan
- `tests/`: automated checks
- `docs/`: review notes and staging/security guides
