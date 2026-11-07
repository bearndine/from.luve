# From.Luve Creative Studio V6 — safe staging instructions

## IMPORTANT: this is an independently testable V6 foundation, not WordPress or Elementor in full.

V6 adds a visual block editor and a page/blog CMS in parallel with V5. It **does not** migrate the original V5 storefront to a block renderer. V6 pages use `page-v6.html?slug=...`, and the blog index is `journal-v6.html`. Shared V6 header/footer templates affect only these new V6 pages, not the existing V5 storefront.

**Do not merge the V6 beta into `main` or run the new SQL on your production Supabase as a first test.** V5 can proceed to owner approval independently.

## 1. Safety and setup

1. Make a backup of the V5 repository and Supabase data (including schema). Keep a confirmed V4/V5 rollback deployment.
2. Use a new GitHub branch, e.g. `creative-studio-v6-staging`. Copy this ZIP's files into that branch, preserving existing files not included in this patch. Do not delete or overwrite `/fonts`, product assets, or Supabase V5 migrations. The only replaced V5 file is `admin.html`, adding a one-line script for the V6 shortcut. If your `admin.html` has changed, add `<script src="js/v6-entry.js"></script>` after `js/admin.js` instead of replacing it.
3. Create a **separate Supabase staging project** or an isolated clone of the schema and limited test data. The current `js/config.js` in V5 references your production Supabase; for a V6 staging deployment, change its publishable URL/key to the staging project (never put a service_role secret in the browser). Do not overwrite the existing Production config.
4. Ensure staging includes V5's `site_admins` table and appropriate RLS. Create admin users in staging Authentication and insert their UID into staging `site_admins`.
5. In **staging** Supabase SQL Editor, run `supabase/migrations/03_creative_studio_v6.sql` once. The SQL only creates new `studio_v6_*` tables, functions and public read view. It does not modify V5 shop schema or V5 policies.
6. Deploy the new branch to **Vercel Preview**. Open `/studio-v6.html`. Sign in with the staging admin. Create a page, use canvas and inspector, save as draft, publish, and open `/page-v6.html?slug=YOUR-SLUG`.
7. Open `/journal-v6.html` to see published posts. Run negative tests with an anonymous user and a non-admin authenticated user.

## 2. Feature scope in this build

- Page library: page, blog post, V6 header and footer.
- Starter templates: landing, collection, story, journal, blank, header and footer.
- Visual canvas with block selection, double-click inline text editor, inspector properties, responsive device modes (desktop/tablet/mobile), color and spacing controls.
- Blocks: section, columns, heading, text, button, image, product grid, quote, divider and spacer.
- Drag-drop reorder in layer tree; drop into containers to nest. Block duplicate, delete, move up/down.
- Image upload to existing secured `product-images` bucket (staging credentials only), and product widgets reading Supabase products.
- Local draft backup, undo/redo (session), JSON import/export, database draft saving, live publishing, unpublish, revision history and recovery to draft.
- Safe public rendering with text nodes instead of arbitrary HTML or JS; HTTPS/local URL allowlist; normalized design fields and maximum block/depth/size limits.
- Server-side admin authorization via existing `site_admins`, RLS read access, restricted public view without drafts, and atomic RPCs with optimistic version checks.

## 3. How data is isolated

- `studio_v6_pages` stores work-in-progress documents separately from published documents, with distinct draft and live slugs/titles. Saving a draft does **not** change the published page.
- `studio_v6_public_pages` exposes ONLY published documents, never unpublished draft data.
- `studio_v6_revisions` stores the latest 30 publications per page.
- RPC functions check the caller's `auth.uid()` against `public.site_admins`, verify version and input limits, and update records transactionally.
- No V5 settings (`settings.studio_config`), product records, social links or V5 storefront templates are modified by the V6 migrations.

## 4. Known constraints and remaining work

- This is a solid **V6 foundation / beta**, NOT a tested equivalent of the full WordPress + Elementor feature set. The old V5 homepage/catalog/product/cart are not editable with V6's canvas. Full replacement would require migrating their templates and respecting shopping-specific locked widgets.
- Responsive overrides are provided for individual block styles; public viewport is determined on page load. A browser resize does not automatically rerender block inline styles until refresh.
- Public blog/page SEO tags are client-rendered. Search engine social previews and reliable server-side metadata still need a server-side rendering strategy.
- There is no multi-user approval workflow, scheduled publishing, universal reusable pattern storage, menu manager, or plugin ecosystem yet.
- Supabase Storage uploaded files are not automatically removed on page deletion. Avoid uploading private files into the public `product-images` bucket.
- No live Supabase or Vercel credentials were used during development here. Local unit/browser tests with mocked Supabase do **not** replace real staging integration tests.
- Never claim a zero-bug guarantee. Verify features, database policies, access control and rollback before promoting.

For the read-only post-migration audit, see `docs/V6-SECURITY-VERIFY.sql`. Local test evidence is recorded in `docs/V6-QA-REPORT.md`.

## 5. Acceptance checklist

- [ ] Staging admin can create and save page/post, and a second staging admin can view it.
- [ ] A non-admin user cannot SELECT draft pages or execute editing RPCs.
- [ ] Anonymous user can read published pages but not draft JSON or revisions.
- [ ] Editing published page as draft leaves public content unchanged until Publish.
- [ ] Conflicting saves by two admins result in version conflict; neither silently overwrites the other.
- [ ] Publishing creates revision; loading a prior revision requires an explicit new Publish.
- [ ] Unpublishing makes the public URL return a not-found message.
- [ ] Product grids render original visible product images and open correct product detail links.
- [ ] Verify desktop, tablet, and mobile screenshots; checkout/cart of V5 still works independently.
- [ ] Server-side load/SEO and full V5 page builder migration planned before making V6 production default.

## 6. Production rollout after successful staging

Review database changes and create backups. Add separate rollback plan for schema and code. Promote only after explicit owner approval. The V5 Production branch should remain untouched until that point.
