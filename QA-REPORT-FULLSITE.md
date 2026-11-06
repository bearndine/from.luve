# From.Luve V7 — QA Report (Offline Staging Build)

Date: 2026-11-06. Source: original From.Luve V5 Studio + V6 Beta Builder, unified navigation and the previous V6 inline edit UX fix, plus V7 full-site features. All shipping files are under the QA full tree; patch ZIP contains changed paths only.

## Test results

- `node --test tests/*.test.cjs`: **18 / 18 pass**, includes V7 config safety, V6 core and V6 DOM safety.
- `python tests/fullsite_browser_offline.py`: **Pass**: admin mock login; original homepage 48 editable text targets; click-to-select; edit in inspector; double-click inline editing; draft preview refresh; Catalog/About/FAQ/Contact/Cart/Product field annotation; cart click interception; add/duplicate/delete additional page section; show Journal link in original header; publish saved data to mock; normalize metadata; unsafe URL rejection; 390px no horizontal overflow; integrated V6 tab and return; **zero uncaught page JS errors**.
- Syntax: `node --check` changed JS: pass.

## QA limitations & Release blockers

- Browser test runs `about:blank` and a same-origin simulation using `srcdoc`, because the managed Chromium sandbox blocks URL navigation. The test stubs Supabase in memory and intercepts no live network requests. Brand assets may not load in offline screenshot tests; shipped assets remain unchanged.
- **Not verified live**: correct Vercel Preview branch/paths, real Supabase RLS and RPC, V5 settings upserts, Storage photo uploads, V6 session sharing, actual shipped product imagery, and checkout integration on a real deployed staging environment.
- Original V5 Publish uses two `settings` upserts and an advisory pre-check, which is not atomic under simultaneous admins. Require controlled staging publish testing before production.
- Intentional limitation: original page native HTML is template-controlled. The canvas edits supported copy/appearance and can add/remove/reorder independent custom sections; it does NOT provide unrestricted HTML DOM editing or rebuilding transaction flows like Elementor.
- Do not deploy Production, merge `main`, or run new migrations until the owner has tested a staging branch and approved.
