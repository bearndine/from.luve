/* Loads products, categories, FAQ and settings from Supabase.
   If Supabase is not set up (or unreachable), the site falls back to js/products.js. */
(function () {
  const B = window.LUVE, base = (B.supabaseUrl || "").replace(/\/$/, "");
  window.LUVE_DATA_OK = false;
  const originals = (window.PRODUCTS || []).slice();
  const identityByImage = new Map(originals.filter(p => p.img).map(p => [p.img, p.id]));
  const fixImgs = () => window.PRODUCTS.forEach(p => { p.imgs = p.imgs || [p.img]; if (p.soldOut) p.tag = "Sold out"; });
  window.LUVE_READY = (async () => {
    if (!base || !B.supabaseKey) { fixImgs(); return; }
    try {
      const h = { apikey: B.supabaseKey };
      if (/^eyJ/.test(B.supabaseKey)) h.Authorization = "Bearer " + B.supabaseKey; /* old anon keys are JWTs; new sb_publishable keys use apikey only */
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const get = t => fetch(`${base}/rest/v1/${t}`, { headers: h, signal: controller.signal }).then(r => { if (!r.ok) throw new Error(`${t} (${r.status})`); return r.json(); });
      const [cats, prods, faqs, sets] = await Promise.all([
        get("categories?select=*&order=sort_order"), get("products?select=*&visible=eq.true&order=sort_order"),
        get("faqs?select=*&order=sort_order"), get("settings?select=*")]);
      const soc = await get("social_links?select=*&order=sort_order").catch(() => null);
      const arts = await get("articles?select=*&order=sort_order").catch(() => null);
      window.ARTICLES = (arts || []).filter(a => a.visible !== false);
      clearTimeout(timeout);
      window.CATS = Object.fromEntries(cats.map(c => [c.slug, { label: c.label, blurb: c.blurb || "" }]));
      window.PRODUCTS = prods.map(p => ({
        id: identityByImage.get((p.images || [])[0]) || p.id, dbId: p.id, legacyId: identityByImage.get((p.images || [])[0]) || null, name: p.name, cat: p.category_slug, price: p.price, imgs: p.images || [], img: (p.images || [])[0] || "assets/favicon.png",
        desc: p.description || "", variants: p.variants && p.variants.length ? p.variants : ["Standard"], featured: p.featured, soldOut: !p.in_stock
      }));
      window.FAQS = faqs;
      sets.forEach(s => { if (s.value) B[s.key] = s.value; });
      if (soc) B.socials = soc.map(x => ({ label: x.label, url: x.url }));
      window.LUVE_DATA_OK = true;
    } catch (e) { console.warn("Using built-in product list.", e); }
    fixImgs();
  })();
})();
