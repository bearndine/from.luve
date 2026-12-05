(() => {
const C = window.LUVE, $ = (s, r = document) => r.querySelector(s), app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
if (!C.supabaseUrl || !C.supabaseKey) {
  app.innerHTML = '<div class="panel login"><h1>Setup needed</h1><p>Add your Supabase URL and anon key to js/config.js, then reload.</p></div>';
  return;
}
const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseKey);
const BUCKET = "product-images", NOIMG = "assets/favicon.png";
const S = { tab: "products", cats: [], prods: [], faqs: [], socials: [], arts: [], set: {}, q: "", cat: "all" };
const catLabel = s => (S.cats.find(c => c.slug === s) || {}).label || s;
const nextOrder = a => a.reduce((m, r) => Math.max(m, r.sort_order || 0), 0) + 10;
const slugOf = (s, fb) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || fb;
const slugify = s => {
  let x = slugOf(s, "category"); if (/^\d+$/.test(x)) x = "c-" + x;
  const b = x; let i = 2;
  while (S.cats.some(c => c.slug === x)) x = b + "-" + i++;
  return x;
};
const toast = (m, bad) => { const t = document.createElement("div"); t.className = "toast" + (bad ? " bad" : ""); t.textContent = m; document.body.append(t); setTimeout(() => t.remove(), 3200); };
const fail = e => toast((e && e.message) || "Something went wrong. Please try again.", true);
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const upload = async (f, dir) => {
  const blob = await shrink(f), path = `${dir}/${uid()}.webp`;
  const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (up.error) throw up.error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
};

/* ---------- styles ---------- */
document.head.append(Object.assign(document.createElement("style"), { textContent: `
html,body{background:linear-gradient(135deg,#f9b4d4 0%,#fbd3e6 45%,#fde9d6 100%) fixed!important;color:#3b2340!important;min-height:100vh}
.panel{background:rgba(255,255,255,.82)!important;border-radius:24px!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 10px 30px rgba(231,121,185,.18)!important}
.btn:not(.alt):not(.danger){background:linear-gradient(135deg,#ee86bd,#e46aab)!important;color:#fff!important;border:0!important;border-radius:999px!important;box-shadow:0 6px 16px rgba(228,106,171,.35)!important}
.btn.alt,.btn.danger{border-radius:999px!important}.btn:hover{filter:brightness(1.05)}
input:not([type=checkbox]):not([type=file]),select,textarea{background:#fff8fb!important;border:1px solid #f3c4dc!important;border-radius:14px!important;color:#3b2340!important}
input:focus,select:focus,textarea:focus{outline:2px solid #ee86bd!important}
h1,h2,h3{color:#3b2340!important}
#app,.sheet{font-size:17px}.field{margin-bottom:20px!important}.field>label{display:block;font-size:15px!important;margin-bottom:8px!important}
.sheet input:not([type=checkbox]):not([type=file]),.sheet select,.sheet textarea,#app input:not([type=checkbox]),#app select,#app textarea{font-size:17px!important}
.field small,.hint{display:block;font-size:14.5px!important;line-height:1.5;margin-top:8px}
.btn,.chip,.link,.tabs button{font-size:16px!important}.row .info b{font-size:18px!important}.row .info small{font-size:15px!important;line-height:1.5}
.row .ctl button,.tags i{font-size:14px!important}.empty,.panel p{font-size:16px!important}.sw{font-size:17px!important}
.tabs{position:sticky!important;top:0!important;bottom:auto!important;left:auto!important;right:auto!important;transform:none!important;z-index:30;box-shadow:0 2px 10px rgba(0,0,0,.06)}
/* journal editor */
.rt-drop{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;padding:18px;border:2px dashed #e7a6c8;border-radius:16px;background:#fff8fb;text-align:center}
.rt-drop.over{background:#fdeaf3;border-color:#e2558f}
.rt-sheet .sheet-in{box-sizing:border-box;width:min(920px,100%)!important;max-width:920px!important}
.rt-bar{display:flex!important;flex-wrap:wrap;gap:8px;margin-bottom:10px!important;padding:6px 0;background:#fff7fc;position:sticky;top:0;z-index:5}
.rt-bar .chip{margin:0!important;min-height:42px;padding:8px 18px!important}.rt-bar .on{outline:2px solid #e2558f}
.rt-sp{flex:1}.rt-status{font-size:13px;opacity:.7;align-self:center}
.rt-wrap{position:relative}.rt-wrap .rt{padding-right:64px;scrollbar-gutter:stable}
.rt{min-height:45vh;max-height:62vh;overflow-y:auto;padding:12px 14px;border:1px solid #ddd;border-radius:12px;background:#fff;color:#222;font:inherit;font-size:18px;line-height:1.65;overflow-wrap:break-word}
.rt,.rt p,.rt h2,.rt h3,.rt h4{white-space:pre-wrap}
.rt,.rt p,.rt div{font-weight:400!important}.rt p,.rt div{margin:0 0 10px}
.rt b,.rt strong,.rt h4,.rt h4 *{font-weight:800!important;-webkit-text-stroke:.7px currentColor;paint-order:stroke fill}
.rt h2{font-size:29px;font-weight:700;line-height:1.3;margin:26px 0 10px}.rt h3{font-size:24px;font-weight:500;line-height:1.35;margin:20px 0 8px}.rt h4{font-size:20px;line-height:1.4;margin:16px 0 6px}
.rt img{display:block;max-width:100%;max-height:360px;height:auto;margin:12px auto;border-radius:12px;cursor:pointer}
.rt-tw{margin:14px 0;overflow-x:auto;white-space:normal}
.rt-tbl{border-collapse:collapse;min-width:100%;font-size:16px}
.rt-tbl td{border:1px solid #e7c4d6;padding:8px 10px;min-width:90px;vertical-align:top}
.rt-tbl td{background:#fff;outline:none}.rt-tbl td.rt-h{background:#fdeaf3;color:#8a4a67;font-weight:700}
.rt-tbl td:focus{background:#fff1f7;box-shadow:inset 0 0 0 2px #e2558f}
.rt-tbl td.rt-num{user-select:none}.rt-tbl td.rt-no{width:1%;min-width:44px;text-align:center;background:#fff8fb}.rt-tbl td.rt-h.rt-no{background:#fdeaf3}
.rt-tbl td.rt-h{-webkit-text-stroke:.6px currentColor;paint-order:stroke fill}
.rt-menu label,.rt-menu select{font-family:inherit!important;text-transform:none!important;letter-spacing:0!important}
.rt-menu label{font-size:14px!important}.rt-menu select{font-size:15px!important;font-weight:400!important}
.rt-dd{position:relative}
.rt-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:20;width:min(320px,86vw);background:#fff;border:1px solid #f1d4e4;border-radius:16px;box-shadow:0 12px 30px rgba(74,43,69,.18);padding:12px;display:grid;gap:10px}
.rt-menu[hidden]{display:none}.rt-menu label{display:grid;gap:4px;font-size:13px;font-weight:700}
.rt-mgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rt-msep{font-size:12px;font-weight:800;opacity:.6;text-transform:uppercase;letter-spacing:.08em}
.rt-prev{max-height:150px;overflow:auto;font-size:12px;text-align:center}.rt-prev .rt-tw{margin:0 0 4px}.rt-prev .rt-tbl{width:100%;font-size:12px}
.rt-prev .rt-tbl td{min-width:28px;height:24px;padding:2px 4px}
.rt-menu .chip{width:100%;justify-content:center;min-height:38px;padding:6px 10px!important}
.rt-fs{position:absolute;top:10px;right:24px;z-index:3;width:38px;height:38px;border-radius:50%;border:1px solid #e7b2ce;background:#fff;color:#4a2b45;display:grid;place-items:center;padding:0}
.rt-fs,.rt-sheet .x{cursor:pointer;transition:transform .2s ease,background-color .2s ease,color .2s ease}
.rt-fs:hover,.rt-fs:focus-visible{transform:scale(1.15);background:#fdeaf3;color:#e2558f}
.rt-sheet .x:hover,.rt-sheet .x:focus-visible{color:#e2558f}
@media(prefers-reduced-motion:reduce){.rt-fs,.rt-sheet .x{transition:none}}
.rt-sheet.full{overflow:hidden!important}
.rt-sheet.full .sheet-in{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;max-height:none!important;margin:0!important;border-radius:0!important;display:flex;flex-direction:column;overflow:hidden!important}
.rt-sheet.full .sheet-in>form{flex:1;min-height:0;display:flex;flex-direction:column}
.rt-sheet.full .field:not(.rt-field),.rt-sheet.full .sw,.rt-sheet.full .rt-field>small{display:none!important}
.rt-sheet.full .rt-field{flex:1;min-height:0;display:flex;flex-direction:column;margin-bottom:10px!important}
.rt-sheet.full .rt-wrap{flex:1;min-height:0}
.rt-sheet.full .rt{height:100%;max-height:none!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain}
.rt-sheet.full .actions{flex:none;background:#fff7fc;padding:10px 0 0}` }));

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
    sb.from("faqs").select("*").order("sort_order"), sb.from("settings").select("*"), sb.from("social_links").select("*").order("sort_order"),
    sb.from("journal").select("*").order("sort_order")]);
  const e = r.slice(0, 5).find(x => x.error); if (e) throw e.error;
  S.cats = r[0].data; S.prods = r[1].data; S.faqs = r[2].data; S.socials = r[4].data; S.set = Object.fromEntries(r[3].data.map(x => [x.key, x.value]));
  S.arts = (r[5] && r[5].data) || [];
}
const refresh = async () => { await load(); draw(); };
async function move(table, key, arr, list, id, dir) {
  const i = list.findIndex(r => r[key] === id), a = list[i], o = list[i + dir]; if (!o) return;
  [a.sort_order, o.sort_order] = [o.sort_order, a.sort_order];
  arr.sort((x, y) => x.sort_order - y.sort_order); draw();
  const res = await Promise.all([sb.from(table).update({ sort_order: a.sort_order }).eq(key, a[key]), sb.from(table).update({ sort_order: o.sort_order }).eq(key, o[key])]);
  if (res.some(x => x.error)) { fail(res.find(x => x.error).error); refresh(); }
}
const del = async (table, key, id, msg, after) => {
  if (!(await confirmBox(msg))) return;
  const { error } = await sb.from(table).delete().eq(key, id); if (error) throw error;
  if (after) after(); await refresh(); toast("Deleted");
};
const pathOf = u => { const m = String(u).split(`/object/public/${BUCKET}/`); return m[1] || null; };
const dropFiles = urls => { const p = urls.map(pathOf).filter(Boolean); return p.length ? sb.storage.from(BUCKET).remove(p) : null; };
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

