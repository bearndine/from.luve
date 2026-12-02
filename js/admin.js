(() => {
const C = window.LUVE, $ = (s, r = document) => r.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
if (!C.supabaseUrl || !C.supabaseKey) {
  app.innerHTML = '<div class="panel login"><h1>Setup needed</h1><p>Add your Supabase URL and anon key to js/config.js, then reload.</p></div>';
  return;
}
const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
const BUCKET = "product-images", NOIMG = "assets/favicon.png";
const S = { tab: "overview", productPage:0, cats: [], prods: [], faqs: [], socials: [], set: {}, q: "", cat: "all" };
const catLabel = s => (S.cats.find(c => c.slug === s) || {}).label || s;
const nextOrder = a => a.reduce((m, r) => Math.max(m, r.sort_order || 0), 0) + 10;
const slugify = s => {
  let x = s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "category";
  if (/^\d+$/.test(x)) x = "c-" + x;
  const b = x; let i = 2;
  while (S.cats.some(c => c.slug === x)) x = b + "-" + i++;
  return x;
};
const toast = (m, bad) => { const t = document.createElement("div"); t.className = "toast" + (bad ? " bad" : ""); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); };
const fail = e => toast((e && e.message) || "Something went wrong. Please try again.", true);

/* ---------- dialogs ---------- */
const confirmBox = (msg, ok = "Delete") => new Promise(r => {
  const d = document.createElement("div"); d.className = "sheet center";
  d.innerHTML = `<div class="sheet-in sm"><p style="font-weight:600">${esc(msg)}</p><div class="actions"><button class="btn alt" data-v="0">Cancel</button><button class="btn danger" data-v="1">${ok}</button></div></div>`;
  d.onclick = e => { const b = e.target.closest("[data-v]"); if (b || e.target === d) { d.remove(); r(!!b && b.dataset.v === "1"); } };
  document.body.append(d);
});
function sheet(title, body, save, after) {
  const d = document.createElement("div"); d.className = "sheet";
  d.innerHTML = `<div class="sheet-in"><header><h2>${title}</h2><button type="button" class="x" aria-label="Close">&times;</button></header><form>${body}<div class="actions"><button type="button" class="btn alt" data-close>Cancel</button><button class="btn" data-save>Save</button></div></form></div>`;
  d.onclick = e => { if (e.target === d || e.target.closest(".x,[data-close]")) d.remove(); };
  $("form", d).onsubmit = async e => {
    e.preventDefault(); const b = $("[data-save]", d); b.disabled = true; b.textContent = "Saving...";
    try { await save(d); d.remove(); } catch (x) { fail(x); b.disabled = false; b.textContent = "Save"; }
  };
  document.body.append(d); if (after) after(d); return d;
}

/* ---------- data ---------- */
async function load() {
  const r = await Promise.all([
    sb.from("categories").select("*").order("sort_order"), sb.from("products").select("*").order("sort_order"),
    sb.from("faqs").select("*").order("sort_order"), sb.from("settings").select("*"), sb.from("social_links").select("*").order("sort_order")]);
  const e = r.slice(0,4).find(x => x.error); if (e) throw e.error;
  S.cats = r[0].data || []; S.prods = r[1].data || []; S.faqs = r[2].data || []; S.socials = r[4].data || []; S.set = Object.fromEntries((r[3].data || []).map(x => [x.key, x.value]));
}
const refresh = async () => { await load(); draw(); };
async function move(table, key, arr, list, id, dir) {
  const i = list.findIndex(r => r[key] === id), a = list[i], o = list[i + dir]; if (!o) return;
  [a.sort_order, o.sort_order] = [o.sort_order, a.sort_order];
  arr.sort((x, y) => x.sort_order - y.sort_order); draw();
  const res = await Promise.all([sb.from(table).update({ sort_order: a.sort_order }).eq(key, a[key]), sb.from(table).update({ sort_order: o.sort_order }).eq(key, o[key])]);
  if (res.some(x => x.error)) { fail(res.find(x => x.error).error); refresh(); }
}
const pathOf = u => { const m = String(u).split(`/object/public/${BUCKET}/`); return m[1] || null; };
// Product copies and historical drafts can share media. Removing a reference must not delete its Storage object.
const dropFiles = () => Promise.resolve();
const shrink = f => new Promise((res, rej) => {
  const im = new Image();
  im.onload = () => {
    const k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src);
    c.toBlob(b => b ? res(b) : rej(new Error("Could not process that photo.")), "image/webp", 0.85);
  };
  im.onerror = () => rej(new Error("That file is not a supported image."));
  im.src = URL.createObjectURL(f);
});

