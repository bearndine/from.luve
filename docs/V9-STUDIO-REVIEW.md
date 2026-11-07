# V9 review fixes and Creative Studio core

Date: 7 November 2026 (Asia/Jakarta)
Branch: `enhance/luve-v9-fluid-ui`
Before this revision: `397c4e9`.

## Storefront corrections

1. Desktop logo: fixed the grid item's intrinsic-height overflow. The original transparent logo file is centered inside a bounded header area.
2. Mobile logo: original image capped at 108 CSS px instead of the previous expanded 136px default.
3. Hero: rounded all four benefit-strip corners, reduced mobile strip height/padding and sticker size, moved the yellow decoration inside a safe boundary above the image. Original 38-frame GIF file unchanged.
4. Featured mini cards: predictable text/price/action grid, consistent insets, compact right-aligned add control.
5. Native selects: clear SVG chevron and reserved space; native accessibility/keyboard behavior retained.
6. Catalog: controlled title row, consistent internal padding and price/button gaps.
7. Search: compact anchored popover; opening it no longer shifts the page.
8. Apostrophe: normalize typographic apostrophes to the straight apostrophe supported by brand typography; Contact reads “Let's keep in touch.”
9. Mobile menu: correct open/close icon and label, compact navigation, rounded dropdown, active link surface, Escape/outside close, mutually exclusive menu/search. A regression also covers clicks landing on the SVG icon itself.

## Available now

- Six primary destinations: Overview, Studio, Products, Content, Media Library, Settings.
- Studio: click once to select text and show Edit/Reset toolbar; second click, Enter, toolbar Edit, or double-click opens inline editing. Esc cancels. Original inspector remains available.
- Undo/redo for browser Studio draft snapshots; Ctrl+Z/Ctrl+Shift+Z outside native text inputs, keyboard access from the canvas, and visible buttons.
- Section navigator and direct canvas drag handles. A visible target picker appears during canvas dragging so sections far apart remain reachable. Existing up/down buttons remain an alternative.
- Add-section presets: Story, Editorial photo/text, CTA, and linked featured/category sections on Home. Duplicate/remove/undo; original sections are removed by hiding, while custom sections can be deleted. Linked built-in copies reuse the same content source.
- Per-section desktop/mobile spacing (Compact/Comfortable/Spacious), approved palette backgrounds, device visibility. Sanitized by the shared Studio config contract.
- Editorial image selection: Replace, alt text, fit and crop-focus controls. Display crop is non-destructive; full source file remains unchanged. Product image selection routes to Products; logo and hero are protected.
- Canvas focus mode, clean view-only preview, desktop/mobile preview, Ctrl+K command search.
- Draft state explicitly says saved on this browser/not live; local-save errors and offline state are shown. Cross-tab changes produce a warning instead of silently replacing the open draft.
- Publish confirmation lists changed fields; review screen shows differences; existing revisions/restore and remote-publication conflict check are preserved and tested.
- Media Library lists/deduplicates referenced image URLs and indicates where they are used. Search by name/reference; protected Logo/GIF/fonts are shown. Editorial uploads remain in the existing validated upload flow.
- Products: 20-item pagination, confirmed quick price edits, selected-record bulk hide/stock actions, new products hidden by default, duplicate-as-hidden draft, product preview, missing-photo indicator.
- Content provides direct access to Pages & Journal, existing page copy, shared brand story, FAQ, Categories and SEO; original managers and V6 builder remain connected.
- Photo removal/product deletion no longer automatically deletes Storage objects, because duplicates and historical drafts can share those files. There is no destructive Storage cleanup action in this UI.

## Explicitly still separate work

The attachment defines a phased roadmap. This revision implements the core editing experience and preserves existing commerce/content features. It does not claim every recommendation is finished:

- A shareable private preview link and cross-device draft storage need server-backed draft access. Current storefront previews use the local browser draft and are not shareable private links.
- Scheduled publishing needs a trusted scheduler, server validation and permissions; none was provisioned.
- An immutable audit log, granular new roles and fully atomic multi-admin compare-and-publish require database/RPC work. Existing administrator allowlist/RLS and conflict warning remain in place; the settings read-before-write check is not an atomic lock.
- Stock is currently an in-stock boolean, so numeric low-stock warnings are not fabricated.
- A full Storage inventory with folder/search/hash-based duplicate detection, general media deletion and compression workflow is not added. The library lists known references. Existing product-image compression is retained.
- The full Hero/FAQ/Gallery/Newsletter/Testimonial preset library and reusable-component management remain later work. Current presets are listed above; no nonfunctional newsletter form is introduced.
- FAQ retains its current manager and move buttons; Pages & Journal retain the existing V6 block editor, drafts, revisions and SEO, not a newly built rich-text publishing platform.
- Product drafts here mean hidden new/duplicate products. Changes to already visible product records still update live data after the relevant save/confirmation; there is no separate staged version of each published product.

## Validation and limits

- 21 Node tests cover old Studio/V6 behavior and new style/metadata normalization, approved colors, source references and rejection of invalid identifiers/style values.
- Browser regression reproduces the specific logo, search-shift, mobile menu and apostrophe defects; these now pass.
- Storefront checks: 320/375/390/768/1440px, actual brand fonts, no overflow, search/category/sort, variants/quantity, cart persistence/counters/note/removal, WhatsApp URL, FAQ and all public brand-story routes.
- Studio browser tests cover toolbar/Enter/Esc, undo/redo, navigator and actual mouse canvas drag, separate device spacing, section library/duplicate/removal/undo, clean preview/focus, Ctrl+K, protected media, pagination/duplicate/quick price/bulk action, V6 navigation, explicit publish, revision restore and conflict rejection.
- Screenshot review covers the nine reported storefront areas plus desktop/mobile Studio.

All browser requests to Supabase/Storage were aborted or replaced with local mock data. No real Production product/settings writes, uploads, migrations, role changes or checkout messages were performed. Test screenshots use fixture/fallback prices. A real staging pass is still required before Production release.

## Running regressions

Run Node unit tests with:

`node --test tests/fullsite.test.cjs tests/studio-layout.test.cjs tests/v6-core.test.cjs tests/v6-dom.test.cjs`

Browser scripts: `tests/storefront-review.browser.cjs` and `tests/studio-experience.browser.cjs`. They require Playwright/Chromium in your QA environment. Optional environment variables: `LUVE_PLAYWRIGHT_MODULE` (module directory), `LUVE_BROWSER_EXECUTABLE`, `LUVE_QA_OUTPUT`. All external network routes are blocked or mocked by the scripts. They never connect to real Supabase.

## Backup/release/rollback

Source backup before these changes: `from-luve-before-studio-review.zip` (`397c4e9`). Original baseline backup is also retained. No database rollback is needed for this local code work because no live data was changed.

Review the feature branch and Vercel Preview before merging. Use an isolated staging Supabase project for actual write/upload/publish tests. Before Production release, take a database backup and retain a known-good Vercel deployment. To roll back a later merged release, revert this revision via a new commit/PR and redeploy the known-good version. Never reset/delete Production tables or force-push main.