/* ---------- shared list row ---------- */
const arrows = (i, n) => `<span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < n - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span>`;
const simpleRow = (id, info, i, n, extra = "", tool = "", tapInfo = true) => `<article class="row ${extra}" data-id="${esc(id)}" style="grid-template-columns:1fr"><div class="info" ${tapInfo ? 'data-a="edit"' : 'style="cursor:auto"'}>${info}</div>
  <div class="ctl"><button data-a="edit">Edit</button>${tool}${arrows(i, n)}<button class="del" data-a="del">Delete</button></div></article>`;
const listView = (title, rows, empty) => `<div class="vh"><h1>${title}</h1><button class="btn" data-a="new">+ Add</button></div><div class="list">${rows || `<p class="empty">${empty}</p>`}</div>`;

/* ---------- shell ---------- */
function shell() {
  app.innerHTML = `<header class="top-bar"><img src="${esc(C.logo)}" alt="from.luve"><span class="ttl">Admin</span><a class="link" href="index.html" target="_blank" rel="noopener">View site</a><button class="link" data-a="out">Sign out</button></header>
  <nav class="tabs" aria-label="Sections">${[["products", "Products"], ["categories", "Categories"], ["faq", "FAQ"], ["journal", "Journal"], ["settings", "Settings"]].map(t => `<button data-t="${t[0]}">${t[1]}</button>`).join("")}</nav>
  <main id="view"></main>`;
}
function draw() {
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.t === S.tab));
  const v = $("#view"); if (!v) return;
  if (S.tab === "products") { if (!$("#plist")) v.innerHTML = prodView(); drawList(); }
  else v.innerHTML = { categories: catView, faq: faqView, journal: artView, settings: setView }[S.tab]();
}

/* ---------- products ---------- */
const prodView = () => `<div class="vh"><h1>Products</h1><button class="btn" data-a="new">+ Add</button></div>
  <input type="search" id="q" placeholder="Search products" value="${esc(S.q)}" aria-label="Search products">
  <div class="chips scroll" id="pchips"></div><div class="list" id="plist"></div>`;
