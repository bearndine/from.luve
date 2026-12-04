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
            <div class="rt-mrow">
              <label>Size<select data-tsz><option value="2x2">2 × 2</option><option value="3x3" selected>3 × 3</option><option value="4x3">4 × 3</option><option value="3x5">3 × 5</option><option value="4x5">4 × 5</option><option value="5x5">5 × 5</option></select></label>
              <label>Header<select data-thd><option value="num">1, 2, 3</option><option value="abc">A, B, C</option><option value="none">Empty</option></select></label>
            </div>
            <button type="button" class="chip" data-tb="new">Insert table</button>
            <div class="rt-msep">Current table</div>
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
    const insertTable = () => {
      const [c, r] = $("[data-tsz]", d).value.split("x").map(Number), mode = $("[data-thd]", d).value;
      const rows = [Array.from({ length: c }, (_, i) => lab(mode, i))];
      for (let k = 1; k < r; k++) rows.push(Array(c).fill(""));
      const blk = topBlock(), tmp = document.createElement("div");
      tmp.innerHTML = tableHtml(rows);
      const nodes = [...tmp.childNodes];
      if (blk) { let ref = blk; nodes.forEach(n => { ref.after(n); ref = n; }); } else nodes.forEach(n => ed.append(n));
      const t = nodes[0].querySelectorAll("td"); focusCell(t[c] || t[0]); queue();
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
