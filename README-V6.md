# From.Luve Creative Studio V6 Builder Foundation

This patch adds a separately gated visual page + blog builder on top of V5.

**Start here (Bahasa Indonesia):** `PANDUAN-SEBAS-V6.md`. Detailed security and staging guide: `docs/V6-SETUP.md`.

Copy this package into a **new GitHub branch**, not `main`. Deploy to Vercel Preview connected to a **staging Supabase project**. SQL: `supabase/migrations/03_creative_studio_v6.sql`.

- Admin editor: `studio-v6.html`.
- Public published pages: `page-v6.html?slug=my-page`.
- Blog index: `journal-v6.html`.
- `admin.html` includes a shortcut to the new editor; if your original admin page has later edits, manually insert the single `<script src="js/v6-entry.js"></script>` tag instead.
- No V5 source JS, storefront CSS, brand images, hero GIF or fonts were replaced in this package.
- The original checkout continues to run through V5. V6 does not silently take over the storefront.

There are no third-party editor/framework dependencies; it uses native browser drag-and-drop and the same Supabase JavaScript SDK as V5. See docs for limitations, security and testing.
