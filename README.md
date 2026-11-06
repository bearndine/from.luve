# From.Luve Editorial V5 + Creative Studio

## What's new

The V4 admin was visually the old dashboard with a few extra tabs. V5 replaces its design editing workflow with an editorial **Creative Studio**, without discarding the existing Products, Categories, FAQ and Social/WhatsApp management. There is **no custom-domain editor**.

- 95 editable text labels and content fields across the website.
- 22+ controls for colors, typography, logo size, layout width, margins, spacing, shadows, card and button radius.
- Reorder, hide and add homepage sections (text, image + text, and CTA blocks).
- Choose original product images for featured, categories and stories; upload optional editorial photos through existing Supabase Storage.
- Edit navigation, footer, checkout language, WhatsApp copy, search labels and SEO titles.
- Draft autosave on this browser, desktop/mobile preview, explicit Publish, seven revisions, reset to original brand, import/export JSON.
- Original official logo, hero GIF and bracelet pictures remain included and unchanged. The font family configuration is retained, but original font binaries must be kept from your existing source project.

## Start

1. Make a backup of current live V4 source and Supabase database.
2. See **ADMIN-SETUP-V5.md**. The secured admin requires a one-time Supabase administrator allowlist setup; existing Supabase URLs and publishable key are reused from the supplied ZIP.
3. Test locally through an HTTP server (`python -m http.server 8000`) and open `http://localhost:8000/index.html`, or deploy to Vercel Preview.
4. Open `admin.html`, sign in with the enrolled admin account, and open Creative Studio. Test editing an unpublished draft, previewing, publishing, restoring a past version, and verifying that public website pages display it.
5. Check the whole customer flow on a mobile screen, including filters, variant selection, bag persistence, and WhatsApp checkout. Do not promote to production until the Supabase RLS policies are verified.

## Key code files

- `js/studio-config.js`: defaults, draft normalization, safe typed settings.
- `js/admin-studio.js`: editor UI, images, drafts, history and publish.
- `js/admin.js`: legacy product management plus new admin membership check.
- `js/editorial.js`: public website rendering and application of Studio settings.
- `css/studio.css`: new admin design.
- `css/studio-storefront.css`: public design tokens and custom content blocks.
- `supabase/migrations/`: two ordered security setup scripts.

No backend service key is placed in browser JavaScript. Public fallback product data remains available when Supabase is unavailable. Draft previews require same-origin browser storage, so test them through a server rather than opening an `admin.html` file directly.

## Font asset note

The export does not redistribute font binaries. Preserve the original `fonts` folder from your existing From.Luve project when deploying; the CSS references those original assets.
