# From.Luve — V7 Full-Site Studio (Staging)

**Drop-in overlay patch** for the existing From.Luve V6 GitHub branch. The patch includes the earlier unified Admin Studio navigation and the V6 canvas Edit/Duplicate/Delete UX fix. It does NOT include `js/config.js` credentials, replace original brand assets or require new Supabase SQL. It must be tested on a staging Supabase project and a Vercel Preview deployment before any release.

## What is new

- **One Admin → Studio → Visual Site**, with a three-panel original-site editor (site navigation / live canvas / contextual inspector). **Pages & Journal** opens the V6 editor inside a second tab of the SAME Admin Studio (no separate dashboard navigation). V6 Save Draft/Publish remain inside its embedded workspace.
- Edit configured text by clicking a heading, paragraph, button label or shared header/footer in the *actual original storefront preview*. Double-click text to edit inline (Ctrl/Cmd+Enter to apply, Escape to cancel, blur to apply).
- Original **Home, Shop, Product detail, Cart, About, FAQ, Contact** can be selected using the page dropdown. The original V5 settings/content and product logic are still used for publication, not a duplicate website.
- Responsive **Desktop/Mobile** canvas with accurate 1200px/390px iframe viewports, quick appearance controls and full V5 typography/colors/layout inspector.
- V5 homepage native sections: show/hide/reorder and add custom content through Sections. **Other original pages** can add, edit, duplicate, move, hide, and delete custom text/photo/CTA sections that append below their page's original core content. Maximum 12 additional sections per page; changes are stored in existing `settings.studio_config` after Publish.
- **Header/footer navigation integration**: Admin → Studio → Header & footer → Extra navigation links can add the V6 Journal (`journal-v6.html`) or any already published V6 page (`page-v6.html?slug=...`). Navigation targets are validated to internal URLs only.
- Original **Products** admin is still the right place for products, prices, inventory, photography. The V6 **Pages & Journal** canvas for new pages and blog posts is embedded as a tab in the same Admin Studio, with a return-to-Visual-Site action.
- The previous normalizer bug that lost custom homepage section details is fixed. Drafts, local backup, history, preview and the original V5 Publish flow remain intact.
- The editor preview intercepts clicks/submissions so testing the canvas does not add to cart, navigate away or trigger WhatsApp checkout. Public storefront visits never activate editor controls.
- **V6 inline text editor** double-click and visible Duplicate/Delete controls included (same code as previously provided UX patch).

## Install, without breaking V5

1. **Backup your existing V6 branch.** In GitHub, verify the branch is not `main` and `js/config.js` points to your dedicated **staging** Supabase URL and its publishable key. Do not paste the Production URL or a service-role/secret key.
2. Extract this ZIP and copy every included file to its identical path in the repository root, replacing those paths. **Do NOT delete other repo files.** `js/config.js` is deliberately not in this ZIP, so your working staging connection stays unchanged.
3. Commit to the V6 branch. In Vercel, open **Preview** deployment → `admin.html` → login → **Studio** → **Visual Site**, or switch to **Pages & Journal** without leaving Admin. If the old UI is cached, hard refresh using Ctrl+Shift+R.
4. Try selecting a homepage headline, editing inline, changing colors, switching to About, adding a custom section, and adding Journal under Header & footer. Use Publish *on staging only*, then open `index.html`, `about.html` and `journal-v6.html` in a fresh private window to verify live staging output.
5. Test Products, Cart and WhatsApp checkout behavior in staging separately. Check mobile at 390px. Do not merge `main` or connect Production until owner approval and real staging QA are complete.

## Technical boundaries

- There is **no new SQL migration**; V5 schema and `settings.studio_config` are reused, while V6 page/post tables remain as set up by your existing `03_creative_studio_v6.sql` migration.
- This is a **template-aware full-site editor**, not a complete Elementor clone. You can visually edit built-in storefront text/appearance and append custom sections across all original pages. You cannot arbitrarily drag/rebuild the checkout/payment/cart engine, edit product inventory inside canvas, reorder every locked template node, upload any executable HTML/JS, or change the official logo/GIF and original product photos through the canvas. Product data is managed via Products. New standalone free-form pages/posts use the V6 Page Builder.
- Switching from the embedded V6 builder can discard unsaved in-memory edits; click its Save Draft first. Existing V5 Publish still uses a non-atomic read/compare + two-row settings upsert. Multi-admin simultaneous publication remains a known race risk and should be serialized by the team until an atomic Postgres RPC is built and verified. To prevent accidental live changes, staging `js/config.js` must be confirmed before Publish.
- The production site is not deployed or modified by this artifact. All QA is offline with mocked Supabase and browser `about:blank`/`srcdoc`, not a real Vercel deployment or Supabase RLS verification.

## Tests

Run from the *repository root*:

```
node --test tests/*.test.cjs
python tests/fullsite_browser_offline.py
```

The browser test requires `playwright` for Python and Chromium available at `/usr/bin/chromium` (adjust that executable path if needed). It creates screenshots in `/mnt/data` in the authoring environment. It uses a simulated same-origin browser context because automated navigation is blocked by the QA sandbox policy; this test fixture does not alter the shipping JavaScript or Supabase connection.

### Offline QA results

- 6 / 6 V7 config normalization + URL safety tests pass.
- Existing V6 core suite: 8 / 8 pass; DOM renderer suite: 4 / 4 pass. **Combined: 18 / 18.**
- Offline Chromium integration: admin login fixture; original homepage 48 editable text targets; select and edit via Inspector; inline double-click; preview draft refresh; protect Add to Bag; Catalog/About/FAQ/Contact/Cart/Product annotations; create/duplicate/delete page sections; V6 Journal header navigation; publish to mocked settings; malicious URLs sanitized; 390px no overflow; integrated V6 Pages & Journal tab and return-to-Admin interaction; zero uncaught page JS errors. Browser navigation and images are mocked; real Supabase, Vercel and RLS remain untested release gates.
