# From.Luve V6 — local QA report

**Date:** 2026-11-06. Tested in-browser against simulated Supabase, not the user's production service. The managed Chromium environment blocked ordinary network navigation, so the Playwright harness injected the app HTML and scripts into an isolated `about:blank` browser page.

## Passed

- 12 Node core/DOM unit tests: schema normalization, safe links, nesting/block caps, duplication, reorder, responsive overrides, inert HTML rendering, product links.
- Simulated admin login; create page, visual edit, save draft, publish.
- Save a later draft without publishing: public page still serves the older published document.
- Published journal post appears in the journal index.
- Revision history interface loads.
- HTML injection stays inert text, never executable markup.
- Mobile library and editor render at 390 px without horizontal overflow.
- Non-admin identity fails the admin gate.
- No uncaught JavaScript exceptions in the simulated browser test.

## Not yet verified

- Migration SQL executed on a real staging Supabase database, actual PostgreSQL RLS and RPC privileges.
- Image upload via real Storage, multi-user write conflict on live Supabase.
- Actual Vercel Preview deployment, and real checkout / cart regression on V5.
- Full WordPress/Elementor equivalence: this release implements a block builder foundation, not their entire ecosystem.

**Release gate:** Staging only. Do not merge to Production until real service integration and security tests pass and owner approves.
