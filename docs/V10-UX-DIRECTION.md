# From.Luve V10 UX direction

## Reference read

The Egonex screenshots show a floating capsule navigation, a cinematic full-screen opening, a continuous pastel atmosphere, a chapter rail for a long product story, large split demonstrations, and spacious accordions near the footer. The PDF captures the opening animation only partially, which makes the first screen look empty. The live page communicates the intended experience more clearly.

## From.Luve adaptation

- Keep the real From.Luve logo, BubbleGum and Workear, official pink-led palette, product photographs, and the original 38-frame `assets/hero.gif`.
- Use the GIF and a warm pink ambient field to give the first screen a clear focal point and a visible shopping/story action.
- Use a compact floating header and a reading-progress line to orient shoppers without obscuring the page.
- Add an in-page chapter rail on Home for favorites, collections, brand story, and shopping steps. It follows the section currently in view and remains horizontally usable on mobile.
- Keep catalogue filters, sorting, and a quick search together in a reachable toolbar; preserve URL query parameters and native form behavior.
- Give product detail a clear visual-to-purchase sequence and keep the desktop purchase panel near the viewport while the buyer reads.
- Show bag, review, and WhatsApp as explicit checkout stages while preserving the current WhatsApp checkout and cart data behavior.
- Use a continuous background transition between existing sections, with cards and editorial panels providing clear reading surfaces.
- Keep the shared From.Luve brand statement immediately before the footer on public pages.

## Out of scope

No changes to database schema or data, product content, inventory, Admin permissions, checkout destination, official media, fonts, or hosting architecture. The V10 CSS and JS files are loaded only on public storefront and public V6 pages; Admin and Studio screens do not load the new experience layer.

## Before release

Open the V10 folder through a local static server and inspect desktop and mobile. Check Home chapter navigation, catalogue search/filter/sort, product selection and add-to-bag, cart quantities and WhatsApp link, FAQ, header/menu/search, Admin, and reduced-motion behavior. No Production database changes are needed for this UI layer.
