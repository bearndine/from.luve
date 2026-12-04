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

/* ---------- shell ---------- */
function shell() {
  app.innerHTML = `<style>.rt-bar{position:sticky;top:0;z-index:2}.rt-bar .on{outline:2px solid #e2558f}.rt{min-height:45vh;max-height:62vh;overflow-y:auto;padding:12px 14px;border:1px solid #ddd;border-radius:12px;background:#fff;color:#222;font-size:18px;line-height:1.65;overflow-wrap:break-word}.rt{font-family:inherit}.rt-sheet .sheet-in{box-sizing:border-box;width:min(920px,100%)!important;max-width:920px!important}.rt img{display:block;max-width:100%;max-height:360px;height:auto;margin:12px auto;border-radius:12px;cursor:pointer}.rt,.rt p,.rt div{font-weight:400!important}.rt b,.rt strong,.rt b i,.rt i b{font-weight:800!important}.rt p,.rt div{margin:0 0 10px}.rt h2{font-size:29px;font-weight:700;line-height:1.3;margin:18px 0 8px}.rt h3{font-size:24px;font-weight:500;line-height:1.35;margin:14px 0 6px}.rt h4{font-size:20px;font-weight:700;line-height:1.4;margin:12px 0 6px}#app,.sheet{font-size:17px}.field{margin-bottom:20px!important}.field>label{display:block;font-size:15px!important;margin-bottom:8px!important}.sheet input:not([type=checkbox]):not([type=file]),.sheet select,.sheet textarea,#app input:not([type=checkbox]),#app select,#app textarea{font-size:17px!important}.field small,.hint{display:block;font-size:14.5px!important;line-height:1.5;margin-top:8px}.btn,.chip,.link,.tabs button{font-size:16px!important}.row .info b{font-size:18px!important}.row .info small{font-size:15px!important;line-height:1.5}.row .ctl button,.tags i{font-size:14px!important}.empty,.panel p{font-size:16px!important}.sw{font-size:17px!important}.rt-bar{display:flex!important;flex-wrap:wrap;gap:8px;margin-bottom:10px!important;padding:6px 0;background:#fff7fc}.rt-bar .chip{margin:0!important;min-height:42px;padding:8px 18px!important}.rt b,.rt strong,.rt h4,.rt h4 *{-webkit-text-stroke:.7px currentColor;paint-order:stroke fill}.tabs{position:sticky!important;top:0!important;bottom:auto!important;left:auto!important;right:auto!important;transform:none!important;z-index:30;box-shadow:0 2px 10px rgba(0,0,0,.06)}</style>
  <header class="top-bar"><img src="${esc(C.logo)}" alt="from.luve"><span class="ttl">Admin</span><a class="link" href="index.html" target="_blank" rel="noopener">View site</a><button class="link" data-a="out">Sign out</button></header>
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
    <div class="ctl"><button data-a="stock">${p.in_stock ? "Mark sold out" : "Mark in stock"}</button><button data-a="vis">${p.visible ? "Hide" : "Show"}</button>
      <span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < l.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span>
      <button class="del" data-a="del">Delete</button></div></article>`).join("")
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