const filtered = () => S.prods.filter(p => (S.cat === "all" || p.category_slug === S.cat) && p.name.toLowerCase().includes(S.q.trim().toLowerCase()));
function drawList() {
  $("#pchips").innerHTML = [["all", "All"], ...S.cats.map(c => [c.slug, c.label])].map(([k, l]) => `<button class="chip ${S.cat === k ? "on" : ""}" data-c="${esc(k)}">${esc(l)}</button>`).join("");
  const l = filtered();
  $("#plist").innerHTML = l.length ? l.map((p, i) => `<article class="row ${p.visible ? "" : "dim"}" data-id="${p.id}">
    <button class="thumb" data-a="edit" aria-label="Edit ${esc(p.name)}"><img src="${esc(p.images[0] || NOIMG)}" alt=""></button>
    <div class="info" data-a="edit"><b>${esc(p.name)}</b><small>${esc(catLabel(p.category_slug))}</small>
      <div class="tags">${p.featured ? "<i>Featured</i>" : ""}${p.in_stock ? "" : '<i class="warn">Sold out</i>'}${p.visible ? "" : '<i class="mute">Hidden</i>'}</div></div>
    <div class="ctl"><button data-a="stock">${p.in_stock ? "Mark sold out" : "Mark in stock"}</button><button data-a="vis">${p.visible ? "Hide" : "Show"}</button>${arrows(i, l.length)}<button class="del" data-a="del">Delete</button></div></article>`).join("")
    : `<p class="empty">${S.prods.length ? "No products match your search." : "No products yet. Tap + Add to create the first one."}</p>`;
}
async function patch(p, f) {
  const old = {}; for (const k in f) old[k] = p[k];
  Object.assign(p, f); drawList();
  const { error } = await sb.from("products").update(f).eq("id", p.id);
  if (error) { Object.assign(p, old); drawList(); fail(error); }
}
function prodForm(p) {
  const isNew = !p;
  p = p || { name: "", category_slug: S.cat !== "all" ? S.cat : (S.cats[0] || {}).slug, description: "", price: null, images: [], variants: [], in_stock: true, featured: false, visible: true };
  let imgs = p.images.slice(); const removed = [];
  const opts = () => S.cats.map(c => `<option value="${esc(c.slug)}" ${c.slug === p.category_slug ? "selected" : ""}>${esc(c.label)}</option>`).join("") + '<option value="__new">+ New category...</option>';
  sheet(isNew ? "Add product" : "Edit product", `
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
    const paint = busy => {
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
      for (const f of files) { try { imgs.push(await upload(f, "p")); } catch (x) { fail(x); } }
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
const catView = () => listView("Categories", S.cats.map((c, i) => simpleRow(c.slug, `<b>${esc(c.label)}</b><small>${esc(c.blurb || "No description")}</small><small>${S.prods.filter(p => p.category_slug === c.slug).length} products</small>`, i, S.cats.length)).join(""), "No categories yet.");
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
const faqView = () => listView("FAQ", S.faqs.map((q, i) => simpleRow(q.id, `<b>${esc(q.question)}</b><small>${esc(q.answer.slice(0, 110))}${q.answer.length > 110 ? "..." : ""}</small>`, i, S.faqs.length)).join(""), "No questions yet. Tap + Add.");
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

/* ---------- Journal text format ----------
## Title, ### Subheading, #### Small heading, [b]bold[/b], [i]italic[/i], [br] blank line,
![](url) photo, [table] rows (cells split by |, first row = header) [/table] */
const splitCells = l => {
  const out = []; let c = "";
  for (let k = 0; k < l.length; k++) {
    const ch = l[k];
    if (ch === "\\" && l[k + 1] === "|") { c += "|"; k++; }
    else if (ch === "|") { out.push(c.trim()); c = ""; }
    else c += ch;
  }
  out.push(c.trim()); return out;
};
const colName = i => { let s = "", n = i + 1; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
const jInline = s => esc(s).replace(/\[(\/?)([bi])\]/g, "<$1$2>")
  .replace(/(^|[^\w])\*(?=\S)([^*]*?[^\s*])\*(?!\w)/g, "$1<b>$2</b>").replace(/(^|[^\w])_(?=\S)([^_]*?[^\s_])_(?!\w)/g, "$1<i>$2</i>");
/* A first column headed "No." is filled automatically when its first cell is 1 or A. */
const isNoHead = h => /^(no\.?|nomor|huruf)$/i.test(String(h || "").trim());
const modeOf = (head, first) => !isNoHead(head) ? "" : String(first).trim() === "1" ? "num" : String(first).trim() === "A" ? "abc" : "";
const autoLabel = (mode, i) => mode === "num" ? String(i) : mode === "abc" ? colName(i - 1) : null;
function numberRows(tb, mode) {
  const rows = [...tb.rows], forced = mode !== undefined;
  if (!forced) mode = modeOf(rows[0].cells[0].textContent, rows[1] ? rows[1].cells[0].textContent : "");
  rows.slice(1).forEach((r, i) => {
    const label = autoLabel(mode, i + 1), c = r.cells[0];
    c.contentEditable = String(label === null);
    c.classList.toggle("rt-num", label !== null);
    c.classList.toggle("rt-no", isNoHead(rows[0].cells[0].textContent));
    if (label !== null) c.textContent = label;
    else if (forced) c.textContent = "";
  });
}
function tableHtml(rows) {
  rows = rows.length ? rows : [[""]];
  const n = Math.max(1, ...rows.map(r => r.length)), head = rows[0][0];
  const mode = modeOf(head, rows[1] ? rows[1][0] || "" : "");
  const cell = (r, ri, i) => {
    const label = ri && !i ? autoLabel(mode, ri) : null;
    const cls = [ri ? "" : "rt-h", label === null ? "" : "rt-num", !i && isNoHead(head) ? "rt-no" : ""].join(" ").trim();
    return `<td class="${cls}" contenteditable="${label === null}">${esc(label ?? r[i] ?? "")}</td>`;
  };
  const body = rows.map((r, ri) => `<tr>${Array.from({ length: n }, (_, i) => cell(r, ri, i)).join("")}</tr>`).join("");
  return `<div class="rt-tw" contenteditable="false"><table class="rt-tbl"><tbody>${body}</tbody></table></div><p><br></p>`;
}
function toHtml(body) {
  const L = String(body || "").replace(/\r/g, "").split("\n"), out = [];
  for (let k = 0; k < L.length; k++) {
    const l = L[k], t = l.trim(); if (!t) continue;
    if (t === "[br]") { out.push("<p><br></p>"); continue; }
    if (t === "[table]") {
      const rows = []; k++;
      while (k < L.length && L[k].trim() !== "[/table]") { rows.push(splitCells(L[k])); k++; }
      out.push(tableHtml(rows)); continue;
    }
    const pic = t.match(/^!\[\]\((https?:\/\/[^\s)]+)\)(?:\{([^|}]*)\|([^}]*)\})?$/);
    if (pic) { out.push(`<p><img src="${esc(pic[1])}" alt="" data-link="${esc(pic[2] || "")}" data-name="${esc(pic[3] || "")}"></p>`); continue; }
    const m = t.match(/^(#{2,4})\s*(.+)$/), tag = m ? "h" + m[1].length : "p";
    out.push(`<${tag}>${jInline(m ? m[2] : l.replace(/\s+$/, ""))}</${tag}>`);
  }
  return out.join("") || "<p><br></p>";
}
function toText(root) {
  const lines = []; let cur = "", head = "", afterTable = false;
  const push = l => { if (l === "[br]" && afterTable) { afterTable = false; return; } afterTable = l === "[/table]"; lines.push(l); };
  const clean = s => s.replace(/\u00a0/g, " ").replace(/\[\/b\]\[b\]|\[\/i\]\[i\]/g, "");
  const flush = () => { const t = clean(cur).replace(/\s+$/, ""); if (t.trim()) push(head + t); cur = ""; };
  const cell = td => td.textContent.replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
  const tableOut = tb => {
    push("[table]"); [...tb.rows].forEach(tr => push([...tr.querySelectorAll("td")].map(cell).join(" | "))); push("[/table]");
  };
  const walk = (n, b, i) => {
    if (n.nodeType === 3) {
      let t = n.nodeValue.replace(/\n/g, " ");
      if (t.trim()) { if (i) t = `[i]${t}[/i]`; if (b && !head) t = `[b]${t}[/b]`; }
      cur += t; return;
    }
    if (n.nodeName === "BR") return flush();
    if (n.nodeName === "IMG") { flush(); const link = n.dataset.link || "", name = n.dataset.name || ""; push(`![](${n.getAttribute("src")})` + (link || name ? `{${link}|${name}}` : "")); return; }
    if (n.classList && n.classList.contains("rt-tw")) { flush(); const tb = n.querySelector("table"); if (tb) tableOut(tb); return; }
    const isBlock = /^(P|DIV|H[1-6]|LI|UL|OL|BLOCKQUOTE)$/.test(n.nodeName), before = head;
    if (isBlock) { flush(); const h = n.nodeName.match(/^H([1-6])$/); if (h) head = "#".repeat(Math.min(4, Math.max(2, +h[1]))) + " "; }
    const bb = b || /^(B|STRONG)$/.test(n.nodeName), ii = i || /^(I|EM)$/.test(n.nodeName);
    n.childNodes.forEach(c => walk(c, bb, ii));
    if (isBlock) {
      flush();
      if (/^(P|DIV)$/.test(n.nodeName) && !n.textContent.replace(/\u00a0/g, " ").trim() && !n.querySelector("img,table")) push("[br]");
      head = before;
    }
  };
  root.childNodes.forEach(c => walk(c, false, false)); flush();
  while (lines.length && lines[lines.length - 1] === "[br]") lines.pop();
  while (lines.length && lines[0] === "[br]") lines.shift();
  return lines.join("\n");
}

/* ---------- photo source ---------- */
const sourceFields = (name, link) => `
  <div class="field"><label>Source name</label><input name="srcName" maxlength="80" placeholder="e.g. Pinterest" value="${esc(name)}"></div>
  <div class="field"><label>Source link</label><input name="srcLink" inputmode="url" autocapitalize="off" placeholder="https://" value="${esc(link)}"></div>`;
function cleanSource(name, link) {
  name = String(name || "").replace(/[|{}]/g, "").trim(); link = String(link || "").trim();
  if (link) {
    if (!/^https?:\/\//i.test(link)) link = "https://" + link;
    try { link = new URL(link).href.replace(/\|/g, "%7C").replace(/\}/g, "%7D"); } catch (x) { throw new Error("That source link does not look right."); }
  }
  return { name, link };
}

/* ---------- Word (.docx) import ---------- */
const MAMMOTH = "https://cdn.jsdelivr.net/npm/mammoth@1.12.0/mammoth.browser.min.js";
let mammothJob = null;
const loadMammoth = () => window.mammoth ? Promise.resolve(window.mammoth) : (mammothJob = mammothJob || new Promise((res, rej) => {
  const el = Object.assign(document.createElement("script"), { src: MAMMOTH });
  el.onload = () => res(window.mammoth);
  el.onerror = () => { el.remove(); mammothJob = null; rej(new Error("Could not load the Word reader. Check your connection and try again.")); };
  document.head.append(el);
}));
/* Turns the converted Word HTML into { title, sub, body } using the journal text format, keeping the file's order. */
function docxToJournal(html) {
  const blocks = [...new DOMParser().parseFromString(html, "text/html").body.children];
  const plain = n => n.textContent.replace(/\s+/g, " ").trim();
  const isText = n => n && /^(P|H[1-6])$/.test(n.nodeName) && plain(n) && !n.querySelector("img");
  const take = n => { blocks.splice(blocks.indexOf(n), 1); return plain(n); };
  const firstFilled = () => blocks.find(n => plain(n) || n.querySelector("img"));
  let title = "", sub = "";
  const t = blocks.find(n => n.matches(".doc-title") && plain(n)) || firstFilled();
  if (isText(t) && plain(t).length <= 160) title = take(t);
  const s = blocks.find(n => n.matches(".doc-sub") && plain(n)) || (title ? firstFilled() : null);
  if (isText(s) && (s.matches(".doc-sub") || (s.nodeName === "P" && plain(s).length <= 200))) sub = take(s);

  const lines = [];
  const inline = (node, head) => {
    let cur = ""; const out = [];
    const flush = () => { const x = cur.replace(/\[\/b\]\[b\]|\[\/i\]\[i\]/g, "").replace(/\s+$/, ""); if (x.trim()) out.push(x); cur = ""; };
    const walk = (n, b, i) => {
      if (n.nodeType === 3) {
        let x = n.nodeValue.replace(/[\n\t ]/g, " ");
        if (x.trim()) { if (i) x = `[i]${x}[/i]`; if (b && !head) x = `[b]${x}[/b]`; }
        cur += x; return;
      }
      if (n.nodeName === "BR") return flush();
      if (n.nodeName === "IMG") { flush(); out.push({ img: n.getAttribute("src") }); return; }
      if (/^(UL|OL)$/.test(n.nodeName)) return;
      n.childNodes.forEach(c => walk(c, b || /^(B|STRONG)$/.test(n.nodeName), i || /^(I|EM)$/.test(n.nodeName)));
    };
    node.childNodes.forEach(c => walk(c, false, false)); flush();
    return out;
  };
  const add = (node, head = "", mark = "") => inline(node, head).forEach(x => {
    if (typeof x !== "string") return lines.push(x);
    lines.push(head + mark + x); mark = "";
  });
  const list = (el, depth) => [...el.children].forEach((li, i) => {
    add(li, "", "   ".repeat(depth) + (el.nodeName === "OL" ? `${i + 1}. ` : "• "));
    [...li.children].filter(c => /^(UL|OL)$/.test(c.nodeName)).forEach(c => list(c, depth + 1));
  });
  const table = tb => {
    const photos = [];
    lines.push("[table]");
    [...tb.rows].forEach(tr => lines.push([...tr.cells].flatMap(td => {
      td.querySelectorAll("img").forEach(im => photos.push({ img: im.getAttribute("src") }));
      const parts = td.children.length ? [...td.children] : [td];
      const text = parts.map(plain).filter(Boolean).join(" ").replace(/\|/g, "\\|");
      return [text, ...Array(td.colSpan - 1).fill("")];
    }).join(" | ")));
    lines.push("[/table]", ...photos);
  };
  blocks.forEach(n => {
    if (n.nodeName === "TABLE") return table(n);
    if (/^(UL|OL)$/.test(n.nodeName)) return list(n, 0);
    if (n.nodeName === "P" && !plain(n) && !n.querySelector("img")) return lines.push("[br]");
    const h = n.nodeName.match(/^H([1-6])$/);
    add(n, h ? "#".repeat(Math.min(4, Math.max(2, +h[1] + (+h[1] === 1 ? 1 : 0)))) + " " : "");
  });
  while (lines[0] === "[br]") lines.shift();
  while (lines[lines.length - 1] === "[br]") lines.pop();
  return { title, sub, lines };
}
async function readDocx(file, onStep) {
  const m = await loadMammoth(), photos = [];
  const { value } = await m.convertToHtml({ arrayBuffer: await file.arrayBuffer() }, {
    ignoreEmptyParagraphs: false,
    styleMap: ["p[style-name='Title'] => p.doc-title:fresh", "p[style-name='Subtitle'] => p.doc-sub:fresh"],
    convertImage: m.images.imgElement(async image => {
      photos.push(new Blob([await image.readAsArrayBuffer()], { type: image.contentType }));
      return { src: "docx-photo:" + (photos.length - 1) };
    })
  });
  const doc = docxToJournal(value), urls = [], body = [];
  let skipped = 0, n = 0;
  const total = doc.lines.filter(x => typeof x !== "string").length;
  for (const x of doc.lines) {
    if (typeof x === "string") { body.push(x); continue; }
    onStep(`Uploading photo ${++n} of ${total}...`);
    const blob = photos[+x.img.split(":")[1]];
    try { const url = await upload(blob, "a"); urls.push(url); body.push(`![](${url})`); }
    catch (e) { skipped++; }
  }
  return { title: doc.title.slice(0, 160), sub: doc.sub.slice(0, 200), body: body.join("\n"), skipped };
}

/* ---------- Journal ---------- */
/* quick show / hide from the list; same "visible" value as the checkbox in Edit */
const eyeBtn = on => {
  const label = on ? "Visible on the website. Tap to hide." : "Hidden. Tap to show on the website.";
  const shape = '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>' + (on ? "" : '<path d="M4 4l16 16"/>');
  return `<button type="button" data-a="eye" aria-pressed="${!!on}" aria-label="${label}" title="${label}" style="display:inline-grid;place-items:center;width:44px;min-width:44px;padding:0"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg></button>`;
};
async function toggleArt(r, btn) {
  const visible = !r.visible; btn.disabled = true;
  try {
    const { error } = await sb.from("journal").update({ visible }).eq("id", r.id);
    if (error) throw error;
    /* keep an unsaved draft of this entry in step, so restoring it does not undo the change */
    try {
      const key = "fromluve:journal-draft:" + r.id, draft = JSON.parse(localStorage.getItem(key));
      if (draft) localStorage.setItem(key, JSON.stringify({ ...draft, d: JSON.stringify({ ...JSON.parse(draft.d), v: visible }) }));
    } catch (x) {}
    await refresh(); toast(visible ? "Now visible on the website" : "Hidden from the website");
  } catch (x) { btn.disabled = false; throw x; }
}
const artView = () => listView("Journal", S.arts.map((r, i) => simpleRow(r.id, `<b>${esc(r.title)}</b><small>${esc(r.subtitle || "")}</small>${r.visible ? "" : '<div class="tags"><i class="mute">Hidden</i></div>'}`, i, S.arts.length, r.visible ? "" : "dim", eyeBtn(r.visible), false)).join(""), "No entries yet. Tap + Add.");
function artForm(a) {
  let img = (a && a.image) || ""; const old = img;
  const DKEY = "fromluve:journal-draft:" + (a ? a.id : "new");
  const svgI = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
  const ICON_FULL = svgI("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"), ICON_EXIT = svgI("M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5");
  const chip = (attr, label) => `<button type="button" class="chip" ${attr}>${label}</button>`;
  sheet(a ? "Edit Journal" : "New Journal", `
    <div class="field"><label>Import from Word</label><div class="rt-drop"><span data-docmsg>Drop a .docx file here</span>${chip("data-doc", "Choose file")}<input type="file" class="rt-doc" accept=".docx" hidden></div><small>The first line becomes the Title, the next short line becomes the Subheading, and the rest fills the Journal text in the same order. Check the result, then tap Save.</small></div>
    <div class="field"><label>Title</label><input name="title" required maxlength="160" value="${esc(a && a.title)}"></div>
    <div class="field"><label>Subheading</label><input name="sub" maxlength="200" value="${esc(a && a.subtitle)}"></div>
    <div class="field"><label>Photo</label><div id="ph"></div><small>The photo is resized automatically.</small></div>
    ${sourceFields(a && a.image_source_name, a && a.image_source)}
    <div class="field rt-field"><label>Journal text</label>
      <div class="chips rt-bar">
        ${chip('data-f="bold"', "<b>Bold</b>")}${chip('data-f="italic"', "<i>Italic</i>")}${chip('data-f="h2"', "Title")}${chip('data-f="h3"', "Subheading")}${chip("data-img", "+ Photo")}
        <div class="rt-dd">${chip("data-dd", "Table &#9662;")}
          <div class="rt-menu" hidden>
            <label>No.<select data-thd><option value="num">1, 2, 3</option><option value="abc">A, B, C</option><option value="">Blank</option></select></label>
            <div class="rt-msep" data-mode></div>
            <div class="rt-prev" data-prev></div>
            <div class="rt-mgrid">${chip('data-size="1,0"', "+ Row")}${chip('data-size="0,1"', "+ Column")}${chip('data-size="-1,0"', "- Row")}${chip('data-size="0,-1"', "- Column")}</div>
            ${chip("data-insert", "Insert table")}
            ${chip("data-del", "Delete table")}
          </div>
        </div>
        <span class="rt-sp"></span><span class="rt-status" aria-live="polite"></span>
        <input type="file" class="rt-file" accept="image/*" hidden></div>
      <div class="rt-wrap"><button type="button" class="rt-fs" data-full title="Fullscreen" aria-label="Fullscreen">${ICON_FULL}</button>
      <div class="rt" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Journal text">${toHtml(a && a.body)}</div></div>
      <small>Enter adds a blank line. To add a photo or table, tap a line first. To change rows or columns, tap a cell, then open Table. Numbers fill in automatically, Tab moves to the next cell, Enter moves down, and the first row is the header. Tap a photo to add its source or remove it.</small></div>
    <label class="sw"><input type="checkbox" name="vis" ${!a || a.visible ? "checked" : ""}>Visible on the website</label>`,
  async d => {
    if ($("#ph", d).querySelector(".busy") || $("[data-img]", d).disabled) throw new Error("Wait for the photo to finish uploading.");
    const f = new FormData($("form", d)), title = f.get("title").trim();
    if (!title) throw new Error("Please enter a title.");
    const base = slugOf(title, "journal");
    let slug = (a && a.slug) || base, n = 2; while (S.arts.some(x => x.slug === slug && (!a || x.id !== a.id))) slug = base + "-" + n++;
    const row = { title, slug, subtitle: f.get("sub").trim(), image: img, body: toText($(".rt", d)), visible: f.get("vis") === "on" };
    const src = cleanSource(f.get("srcName"), f.get("srcLink"));
    /* these two columns are only sent when used, so saving still works without them */
    if (src.name || src.link || (a && "image_source" in a)) Object.assign(row, { image_source: src.link, image_source_name: src.name });
    const { error } = a ? await sb.from("journal").update(row).eq("id", a.id) : await sb.from("journal").insert({ ...row, sort_order: nextOrder(S.arts) });
    if (error) throw error;
    d.dataset.saved = "1"; localStorage.removeItem(DKEY);
    if (old && old !== img) dropFiles([old]);
    await refresh(); toast("Saved");
  },
  d => {
    d.classList.add("rt-sheet");
    const ed = $(".rt", d), form = $("form", d), status = $(".rt-status", d);
    const fT = $("[name=title]", d), fS = $("[name=sub]", d), fV = $("[name=vis]", d);
    const btns = [...d.querySelectorAll("[data-f]")];
    const imgBtn = $("[data-img]", d), file = $(".rt-file", d), fullBtn = $("[data-full]", d);
    const noFocus = b => { b.onmousedown = e => e.preventDefault(); };

    /* draft autosave (browser only, until Save) */
    const fN = $("[name=srcName]", d), fL = $("[name=srcLink]", d);
    const snap = () => JSON.stringify({ n: fN.value, l: fL.value, t: fT.value, s: fS.value, i: img, b: toText(ed), v: fV.checked });
    const base0 = snap(); let timer = 0;
    const saveDraft = () => {
      if (!d.isConnected || d.dataset.saved) return;
      const s = snap();
      if (s === base0) { localStorage.removeItem(DKEY); status.textContent = ""; return; }
      try { localStorage.setItem(DKEY, JSON.stringify({ at: Date.now(), d: s })); status.textContent = "Draft saved " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }
      catch (x) { status.textContent = "Could not save draft"; }
    };
    const queue = () => { clearTimeout(timer); status.textContent = "Saving draft..."; timer = setTimeout(saveDraft, 700); };
    form.addEventListener("input", queue); form.addEventListener("change", queue);

    /* close only with X / Cancel */
    d.onclick = async e => {
      if (!e.target.closest(".x,[data-close]")) return;
      if (snap() !== base0 && !(await confirmBox("Discard your changes? Anything not saved will be lost.", "Discard"))) return;
      clearTimeout(timer); d.dataset.saved = "1"; localStorage.removeItem(DKEY); d.remove();
    };

    /* fullscreen */
    noFocus(fullBtn);
    fullBtn.onclick = () => {
      const on = d.classList.toggle("full");
      fullBtn.innerHTML = on ? ICON_EXIT : ICON_FULL; fullBtn.title = on ? "Exit fullscreen" : "Fullscreen";
      ed.focus({ preventScroll: true }); ed.scrollTop = 0;
    };
    d.addEventListener("keydown", e => { if (e.key === "Escape" && d.classList.contains("full")) { e.stopPropagation(); fullBtn.click(); } });

    /* selection helpers */
    let lastNode = null;
    const onSel = () => {
      if (!d.isConnected) return document.removeEventListener("selectionchange", onSel);
      const n = getSelection().anchorNode; if (n && ed.contains(n)) lastNode = n;
    };
    document.addEventListener("selectionchange", onSel);
    const curNode = () => { const n = getSelection().anchorNode; return n && ed.contains(n) ? n : (lastNode && ed.contains(lastNode) ? lastNode : null); };
    const topBlock = () => { let n = curNode(); if (n && n !== ed) { while (n.parentNode !== ed) n = n.parentNode; return n; } return null; };
    const cellOf = () => { const n = curNode(); if (!n) return null; const el = n.nodeType === 1 ? n : n.parentNode, c = el && el.closest ? el.closest("td") : null; return c && ed.contains(c) ? c : null; };
    const focusCell = c => { if (!c) return; const r = document.createRange(); r.selectNodeContents(c); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };

    /* import a Word file */
    const drop = $(".rt-drop", d), docBtn = $("[data-doc]", d), docFile = $(".rt-doc", d), docMsg = $("[data-docmsg]", d);
    let importing = false;
    const importDoc = async f => {
      if (!f || importing) return;
      if (!/\.docx$/i.test(f.name)) return toast("Only Word .docx files work for now.", true);
      if (imgBtn.disabled) return toast("Wait for the photo to finish uploading.", true);
      if ((fT.value.trim() || fS.value.trim() || toText(ed)) && !(await confirmBox("Replace the current title, subheading and text with this file?", "Replace"))) return;
      importing = imgBtn.disabled = docBtn.disabled = true; docMsg.textContent = "Reading file...";
      try {
        const r = await readDocx(f, m => { docMsg.textContent = m; });
        if (d.isConnected) {
          fT.value = r.title; fS.value = r.sub; ed.innerHTML = toHtml(r.body); lastNode = null; queue();
          toast(r.skipped ? `Imported, but ${r.skipped} photo(s) could not be uploaded.` : "Imported. Check it, then tap Save.", !!r.skipped);
        }
      } catch (x) { fail(x); }
      importing = imgBtn.disabled = docBtn.disabled = false; docMsg.textContent = "Drop a .docx file here";
    };
    docBtn.onclick = () => docFile.click();
    docFile.onchange = () => { const f = docFile.files[0]; docFile.value = ""; importDoc(f); };
    const hasFiles = e => [...((e.dataTransfer && e.dataTransfer.types) || [])].includes("Files");
    d.addEventListener("dragover", e => { if (hasFiles(e)) { e.preventDefault(); drop.classList.add("over"); } });
    d.addEventListener("dragleave", e => { if (!d.contains(e.relatedTarget)) drop.classList.remove("over"); });
    d.addEventListener("drop", e => { if (hasFiles(e)) { e.preventDefault(); drop.classList.remove("over"); importDoc(e.dataTransfer.files[0]); } });

    /* photo inside text */
    noFocus(imgBtn);
    let after = null;
    imgBtn.onclick = () => { after = topBlock(); file.click(); };
    file.onchange = async () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      imgBtn.disabled = true; imgBtn.textContent = "Uploading...";
      try {
        const box = document.createElement("p"), im = document.createElement("img"), next = document.createElement("p");
        im.src = await upload(f, "a"); im.alt = ""; box.append(im); next.innerHTML = "<br>";
        if (after && after.parentNode === ed) after.after(box); else ed.append(box);
        if (!box.nextSibling) box.after(next);
        getSelection().collapse(box.nextSibling, 0); queue();
      } catch (x) { fail(x); }
      imgBtn.disabled = false; imgBtn.textContent = "+ Photo";
    };
    ed.onclick = e => {
      const im = e.target.closest("img"); if (!im) return;
      const box = sheet("Photo source", sourceFields(im.dataset.name, im.dataset.link) + `<button type="button" class="btn danger" data-remove>Remove photo</button>`,
        async s => {
          const src = cleanSource($("[name=srcName]", s).value, $("[name=srcLink]", s).value);
          im.dataset.name = src.name; im.dataset.link = src.link; queue();
        });
      $("[data-remove]", box).onclick = () => { im.remove(); box.remove(); queue(); };
    };

    /* tables: first row = header; +/- edit the selected table, or the new-table preview when none is selected */
    const menu = $(".rt-menu", d), ddBtn = $("[data-dd]", d), thd = $("[data-thd]", d);
    const size = { rows: 4, cols: 4 }; /* header + 3 rows, "No." + 3 columns */
    const newRows = () => Array.from({ length: size.rows }, (_, r) => Array.from({ length: size.cols }, (_, c) =>
      c ? "" : r === 0 ? "No." : r === 1 ? autoLabel(thd.value, 1) || "" : ""));
    const selTable = () => { const c = cellOf(); return c && c.closest("table"); };
    const preview = () => {
      const tb = selTable(), rows = tb ? [...tb.rows].map(r => [...r.cells].map(c => c.textContent)) : newRows();
      $("[data-mode]", d).textContent = tb ? "Selected table" : "New table";
      $("[data-prev]", d).innerHTML = tableHtml(rows).replace(/ contenteditable="\w+"/g, "").replace("<p><br></p>", "")
        + `<small>${rows.length - 1} rows × ${rows[0].length - (isNoHead(rows[0][0]) ? 1 : 0)} columns</small>`;
    };
    const resize = (cell, r, c) => {
      const tb = cell.closest("table"), tr = cell.parentNode, ri = tr.rowIndex, ci = cell.cellIndex;
      const mode = modeOf(tb.rows[0].cells[0].textContent, tb.rows[1] ? tb.rows[1].cells[0].textContent : "");
      let row = ri, col = ci;
      if (r > 0) { const nr = tb.insertRow(ri + 1); [...tr.cells].forEach(() => nr.insertCell().contentEditable = "true"); row++; }
      else if (r < 0) {
        if (!ri) return toast("Tap a row below the header first.", true);
        tr.remove(); row = Math.min(ri, tb.rows.length - 1);
      } else if (c > 0) {
        [...tb.rows].forEach((x, i) => { const n = x.insertCell(ci + 1); n.contentEditable = "true"; if (!i) n.className = "rt-h"; }); col++;
      } else {
        if (tr.cells.length < 2) return toast("A table needs at least one column.", true);
        [...tb.rows].forEach(x => x.deleteCell(ci)); col = Math.min(ci, tr.cells.length - 1);
      }
      if (mode && isNoHead(tb.rows[0].cells[0].textContent)) numberRows(tb, mode);
      else if (isNoHead(tb.rows[0].cells[0].textContent)) [...tb.rows].forEach(x => x.cells[0].classList.add("rt-no"));
      const target = tb.rows[row].cells[col];
      focusCell(target.isContentEditable ? target : target.nextElementSibling || target);
      lastNode = target; preview(); queue();
    };
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    thd.onchange = () => {
      const tb = selTable();
      if (tb && isNoHead(tb.rows[0].cells[0].textContent)) { numberRows(tb, thd.value); queue(); }
      preview();
    };
    noFocus(ddBtn); ddBtn.onclick = () => { menu.hidden = !menu.hidden; if (!menu.hidden) preview(); };
    d.addEventListener("mousedown", e => { if (!menu.hidden && !e.target.closest(".rt-dd")) menu.hidden = true; });
    d.querySelectorAll("[data-size]").forEach(b => {
      noFocus(b);
      b.onclick = () => {
        const [r, c] = b.dataset.size.split(",").map(Number), cell = cellOf();
        if (cell) return resize(cell, r, c);
        size.rows = clamp(size.rows + r, 2, 20); size.cols = clamp(size.cols + c, 1, 8); preview();
      };
    });
    const insertBtn = $("[data-insert]", d), delBtn = $("[data-del]", d);
    noFocus(insertBtn); noFocus(delBtn);
    insertBtn.onclick = () => {
      menu.hidden = true;
      let blk = topBlock();
      const tmp = document.createElement("div"); tmp.innerHTML = tableHtml(newRows());
      const nodes = [...tmp.childNodes];
      if (blk) nodes.forEach(n => { blk.after(n); blk = n; }); else ed.append(...nodes);
      focusCell(nodes[0].querySelector('tr + tr td[contenteditable="true"]') || nodes[0].querySelector('td')); queue();
    };
    delBtn.onclick = async () => {
      const c = cellOf(); if (!c) return toast("Tap a table cell first.", true);
      menu.hidden = true;
      if (await confirmBox("Delete this table?", "Delete")) { c.closest(".rt-tw").remove(); queue(); }
    };
    const addRow = tb => {
      const row = tb.insertRow();
      for (let i = 0; i < tb.rows[0].cells.length; i++) row.insertCell().contentEditable = "true";
      numberRows(tb); queue();
    };
    const editable = c => c.isContentEditable ? c : c.nextElementSibling || c;
    ed.addEventListener("keydown", e => {
      const c = cellOf(); if (!c || (e.key !== "Enter" && e.key !== "Tab") || (e.key === "Enter" && e.shiftKey)) return;
      e.preventDefault();
      const tb = c.closest("table"), cells = () => [...tb.querySelectorAll('td[contenteditable="true"]')];
      const i = cells().indexOf(c);
      if (e.key === "Tab") {
        if (e.shiftKey) return focusCell(cells()[i - 1] || c);
        if (!cells()[i + 1]) addRow(tb);
        return focusCell(cells()[i + 1] || c);
      }
      const ri = c.parentNode.rowIndex;
      if (ri === tb.rows.length - 1) addRow(tb);
      focusCell(editable(tb.rows[ri + 1].cells[c.cellIndex]));
    });

    /* bold / italic / headings */
    const block = () => {
      let n = getSelection().anchorNode;
      if (!n || !ed.contains(n)) return "";
      for (; n && n !== ed; n = n.parentNode) if (/^H[234]$/.test(n.nodeName)) return n.nodeName.toLowerCase();
      return "p";
    };
    const state = () => {
      const k = block();
      btns.forEach(b => {
        const f = b.dataset.f;
        const on = k && (f === "bold" ? k === "h4" || (k === "p" && document.queryCommandState("bold")) : f === "italic" ? document.queryCommandState("italic") : f === "h3" ? k === "h3" || k === "h4" : k === f);
        b.classList.toggle("on", !!on);
      });
    };
    btns.forEach(b => {
      noFocus(b);
      b.onclick = () => {
        if (!ed.contains(getSelection().anchorNode)) ed.focus();
        const f = b.dataset.f;
        if ((f === "h2" || f === "h3") && cellOf()) return toast("Headings can't be used inside a table cell.", true);
        document.execCommand("styleWithCSS", false, false);
        const k = block(), set = t => document.execCommand("formatBlock", false, `<${t}>`);
        if (f === "italic") document.execCommand("italic");
        else if (f === "bold") { if (k === "h3") set("h4"); else if (k === "h4") set("h3"); else if (k !== "h2") document.execCommand("bold"); }
        else set(k === f || (f === "h3" && k === "h4") ? "p" : f);
        state(); queue();
      };
    });
    ed.onfocus = () => document.execCommand("defaultParagraphSeparator", false, "p");
    ed.onpaste = e => {
      e.preventDefault(); let t = e.clipboardData.getData("text/plain");
      if (cellOf()) t = t.replace(/\s*\n\s*/g, " ");
      document.execCommand("insertText", false, t);
    };
    ed.onkeyup = ed.onmouseup = ed.oninput = state;

    /* cover photo */
    const ph = $("#ph", d);
    const paint = busy => {
      ph.innerHTML = (img ? `<div class="ph"><img src="${esc(img)}" alt=""><div><button type="button" data-p="x" aria-label="Remove photo">&#10005;</button></div></div>` : "")
        + (busy ? '<div class="ph add busy">Uploading...</div>' : "")
        + `<label class="ph add">${img ? "Change photo" : "+ Add photo"}<input type="file" accept="image/*" hidden></label>`;
    };
    paint();
    ph.onclick = e => { if (e.target.closest("[data-p]")) { img = ""; paint(); queue(); } };
    ph.onchange = async e => {
      if (e.target.type !== "file") return;
      const f = e.target.files[0]; if (!f) return; paint(true);
      try { img = await upload(f, "a"); } catch (x) { fail(x); }
      paint(); queue();
    };

    /* restore unsaved draft */
    let draft = null; try { draft = JSON.parse(localStorage.getItem(DKEY)); } catch (x) {}
    if (draft && draft.d && draft.d !== base0) {
      confirmBox(`There is an unsaved draft from ${new Date(draft.at).toLocaleString()}. Restore it? (Cancel discards the draft.)`, "Restore").then(yes => {
        if (!yes) { localStorage.removeItem(DKEY); return; }
        const v = JSON.parse(draft.d); fT.value = v.t; fS.value = v.s; fV.checked = v.v; img = v.i; fN.value = v.n || ""; fL.value = v.l || ""; ed.innerHTML = toHtml(v.b); paint(); queue();
      });
    }
  });
}

