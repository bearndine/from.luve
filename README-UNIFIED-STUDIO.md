# From.Luve — Unified Admin Studio Bridge (V6 beta)

This is a small **overlay patch**, NOT a complete website. Apply to the V6 GitHub branch, leaving `main` and Production untouched.

## Files to overwrite/add (preserve repo paths)

- `admin.html` — adds a scoped stylesheet, retains all V5 admin scripts.
- `js/v6-entry.js` — replaces legacy `V6 Builder (Beta)` shortcut with one `Studio` navigation tab, and adds `Original website` / `Visual Page Builder` choices INSIDE existing V5 Creative Studio.
- `css/v6-unified-admin.css` — new, responsive Studio mode switcher.
- `js/v6-admin.js` — swaps confusing `V5 Admin` labels for `Admin Studio`, and adds Admin link in the editor.

Do **not** replace `js/config.js`, alter the original storefront HTML/CSS/assets, or execute new SQL. This patch performs no Supabase migration.

## Usage

1. Deploy on the V6 branch using Vercel Preview.
2. Go to `admin.html`, log in with your existing admin account.
3. Click **Studio** tab.
4. **Original website** (active) manages homepage/layout/design/footer and live-preview via V5 controls; **Visual Page Builder** opens the V6 canvas for new pages/blog posts.
5. In Page Builder, use **Admin Studio** to return. The Supabase browser session should be reused when both pages use the same origin and same Supabase URL/key.

## Current scope & safety

- The V6 builder does **not yet directly edit** the original `index.html`, `catalog.html`, product/cart/checkout pages through its canvas. Those original pages still use V5 Studio controls in the same Admin.
- V6 pages and posts still use `studio_v6_*` storage and URLs (`page-v6.html`, `journal-v6.html`); they are not automatically attached to original website navigation.
- This is a navigation/UI integration only, not a database merger or a full-site visual editor.
- Test against Supabase staging and Vercel Preview. Do NOT deploy to `main`, change Production database, or publish V5 site changes without explicit owner approval.
- V5 Studio's Publish button changes its connected Supabase site's shared appearance, including the staging project if it is configured for staging. Always confirm `js/config.js` points to staging for the Preview branch.

## QA quick check

- `admin.html` login succeeds and `Studio` tab is shown.
- Inside Studio, the two editing tools are clearly labelled; original website preview still loads.
- Click `Visual Page Builder`, check existing session reused, and editor/library loads.
- Click `Admin Studio` to return to V5 original site editor.
- Products, Categories, FAQ, Settings and V5 storefront work as before.
- Mobile 390 px: mode choices stack, no horizontal overflow.