/* ---------- Journal text: "## Title", "### Subheading", "#### Sub-subheading", [b]bold[/b], [i]italic[/i], [br] = blank line, [table]...[/table] (rows, cells split by |) ---------- */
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
function tableHtml(rows) {
  rows = rows.length ? rows : [[""]];
  const n = Math.max(1, ...rows.map(r => r.length));
  const body = rows.map((r, ri) => `<tr><th class="rt-row" contenteditable="false">${ri + 1}</th>${Array.from({ length: n }, (_, i) => `<td class="${ri ? "" : "rt-h"}" contenteditable="true">${esc(r[i] || "")}</td>`).join("")}</tr>`).join("");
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
    const pic = t.match(/^!\[\]\((https?:\/\/[^\s)]+)\)$/);
    if (pic) { out.push(`<p><img src="${esc(pic[1])}" alt=""></p>`); continue; }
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
    const rows = [...tb.querySelectorAll("tbody tr")].map(tr => [...tr.querySelectorAll("td")].map(cell));
    push("[table]"); rows.forEach(r => push(r.join(" | "))); push("[/table]");
  };
  const walk = (n, b, i) => {
    if (n.nodeType === 3) {
      let t = n.nodeValue.replace(/\n/g, " ");
      if (t.trim()) { if (i) t = `[i]${t}[/i]`; if (b && !head) t = `[b]${t}[/b]`; }
      cur += t; return;
    }
    if (n.nodeName === "BR") return flush();
    if (n.nodeName === "IMG") { flush(); push(`![](${n.getAttribute("src")})`); return; }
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

/* ---------- Journal ---------- */
const artView = () => `<div class="vh"><h1>Journal</h1><button class="btn" data-a="new">+ Add</button></div><div class="list">${
  S.arts.map((r, i) => `<article class="row ${r.visible ? "" : "dim"}" data-id="${r.id}" style="grid-template-columns:1fr"><div class="info" data-a="edit"><b>${esc(r.title)}</b><small>${esc(r.subtitle || "")}</small>${r.visible ? "" : '<div class="tags"><i class="mute">Hidden</i></div>'}</div>
  <div class="ctl"><button data-a="edit">Edit</button><span><button data-a="up" ${i ? "" : "disabled"} aria-label="Move up">&#9650;</button><button data-a="down" ${i < S.arts.length - 1 ? "" : "disabled"} aria-label="Move down">&#9660;</button></span><button class="del" data-a="del">Delete</button></div></article>`).join("") || '<p class="empty">No entries yet. Tap + Add.</p>'}</div>`;
function ensureJournalCss() {
  if (document.getElementById("journalAdminCss")) return;
  const s = document.createElement("style"); s.id = "journalAdminCss";
  s.textContent = `
  .rt,.rt p,.rt h2,.rt h3,.rt h4{white-space:pre-wrap}
  .rt h2{margin:26px 0 10px}.rt h3{margin:20px 0 8px}.rt h4{margin:16px 0 6px}
  .rt-tw{margin:14px 0;overflow-x:auto;white-space:normal}
  .rt-tbl{border-collapse:collapse;min-width:100%;font-size:16px}
  .rt-tbl th,.rt-tbl td{border:1px solid #e7c4d6;padding:8px 10px;min-width:90px;vertical-align:top}
  .rt-tbl td{background:#fff;outline:none}
  .rt-tbl th.rt-row{background:#fdeaf3;color:#8a4a67;font-size:13px;font-weight:700;text-align:center;width:34px;min-width:34px;border:1px solid #e7c4d6;user-select:none}
  .rt-prev{font-size:13px;opacity:.8;line-height:1.4}
  .rt-tbl td:focus{background:#fff1f7;box-shadow:inset 0 0 0 2px #e2558f}
  .rt-tbl th{background:#fdeaf3;color:#8a4a67;font-size:13px;font-weight:700;text-align:center;user-select:none}
  .rt-tbl th.rt-row,.rt-tbl th.rt-corner{width:34px;min-width:34px}
  .rt-bar .rt-sp{flex:1}
  .rt-status{font-size:13px;opacity:.7;align-self:center}
  .rt-sheet.full .sheet-in{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;max-height:none!important;margin:0!important;border-radius:0!important;display:flex;flex-direction:column;overflow:hidden}
  .rt-sheet.full .sheet-in>form{flex:1;min-height:0;display:flex;flex-direction:column}
  .rt-sheet.full .field:not(.rt-field),.rt-sheet.full .sw{display:none!important}
  .rt-sheet.full .rt-field{flex:1;min-height:0;display:flex;flex-direction:column;margin-bottom:10px!important}
  .rt-sheet.full .rt{flex:1;max-height:none!important;min-height:0}
  .rt-sheet.full .rt-field>small{display:none}
  .rt-sheet.full .actions{position:sticky;bottom:0;background:#fff7fc;padding:10px 0 0}`;
  document.head.append(s);
}
function artForm(a) {
  ensureJournalCss();
  let img = (a && a.image) || ""; const old = img;
  const DKEY = "fromluve:journal-draft:" + (a ? a.id : "new");
  const svgI = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
  const ICON_FULL = svgI("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"), ICON_EXIT = svgI("M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5");
  sheet(a ? "Edit entry" : "New entry", `
    <div class="field"><label>Title</label><input name="title" required maxlength="160" value="${esc(a && a.title)}"></div>
    <div class="field"><label>Subheading</label><input name="sub" maxlength="200" value="${esc(a && a.subtitle)}"></div>
    <div class="field"><label>Photo</label><div id="ph"></div><small>The photo is resized automatically.</small></div>
    <div class="field rt-field"><label>Journal text</label>
      <div class="chips rt-bar">
        <button type="button" class="chip" data-f="bold"><b>Bold</b></button><button type="button" class="chip" data-f="italic"><i>Italic</i></button><button type="button" class="chip" data-f="h2">Title</button><button type="button" class="chip" data-f="h3">Subheading</button><button type="button" class="chip" data-img>+ Photo</button>
        <button type="button" class="chip" data-tb="new">+ Table</button><button type="button" class="chip" data-tb="row+">+ Row</button><button type="button" class="chip" data-tb="col+">+ Col</button><button type="button" class="chip" data-tb="row-">- Row</button><button type="button" class="chip" data-tb="col-">- Col</button><button type="button" class="chip" data-tb="del">Del table</button>
        <span class="rt-sp"></span><span class="rt-status" aria-live="polite"></span>
        <button type="button" class="chip" data-full title="Fullscreen" aria-label="Fullscreen">${ICON_FULL}</button>
        <input type="file" class="rt-file" accept="image/*" hidden></div>
      <div class="rt" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Journal text">${toHtml(a && a.body)}</div>
      <small>Enter adds a blank line and extra spaces are kept. To add a photo or table, tap a line first. In a table: Tab moves to the next cell, Enter moves down. Tap a photo to remove it.</small></div>
    <label class="sw"><input type="checkbox" name="vis" ${!a || a.visible ? "checked" : ""}>Visible on the website</label>`,
  async d => {
    if ($("#ph", d).querySelector(".busy") || $("[data-img]", d).disabled) throw new Error("Wait for the photo to finish uploading.");
    const f = new FormData($("form", d)), title = f.get("title").trim();
    if (!title) throw new Error("Please enter a title.");
    const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "journal";
    let slug = (a && a.slug) || base, n = 2; while (S.arts.some(x => x.slug === slug && (!a || x.id !== a.id))) slug = base + "-" + n++;
    const row = { title, slug, subtitle: f.get("sub").trim(), image: img, body: toText($(".rt", d)), visible: f.get("vis") === "on" };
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
    const imgBtn = $("[data-img]", d), file = $(".rt-file", d), fullBtn = $("[data-full]", d); let after = null;

    /* ----- autosave draft (kept in this browser until you press Save) ----- */
    const snap = () => JSON.stringify({ t: fT.value, s: fS.value, i: img, b: toText(ed), v: fV.checked });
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

    /* ----- close only with X / Cancel, never by tapping outside ----- */
    d.onclick = async e => {
      if (!e.target.closest(".x,[data-close]")) return;
      if (snap() !== base0 && !(await confirmBox("Discard your changes? Anything not saved will be lost.", "Discard"))) return;
      clearTimeout(timer); d.dataset.saved = "1"; localStorage.removeItem(DKEY); d.remove();
    };

    /* ----- fullscreen ----- */
    fullBtn.onmousedown = e => e.preventDefault();
    fullBtn.onclick = () => {
      const on = d.classList.toggle("full");
      fullBtn.innerHTML = on ? ICON_EXIT : ICON_FULL; fullBtn.title = on ? "Exit fullscreen" : "Fullscreen"; ed.focus();
    };
    d.addEventListener("keydown", e => { if (e.key === "Escape" && d.classList.contains("full")) { e.stopPropagation(); fullBtn.click(); } });

    /* ----- photo inside text ----- */
    imgBtn.onmousedown = e => e.preventDefault();
    imgBtn.onclick = () => {
      let n = getSelection().anchorNode; after = null;
      if (n && n !== ed && ed.contains(n)) { while (n.parentNode !== ed) n = n.parentNode; after = n; }
      file.click();
    };
    file.onchange = async () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      imgBtn.disabled = true; imgBtn.textContent = "Uploading...";
      try {
        const blob = await shrink(f), path = `a/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (up.error) throw up.error;
        const box = document.createElement("p"), im = document.createElement("img"), next = document.createElement("p");
        im.src = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl; im.alt = ""; box.append(im); next.innerHTML = "<br>";
        if (after && after.parentNode === ed) after.after(box); else ed.append(box);
        if (!box.nextSibling) box.after(next);
        getSelection().collapse(box.nextSibling, 0); queue();
      } catch (x) { fail(x); }
      imgBtn.disabled = false; imgBtn.textContent = "+ Photo";
    };
    ed.onclick = async e => { const im = e.target.closest("img"); if (im && await confirmBox("Remove this photo from the text?", "Remove")) { im.remove(); queue(); } };

    /* ----- tables (Excel style: column letters, row numbers) ----- */
    const cellOf = () => {
      const n = getSelection().anchorNode; if (!n || !ed.contains(n)) return null;
      const el = n.nodeType === 1 ? n : n.parentNode, td = el && el.closest ? el.closest("td") : null;
      return td && ed.contains(td) ? td : null;
    };
    const topBlock = () => { let n = getSelection().anchorNode; if (n && n !== ed && ed.contains(n)) { while (n.parentNode !== ed) n = n.parentNode; return n; } return null; };
    const focusCell = c => { if (!c) return; const r = document.createRange(); r.selectNodeContents(c); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    const relabel = tb => {
      tb.querySelectorAll("thead .rt-col").forEach((th, i) => { th.textContent = colName(i); });
      tb.querySelectorAll("tbody .rt-row").forEach((th, i) => { th.textContent = i + 1; });
    };
    const mkTd = () => { const c = document.createElement("td"); c.contentEditable = "true"; return c; };
    const mkTh = cls => { const c = document.createElement("th"); c.className = cls; c.contentEditable = "false"; return c; };
    const insertTable = () => {
      const blk = topBlock(), tmp = document.createElement("div");
      tmp.innerHTML = tableHtml([["", "", ""], ["", "", ""], ["", "", ""]]);
      const nodes = [...tmp.childNodes];
      if (blk) { let ref = blk; nodes.forEach(n => { ref.after(n); ref = n; }); } else nodes.forEach(n => ed.append(n));
      focusCell(nodes[0].querySelector("td")); queue();
    };
    const tableOp = (op, td) => {
      const tb = td.closest("table"), idx = td.cellIndex, tr = td.parentNode;
      if (op === "row+") {
        const nr = document.createElement("tr"); nr.append(mkTh("rt-row"));
        for (let i = 0; i < tr.querySelectorAll("td").length; i++) nr.append(mkTd());
        tr.after(nr); relabel(tb); focusCell(nr.cells[idx]);
      } else if (op === "row-") {
        if (tb.querySelectorAll("tbody tr").length < 2) return toast("A table needs at least one row.", true);
        const nxt = tr.nextElementSibling || tr.previousElementSibling; tr.remove(); relabel(tb); focusCell(nxt && nxt.cells[idx]);
      } else if (op === "col+") {
        tb.querySelectorAll("tr").forEach((r, ri) => { r.cells[idx].after(ri === 0 ? mkTh("rt-col") : mkTd()); });
        relabel(tb); focusCell(tr.cells[idx + 1]);
      } else if (op === "col-") {
        if (tr.querySelectorAll("td").length < 2) return toast("A table needs at least one column.", true);
        tb.querySelectorAll("tr").forEach(r => r.cells[idx].remove()); relabel(tb);
        const row = tb.querySelector("tbody tr"); focusCell(row.cells[Math.min(idx, row.cells.length - 1)]);
      }
      queue();
    };
    d.querySelectorAll("[data-tb]").forEach(b => {
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => {
        const op = b.dataset.tb;
        if (op === "new") return insertTable();
        const td = cellOf(); if (!td) return toast("Tap a table cell first.", true);
        if (op === "del") { confirmBox("Delete this table?", "Delete").then(y => { if (y) { td.closest(".rt-tw").remove(); queue(); } }); return; }
        tableOp(op, td);
      };
    });
    ed.addEventListener("keydown", e => {
      const td = cellOf(); if (!td) return;
      if (e.key !== "Enter" && e.key !== "Tab") return;
      if (e.key === "Enter" && e.shiftKey) return;
      e.preventDefault();
      const all = [...td.closest("table").querySelectorAll("td")], i = all.indexOf(td);
      if (e.key === "Tab" && e.shiftKey) return focusCell(all[i - 1] || td);
      if (e.key === "Tab") { if (!all[i + 1]) tableOp("row+", td); return focusCell(all[i + 1] || td.parentNode.nextElementSibling.querySelector("td")); }
      if (!td.parentNode.nextElementSibling) tableOp("row+", td);
      focusCell(td.parentNode.nextElementSibling.cells[td.cellIndex]);
    });

    /* ----- bold / italic / headings ----- */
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
      b.onmousedown = e => e.preventDefault();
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

    /* ----- cover photo ----- */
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
      try {
        const blob = await shrink(f), path = `a/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (up.error) throw up.error;
        img = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      } catch (x) { fail(x); }
      paint(); queue();
    };

    /* ----- offer to restore an unsaved draft ----- */
    let draft = null; try { draft = JSON.parse(localStorage.getItem(DKEY)); } catch (x) {}
    if (draft && draft.d && draft.d !== base0) {
      confirmBox(`There is an unsaved draft from ${new Date(draft.at).toLocaleString()}. Restore it? (Cancel discards the draft.)`, "Restore").then(yes => {
        if (!yes) { localStorage.removeItem(DKEY); return; }
        const v = JSON.parse(draft.d); fT.value = v.t; fS.value = v.s; fV.checked = v.v; img = v.i; ed.innerHTML = toHtml(v.b); paint(); queue();
      });
    }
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
  const t = e.target.closest("[data-t]"); if (t) { S.tab = t.dataset.t; return draw(); }
  const ch = e.target.closest("[data-c]"); if (ch) { S.cat = ch.dataset.c; return drawList(); }
  const a = e.target.closest("[data-a]"); if (!a) return;
  const act = a.dataset.a, id = (a.closest("[data-id]") || {}).dataset ? a.closest("[data-id]").dataset.id : null;
  if (act === "out") { await sb.auth.signOut(); return; }
  try {
    if (S.tab === "products") {
      const p = S.prods.find(x => x.id === id);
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
    } else if (S.tab === "journal") {
      const r = S.arts.find(x => String(x.id) === id);
      if (act === "new") return artForm();
      if (act === "edit") return artForm(r);
      if (act === "up" || act === "down") return move("journal", "id", S.arts, S.arts, r.id, act === "up" ? -1 : 1);
      if (act === "del" && await confirmBox(`Delete "${r.title}"? This cannot be undone.`)) { const { error } = await sb.from("journal").delete().eq("id", id); if (error) throw error; if (r.image) dropFiles([r.image]); await refresh(); toast("Deleted"); }
    } else if (S.tab === "faq") {
      const q = S.faqs.find(x => x.id === id);
      if (act === "new") return faqForm();
      if (act === "edit") return faqForm(q);
      if (act === "up" || act === "down") return move("faqs", "id", S.faqs, S.faqs, id, act === "up" ? -1 : 1);
      if (act === "del" && await confirmBox("Delete this question?")) { const { error } = await sb.from("faqs").delete().eq("id", id); if (error) throw error; await refresh(); toast("Deleted"); }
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
/* ---------- tema pink gradient ---------- */
document.head.appendChild(Object.assign(document.createElement("style"), { textContent: `
  html, body { background: linear-gradient(135deg, #f9b4d4 0%, #fbd3e6 45%, #fde9d6 100%) fixed !important; color: #3b2340 !important; min-height: 100vh; }
  .panel { background: rgba(255,255,255,.82) !important; border-radius: 24px !important; border: 1px solid rgba(255,255,255,.9) !important; box-shadow: 0 10px 30px rgba(231,121,185,.18) !important; }
  .btn:not(.alt):not(.danger) { background: linear-gradient(135deg, #ee86bd, #e46aab) !important; color: #fff !important; border: 0 !important; border-radius: 999px !important; box-shadow: 0 6px 16px rgba(228,106,171,.35) !important; }
  .btn.alt, .btn.danger { border-radius: 999px !important; }
  .btn:hover { filter: brightness(1.05); }
  input:not([type=checkbox]):not([type=file]), select, textarea { background: #fff8fb !important; border: 1px solid #f3c4dc !important; border-radius: 14px !important; color: #3b2340 !important; }
  input:focus, select:focus, textarea:focus { outline: 2px solid #ee86bd !important; }
  h1, h2, h3 { color: #3b2340 !important; }
` }));
async function start() {
  shell(); $("#view").innerHTML = '<p class="empty">Loading...</p>';
  try { await load(); draw(); } catch (e) { $("#view").innerHTML = '<p class="empty">Could not load data. Check that schema.sql was run in Supabase, then reload.</p>'; fail(e); }
}
sb.auth.onAuthStateChange(ev => { if (ev === "SIGNED_OUT") login(); });
sb.auth.getSession().then(({ data }) => data.session ? start() : login());
  /* ===== Journal editor v2 (menimpa fungsi lama dengan nama sama) ===== */
function tableHtml(rows) {
  rows = rows.length ? rows : [[""]];
  const n = Math.max(1, ...rows.map(r => r.length));
  const body = rows.map((r, ri) => `<tr>${Array.from({ length: n }, (_, i) => `<td class="${ri ? "" : "rt-h"}" contenteditable="true">${esc(r[i] || "")}</td>`).join("")}</tr>`).join("");
  return `<div class="rt-tw" contenteditable="false"><table class="rt-tbl"><tbody>${body}</tbody></table></div><p><br></p>`;
}
function ensureJournalCss() {
  if (document.getElementById("journalAdminCss")) return;
  const s = document.createElement("style"); s.id = "journalAdminCss";
  s.textContent = `
  .rt,.rt p,.rt h2,.rt h3,.rt h4{white-space:pre-wrap}
  .rt h2{margin:26px 0 10px}.rt h3{margin:20px 0 8px}.rt h4{margin:16px 0 6px}
  .rt-tw{margin:14px 0;overflow-x:auto;white-space:normal}
  .rt-tbl{border-collapse:collapse;min-width:100%;font-size:16px}
  .rt-tbl td{border:1px solid #e7c4d6;padding:8px 10px;min-width:90px;vertical-align:top;background:#fff;outline:none}
  .rt-tbl td.rt-h{background:#fdeaf3;color:#8a4a67;font-weight:700}
  .rt-tbl td:focus{background:#fff1f7;box-shadow:inset 0 0 0 2px #e2558f}
  .rt-bar .rt-sp{flex:1}.rt-status{font-size:13px;opacity:.7;align-self:center}
  .rt-dd{position:relative}
  .rt-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:20;width:min(320px,86vw);background:#fff;border:1px solid #f1d4e4;border-radius:16px;box-shadow:0 12px 30px rgba(74,43,69,.18);padding:12px;display:grid;gap:10px}
  .rt-menu[hidden]{display:none}
  .rt-menu label{display:grid;gap:4px;font-size:13px;font-weight:700}
  .rt-mrow,.rt-mgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .rt-msep{font-size:12px;font-weight:800;opacity:.6;text-transform:uppercase;letter-spacing:.08em}
  .rt-menu .chip{width:100%;justify-content:center;min-height:38px;padding:6px 10px!important}
  .rt-wrap{position:relative}
  .rt-fs{position:absolute;top:8px;right:20px;z-index:3;width:38px;height:38px;border-radius:50%;border:1px solid #e7b2ce;background:#fff;color:#4a2b45;display:grid;place-items:center;padding:0}
  .rt-sheet.full{overflow:hidden!important}
  .rt-sheet.full .sheet-in{position:fixed!important;inset:0!important;width:100vw!important;max-width:none!important;height:100vh!important;height:100dvh!important;max-height:none!important;margin:0!important;border-radius:0!important;display:flex;flex-direction:column;overflow:hidden!important}
  .rt-sheet.full .sheet-in>form{flex:1;min-height:0;display:flex;flex-direction:column}
  .rt-sheet.full .field:not(.rt-field),.rt-sheet.full .sw{display:none!important}
  .rt-sheet.full .rt-field{flex:1;min-height:0;display:flex;flex-direction:column;margin-bottom:10px!important}
  .rt-sheet.full .rt-wrap{flex:1;min-height:0}
  .rt-sheet.full .rt{height:100%;max-height:none!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain}
  .rt-sheet.full .rt-field>small{display:none}
  .rt-sheet.full .actions{flex:none;background:#fff7fc;padding:10px 0 0}`;
  document.head.append(s);
}
function artForm(a) {
  ensureJournalCss();
  let img = (a && a.image) || ""; const old = img;
  const DKEY = "fromluve:journal-draft:" + (a ? a.id : "new");
  const svgI = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
  const ICON_FULL = svgI("M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"), ICON_EXIT = svgI("M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5");
  sheet(a ? "Edit entry" : "New entry", `
    <div class="field"><label>Title</label><input name="title" required maxlength="160" value="${esc(a && a.title)}"></div>
    <div class="field"><label>Subheading</label><input name="sub" maxlength="200" value="${esc(a && a.subtitle)}"></div>
    <div class="field"><label>Photo</label><div id="ph"></div><small>The photo is resized automatically.</small></div>
    <div class="field rt-field"><label>Journal text</label>
      <div class="chips rt-bar">
        <button type="button" class="chip" data-f="bold"><b>Bold</b></button><button type="button" class="chip" data-f="italic"><i>Italic</i></button><button type="button" class="chip" data-f="h2">Title</button><button type="button" class="chip" data-f="h3">Subheading</button><button type="button" class="chip" data-img>+ Photo</button>
        <div class="rt-dd"><button type="button" class="chip" data-dd>Table &#9662;</button>
        <div class="rt-menu" hidden>
            <label>Header<select data-thd><option value="num">1, 2, 3</option><option value="abc">A, B, C</option><option value="none">Empty</option></select></label>
            <div class="rt-msep">Current table</div>
            <div class="rt-mgrid">
              <button type="button" class="chip" data-tb="row+">+ Row</button><button type="button" class="chip" data-tb="col+">+ Column</button>
              <button type="button" class="chip" data-tb="row-">- Row</button><button type="button" class="chip" data-tb="col-">- Column</button>
              <button type="button" class="chip" data-tb="del" style="grid-column:1/-1">Delete table</button>
            </div>
            <div class="rt-msep">New table</div>
            <div class="rt-prev" data-prev></div>
            <button type="button" class="chip" data-tb="new">Insert table</button>
          </div>
            <div class="rt-mgrid">
              <button type="button" class="chip" data-tb="row+">+ Row</button><button type="button" class="chip" data-tb="col+">+ Column</button>
              <button type="button" class="chip" data-tb="row-">- Row</button><button type="button" class="chip" data-tb="col-">- Column</button>
              <button type="button" class="chip" data-tb="hdr">Apply header</button><button type="button" class="chip" data-tb="del">Delete table</button>
            </div>
          </div>
        </div>
        <span class="rt-sp"></span><span class="rt-status" aria-live="polite"></span>
        <input type="file" class="rt-file" accept="image/*" hidden></div>
      <div class="rt-wrap"><button type="button" class="rt-fs" data-full title="Fullscreen" aria-label="Fullscreen">${ICON_FULL}</button>
      <div class="rt" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Journal text">${toHtml(a && a.body)}</div></div>
      <small>Enter adds a blank line. To add a photo or table, tap a line first. In a table: Tab moves to the next cell, Enter moves down. The first table row is the header. Tap a photo to remove it.</small></div>
    <label class="sw"><input type="checkbox" name="vis" ${!a || a.visible ? "checked" : ""}>Visible on the website</label>`,
  async d => {
    if ($("#ph", d).querySelector(".busy") || $("[data-img]", d).disabled) throw new Error("Wait for the photo to finish uploading.");
    const f = new FormData($("form", d)), title = f.get("title").trim();
    if (!title) throw new Error("Please enter a title.");
    const base = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "journal";
    let slug = (a && a.slug) || base, n = 2; while (S.arts.some(x => x.slug === slug && (!a || x.id !== a.id))) slug = base + "-" + n++;
    const row = { title, slug, subtitle: f.get("sub").trim(), image: img, body: toText($(".rt", d)), visible: f.get("vis") === "on" };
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
    const imgBtn = $("[data-img]", d), file = $(".rt-file", d), fullBtn = $("[data-full]", d); let after = null;

    const snap = () => JSON.stringify({ t: fT.value, s: fS.value, i: img, b: toText(ed), v: fV.checked });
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

    d.onclick = async e => {
      if (!e.target.closest(".x,[data-close]")) return;
      if (snap() !== base0 && !(await confirmBox("Discard your changes? Anything not saved will be lost.", "Discard"))) return;
      clearTimeout(timer); d.dataset.saved = "1"; localStorage.removeItem(DKEY); d.remove();
    };

    fullBtn.onmousedown = e => e.preventDefault();
    fullBtn.onclick = () => {
      const on = d.classList.toggle("full");
      fullBtn.innerHTML = on ? ICON_EXIT : ICON_FULL; fullBtn.title = on ? "Exit fullscreen" : "Fullscreen";
      ed.focus({ preventScroll: true }); ed.scrollTop = 0;
    };
    d.addEventListener("keydown", e => { if (e.key === "Escape" && d.classList.contains("full")) { e.stopPropagation(); fullBtn.click(); } });

    imgBtn.onmousedown = e => e.preventDefault();
    imgBtn.onclick = () => {
      let n = getSelection().anchorNode; after = null;
      if (n && n !== ed && ed.contains(n)) { while (n.parentNode !== ed) n = n.parentNode; after = n; }
      file.click();
    };
    file.onchange = async () => {
      const f = file.files[0]; file.value = ""; if (!f) return;
      imgBtn.disabled = true; imgBtn.textContent = "Uploading...";
      try {
        const blob = await shrink(f), path = `a/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (up.error) throw up.error;
        const box = document.createElement("p"), im = document.createElement("img"), next = document.createElement("p");
        im.src = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl; im.alt = ""; box.append(im); next.innerHTML = "<br>";
        if (after && after.parentNode === ed) after.after(box); else ed.append(box);
        if (!box.nextSibling) box.after(next);
        getSelection().collapse(box.nextSibling, 0); queue();
      } catch (x) { fail(x); }
      imgBtn.disabled = false; imgBtn.textContent = "+ Photo";
    };
    ed.onclick = async e => { const im = e.target.closest("img"); if (im && await confirmBox("Remove this photo from the text?", "Remove")) { im.remove(); queue(); } };

    /* ----- tables: first row = editable header ----- */
    let lastNode = null;
    document.addEventListener("selectionchange", () => { if (!d.isConnected) return; const n = getSelection().anchorNode; if (n && ed.contains(n)) lastNode = n; });
    const curNode = () => { const n = getSelection().anchorNode; return n && ed.contains(n) ? n : (lastNode && ed.contains(lastNode) ? lastNode : null); };
    const cellOf = () => { const n = curNode(); if (!n) return null; const el = n.nodeType === 1 ? n : n.parentNode, c = el && el.closest ? el.closest("td") : null; return c && ed.contains(c) ? c : null; };
    const topBlock = () => { let n = curNode(); if (n && n !== ed) { while (n.parentNode !== ed) n = n.parentNode; return n; } return null; };
    const focusCell = c => { if (!c) return; const r = document.createRange(); r.selectNodeContents(c); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
    const lab = (mode, i) => mode === "num" ? String(i + 1) : mode === "abc" ? colName(i) : "";
    const mkCell = h => { const c = document.createElement("td"); c.contentEditable = "true"; if (h) c.className = "rt-h"; return c; };
    const menu = $(".rt-menu", d), ddBtn = $("[data-dd]", d);
    ddBtn.onmousedown = e => e.preventDefault();
    ddBtn.onclick = () => { menu.hidden = !menu.hidden; };
    d.addEventListener("mousedown", e => { if (!menu.hidden && !e.target.closest(".rt-dd")) menu.hidden = true; });
        const TR = 3, TC = 3;
    const prev = () => { const m = $("[data-thd]", d).value; $("[data-prev]", d).textContent = `Preview: ${TR} rows × ${TC} columns` + (m === "none" ? "" : ` (header ${Array.from({ length: TC }, (_, i) => lab(m, i)).join(" | ")})`); };
    prev(); $("[data-thd]", d).onchange = prev;
    const relabel = tb => { [...tb.rows].forEach((r, i) => { const h = r.cells[0]; if (h && h.classList.contains("rt-row")) h.textContent = i + 1; }); };
    const insertTable = () => {
      const mode = $("[data-thd]", d).value;
      const rows = [Array.from({ length: TC }, (_, i) => lab(mode, i))];
      for (let k = 1; k < TR; k++) rows.push(Array(TC).fill(""));
      const blk = topBlock(), tmp = document.createElement("div");
      tmp.innerHTML = tableHtml(rows);
      const nodes = [...tmp.childNodes];
      if (blk) { let ref = blk; nodes.forEach(n => { ref.after(n); ref = n; }); } else nodes.forEach(n => ed.append(n));
      const t = nodes[0].querySelectorAll("td"); focusCell(t[TC] || t[0]); queue();
    };
    const tableOp = (op, cell) => {
      const tb = cell.closest("table"), tr = cell.parentNode, idx = cell.cellIndex, isHead = tr === tb.rows[0];
      if (op === "row+") {
        const nr = document.createElement("tr"), th = document.createElement("th");
        th.className = "rt-row"; th.contentEditable = "false"; nr.append(th);
        for (let i = 1; i < tr.cells.length; i++) nr.append(mkCell(false));
        tr.after(nr); focusCell(nr.cells[idx]);
      } else if (op === "row-") {
        if (isHead) return toast("The header row can't be removed. Use Delete table instead.", true);
        const nxt = tr.nextElementSibling || tr.previousElementSibling; tr.remove(); focusCell(nxt.cells[idx]);
      } else if (op === "col+") {
        [...tb.rows].forEach((r, ri) => r.cells[idx].after(mkCell(ri === 0)));
        focusCell(tr.cells[idx + 1]);
      } else if (op === "col-") {
        if (tr.cells.length < 3) return toast("A table needs at least one column.", true);
        [...tb.rows].forEach(r => r.cells[idx].remove());
        focusCell(tr.cells[Math.min(idx, tr.cells.length - 1)]);
      }
      relabel(tb); queue();
    };
    const tableOp = (op, cell) => {
      const tb = cell.closest("table"), tr = cell.parentNode, idx = cell.cellIndex, isHead = tr === tb.rows[0];
      if (op === "row+") {
        const nr = document.createElement("tr");
        for (let i = 0; i < tr.cells.length; i++) nr.append(mkCell(false));
        tr.after(nr); focusCell(nr.cells[idx]);
      } else if (op === "row-") {
        if (isHead) return toast("The header row can't be removed. Use Delete table instead.", true);
        const nxt = tr.nextElementSibling || tr.previousElementSibling; tr.remove(); focusCell(nxt.cells[idx]);
      } else if (op === "col+") {
        [...tb.rows].forEach((r, ri) => r.cells[idx].after(mkCell(ri === 0)));
        focusCell(tr.cells[idx + 1]);
      } else if (op === "col-") {
        if (tr.cells.length < 2) return toast("A table needs at least one column.", true);
        [...tb.rows].forEach(r => r.cells[idx].remove());
        focusCell(tr.cells[Math.min(idx, tr.cells.length - 1)]);
      } else if (op === "hdr") {
        const mode = $("[data-thd]", d).value;
        [...tb.rows[0].cells].forEach((c, i) => { c.textContent = lab(mode, i); });
      }
      queue();
    };
    d.querySelectorAll("[data-tb]").forEach(b => {
      b.onmousedown = e => e.preventDefault();
      b.onclick = () => {
        const op = b.dataset.tb;
        if (op === "new") { menu.hidden = true; return insertTable(); }
        const c = cellOf(); if (!c) return toast("Tap a table cell first.", true);
        menu.hidden = true;
        if (op === "del") { confirmBox("Delete this table?", "Delete").then(y => { if (y) { c.closest(".rt-tw").remove(); queue(); } }); return; }
        tableOp(op, c);
      };
    });
    ed.addEventListener("keydown", e => {
      const c = cellOf(); if (!c || (e.key !== "Enter" && e.key !== "Tab") || (e.key === "Enter" && e.shiftKey)) return;
      e.preventDefault();
      const tb = c.closest("table"); let all = [...tb.querySelectorAll("td")]; const i = all.indexOf(c);
      if (e.key === "Tab") {
        if (e.shiftKey) return focusCell(all[i - 1] || c);
        if (!all[i + 1]) { tableOp("row+", c); all = [...tb.querySelectorAll("td")]; }
        return focusCell(all[i + 1] || c);
      }
      const rows = [...tb.rows], ri = rows.indexOf(c.parentNode);
      if (ri === rows.length - 1) tableOp("row+", c);
      focusCell([...tb.rows][ri + 1].cells[c.cellIndex]);
    });

    /* ----- bold / italic / headings ----- */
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
      b.onmousedown = e => e.preventDefault();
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

    /* ----- cover photo ----- */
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
      try {
        const blob = await shrink(f), path = `a/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const up = await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
        if (up.error) throw up.error;
        img = sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      } catch (x) { fail(x); }
      paint(); queue();
    };

    let draft = null; try { draft = JSON.parse(localStorage.getItem(DKEY)); } catch (x) {}
    if (draft && draft.d && draft.d !== base0) {
      confirmBox(`There is an unsaved draft from ${new Date(draft.at).toLocaleString()}. Restore it? (Cancel discards the draft.)`, "Restore").then(yes => {
        if (!yes) { localStorage.removeItem(DKEY); return; }
        const v = JSON.parse(draft.d); fT.value = v.t; fS.value = v.s; fV.checked = v.v; img = v.i; ed.innerHTML = toHtml(v.b); paint(); queue();
      });
    }
  });
}
/* ===== end Journal editor v2 ===== */
})();