/* ---------- settings ---------- */
const FIELDS = [["wa", "WhatsApp number", "Country code first, digits only. Example: 6281234567890"], ["announce", "Top announcement bar", "The pink bar at the very top of every page."], ["infobar", "Info bar", "The blue bar under the menu."]];
const setView = () => `<div class="vh"><h1>Settings</h1></div><form class="panel" id="sf">${FIELDS.map(([k, l, h]) => `<div class="field"><label for="s-${k}">${l}</label><input id="s-${k}" name="${k}" value="${esc(S.set[k] || "")}">${h ? `<span class="hint">${h}</span>` : ""}</div>`).join("")}<button class="btn" style="width:100%">Save settings</button></form>
  ${listView("Social media", S.socials.map((s, i) => simpleRow(s.id, `<b>${esc(s.label)}</b><small>${esc(s.url)}</small>`, i, S.socials.length)).join(""), "No social links yet. Tap + Add.").replace('class="vh"', 'class="vh" style="margin-top:28px"')}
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
  const t = e.target.closest("[data-t]"); if (t) { S.tab = t.dataset.t; return draw(); }
  const ch = e.target.closest("[data-c]"); if (ch) { S.cat = ch.dataset.c; return drawList(); }
  const a = e.target.closest("[data-a]"); if (!a) return;
  const act = a.dataset.a, row = a.closest("[data-id]"), id = row ? row.dataset.id : null;
  if (act === "out") { await sb.auth.signOut(); return; }
  const ud = act === "up" ? -1 : 1, reorder = act === "up" || act === "down";
  try {
    if (S.tab === "products") {
      const p = S.prods.find(x => x.id === id);
      if (act === "new") return prodForm();
      if (act === "edit") return prodForm(p);
      if (act === "stock") return patch(p, { in_stock: !p.in_stock });
      if (act === "vis") return patch(p, { visible: !p.visible });
      if (reorder) return move("products", "id", S.prods, filtered(), id, ud);
      if (act === "del") await del("products", "id", id, `Delete "${p.name}"? This cannot be undone.`, () => dropFiles(p.images));
    } else if (S.tab === "categories") {
      const c = S.cats.find(x => x.slug === id);
      if (act === "new") return catForm();
      if (act === "edit") return catForm(c);
      if (reorder) return move("categories", "slug", S.cats, S.cats, id, ud);
      if (act === "del") {
        const n = S.prods.filter(p => p.category_slug === id).length;
        if (n) return toast(`"${c.label}" still has ${n} product${n > 1 ? "s" : ""}. Move or delete them first.`, true);
        await del("categories", "slug", id, `Delete the category "${c.label}"?`);
      }
    } else if (S.tab === "settings") {
      const s = S.socials.find(x => x.id === id);
      if (act === "new") return socForm();
      if (act === "edit") return socForm(s);
      if (reorder) return move("social_links", "id", S.socials, S.socials, id, ud);
      if (act === "del") await del("social_links", "id", id, `Delete the "${s.label}" link?`);
    } else if (S.tab === "journal") {
      const r = S.arts.find(x => String(x.id) === id);
      if (act === "new") return artForm();
      if (act === "edit") return artForm(r);
      if (act === "eye") return await toggleArt(r, a);
      if (reorder) return move("journal", "id", S.arts, S.arts, r.id, ud);
      if (act === "del") await del("journal", "id", r.id, `Delete "${r.title}"? This cannot be undone.`, () => r.image && dropFiles([r.image]));
    } else if (S.tab === "faq") {
      const q = S.faqs.find(x => x.id === id);
      if (act === "new") return faqForm();
      if (act === "edit") return faqForm(q);
      if (reorder) return move("faqs", "id", S.faqs, S.faqs, id, ud);
      if (act === "del") await del("faqs", "id", id, "Delete this question?");
    }
  } catch (x) { fail(x); }
};
app.oninput = e => { if (e.target.id === "q") { S.q = e.target.value; drawList(); } };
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
    <style>#lp[type=password]{font-size:15px;letter-spacing:2px;line-height:normal}#lp[type=text]{letter-spacing:normal}</style>
    <label style="display:flex;align-items:center;gap:10px;margin:0 0 14px;cursor:pointer;font-size:16px"><input type="checkbox" id="lshow" style="width:20px;height:20px;margin:0;flex:none">Show password</label>
    <p class="err" id="lerr" role="alert"></p><button class="btn">Sign in</button></form>`;
  $("#lshow").onchange = e => { $("#lp").type = e.target.checked ? "text" : "password"; };
  $("#lf").onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), b = $("button", e.target); b.disabled = true; $("#lerr").textContent = "";
    const { error } = await sb.auth.signInWithPassword({ email: f.get("e").trim(), password: f.get("p") });
    if (error) { $("#lerr").textContent = /invalid/i.test(error.message) ? "Wrong email or password." : error.message; b.disabled = false; } else start();
  };
}
async function start() {
  shell(); $("#view").innerHTML = '<p class="empty">Loading...</p>';
  try { await load(); draw(); } catch (e) { $("#view").innerHTML = '<p class="empty">Could not load data. Check that schema.sql was run in Supabase, then reload.</p>'; fail(e); }
}
sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") login(); });
sb.auth.getSession().then(({ data }) => data.session ? start() : login());
})();
