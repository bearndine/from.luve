# from.luve website
Static HTML/CSS/JS, ready for Vercel (no build command).

| What | Where |
|---|---|
| WhatsApp, IG, TikTok, logo | `js/config.js` |
| Products, descriptions, prices (`price:null` = Ask via WhatsApp) | `js/products.js` |
| About, FAQ, Contact text | the `.html` files |
| Header, footer, WhatsApp messages | `js/main.js` |
| Colors, fonts | `css/style.css` (`:root`) |

**Admin page:** `/admin` (see `ADMIN-SETUP.md`). Products, categories, FAQ, WhatsApp number and top bars are now edited there; `js/products.js` is only a fallback.
