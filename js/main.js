(window.LUVE_READY || Promise.resolve()).then(function () {
  const B = window.LUVE, P = window.PRODUCTS, C = window.CATS;
  const page = document.body.dataset.page;
  const qs = new URLSearchParams(location.search);
  const rp = n => n == null ? "Ask via WhatsApp" : "Rp " + n.toLocaleString("en-US");
  const wa = text => `https://wa.me/${B.wa}?text=${encodeURIComponent(text)}`;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const svg = (d, extra = "") => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    search: svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    chat: svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12.5 11h.01M16 11h.01"/>'),
    ig: svg('<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/>'),
    tt: svg('<path d="M14 4v10.2a3.4 3.4 0 1 1-3.4-3.4M14 4c.4 2.4 2 3.9 4.4 4.1"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>', 'width="26" height="26"'),
    th: svg('<path d="M17 9.4C16.4 6.7 14.7 5.5 12.2 5.5 8.8 5.5 6.5 8 6.5 12s2.300 6.500 5.700 6.500c3 0 4.800-1.500 4.800-3.500 0-2-1.700-2.900-4.100-2.900-1.900 0-2.900.9-2.900 2 0 1.100.9 1.800 2.200 1.800 1.800 0 2.800-1.300 2.800-3.800v-.7"/>'),
    fb: svg('<path d="M14 8h2.500V4.500H14C11.800 4.500 10.500 6 10.500 8.200V10H8v3.500h2.500V20H14v-6.500h2.500L17 10h-3V8.600c0-.4.200-.6.600-.6z"/>'),
    yt: svg('<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.500 9.500v5l4.200-2.500z"/>'),
    x: svg('<path d="M5 5l14 14M19 5L5 19"/>'),
    pin: svg('<circle cx="12" cy="12" r="8"/><path d="M11 9.500c1.800-.8 3.500.4 3.200 2.200-.3 1.700-1.300 3-2.500 2.800M11 9.500L9.500 17"/>'),
    li: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 11v5M8.500 8.200v.1M12 16v-5M12 13c0-1.500 1-2 2-2s2 .6 2 2v3"/>'),
    shop: svg('<path d="M5 8h14l-1 11H6L5 8z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>'),
    link: svg('<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>')
  };
  /* social links: from the admin (or the defaults in config.js); the icon is picked from the name / link */
  const socials = (B.socials || [{ label: "Instagram", url: B.instagram }, { label: "TikTok", url: B.tiktok }]).filter(s => s && s.url);
  const icon = s => {
    const k = (s.label + " " + s.url).toLowerCase();
    return /instagram/.test(k) ? I.ig : /tiktok/.test(k) ? I.tt : /threads/.test(k) ? I.th : /facebook|fb\.com/.test(k) ? I.fb
      : /youtube|youtu\.be/.test(k) ? I.yt : /twitter|(^|[\/.])x\.com/.test(k) ? I.x : /pinterest/.test(k) ? I.pin : /linkedin/.test(k) ? I.li
      : /shopee|tokopedia|lazada|bukalapak/.test(k) ? I.shop : I.link;
  };
  const socialLink = (s, cls = "") => `<a ${cls ? `class="${cls}" ` : ""}href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${icon(s)}</a>`;

  /* ---------- header & footer ---------- */
  const catKey = qs.get("cat");
  const nav = [
    ["Home", "index.html", page === "index"],
    ["Catalog", "catalog.html", page === "catalog" && !catKey],
    ...Object.entries(C).map(([k, c]) => [c.label, "catalog.html?cat=" + encodeURIComponent(k), page === "catalog" && catKey === k]),
    ["About", "about.html", page === "about"],
    ["FAQ", "faq.html", page === "faq"],
    ["Contact", "contact.html", page === "contact"]
  ];
  const searchForm = cls => `<form class="search ${cls}" action="catalog.html" role="search">${I.search}<input type="search" name="q" placeholder="Search products" aria-label="Search products" value="${esc(qs.get("q") || "")}"></form>`;
  $("#site-header").outerHTML = `
  <div class="announce">${esc(B.announce || "Order via WhatsApp. Shipping across Indonesia.")}</div>
  <header class="site-header">
    <div class="wrap top">
      ${searchForm("")}
      <a class="logo" href="index.html" aria-label="${B.brand} home">${B.logo ? `<img src="${B.logo}" alt="${B.brand}" style="height:44px;width:auto">` : B.brand}</a>
      <div class="icons">
        ${socials.slice(0, 4).map(s => socialLink(s, "ig")).join("")}
        <a href="${wa(`Hi ${B.brand}! I have a question about your products.`)}" target="_blank" rel="noopener" aria-label="Chat WhatsApp">${I.chat}</a>
      </div>
      <button class="burger" aria-label="Menu" aria-expanded="false" style="grid-column:1;grid-row:1">${I.menu}</button>
    </div>
    <nav class="wrap nav" aria-label="Main menu">${nav.map(n => `<a href="${n[1]}" class="${n[2] ? "on" : ""}">${n[0]}</a>`).join("")}${searchForm("nav-search")}</nav>
  </header>
  <div class="infobar">${esc(B.infobar || "Your favorite cute accessories, just click and order via WhatsApp")}</div>`;
  $(".burger").onclick = e => { const o = $(".nav").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", o); };

  $("#site-footer").outerHTML = `
   <footer class="site-footer"><div class="wrap">
   <div id="footer-about" style="padding:0 0 24px;margin-top:-20px;color:#fff;border-bottom:1px solid rgba(255,255,255,.35);margin-bottom:24px;">
  <h2 style="color:#fff;font-size:32px;margin:0 0 18px;">A LITTLE WORLD FULL OF COLOR</h2>
  <p style="font-size:16px;line-height:1;margin:0 0 12px;">Luve was created with the belief that happiness doesn't always come from big things. Sometimes, it's found in a little accessory, a kind reminder, or a moment of being gentle with yourself.</p>
  <p style="font-size:16px;line-height:1;margin:0;"> Through our cute and colorful keychains, bracelets, and stickers, we aim to make mental health awareness feel more approachable and bring messages of self love, comfort, and positivity into everyday life.</p>
</div>
    <div class="cols">
      <div><h4 style="font-size:1.1rem;-webkit-text-stroke:.7px currentColor">Help</h4><ul><li><a href="contact.html">Contact Us</a></li><li><a href="faq.html">FAQ</a></li><li><a href="index.html#cara-order">How to Order</a></li></ul></div>
      <div><h4 style="font-size:1.1rem;-webkit-text-stroke:.7px currentColor">About ${B.brand}</h4><ul><li><a href="about.html">Our Story</a></li><li><a href="catalog.html">All Products</a></li></ul></div>
      <div><h4 style="font-size:1.1rem;-webkit-text-stroke:.7px currentColor">Shop</h4><ul>${Object.entries(C).map(([k, c]) => `<li><a href="catalog.html?cat=${encodeURIComponent(k)}">${esc(c.label)}</a></li>`).join("")}</ul></div>
      <div><h4 style="font-size:1.1rem;-webkit-text-stroke:.7px currentColor">Latest news</h4><p>Get new product updates straight on WhatsApp.</p>
        <a class="btn" href="${wa(`Hi ${B.brand}! I would like to get updates on new products.`)}" target="_blank" rel="noopener">Chat Now</a>
        <div class="social">${socials.map(s => socialLink(s)).join("")}</div></div>
    </div>
    <p class="copy">Copyright ${new Date().getFullYear()} ${B.brand}</p>
  </div></footer>
  <a class="wa-float" href="${wa(`Hi ${B.brand}! I have a question about your products.`)}" target="_blank" rel="noopener" aria-label="Chat WhatsApp">${I.chat}</a>`;
  
  /* ---------- product card ---------- */
  const card = p => `
    <a class="card" href="product.html?id=${p.id}">
      <div class="card-img"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy">${p.tag ? `<span class="badge">${esc(p.tag)}</span>` : ""}</div>
      <h3>${esc(p.name)}</h3><div class="price">${rp(p.price)}</div>
    </a>`;
  const byCat = k => P.filter(p => p.cat === k);

  /* ---------- HOME ---------- */
  if (page === "index") {
    $("#new").innerHTML = P.filter(p => p.featured).slice(0, 5).map(card).join("") || `<p class="empty">New products coming soon.</p>`;
    const cats = Object.entries(C).filter(([k]) => byCat(k).length);
    const m = `<span>Order via WhatsApp!</span><a class="btn" href="catalog.html">Shop Now</a><span>New products every week!</span><a class="btn" href="catalog.html">Shop Now</a>`;
    const marquee = `<div class="marquee" aria-label="Order via WhatsApp"><div class="track">${m}${m}${m}${m}</div></div>`;
    $("#cat-rows").innerHTML = cats.map(([k, c], i) => `<section class="sec"><div class="wrap"><div class="sec-title"><h2>${esc(c.label)}</h2><br><a href="catalog.html?cat=${encodeURIComponent(k)}">Shop ${esc(c.label.toLowerCase())}</a></div><div class="grid">${byCat(k).slice(0, 4).map(card).join("")}</div></div></section>${i === 0 ? marquee : ""}`).join("");
    $("#tiles").innerHTML = cats.map(([k, c]) => `<a class="tile" href="catalog.html?cat=${encodeURIComponent(k)}"><div class="pic"><img src="${byCat(k)[0].img}" alt="" loading="lazy"></div><span>${esc(c.label)}</span></a>`).join("");
  }

  /* ---------- CATALOG ---------- */
  if (page === "catalog") {
    let cat = C[qs.get("cat")] ? qs.get("cat") : "all", term = (qs.get("q") || "").trim().toLowerCase(), sort = "default";
    const chips = $("#chips"), grid = $("#grid");
    const draw = () => {
      chips.innerHTML = [["all", "All"], ...Object.entries(C).map(([k, c]) => [k, c.label])]
        .map(([k, l]) => `<button class="chip ${cat === k ? "on" : ""}" data-k="${esc(k)}">${esc(l)}</button>`).join("");
      let list = P.filter(p => (cat === "all" || p.cat === cat) && (p.name + " " + p.desc).toLowerCase().includes(term));
      $("#note").textContent = term ? `${list.length} results for "${qs.get("q")}"` : `${list.length} products`;
      grid.innerHTML = list.length ? list.map(card).join("") : `<p class="empty">Oops, nothing matches yet.</p>`;
    };
    chips.onclick = e => { const b = e.target.closest("button"); if (b) { cat = b.dataset.k; draw(); } };
    draw();
  }

  /* ---------- PRODUCT DETAIL ---------- */
  if (page === "product") {
    const p = P.find(x => x.id === qs.get("id")) || P[0];
    if (!p) { $("#pd").innerHTML = `<p class="empty">This product is not available. <a href="catalog.html">Back to catalog</a></p>`; return; }
    const imgs = p.imgs && p.imgs.length ? p.imgs : [p.img]; let shot = 0;
    document.title = `${p.name} | ${B.brand}`;
    let variant = p.variants[0], qty = 1;
    $("#crumb").innerHTML = `<a href="index.html">Home</a> / <a href="catalog.html">Catalog</a> / <a href="catalog.html?cat=${encodeURIComponent(p.cat)}">${esc((C[p.cat] || {}).label || "")}</a> / ${esc(p.name)}`;
    const render = () => {
      const total = p.price == null ? null : p.price * qty;
      const msg = `Hi ${B.brand}! I would like to order:\n\n- ${p.name} (${variant}) x${qty}\n${total == null ? "" : "Total: " + rp(total) + "\n"}\nName:\nShipping address:`;
      $("#pd").innerHTML = `
        <div class="pd-img"><img src="${imgs[shot]}" alt="${esc(p.name)}">${imgs.length > 1 ? `<div class="thumbs">${imgs.map((u, i) => `<button data-img="${i}" class="${i === shot ? "on" : ""}" aria-label="Photo ${i + 1}"><img src="${u}" alt=""></button>`).join("")}</div>` : ""}</div>
        <div class="pd-info">
          <span class="chip">${esc((C[p.cat] || {}).label || "")}</span>${p.tag ? ` <span class="chip pink">${esc(p.tag)}</span>` : ""}
          <h1>${esc(p.name)}</h1>
          <div class="price">${rp(p.price)}</div>
          <p class="desc">${esc(p.desc)}</p>
          <div class="field"><span class="lbl">Option</span><div class="chips">${p.variants.map(v => `<button class="chip ${v === variant ? "on" : ""}" data-v="${esc(v)}">${esc(v)}</button>`).join("")}</div></div>
          <div class="field"><span class="lbl">Quantity</span><div class="qty"><button data-q="-1" aria-label="Decrease">&minus;</button><span>${qty}</span><button data-q="1" aria-label="Increase">+</button></div></div>
          ${total == null ? "" : `<div class="total"><span>Total</span><b>${rp(total)}</b></div>`}
          ${p.soldOut ? `<span class="btn big soldout">Sold out</span>` : `<a class="btn wa big" href="${wa(msg)}" target="_blank" rel="noopener">Order via WhatsApp</a>`}
          <ul class="perks"><li>Processed through WhatsApp chat</li><li>Packed neatly and sweetly</li></ul>
        </div>`;
    };
    $("#pd").onclick = e => {
      const v = e.target.closest("[data-v]"), q = e.target.closest("[data-q]"), im = e.target.closest("[data-img]");
      if (im) { shot = +im.dataset.img; render(); return; }
      if (v) variant = v.dataset.v;
      if (q) qty = Math.max(1, Math.min(99, qty + +q.dataset.q));
      if (v || q) render();
    };
    render();
    $("#related").innerHTML = P.filter(x => x.cat === p.cat && x.id !== p.id).concat(P.filter(x => x.cat !== p.cat)).slice(0, 4).map(card).join("");
  }

  /* ---------- FAQ ---------- */
  if (page === "faq" && Array.isArray(window.FAQS) && $("#faq-list")) {
    $("#faq-list").innerHTML = window.FAQS.map((f, i) => `<details${i ? "" : " open"}><summary>${esc(f.question)}</summary><div class="ans">${esc(f.answer)}</div></details>`).join("");
  }

  /* ---------- CONTACT ---------- */
  if (page === "contact") {
    $("#links").innerHTML = `
      <a href="${wa(`Hi ${B.brand}!`)}" target="_blank" rel="noopener">${I.chat}<span>WhatsApp <small>(fastest reply)</small></span></a>
      ${socials.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${icon(s)}<span>${esc(s.label)}</span></a>`).join("")}`;
    $("#cform").onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      window.open(wa(`Hi ${B.brand}!\nName: ${f.get("name")}\nTopic: ${f.get("topic")}\n\n${f.get("msg")}`), "_blank");
    };
  }
});