/* ---------- shell ---------- */
function shell() {
  app.innerHTML = `<header class="top-bar"><img src="${esc(C.logo)}" alt="from.luve"><span class="ttl">Admin</span><a class="link" href="index.html" target="_blank" rel="noopener">View site</a><button class="link" data-a="out">Sign out</button></header>
  <nav class="tabs" aria-label="Admin management areas">${[["overview","Overview"],["studio","Studio"],["products","Products"],["content","Content"],["media","Media Library"],["settings","Settings"]].map(t => `<button data-t="${t[0]}">${t[1]}</button>`).join("")}</nav><main id="view"></main>`;
}
function draw() {
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === S.tab));
  const v = $("#view"); if (!v) return;
  if (S.tab !== "studio") v.classList.remove("studio-view");
  if(S.tab==='overview'){v.innerHTML=workspaceOverview();}
  else if(S.tab==='content'){v.innerHTML=workspaceContent();}
  else if(S.tab==='media'){window.LUVE_STUDIO_ADMIN.mount(S,sb,toast,fail,'media');}
  else if (S.tab === "studio") { window.LUVE_STUDIO_ADMIN.mount(S, sb, toast, fail,'visual'); }
  else if (S.tab === "products") { if (!$("#plist")) v.innerHTML = prodView(); drawList(); }
  else { v.classList.remove("studio-view"); v.innerHTML = { categories: catView, faq: faqView, settings: setView }[S.tab](); }
}

const selectedProducts=new Set();
function workspaceOverview(){return `<section class="workspace-home"><h1>Your little world, in one place.</h1><p>Manage products, write your stories, and shape the website. Studio edits save as a local draft until you review and publish.</p><div class="workspace-notice">Start here: choose a page in Studio â†’ click the content â†’ preview â†’ publish when ready.</div><div class="workspace-cards">${[['studio','Visual website','Edit Home, Shop, Our Story, FAQ and Contact on the real canvas.'],['products','Products & stock',S.prods.length+' products Â· '+S.prods.filter(p=>!p.in_stock).length+' sold out'],['content','Pages & stories','Write journal entries, manage FAQ, and connect new pages.'],['media','Media library','See where photos are used. Official assets stay protected.'],['settings','Contact & settings','WhatsApp, social links and website settings.']].map(([id,label,body])=>`<button data-t="${id}"><strong>${label}</strong><span>${esc(body)}</span></button>`).join('')}</div></section>`;}
function workspaceContent(){return `<section class="workspace-home"><h1>Content & Journal</h1><p>Website copy and Studio use the same content source. Choose the task you want to do.</p><div class="workspace-cards">${[['pagesv6','Pages & Journal','Create and preview pages/articles, save drafts and manage revisions.'],['pages','Website copy','Edit the words on your original store pages.'],['footer','Global brand story','One shared statement across the storefront.'],['faq','FAQ manager','Manage questions and answers in their current order.'],['categories','Categories','Organize the collection without opening the website editor.'],['seo','Search appearance','Review page titles and meta descriptions.']].map(([id,label,body])=>`<button ${['faq','categories'].includes(id)?'data-t':'data-open-studio'}="${id}"><strong>${label}</strong><span>${body}</span></button>`).join('')}</div></section>`;}
/* ---------- products ---------- */

const prodView = () => `<div class="vh"><h1>Products</h1><button class="btn" data-a="new">+ Add</button></div>
  <input type="search" id="q" placeholder="Search products" value="${esc(S.q)}" aria-label="Search products">
  <p class="workspace-notice">Prices and stock changes update the live catalog when saved. New products start hidden until you make them visible.</p><div class="chips scroll" id="pchips"></div><div class="product-bulk"><label><input type="checkbox" id="selectShownProducts"> Select shown</label><button data-a="bulk-hide">Hide selected</button><button data-a="bulk-stock">Mark selected in stock</button><button data-a="bulk-soldout">Mark selected sold out</button></div><div class="list" id="plist"></div><div id="productPagination" class="product-list-pagination"></div>`;
const filtered = () => S.prods.filter(p => (S.cat === "all" || p.category_slug === S.cat) && p.name.toLowerCase().includes(S.q.trim().toLowerCase()));
function drawList() {
  $("#pchips").innerHTML = [["all", "All"], ...S.cats.map(c => [c.slug, c.label])].map(([k, l]) => `<button class="chip ${S.cat === k ? "on" : ""}" data-c="${esc(k)}">${esc(l)}</button>`).join("");
  const matches=filtered();S.productPage=Math.min(S.productPage,Math.max(0,Math.ceil(matches.length/20)-1));const offset=S.productPage*20;const l = matches.slice(offset,offset+20);
  $("#plist").innerHTML = l.length ? l.map((p, i) => `<article class="row ${p.visible ? "" : "dim"}" data-id="${p.id}">
    <button class="thumb" data-a="edit" aria-label="Edit ${esc(p.name)}"><img src="${esc(p.images[0] || NOIMG)}" alt=""></button>
    <div class="info"><label><input type="checkbox" data-select-product="${esc(p.id)}" ${selectedProducts.has(p.id)?"checked":""}> <button class="link" data-a="edit">${esc(p.name)}</button></label><small>${esc(catLabel(p.category_slug))}</small><label class="product-quick-price">Price (Rp)<input type="number" min="0" step="1" data-quick-price value="${p.price??""}" aria-label="Price for ${esc(p.name)}"><button data-a="quick-price">Save price</button></label>
      <div class="tags">${p.featured ? "<i>Featured</i>" : ""}${p.in_stock ? "" : '<i class="warn">Sold out</i>'}${p.visible ? "" : '<i class="mute">Hidden</i>'}</div></div>
    <div class="ctl"><button data-a="stock">${p.in_stock ? "Mark sold out" : "Mark in stock"}</button><button data-a="vis">${p.visible ? "Hide" : "Show"}</button>
      <span><button data-a="up" ${offset+i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${offset+i < matches.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span>
      <button data-a="edit">Edit details</button><button data-a="preview-product">Preview</button><button data-a="duplicate-product">Duplicate as hidden</button>${p.images?.length?"":'<span class="warn">Photo missing</span>'}<button class="del" data-a="del">Delete</button></div></article>`).join("")
    : `<p class="empty">${S.prods.length ? "No products match your search." : "No products yet. Tap + Add to create the first one."}</p>`;
const pagination=document.getElementById('productPagination');if(pagination)pagination.innerHTML=`<button data-product-page="-1" ${S.productPage===0?'disabled':''}>Previous</button><span>${matches.length} products Â· Page ${S.productPage+1} of ${Math.max(1,Math.ceil(matches.length/20))}</span><button data-product-page="1" ${(offset+20)>=matches.length?'disabled':''}>Next</button>`;
}
async function patch(p, f) {
  const old = {}; for (const k in f) old[k] = p[k];
  Object.assign(p, f); drawList();
  const { error } = await sb.from("products").update(f).eq("id", p.id);
  if (error) { Object.assign(p, old); drawList(); fail(error); }
}
function prodForm(p,duplicate=false) {
  const isNew = !p||duplicate;
  if(duplicate)p={...p,name:p.name+" (copy)",visible:false,featured:false};
  p = p || { name: "", category_slug: S.cat !== "all" ? S.cat : (S.cats[0] || {}).slug, description: "", price: null, images: [], variants: [], in_stock: true, featured: false, visible: false };
  let imgs = p.images.slice(); const removed = [];
  const opts = () => S.cats.map(c => `<option value="${esc(c.slug)}" ${c.slug === p.category_slug ? "selected" : ""}>${esc(c.label)}</option>`).join("") + '<option value="__new">+ New category...</option>';
  sheet(isNew ? "Add product draft" : "Edit product", `<p class="workspace-notice">Hidden products are not listed in Shop. Saving a visible product updates the live catalog.</p>
    <div class="field"><label>Name</label><input name="name" required maxlength="120" value="${esc(p.name)}"></div>
    <div class="field"><label>Category</label><select name="cat">${opts()}</select></div>
    <div class="field"><label>Photos</label><div id="ph"></div><small>The first photo is the cover. Photos are resized automatically.</small></div>
    <div class="field"><label>Description</label><textarea name="desc">${esc(p.description)}</textarea></div>
    <div class="field"><label>Options</label><textarea name="vars" style="min-height:90px" placeholder="Single&#10;Bundle set">${esc(p.variants.join("\n"))}</textarea><small>One per line. Customers pick one when ordering.</small></div>
    <div class="field"><label>Price (Rp)</label><input name="price" type="number" inputmode="numeric" min="0" step="1" value="${p.price == null ? "" : p.price}"><small>Leave empty to show "Ask via WhatsApp".</small></div>
    <label class="sw"><input type="checkbox" name="stock" ${p.in_stock ? "checked" : ""}>In stock</label>
    <label class="sw"><input type="checkbox" name="feat" ${p.featured ? "checked" : ""}>Show in Featured on Home</label>
    <label class="sw"><input type="checkbox" name="vis" ${p.visible ? "checked" : ""}>Visible on the website</label>`,
  async d => {
    if ($("#ph", d).querySelector(".busy")) throw new Error("Wait for the photos to finish uploading.");
    const f = new FormData($("form", d)), name = f.get("name").trim(), cat = f.get("cat");
    if (!name) throw new Error("Please enter a product name.");
    if (!cat || cat === "__new") throw new Error("Please choose a category.");
    const pr = f.get("price").trim(), price = pr === "" ? null : Math.round(+pr);
    if (price !== null && !(price >= 0)) throw new Error("Price must be a number.");
    const row = { name, category_slug: cat, description: f.get("desc").trim(), price, images: imgs,
      variants: f.get("vars").split("\n").map(s => s.trim()).filter(Boolean),
      in_stock: f.get("stock") === "on", featured: f.get("feat") === "on", visible: f.get("vis") === "on" };
    const { error } = isNew ? await sb.from("products").insert({ ...row, sort_order: nextOrder(S.prods) }) : await sb.from("products").update(row).eq("id", p.id);
    if (error) throw error;
    dropFiles(removed); await refresh(); toast("Saved");
  },
  d => {
    const ph = $("#ph", d);
    const paint = (busy) => {
      ph.innerHTML = imgs.map((u, i) => `<div class="ph"><img src="${esc(u)}" alt=""><b>${i ? "" : "Cover"}</b><div>
        <button type="button" data-p="l" data-i="${i}" ${i ? "" : "disabled"} aria-label="Move left">&#9664;</button>
        <button type="button" data-p="r" data-i="${i}" ${i < imgs.length - 1 ? "" : "disabled"} aria-label="Move right">&#9654;</button>
        <button type="button" data-p="x" data-i="${i}" aria-label="Remove photo">&#10005;</button></div></div>`).join("")
        + (busy ? '<div class="ph add busy">Uploading...</div>' : "") + '<label class="ph add">+ Add photos<input type="file" accept="image/*" multiple hidden></label>';
    };
    paint();
    ph.onclick = e => {
      const b = e.target.closest("[data-p]"); if (!b) return; const i = +b.dataset.i, k = b.dataset.p;
      if (k === "x") removed.push(...imgs.splice(i, 1)); else { const j = k === "l" ? i - 1 : i + 1; [imgs[i], imgs[j]] = [imgs[j], imgs[i]]; }
      paint();
    };
    ph.onchange = async e => {
      if (e.target.type !== "file") return;
      const files = [...e.target.files]; if (!files.length) return; paint(true);
      for (const f of files) {
        try {
          const blob = await shrink(f), path = `p/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
          const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
          if (up.error) throw up.error;
          imgs.push(sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
        } catch (x) { fail(x); }
      }
      paint();
    };
    $("select[name=cat]", d).onchange = e => {
      if (e.target.value !== "__new") return;
      const sel = e.target; sel.value = p.category_slug || (S.cats[0] || {}).slug || "";
      catForm(null, s => { p.category_slug = s; sel.innerHTML = opts(); sel.value = s; });
    };
  });
}

/* ---------- categories ---------- */
const catView = () => `<div class="vh"><h1>Categories</h1><button class="btn" data-a="new">+ Add</button></div><div class="list">${
  S.cats.map((c, i) => `<article class="row" data-id="${esc(c.slug)}" style="grid-template-columns:1fr"><div class="info" data-a="edit"><b>${esc(c.label)}</b><small>${esc(c.blurb || "No description")}</small><small>${S.prods.filter(p => p.category_slug === c.slug).length} products</small></div>
  <div class="ctl"><button data-a="edit">Edit</button><span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < S.cats.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span><button class="del" data-a="del">Delete</button></div></article>`).join("") || '<p class="empty">No categories yet.</p>'}</div>`;
function catForm(c, cb) {
  sheet(c ? "Edit category" : "New category", `
    <div class="field"><label>Name</label><input name="label" required maxlength="40" value="${esc(c && c.label)}"></div>
    <div class="field"><label>Short description</label><input name="blurb" maxlength="90" value="${esc(c && c.blurb)}"><small>Optional.</small></div>`,
  async d => {
    const f = new FormData($("form", d)), label = f.get("label").trim(), blurb = f.get("blurb").trim(); if (!label) throw new Error("Please enter a name.");
    let slug = c && c.slug;
    if (c) { const { error } = await sb.from("categories").update({ label, blurb }).eq("slug", slug); if (error) throw error; }
    else { slug = slugify(label); const { error } = await sb.from("categories").insert({ slug, label, blurb, sort_order: nextOrder(S.cats) }); if (error) throw error; }
    await refresh(); if (cb) cb(slug); toast("Saved");
  });
}

/* ---------- FAQ ---------- */
const faqView = () => `<div class="vh"><h1>FAQ</h1><button class="btn" data-a="new">+ Add</button></div><div class="list">${
  S.faqs.map((q, i) => `<article class="row" data-id="${q.id}" style="grid-template-columns:1fr"><div class="info" data-a="edit"><b>${esc(q.question)}</b><small>${esc(q.answer.slice(0, 110))}${q.answer.length > 110 ? "..." : ""}</small></div>
  <div class="ctl"><button data-a="edit">Edit</button><span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < S.faqs.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span><button class="del" data-a="del">Delete</button></div></article>`).join("") || '<p class="empty">No questions yet. Tap + Add.</p>'}</div>`;
function faqForm(q) {
  sheet(q ? "Edit question" : "New question", `
    <div class="field"><label>Question</label><input name="q" required maxlength="160" value="${esc(q && q.question)}"></div>
    <div class="field"><label>Answer</label><textarea name="a" required>${esc(q && q.answer)}</textarea></div>`,
  async d => {
    const f = new FormData($("form", d)), row = { question: f.get("q").trim(), answer: f.get("a").trim() };
    if (!row.question || !row.answer) throw new Error("Please fill in both fields.");
    const { error } = q ? await sb.from("faqs").update(row).eq("id", q.id) : await sb.from("faqs").insert({ ...row, sort_order: nextOrder(S.faqs) });
    if (error) throw error; await refresh(); toast("Saved");
  });
}

/* ---------- settings ---------- */
const FIELDS = [["wa", "WhatsApp number", "Country code first, digits only. Example: 6281234567890"], ["announce", "Top announcement bar", "The pink bar at the very top of every page."], ["infobar", "Info bar", "The blue bar under the menu."]];
const socRow = (s, i) => `<article class="row" data-id="${s.id}" style="grid-template-columns:1fr"><div class="info" data-a="edit"><b>${esc(s.label)}</b><small>${esc(s.url)}</small></div>
  <div class="ctl"><button data-a="edit">Edit</button><span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < S.socials.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span><button class="del" data-a="del">Delete</button></div></article>`;
const setView = () => `<div class="vh"><h1>Settings</h1></div><form class="panel" id="sf">${FIELDS.map(([k, l, h]) => `<div class="field"><label for="s-${k}">${l}</label><input id="s-${k}" name="${k}" value="${esc(S.set[k] || "")}">${h ? `<span class="hint">${h}</span>` : ""}</div>`).join("")}<button class="btn" style="width:100%">Save settings</button></form>
  <div class="vh" style="margin-top:28px"><h1>Social media</h1><button class="btn" data-a="new">+ Add</button></div>
  <div class="list">${S.socials.map(socRow).join("") || '<p class="empty">No social links yet. Tap + Add.</p>'}</div>
  <p class="hint" style="margin-top:10px">Add any link: Instagram, TikTok, Threads, YouTube, Shopee, or anything else. The icon is picked from the name or link, and links show in the header, footer and Contact page.</p>`;
function socForm(s) {
  sheet(s ? "Edit link" : "New social link", `
    <div class="field"><label>Name</label><input name="label" required maxlength="30" placeholder="Threads" value="${esc(s && s.label)}"></div>
    <div class="field"><label>Link</label><input name="url" required inputmode="url" autocapitalize="off" placeholder="https://www.threads.net/@from.luve" value="${esc(s && s.url)}"></div>`,
  async d => {
    const f = new FormData($("form", d)), label = f.get("label").trim(); let url = f.get("url").trim();
    if (!label || !url) throw new Error("Please fill in both fields.");
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    try { new URL(url); } catch (x) { throw new Error("That link does not look right."); }
    const { error } = s ? await sb.from("social_links").update({ label, url }).eq("id", s.id) : await sb.from("social_links").insert({ label, url, sort_order: nextOrder(S.socials) });
    if (error) throw error; await refresh(); toast("Saved");
  });
}

/* ---------- events ---------- */
app.onclick = async e => {
  const shortcut=e.target.closest('[data-open-studio]');if(shortcut){S.tab='studio';draw();window.LUVE_STUDIO_ADMIN.open(shortcut.dataset.openStudio);return;}
  const pager=e.target.closest('[data-product-page]');if(pager){S.productPage=Math.max(0,S.productPage+Number(pager.dataset.productPage));drawList();return;}
  const t = e.target.closest("[data-t]"); if (t) { S.tab = t.dataset.t; return draw(); }
  const ch = e.target.closest("[data-c]"); if (ch) { S.cat = ch.dataset.c; S.productPage=0;return drawList(); }
  const a = e.target.closest("[data-a]"); if (!a) return;
  const act = a.dataset.a, id = (a.closest("[data-id]") || {}).dataset ? a.closest("[data-id]").dataset.id : null;
  if (act === "out") { await sb.auth.signOut(); return; }
  try {
    if (S.tab === "products") {
      const p = S.prods.find(x => x.id === id);
      if(act.startsWith('bulk-')){const ids=[...selectedProducts].filter(id=>S.prods.some(p=>p.id===id));if(!ids.length)return toast('Select at least one product first.');if(!await confirmBox('Update '+ids.length+' selected products in the live catalog?'))return;const changes=act==='bulk-hide'?{visible:false}:{in_stock:act==='bulk-stock'};const {error}=await sb.from('products').update(changes).in('id',ids);if(error)throw error;selectedProducts.clear();await refresh();toast('Selected products updated');return;}
      if(act==='quick-price'){const raw=a.closest('[data-id]').querySelector('[data-quick-price]').value;const value=raw.trim()===''?null:Number(raw);if(value!==null&&(!Number.isFinite(value)||value<0||!Number.isInteger(value)))return toast('Enter a whole, non-negative price.',true);if(!await confirmBox('Save this price to the live catalog?'))return;return patch(p,{price:value});}
      if(act==='duplicate-product')return prodForm(p,true);
      if(act==='preview-product'){const img=p.images?.[0]||NOIMG;sheet('Product preview',`<img src="${esc(img)}" alt="${esc(p.name)}" style="width:100%;max-height:320px;object-fit:contain"><h2>${esc(p.name)}</h2><p>${p.price==null?'Price on request':'Rp '+Number(p.price).toLocaleString('id-ID')}</p><p>${esc(p.description)}</p><p>${p.visible?'Visible in catalog':'Hidden from catalog'} Â· ${p.in_stock?'In stock':'Sold out'}</p>`,async()=>{});return;}
      if (act === "new") return prodForm();
      if (act === "edit") return prodForm(p);
      if (act === "stock") return patch(p, { in_stock: !p.in_stock });
      if (act === "vis") return patch(p, { visible: !p.visible });
      if (act === "up" || act === "down") return move("products", "id", S.prods, filtered(), id, act === "up" ? -1 : 1);
      if (act === "del" && await confirmBox(`Delete "${p.name}"? This cannot be undone.`)) {
        const { error } = await sb.from("products").delete().eq("id", id); if (error) throw error;
        dropFiles(p.images); await refresh(); toast("Deleted");
      }
    } else if (S.tab === "categories") {
      const c = S.cats.find(x => x.slug === id);
      if (act === "new") return catForm();
      if (act === "edit") return catForm(c);
      if (act === "up" || act === "down") return move("categories", "slug", S.cats, S.cats, id, act === "up" ? -1 : 1);
      if (act === "del") {
        const n = S.prods.filter(p => p.category_slug === id).length;
        if (n) return toast(`"${c.label}" still has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.`, true);
        if (await confirmBox(`Delete the category "${c.label}"?`)) { const { error } = await sb.from("categories").delete().eq("slug", id); if (error) throw error; await refresh(); toast("Deleted"); }
      }
    } else if (S.tab === "settings") {
      const s = S.socials.find(x => x.id === id);
      if (act === "new") return socForm();
      if (act === "edit") return socForm(s);
      if (act === "up" || act === "down") return move("social_links", "id", S.socials, S.socials, id, act === "up" ? -1 : 1);
      if (act === "del" && await confirmBox(`Delete the "${s.label}" link?`)) { const { error } = await sb.from("social_links").delete().eq("id", id); if (error) throw error; await refresh(); toast("Deleted"); }
    } else if (S.tab === "faq") {
      const q = S.faqs.find(x => x.id === id);
      if (act === "new") return faqForm();
      if (act === "edit") return faqForm(q);
      if (act === "up" || act === "down") return move("faqs", "id", S.faqs, S.faqs, id, act === "up" ? -1 : 1);
      if (act === "del" && await confirmBox("Delete this question?")) { const { error } = await sb.from("faqs").delete().eq("id", id); if (error) throw error; await refresh(); toast("Deleted"); }
    }
  } catch (x) { fail(x); }
};
app.oninput = e => { if (e.target.id === "q") { S.q = e.target.value; S.productPage=0;drawList(); } };
app.addEventListener('change',e=>{if(e.target.dataset.selectProduct){if(e.target.checked)selectedProducts.add(e.target.dataset.selectProduct);else selectedProducts.delete(e.target.dataset.selectProduct);}if(e.target.id==='selectShownProducts'){document.querySelectorAll('[data-select-product]').forEach(box=>{box.checked=e.target.checked;if(box.checked)selectedProducts.add(box.dataset.selectProduct);else selectedProducts.delete(box.dataset.selectProduct);});}});
app.onsubmit = async e => {
  if (e.target.id !== "sf") return; e.preventDefault();
  const f = new FormData(e.target), rows = FIELDS.map(([k]) => ({ key: k, value: k === "wa" ? String(f.get(k)).replace(/\D/g, "") : String(f.get(k)).trim() }));
  const b = $("button", e.target); b.disabled = true;
  const { error } = await sb.from("settings").upsert(rows); b.disabled = false;
  if (error) return fail(error);
  rows.forEach(r => S.set[r.key] = r.value); draw(); toast("Settings saved");
};

/* ---------- start ---------- */
function login() {
  app.innerHTML = `<form class="panel login" id="lf"><img src="${esc(C.logo)}" alt="from.luve"><h1>Admin</h1><p>Sign in to manage your shop.</p>
    <div class="field"><label for="le">Email</label><input id="le" type="email" name="e" required autocomplete="username"></div>
    <div class="field"><label for="lp">Password</label><input id="lp" type="password" name="p" required autocomplete="current-password"></div>
    <p class="err" id="lerr" role="alert"></p><button class="btn">Sign in</button></form>`;
  $("#lf").onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), b = $("button", e.target); b.disabled = true; $("#lerr").textContent = "";
    const { error } = await sb.auth.signInWithPassword({ email: f.get("e").trim(), password: f.get("p") });
    if (error) { $("#lerr").textContent = /invalid/i.test(error.message) ? "Wrong email or password." : error.message; b.disabled = false; } else { const {data:sessionData}=await sb.auth.getSession();authorizedStart(sessionData.session); }
  };
}
async function start() {
  shell(); $("#view").innerHTML = '<p class="empty">Loading...</p>';
  try { await load(); draw(); } catch (e) { $("#view").innerHTML = '<p class="empty">Could not load data. Check that schema.sql was run in Supabase, then reload.</p>'; fail(e); }
}
async function authorizedStart(session){
  if(!session?.user?.id)return login();
  try{
    const {data,error}=await sb.from('site_admins').select('user_id').eq('user_id',session.user.id).maybeSingle();
    if(error){
      app.innerHTML='<div class="panel login"><h1>One-time admin security setup</h1><p>Before using the new Studio, create an approved admin account and apply the Supabase security migration. Follow <b>ADMIN-SETUP-V5.md</b> included in this project. This prevents other logged-in accounts from editing your store.</p><button class="btn" id="adminRetry">Retry security check</button></div>';
      $('#adminRetry').onclick=()=>authorizedStart(session);
      return;
    }
    if(!data){
      app.innerHTML='<div class="panel login"><h1>Access not allowed</h1><p>Your account is not authorized to manage From.Luve. Ask the owner to approve your user ID in site_admins.</p><button class="btn" id="adminExit">Sign out</button></div>';
      $('#adminExit').onclick=()=>sb.auth.signOut();return;
    }
    start();
  }catch(err){
    app.innerHTML='<div class="panel login"><h1>Connection error</h1><p>The administrator permission check could not complete. Please retry when Supabase is reachable.</p><button class="btn" id="adminRetry">Retry</button></div>';
    $('#adminRetry').onclick=()=>authorizedStart(session);
  }
}
sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") login(); });
sb.auth.getSession().then(({ data }) => data.session ? authorizedStart(data.session) : login()).catch(()=>login());
})();
