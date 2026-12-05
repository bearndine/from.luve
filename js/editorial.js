/* From.Luve Editorial V3. Public storefront (read only). Original brand media is not modified. */
(()=>{'use strict';
const C=window.LUVE||{};
const studio=()=>window.LUVE_STUDIO?.current()||{};
const st=(group,key,fallback='')=>{const v=studio()?.[group]?.[key];return v!==undefined&&v!==null?v:fallback;};
const t=(key,fallback='')=>text(st('content',key,C[key]||fallback));
const med=(key,original='')=>{const v=st('media',key,'');return /^(https?:\/\/|assets\/)/i.test(v)?v:original;};
const getChosenProduct=(key,fallback)=>byId(st('media',key,''))||fallback;
const layout=()=>studio().layout||{};

const $=(q,root=document)=>root.querySelector(q);
const $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const esc=v=>String(v??'').replace(/\u2014/g,',').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const text=v=>String(v??'').replace(/\u2014/g,',').replace(/[\u2018\u2019]/g,"'").trim();
const url=v=>{try{const x=new URL(v,location.href);return ['https:','http:'].includes(x.protocol)?x.href:'';}catch{return ''}};
const byId=id=>id?items.find(p=>p.id===id||(p.legacyId&&p.legacyId===id)||(p.dbId&&p.dbId===id)):null;
const photo=p=>p.img; // Always the original product image from Supabase or the shipped assets.
const money=n=>n==null?t('priceRequest',st('commerce','priceRequest','Price on request')):'Rp '+Number(n).toLocaleString('id-ID');
const image=(p,alt='',cls='')=>`<img class="${cls}" src="${esc(photo(p))}" alt="${esc(alt||p.plain)}" loading="lazy" onerror="this.onerror=null;this.src='assets/favicon.png'">`;
const brand='assets/luve-logo.png';
const socials=()=>{
 const configured=Array.isArray(C.socials)&&C.socials.length?C.socials:[];
 const known=Object.fromEntries(configured.map(x=>[(x.label||'').toLowerCase(),x.url]));
 return [{label:'Instagram',href:known.instagram||C.instagram},{label:'Threads',href:known.threads||C.threads||''},{label:'TikTok',href:known.tiktok||C.tiktok}];
};
const cleanList=source=>(Array.isArray(source)?source:[]).filter(p=>p&&p.id&&p.name&&p.img).map(p=>({
 id:String(p.id),name:String(p.name),plain:String(p.name).normalize('NFKC').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,'').replace(/[^\p{L}\p{N}\s'.-]/gu,'').trim(),
 cat:String(p.cat||'keychain'),price:(p.price==null||p.price==='')?null:Number(p.price),
 img:String(p.img),original:String(p.img),desc:String(p.desc||''),
 variants:Array.isArray(p.variants)&&p.variants.length?p.variants:['Single'],
 featured:!!p.featured,soldOut:!!p.soldOut,legacyId:p.legacyId||'',dbId:p.dbId||''
}));
let items=[], cart=[], note='', page=document.body.dataset.page||'index';
let cat='all',sort='featured';let didRender=false;
const CART_KEY='fromluve:cart:v1',NOTE_KEY='fromluve:order-note:v1';
const read=(k,f)=>{try{let o=JSON.parse(localStorage.getItem(k));return o??f}catch{return f}};
const persist=(k,val)=>{try{localStorage.setItem(k,JSON.stringify(val))}catch{}};
function cartLoad(){cart=read(CART_KEY,[]);if(!Array.isArray(cart))cart=[];cart=cart.filter(x=>x&&typeof x.id==='string'&&typeof x.variant==='string'&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=99).slice(0,100);note=String(read(NOTE_KEY,'')||'').slice(0,1000)}
const count=()=>cart.reduce((s,x)=>s+x.qty,0);
const linkButton=(label,href='catalog.html',type='')=>`<a class="button ${type}" href="${esc(href)}">${label}</a>`;
const tinySvg={search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',bag:'<path d="M4 8h16l-1.2 12H5.2L4 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${tinySvg[n]}</svg>`;
const settings=(k,f='')=>text((k==='announce'||k==='footer_description')?t(k,f):C[k]||f);
const heading=(ey,title,sub,href='')=>`<div class="section-head"><div><span class="eyebrow">${esc(ey)}</span><h2>${esc(title)}</h2><p>${esc(sub)}</p></div>${href?`<a class="tiny-link" href="${esc(href)}">Explore all pieces ↗</a>`:''}</div>`;
const mast=(ey,title,sub)=>`<section class="page-masthead"><span class="eyebrow">${esc(ey)}</span><h1>${esc(title)}</h1><p>${esc(sub)}</p></section>`;
function header(){return `<div class="announcement">${esc(t('announce','♡ With luve, you are heard ♡'))}</div><header class="header"><div class="wrap header-inner"><button type="button" class="iconbtn mobile-menu" id="menuToggle" aria-label="Open menu" aria-expanded="false" aria-controls="topNav">${svg('menu')}</button><a class="brand" href="index.html" aria-label="From.Luve home"><img src="${brand}" alt="Official From.Luve brand logo"></a><nav class="nav" id="topNav" aria-label="Main navigation">${[['index.html',t('nav_home','Home')],['catalog.html',t('nav_shop','Shop')],['about.html',t('nav_about','Our Story')],['faq.html',t('nav_faq','FAQ')],['journal.html',t('nav_journal','Journal')],['contact.html',t('nav_contact','Contact')],...(layout().navLinks||[]).map(x=>[x.href,x.label])].map(([href,label])=>`<a href="${esc(href)}" class="${href===page+'.html'?'active':''}">${esc(label)}</a>`).join('')}</nav><div class="tools"><button type="button" class="iconbtn" id="searchToggle" aria-label="Search products" aria-expanded="false" aria-controls="singleSearch">${svg('search')}</button><a class="iconbtn bag-btn" href="cart.html" aria-label="View shopping bag">${svg('bag')}<span class="bag-number" id="bagCounter">${count()}</span></a></div></div><form class="single-search" id="singleSearch" role="search" action="catalog.html"><label class="sr-only" for="siteSearch">Search products</label><input class="search-input" id="siteSearch" type="search" name="search" placeholder="${esc(t('search_placeholder','Find a little favorite...'))}"><button class="button" type="submit">${esc(t('search_button','Search'))}</button></form></header>`}
function footer(){const social=socials().map(s=>{const href=url(s.href);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(s.label)} ↗</a>`:`<span class="social-pending">${esc(s.label)} · coming soon</span>`}).join('');return `<footer class="footer"><div class="wrap"><div class="footer-layout"><div class="footer-brand"><a href="index.html"><img src="${brand}" alt="Official From.Luve logo"></a><p>${esc(t('footer_description','Little accessories with their own little stories. Made for everyday moments worth keeping.'))}</p></div><div><h4>${esc(t('footer_explore','Explore'))}</h4><a href="catalog.html">Shop All</a><a href="catalog.html?cat=bracelet">Bracelets</a><a href="catalog.html?cat=keychain">Keychains</a><a href="catalog.html?cat=sticker">Stickers</a></div><div><h4>${esc(t('footer_help','Help'))}</h4><a href="faq.html">FAQ</a><a href="contact.html">Contact</a><a href="about.html">Our Story</a><a href="cart.html">Your Bag</a></div><div><h4>${esc(t('footer_social','Find us online ♡'))}</h4>${social}</div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${esc(t('footer_copyright','From.Luve. With luve, you are heard.'))}</span><span>${esc(t('footer_signature','Made with love ♡'))}</span></div></div></footer><a class="mobile-cart-sticky" href="cart.html"><span>${esc(t('cart_sticky','♡ Your Little Bag'))}</span><strong><span id="mobileCartCount">${count()}</span> items ↗</strong></a><div id="toast" role="status" class="toast" aria-live="polite"></div>`}
const addButton=p=>`<button class="button" type="button" data-add="${esc(p.id)}" ${p.soldOut?'disabled':''}>${esc(p.soldOut?t('product_soldout','Sold out'):t('product_add','＋ Add to Bag'))}</button>`;
function mini(p){return `<article class="mini-card"><a href="product.html?id=${encodeURIComponent(p.id)}" data-shared-product="${esc(p.id)}">${image(p,p.plain)}</a><div class="mini-info"><div><strong>${esc(p.plain)}</strong><br><small>${money(p.price)}</small></div><button type="button" class="round-add" data-add="${esc(p.id)}" ${p.soldOut?'disabled':''} aria-label="Add ${esc(p.plain)} to bag">+</button></div></article>`}
function card(p){return `<article class="catalog-card"><a href="product.html?id=${encodeURIComponent(p.id)}" aria-label="View ${esc(p.plain)}" data-shared-product="${esc(p.id)}">${image(p,p.plain)}</a><div class="catalog-card-content"><small class="card-category">${esc(p.cat)}</small><h3>${esc(p.plain)}</h3><span class="price-label">${money(p.price)}</span>${addButton(p)}</div></article>`}
function home(){if(!items.length)return `<main><section class="page-masthead"><span class="eyebrow">FROM.LUVE</span><h1>Our little shop is taking a moment ♡</h1><p>Our collection is being updated. Check back soon.</p></section></main>`;const first=getChosenProduct('featuredProduct',(items.find(p=>p.cat==='bracelet'&&p.featured)||items.find(p=>p.cat==='bracelet')||items[0]));const bracelets=items.filter(p=>p.cat==='bracelet');const others=bracelets.filter(p=>p.id!==first.id).slice(0,4);
 const catPoster=[['Bracelets','bracelet',t('category_bracelet','Handmade little reminders'),getChosenProduct('categoryBracelet',items.find(p=>p.cat==='bracelet')||first)],['Keychains','keychain',t('category_keychain','Everyday little companions'),getChosenProduct('categoryKeychain',items.find(p=>p.cat==='keychain'))],['Stickers','sticker',t('category_sticker','Color for ordinary days'),getChosenProduct('categorySticker',items.find(p=>p.cat==='sticker'))]].filter(x=>x[3]);
 return `<main><section class="hero-shell"><div class="wrap hero-grid"><div class="hero-copy"><span class="pill">${esc(t('hero_badge','♡ Your favorite little happiness'))}</span><h1>${esc(t('hero_title','Little things.\nBig feelings.\nMade with luve.')).replace(/\n/g,'<br>')}</h1><p>${esc(t('hero_description','Discover thoughtful accessories and playful everyday favorites. A soft little world full of personality, comfort, and joy.'))}</p><div class="hero-buttons">${linkButton(esc(t('hero_primary','Shop the collection ↗')))}${linkButton(esc(t('hero_secondary','Our little story')),'about.html','white')}</div><div class="hero-micro"><span class="line"></span> ${esc(t('hero_micro','HANDMADE FEELINGS · EVERYDAY JOYS'))}</div></div><div class="hero-scene"><div class="scene-star" aria-hidden="true">♡</div><div class="hero-video"><img src="assets/hero.gif" alt="From.Luve original animated campaign artwork" fetchpriority="high"><div class="hero-video-tag">${esc(t('hero_media_caption','A little world of luve ♡'))}</div></div><div class="scene-sticker"><span>✿</span> ${esc(t('hero_sticker','lovingly yours'))}</div></div></div><div class="wrap"><div class="hero-lower"><div><i aria-hidden="true">♡</i><b>${esc(t('benefit1_title','Thoughtful'))}</b><span>${esc(t('benefit1_body','Meaningful details'))}</span></div><div><i aria-hidden="true">✿</i><b>${esc(t('benefit2_title','Playful'))}</b><span>${esc(t('benefit2_body','Everyday favorites'))}</span></div><div><i aria-hidden="true">✧</i><b>${esc(t('benefit3_title','Your happy place'))}</b><span>${esc(t('benefit3_body','A little joy to find'))}</span></div></div></div></section>
 <section data-home-section="featured" class="section cream feature-section"><div class="wrap">${heading(t('featured_kicker','01 / CHOSEN FOR YOU'),t('featured_title','A little collection to love.'),t('featured_description','Meet a few favorites from our original bracelet collection.'),'catalog.html?cat=bracelet')}<div class="featured-story-grid"><article class="featured-lead"><div class="topline"><span class="pill">${esc(t('featured_badge','♡ The edit'))}</span><span class="eyebrow">${esc(t('featured_lead_kicker','FEATURED PIECE / 01'))}</span></div>${image(first,first.plain,'product-shot')}<div class="bottomline"><div><h3>${esc(t('featured_lead_prefix','Meet'))} ${esc(first.plain)}.</h3><p>${esc(t('featured_lead_body','Thoughtful little details, made to stay close.'))}</p></div>${linkButton(esc(t('featured_cta','Explore ↗')),'product.html?id='+encodeURIComponent(first.id),'white')}</div></article><div class="product-mini-grid">${(others.length?others:items.filter(p=>p.id!==first.id)).slice(0,Math.max(1,Math.min(7,Number(layout().featuredCount||4)-1))).map(mini).join('')}</div></div></div></section>
 <section data-home-section="categories" class="section soft"><div class="wrap">${heading(t('categories_kicker','02 / FIND YOUR FAVORITES'),t('categories_title','Pick your kind of happy.'),t('categories_description','Three little worlds, one From.Luve feeling.'))}<div class="category-showcase">${catPoster.map(([name,slug,desc,p])=>`<a class="cat-poster" href="catalog.html?cat=${slug}">${image(p,name,'cat-photo')}<div class="cat-caption"><div><h3>${name}</h3><p>${desc}</p></div><span class="cat-arrow">↗</span></div></a>`).join('')}</div></div></section>
 <section data-home-section="spotlight" class="section cream"><div class="wrap"><div class="spotlight"><div class="spotlight-copy"><span class="eyebrow">${esc(t('spotlight_kicker','03 / THE STORIES WE WEAR'))}</span><h2>${esc(t('spotlight_title','More than\njust a little\naccessory.')).replace(/\n/g,'<br>')}</h2><p>${esc(t('spotlight_description','Every piece carries a feeling. Meet the bracelet stories and find one that speaks to you.'))}</p>${linkButton(esc(t('spotlight_cta','Discover the story ↗')),'product.html?id='+encodeURIComponent(first.id),'white')}</div><div class="spotlight-photo">${(()=>{const v=med('spotlightImage');return v?`<img src="${esc(v)}" alt="From.Luve editorial photo" loading="lazy">`:image(getChosenProduct('spotlightProduct',bracelets.find(p=>p.id!==first.id)||first),'Bracelet details')})()}<span class="photo-caption">${esc(t('spotlight_caption','✿ The little details matter'))}</span></div></div></div></section>
 <section data-home-section="journey" class="section pink"><div class="wrap"><div class="section-head center"><span class="eyebrow">${esc(t('journey_kicker','04 / SIMPLE AND SWEET'))}</span><h2>${esc(t('journey_title','Your little shopping journey.'))}</h2><p>${esc(t('journey_description','Just three thoughtful steps to find your favorites.'))}</p></div><div class="step-rail"><article><b>01 ♡</b><h3>${esc(t('step1_title','Find your favorite'))}</h3><p>${esc(t('step1_desc','Explore the pieces, colors, and stories.'))}</p></article><article><b>02 ✿</b><h3>${esc(t('step2_title','Make it yours'))}</h3><p>${esc(t('step2_desc','Choose your option and save it in your bag.'))}</p></article><article><b>03 ↗</b><h3>${esc(t('step3_title','Send your order'))}</h3><p>${esc(t('step3_desc','Review your bag and message From.Luve on WhatsApp.'))}</p></article></div></div></section></main>`;
}
function catalog(){const params=new URLSearchParams(location.search);cat=(params.get('cat')||'all').toLowerCase();sort=params.get('sort')||'featured';const query=(params.get('search')||'').trim();const cats=[['all','All'],['bracelet','Bracelets'],['keychain','Keychains'],['sticker','Stickers']];const filtered=items.filter(p=>(cat==='all'||cat===p.cat)&&(!query||(p.plain+' '+p.desc).toLowerCase().includes(query.toLowerCase()))); const sorted=[...filtered].sort((a,b)=>sort==='price-low'?((a.price??Infinity)-(b.price??Infinity)):sort==='price-high'?((b.price??-Infinity)-(a.price??-Infinity)):sort==='name'?a.plain.localeCompare(b.plain):Number(b.featured)-Number(a.featured));return `<main>${mast(t('catalog_kicker','OUR LITTLE SHOP'),t('catalog_title','Find your little happy.'),t('catalog_description','A curated selection of bracelets, keychains, and stickers.'))}<section class="section cream"><div class="wrap"><div class="catalog-toolbar"><div class="filters" role="group" aria-label="Filter category">${cats.map(([id,t])=>`<a class="filter ${cat===id?'active':''}" href="catalog.html?cat=${id}${query?'&search='+encodeURIComponent(query):''}">${t}</a>`).join('')}</div><label class="sort-label">Sort <select class="select" id="sortSelect"><option value="featured" ${sort==='featured'?'selected':''}>Featured</option><option value="name" ${sort==='name'?'selected':''}>Name</option><option value="price-low" ${sort==='price-low'?'selected':''}>Price low to high</option><option value="price-high" ${sort==='price-high'?'selected':''}>Price high to low</option></select></label></div><p class="results-note">${sorted.length} lovely finds ${query?'matching “'+esc(query)+'”':''}</p><div class="catalog-grid">${sorted.length?sorted.map(card).join(''):'<div class="card-panel">No matching products. Try a different search.</div>'}</div></div></section></main>`}
function parseDesc(p){const d=p.desc||'';const material=(d.match(/Materials?:\s*([^\n]+)/i)||[])[1]||'';const sizing=(d.match(/Adjustable[^\n]*/i)||[])[0]||'';return {material,sizing}}
function product(){const params=new URLSearchParams(location.search),p=byId(params.get('id'))||items[0];if(!p)return '<main><p>Product not found.</p></main>';const details=parseDesc(p);return `<main><section class="section cream"><div class="wrap"><p class="breadcrumbs"><a href="catalog.html">${esc(t('nav_shop','Shop'))}</a> / ${esc(p.cat)} / ${esc(p.plain)}</p><div class="product-layout"><div class="product-hero-photo" data-product-gallery="${esc(p.id)}">${image(p,p.plain+' original product photo')}</div><div class="product-info"><span class="eyebrow">${esc(p.cat.toUpperCase())} / FROM.LUVE</span><h1>${esc(p.plain)}</h1><div class="product-price">${money(p.price)}</div><p>${esc(text(p.desc.split('\n').filter(x=>x.trim()&&!/^[\u{2500}-\u{27BF}]/u.test(x)).slice(0,3).join(' '))).slice(0,360)}</p><div class="option-row"><label>${esc(t('product_option','Option'))}<select id="variant">${p.variants.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select></label><label>${esc(t('product_quantity','Quantity'))}<input id="quantity" type="number" min="1" max="99" step="1" value="1" inputmode="numeric"></label></div><div class="product-cta">${addButton(p)}</div><div class="product-accordions"><details open><summary>${esc(t('product_materials','Materials & care'))}</summary><p>${esc(details.material||'Ask From.Luve about materials and care instructions.')}</p>${details.sizing?`<p>${esc(details.sizing)}</p>`:''}</details><details><summary>${esc(t('product_included',"What's included"))}</summary><p>${p.cat==='bracelet'?'Bracelet, affirmation card, and thank-you card with a mini mood tracker.':'Please check the product description or confirm in chat.'}</p></details><details><summary>${esc(t('product_story','Behind the piece'))}</summary><p>${esc(text(p.desc)).replace(/\n/g,'<br>')}</p></details></div></div></div></div></section><section class="section soft"><div class="wrap">${heading(t('product_recommended_kicker','YOU MIGHT LOVE'),t('product_recommended_title','A little more to explore.'),t('product_recommended_desc','More playful finds from the collection.'))}<div class="catalog-grid">${items.filter(x=>x.id!==p.id).slice(0,Math.max(2,Math.min(8,Number(layout().relatedCount||4)))).map(card).join('')}</div></div></section></main>`}
function validLines(){return cart.map(x=>({x,p:byId(x.id)})).filter(o=>!!o.p&&!o.p.soldOut)}
function missingLines(){return cart.filter(x=>!byId(x.id)||byId(x.id).soldOut)}
function sumKnown(){return validLines().reduce((s,{x,p})=>s+(p.price==null?0:p.price*x.qty),0)}
function makeWhatsApp(){const phone=String(settings('wa',C.wa||'')).replace(/\D/g,'');if(!/^\d{9,15}$/.test(phone))return '';const lines=validLines();if(!lines.length||missingLines().length)return '';
 const textMsg=[st('commerce','waGreeting','Halo From.Luve! Aku ingin pesan ♡'),'',...lines.flatMap(({x,p},i)=>[`${i+1}. ${p.plain}`,`   Varian: ${x.variant}`,`   Jumlah: ${x.qty}`,`   Harga: ${p.price==null?'Mohon konfirmasi':'Rp '+(p.price*x.qty).toLocaleString('id-ID')}`,'']),`Subtotal item dengan harga tersedia: Rp ${sumKnown().toLocaleString('id-ID')}`,'Harga yang belum tercantum, stok, dan ongkir mohon dikonfirmasi oleh admin.','',`Catatan pembeli: ${note.trim()||'-'}`,'',st('commerce','waClosing','Mohon konfirmasi pesanan dan total akhirnya.')];return 'https://wa.me/'+phone+'?text='+encodeURIComponent(textMsg.join('\n'))}
function cartPage(){const lines=validLines(),missing=missingLines(),known=sumKnown(),allPriced=lines.every(({p})=>p.price!=null);return `<main>${mast(t('cart_kicker','YOUR LITTLE BAG'),t('cart_title','Your favorites, all together.'),t('cart_description','Review your pieces before continuing to WhatsApp.'))}<section class="section cream"><div class="wrap">${lines.length||missing.length?`<div class="cart-layout"><div class="card-panel"><h3>${esc(t('cart_items_title','Your picks ♡'))}</h3>${lines.map(({x,p})=>`<div class="cart-line">${image(p,p.plain)}<div><h3>${esc(p.plain)}</h3><p>${esc(x.variant)} · ${money(p.price)}</p><div class="counter"><button data-down="${cart.indexOf(x)}" aria-label="Decrease quantity of ${esc(p.plain)}" ${x.qty===1?'disabled':''}>−</button><strong>${x.qty}</strong><button data-up="${cart.indexOf(x)}" aria-label="Increase quantity of ${esc(p.plain)}">+</button></div></div><button class="remove-item" data-remove="${cart.indexOf(x)}" aria-label="Remove ${esc(p.plain)}">Remove</button></div>`).join('')}${missing.map(x=>`<div class="cart-line"><div class="unavailable-image">♡</div><div><h3>${esc(x.snapshotName||'Previously selected item')}</h3><p>Temporarily unavailable: check your connection or remove this item.</p></div><button class="remove-item" data-remove="${cart.indexOf(x)}">Remove</button></div>`).join('')}<label class="note-label" for="orderNote">${esc(t('cart_note_label','Note for From.Luve'))}</label><textarea class="text-field" id="orderNote" rows="4" maxlength="1000" placeholder="${esc(st('commerce','notePlaceholder','Anything you would like us to know?'))}">${esc(note)}</textarea></div><aside class="card-panel cart-summary"><h3>Order summary</h3><p>${count()} items selected</p><div class="cart-total"><span>${allPriced?'Product subtotal':'Known-price subtotal'}</span><strong>Rp ${known.toLocaleString('id-ID')}</strong></div><p>${allPriced?'':'Some prices are available only on request. '}${esc(st('commerce','cartNotice','Shipping and final total are confirmed with From.Luve.'))}</p>${missing.length||!makeWhatsApp()?`<button class="button" disabled>${missing.length?'Review unavailable items first':'WhatsApp contact unavailable'}</button>`:`<a class="button" id="checkoutWhatsApp" target="_blank" rel="noopener noreferrer" href="${esc(makeWhatsApp())}">${esc(t('cart_checkout','Continue to WhatsApp ↗'))}</a>`}<div class="info-band">Your bag is saved in this browser. Opening WhatsApp does not clear it.</div></aside></div>`:`<div class="card-panel empty-bag"><h2>${esc(t('cart_empty_title','Just a little empty ♡'))}</h2><p>${esc(t('cart_empty_desc','Let’s find something cute for your bag.'))}</p>${linkButton('Explore the shop ↗')}</div>`}</div></section></main>`}
function about(){const p=items.find(x=>x.cat==='keychain')||items[0];if(!p)return `<main>${mast(t('about_kicker','HELLO FROM.LUVE'),t('about_title','A little brand, a lot of heart.'),t('about_description','Here for the little things that make every day sweeter.'))}</main>`;return `<main>${mast(t('about_kicker','HELLO FROM.LUVE'),t('about_title','A little brand, a lot of heart.'),t('about_description','Here for the little things that make every day sweeter.'))}<section class="section cream"><div class="wrap story-grid">${(()=>{const v=med('aboutImage');return v?`<img src="${esc(v)}" alt="From.Luve editorial story photo" loading="lazy">`:image(getChosenProduct('aboutProduct',p),'Official From.Luve product photography')})()}<div><span class="eyebrow">${esc(t('about_section_kicker','OUR LITTLE WORLD'))}</span><h2>${esc(t('about_heading','Made to bring a little joy.'))}</h2><p>${esc(t('about_paragraph1','From.Luve is a soft and playful accessories brand built around everyday moments. From bracelets to keychains and stickers, each collection has its own character and feeling.'))}</p><p>${esc(t('about_paragraph2','We believe small things can carry meaningful stories.'))}</p>${linkButton('Explore the collection ↗')}</div></div></section></main>`}
function faq(){const Q=(Array.isArray(window.FAQS)&&window.FAQS.length?window.FAQS.map(x=>[x.question,x.answer]):[['How do I place an order?','Choose a product, add it to your bag, and continue through WhatsApp.'],['How do I check prices?','Prices marked on request are confirmed in WhatsApp.'],['How much is shipping?','Shipping charges depend on the order and destination, and are confirmed in chat.'],['Can I change my cart?','Yes. You can change the quantity or remove items before submitting.']]);return `<main>${mast(t('faq_kicker','A LITTLE HELP'),t('faq_title','Questions? We got you.'),t('faq_description','A few answers for a smooth shopping experience.'))}<section class="section cream"><div class="wrap faq-list">${Q.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section></main>`}
const splitCells=l=>{const out=[];let c='';for(let k=0;k<l.length;k++){const ch=l[k];if(ch==='\\'&&l[k+1]==='|'){c+='|';k++;}else if(ch==='|'){out.push(c.trim());c='';}else c+=ch;}out.push(c.trim());return out;};
const jInline=s=>esc(s).replace(/\[(\/?)b\]/g,'<$1strong>').replace(/\[(\/?)i\]/g,'<$1em>')
 .replace(/(^|[^\w])\*(?=\S)([^*]*?[^\s*])\*(?!\w)/g,'$1<strong>$2</strong>').replace(/(^|[^\w])_(?=\S)([^_]*?[^\s_])_(?!\w)/g,'$1<em>$2</em>');
const sourceLine=(name,link)=>{const href=link?url(link):'',label=name||(href?new URL(href).hostname.replace(/^www\./,''):'');
 return label?`<p class="jr-source">Source: ${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:esc(label)}</p>`:'';};
function waFormat(body){
 const L=String(body||'').replace(/\r/g,'').split('\n'),out=[];
 for(let k=0;k<L.length;k++){
  const l=L[k],t=l.trim();if(!t)continue;
  if(t==='[br]'){out.push('<p class="jr-gap"><br></p>');continue;}
  if(t==='[table]'){
   const rows=[];k++;
   while(k<L.length&&L[k].trim()!=='[/table]'){rows.push(splitCells(L[k]));k++;}
   if(rows.length){const n=Math.max(1,...rows.map(r=>r.length)),no=/^(no\.?|nomor|huruf)$/i.test(rows[0][0]||'');
    out.push('<div class="jr-table-wrap"><table class="jr-table">'+rows.map((r,ri)=>'<tr>'+Array.from({length:n},(_,i)=>{const c=jInline(r[i]||'');const tag=ri===0?'th':'td',cls=no&&i===0?' class="jr-no"':'';return '<'+tag+cls+'>'+c+'</'+tag+'>';}).join('')+'</tr>').join('')+'</table></div>');}
   continue;
  }
  const pic=t.match(/^!\[\]\((https?:\/\/[^\s)]+)\)(?:\{([^|}]*)\|([^}]*)\})?$/);
  if(pic){out.push(`<img src="${esc(pic[1])}" alt="" loading="lazy">`+sourceLine(pic[3],pic[2]));continue;}
  const m=t.match(/^(#{2,4})\s*(.+)$/),tag=m?'h'+m[1].length:'p';
  out.push(`<${tag}>${jInline(m?m[2]:l.replace(/\s+$/,''))}</${tag}>`);
 }
 return out.join('');
}
function journal(){
 if(!document.getElementById('journalCss')){const s=document.createElement('style');s.id='journalCss';s.textContent=`
.journal-list{display:grid;gap:22px;max-width:980px;margin:0 auto}@media(min-width:1000px){.journal-list{max-width:min(1112px,calc(100% - 248px))}}
.journal-row{display:grid;grid-template-columns:minmax(0,38%) minmax(0,1fr);gap:28px;align-items:center;padding:16px;background:#fff;border-radius:var(--radius,24px);text-decoration:none;color:inherit;box-shadow:0 6px 20px rgba(0,0,0,.06);transition:transform .2s,box-shadow .2s}
.journal-row:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(0,0,0,.1)}
.journal-row img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:18px;display:block}
.journal-row h3{margin:0 0 10px;font-size:clamp(1.35rem,2.6vw,2rem);line-height:1.25}
.journal-row p{margin:0;opacity:.75;font-size:1.05rem;line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.journal-detail{max-width:720px;margin:0 auto}@media(min-width:1000px){.journal-detail{max-width:min(1112px,calc(100% - 248px))}}
.journal-detail .breadcrumbs{margin-bottom:18px}
.journal-detail h1{margin:0 0 10px;font-size:clamp(1.9rem,4.5vw,2.9rem);line-height:1.18}
.journal-sub{opacity:.75;margin:0 0 22px;font-size:1.15rem;line-height:1.55}
.journal-detail>img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:var(--radius,24px);margin:0 0 30px;display:block}
.journal-body{font-size:1.08rem;line-height:1.85;overflow-wrap:break-word}
.journal-body>*:first-child{margin-top:0}
.journal-body p{margin:0 0 1.15em;font-weight:400;white-space:pre-wrap}
.journal-body p.jr-gap{margin:0;min-height:1.4em}
.journal-body h2{font-size:clamp(1.5rem,3.2vw,1.95rem);line-height:1.25;font-weight:700;margin:2.1em 0 .6em}
.journal-body h3{font-size:1.3rem;line-height:1.3;font-weight:500;margin:1.7em 0 .5em}
.journal-body h4{font-size:1.08rem;line-height:1.4;font-weight:700;margin:1.4em 0 .4em}
.journal-body strong,.journal-body h4,.journal-body h4 *{font-weight:800;-webkit-text-stroke:.7px currentColor;paint-order:stroke fill}
.journal-body img{display:block;width:100%;height:auto;max-height:none;object-fit:contain;margin:1.6em auto;border-radius:16px}
.journal-detail .jr-source{text-align:left;font-size:.85rem;opacity:.7;margin:0 0 24px}.journal-detail>img+.jr-source{margin-top:-20px}.journal-body img+.jr-source{margin-top:-1.2em}.jr-source a{text-decoration:underline}
.journal-body .jr-table-wrap{overflow-x:auto;margin:1.6em 0;border-radius:14px;border:1px solid rgba(0,0,0,.1);background:#fff}
.journal-body .jr-table{border-collapse:collapse;width:100%;min-width:480px;font-size:.98rem;line-height:1.5}
.journal-body .jr-table th,.journal-body .jr-table td{padding:11px 14px;text-align:left;vertical-align:top;border-bottom:1px solid rgba(0,0,0,.08)}
.journal-body .jr-table th{background:var(--soft,#fdeaf3);font-weight:700}
.journal-body .jr-table td+td,.journal-body .jr-table th+th{border-left:1px solid rgba(0,0,0,.06)}
.journal-body .jr-table tr:last-child td{border-bottom:0}
.journal-body .jr-table .jr-no{width:1%;white-space:nowrap;text-align:center}.journal-body .jr-table td.jr-no{background:#fff8fb}
@media(max-width:700px){.journal-row{grid-template-columns:minmax(0,1fr);gap:14px;padding:12px;align-items:start}.journal-row h3{font-size:1.4rem;margin-bottom:8px}.journal-row p{font-size:1rem}.journal-row>div:last-child{padding:0 6px 8px}.journal-row>div:first-child:empty{display:none}.journal-body{font-size:1.03rem;line-height:1.8}}`;document.head.append(s);}
 .journal-body p:has(+p.jr-gap){margin-bottom:0}
.journal-body p.jr-gap+p.jr-gap{display:none}
.journal-body p.jr-gap:has(+h2),.journal-body p.jr-gap:has(+h3),.journal-body p.jr-gap:has(+h4){display:none}
 const list=Array.isArray(window.JOURNAL)?window.JOURNAL:[];
 const parts=location.pathname.split('/').filter(Boolean);
 const qs=new URLSearchParams(location.search);
 const key=(parts[0]==='journal'&&parts[1])?decodeURIComponent(parts[1]):(qs.get('slug')||qs.get('id'));
 const a=key?list.find(x=>x.slug===key||String(x.id)===key):null;
 if(a&&location.search){history.replaceState(null,'','/journal/'+encodeURIComponent(a.slug||a.id));}
 if(a){return `<main><section class="section cream"><div class="wrap journal-detail"><p class="breadcrumbs"><a href="/journal">Journal</a> / ${esc(a.title)}</p><h1>${esc(a.title)}</h1>${a.subtitle?`<p class="journal-sub">${esc(a.subtitle)}</p>`:''}${a.image?`<img src="${esc(a.image)}" alt="${esc(a.title)}">`+sourceLine(a.image_source_name,a.image_source):''}<div class="journal-body">${waFormat(a.body)}</div><p style="margin-top:24px"><a class="button" href="/journal">← All Journal</a></p></div></section></main>`;}
 return `<main>${mast(t('journal_kicker','LITTLE STORIES'),t('journal_title','Journal'),t('journal_description','Read our latest stories and tips.'))}<section class="section cream"><div class="wrap journal-list">${list.length?list.map(x=>`<a class="journal-row" href="/journal/${encodeURIComponent(x.slug||x.id)}">${x.image?`<img src="${esc(x.image)}" alt="${esc(x.title)}" loading="lazy">`:'<div></div>'}<div><h3>${esc(x.title)}</h3><p>${esc(x.subtitle||'')}</p></div></a>`).join(''):'<div class="card-panel">No journals yet. Check back soon ♡</div>'}</div></section></main>`;
}
function contact(){return `<main>${mast(t('contact_kicker','SAY HELLO'),t('contact_title',"Let's keep in touch."),t('contact_description','Questions or ideas? Find us on social media.'))}<section class="section cream"><div class="wrap contact-grid"><article class="card-panel"><span class="eyebrow">SOCIALS</span><h3>${esc(t('contact_social_title','Come say hi ♡'))}</h3><p>${esc(t('contact_social_desc','Follow our little world for new collections and updates.'))}</p>${socials().map(s=>url(s.href)?`<p><a class="tiny-link" target="_blank" rel="noopener noreferrer" href="${esc(url(s.href))}">${esc(s.label)} ↗</a></p>`:`<p>${esc(s.label)}: link coming soon</p>`).join('')}</article><article class="card-panel"><span class="eyebrow">CONTACT</span><h3>${esc(t('contact_message_title','A little message'))}</h3><p>${esc(t('contact_message_desc','Have a question about a product? Chat directly with From.Luve.'))}</p><a class="button" target="_blank" rel="noopener noreferrer" href="${esc(url('https://wa.me/'+String(settings('wa',C.wa||'')).replace(/\D/g,'')+'?text='+encodeURIComponent('Halo From.Luve! Aku mau tanya tentang produk ♡')))}">Chat on WhatsApp ↗</a></article></div></section></main>`}
function notify(t){const el=$('#toast');if(!el)return;el.textContent=t;el.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.classList.remove('show'),2500)}
function updateBag(){const n=count();if($('#bagCounter'))$('#bagCounter').textContent=n;if($('#mobileCartCount'))$('#mobileCartCount').textContent=n}
function add(id){const p=byId(id);if(!p||p.soldOut)return;if(page!=='product'&&p.variants.length>1){location.href='product.html?id='+encodeURIComponent(p.id);return}
 const variant=(page==='product'&&$('#variant')?$('#variant').value:p.variants[0]||'Single');const n=page==='product'?Number($('#quantity')?.value):1;if(!Number.isInteger(n)||n<1||n>99){notify('Choose a quantity between 1 and 99.');return}let found=cart.find(x=>x.id===id&&x.variant===variant);if(found)found.qty=Math.min(99,found.qty+n);else cart.push({id,variant,qty:n,snapshotName:p.plain});persist(CART_KEY,cart);updateBag();notify('Added to your bag ♡')}
function bind(){
 /* daftar isi: a line that matches a later heading becomes a link to it */
 const heads=$$('.journal-body>h2,.journal-body>h3,.journal-body>h4'),key=v=>v.toLowerCase().replace(/\s+/g,' ').trim().replace(/^(\d+[.)]|[-•])\s*/,'').replace(/[.:]+$/,'');
 $$('.journal-body>p').forEach(p=>{const k=key(p.textContent),h=k&&heads.find(x=>key(x.textContent)===k&&(p.compareDocumentPosition(x)&4));if(!h)return;const a=document.createElement('a');a.href=location.pathname;a.style.textDecoration='underline';a.append(...p.childNodes);p.append(a);h.style.scrollMarginTop='110px';a.onclick=e=>{e.preventDefault();h.scrollIntoView({behavior:'smooth'})};});
 $('#menuToggle')?.addEventListener('click',()=>{const n=$('#topNav');n.classList.toggle('open');$('#menuToggle').setAttribute('aria-expanded',String(n.classList.contains('open')))});
 $('#searchToggle')?.addEventListener('click',()=>{const s=$('#singleSearch');s.classList.toggle('open');$('#searchToggle').setAttribute('aria-expanded',String(s.classList.contains('open')));if(s.classList.contains('open'))$('#siteSearch').focus()});
 $$('[data-add]').forEach(b=>b.addEventListener('click',()=>add(b.dataset.add)));
$$('#site .filters .filter').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();const u=new URL(link.href);u.searchParams.set('sort',sort||'featured');history.pushState({},'',u);render()}));
$('#sortSelect')?.addEventListener('change',e=>{const u=new URL(location.href);u.searchParams.set('sort',e.target.value);history.pushState({},'',u);render()});
 $$('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart.splice(+b.dataset.remove,1);persist(CART_KEY,cart);render()}));
 $$('[data-up]').forEach(b=>b.addEventListener('click',()=>{const x=cart[+b.dataset.up];if(x)x.qty=Math.min(x.qty+1,99);persist(CART_KEY,cart);render()}));
 $$('[data-down]').forEach(b=>b.addEventListener('click',()=>{const x=cart[+b.dataset.down];if(x)x.qty=Math.max(1,x.qty-1);persist(CART_KEY,cart);render()}));
 $('#orderNote')?.addEventListener('input',e=>{note=e.target.value.slice(0,1000);persist(NOTE_KEY,note);const a=$('#checkoutWhatsApp');if(a)a.href=makeWhatsApp()});
}
function applyAppearance(){
 const a=studio().appearance||{},ishex=v=>/^#[0-9a-f]{6}$/i.test(v||''),root=document.documentElement;
 const colors={pink:'--pink',accent:'--hot',soft:'--soft',blue:'--blue',green:'--green',yellow:'--yellow',ink:'--ink',cream:'--milk'};
 Object.entries(colors).forEach(([k,css])=>root.style.setProperty(css,ishex(a[k])?a[k]:window.LUVE_STUDIO.DEFAULTS.appearance[k]));
 const number=(k,min,max,fallback)=>{const n=Number(a[k]);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;};
 const font=v=>({BubbleGum:'BubbleGum,Arial,sans-serif',Workear:'Workear,Arial,sans-serif','system-ui':'system-ui,sans-serif'})[v]||'Workear,Arial,sans-serif';
 root.style.setProperty('--display',font(a.fontHeading));root.style.setProperty('--text',font(a.fontBody));
 if(typeof FontFace!=='undefined'){
   window.LUVE_FONT_PROMISES=window.LUVE_FONT_PROMISES||{};
   [['customHeadingFontUrl','--display','LuveCustomHead'],['customBodyFontUrl','--text','LuveCustomBody']].forEach(([key,variable,family])=>{
     const candidate=String(a[key]||'');let uri='';
     try{const u=new URL(candidate,location.href);if(['https:','http:'].includes(u.protocol)&&/\.woff2(?:\?|$)/i.test(u.href))uri=u.href;}catch{}
     if(!uri)return;
     const id=family+uri;
     if(!window.LUVE_FONT_PROMISES[id]){
       window.LUVE_FONT_PROMISES[id]=new FontFace(family,`url(${JSON.stringify(uri)}) format('woff2')`).load().then(f=>{document.fonts.add(f);return true;}).catch(()=>false);
     }
     window.LUVE_FONT_PROMISES[id].then(ok=>{if(ok&&studio().appearance?.[key]===candidate)root.style.setProperty(variable,family+',sans-serif');});
   });
 }

 root.style.setProperty('--container',number('container',920,1480,1180)+'px');
 root.style.setProperty('--gutter','clamp(16px,4.5vw,'+number('gutter',20,100,48)+'px)');
 root.style.setProperty('--section-space',number('sectionSpace',40,140,90)+'px');
 root.style.setProperty('--radius',number('cardRadius',8,42,24)+'px');
 root.style.setProperty('--button-radius',number('buttonRadius',8,999,999)+'px');
 root.style.setProperty('--base-size',number('fontSize',12,19,15)+'px');
 root.style.setProperty('--heading-scale',number('headingScale',.75,1.35,1));
 root.style.setProperty('--product-gap',number('productGap',8,36,18)+'px');
 root.style.setProperty('--brand-logo-width',number('logoWidth',72,175,120)+'px');
 root.style.setProperty('--header-size',number('headerHeight',64,110,76)+'px');
 root.style.setProperty('--hero-radius',number('heroImageRadius',8,58,32)+'px');
 root.style.setProperty('--shadow-opacity',(number('shadow',0,100,40)/100).toFixed(2));
 document.body.classList.toggle('no-sticky-header',!layout().stickyHeader);
 document.body.classList.toggle('no-mobile-bag',!layout().mobileStickyBag);
 document.body.classList.toggle('no-announcement',!layout().announcement);
 document.body.classList.toggle('no-benefits',!layout().showBenefits);
 document.body.classList.toggle('no-hero-sticker',!layout().showHeroSticker);
 document.body.classList.toggle('no-hero-caption',!layout().showHeroCaption);
 document.body.classList.toggle('no-category-labels',!layout().showCategoryLabels);
 document.body.classList.toggle('no-breadcrumbs',!layout().showBreadcrumbs);
 document.body.classList.toggle('no-footer-social',!layout().showFooterSocial);
}
function applySectionVisibility(){if(page!=='index')return;
 const main=$('main');if(!main)return;
 const all=new Map($$('[data-home-section]',main).map(el=>[el.dataset.homeSection,el]));
 const cfg=layout().sections||[];
 cfg.forEach(item=>{
   let el=all.get(item.id);
   if(item.source&&!el&&all.has(item.source)){el=all.get(item.source).cloneNode(true);el.dataset.homeSection=item.id;el.dataset.linkedSource=item.source;}
   if(item.id.startsWith('custom-')&&!el){
     el=document.createElement('section');el.className='section studio-custom-section '+(item.type==='cta'?'studio-custom-cta':'');
     el.dataset.homeSection=item.id;
     const background=/^#[0-9a-f]{6}$/i.test(item.background||'')?item.background:'#FBD6E6';
     el.style.background=background;
     const im=medCustomImage(item.image);
     const title=esc(item.title||'A little something special'),body=esc(item.body||'').replace(/\n/g,'<br>');
     const href=url(item.buttonUrl||'');
     const action=href&&item.buttonText?`<a class="button" href="${esc(href)}">${esc(item.buttonText)}</a>`:'';
     const copy=`<div class="studio-custom-copy"><span class="eyebrow">FROM.LUVE STORIES ♡</span><h2>${title}</h2><p>${body}</p>${action}</div>`;
     el.innerHTML=`<div class="wrap studio-custom-layout ${item.type==='photo'&&im?'has-photo':''}">${copy}${item.type==='photo'&&im?`<img src="${esc(im)}" loading="lazy" alt="${title}">`:''}</div>`;
   }
   if(el){el.hidden=!item.enabled;main.appendChild(el);}
 });
}
function medCustomImage(v){return typeof v==='string'&&/^(https?:\/\/|assets\/)/i.test(v)?v:'';}

function applyExtraPageSections(){
 if(page==='index')return;
 const main=$('main');if(!main)return;
 const blocks=layout().pageSections?.[page]||[];
 if(!Array.isArray(blocks))return;
 for(const item of blocks){
   if(!item.enabled)continue;
   const el=document.createElement('section');el.className='section studio-custom-section '+(item.type==='cta'?'studio-custom-cta':'');
   el.dataset.siteExtraId=item.id;el.dataset.sitePage=page;
   const background=/^#[0-9a-f]{6}$/i.test(item.background||'')?item.background:'#FBD6E6';el.style.background=background;
   const photo=medCustomImage(item.image);
   const href=url(item.buttonUrl||'');
   const action=href&&item.buttonText?`<a class="button" href="${esc(href)}">${esc(item.buttonText)}</a>`:'';
   const pic=item.type==='photo'&&photo?`<img src="${esc(photo)}" loading="lazy" alt="${esc(item.title)}">`:'';
   const copy=`<div class="studio-custom-copy"><span class="eyebrow">FROM.LUVE ♡</span><h2>${esc(item.title||'Your little story')}</h2><p>${esc(item.body||'').replace(/\n/g,'<br>')}</p>${action}</div>`;
   el.innerHTML=`<div class="wrap studio-custom-layout ${pic?'has-photo':''}">${copy}${pic}</div>`;
   main.appendChild(el);
 }
}
function applySeo(){
 const cfg=studio().seo||{};
 const defs={
  index:{title:'Handmade Bracelets, Keychains & Stickers',description:'Discover colorful bracelets, cute keychains and stickers from From.Luve. Little accessories with messages of self-love, comfort and positivity for everyday joy.',canonical:'/'},
  catalog:{title:'Shop Bracelets, Keychains & Stickers',description:'Shop colorful bracelets, cute keychains and stickers from From.Luve. Find a little favorite made to bring comfort, self-love and joy to everyday moments.',canonical:'/catalog.html'},
  product:{title:'Handmade Accessories & Gifts',description:'Explore colorful From.Luve accessories, including bracelets, cute keychains and stickers made for everyday joy.',canonical:'/product.html'},
  about:{title:'Our Story',description:'Meet From.Luve, a colorful little world of accessories and thoughtful reminders created to make self-love, comfort and everyday kindness feel more approachable.',canonical:'/about.html'},
  faq:{title:'FAQs',description:'Find answers about ordering From.Luve accessories, product availability, payment, delivery and contacting us on WhatsApp.',canonical:'/faq.html'},
  contact:{title:'Contact From.Luve',description:'Questions about From.Luve products, orders or collaborations? Find our social channels and get in touch with us on WhatsApp.',canonical:'/contact.html'},
  cart:{title:'Your Bag',description:'Review the From.Luve pieces in your shopping bag before sending your order through WhatsApp.',canonical:'/cart.html'},
  journal:{title:'Journal',description:'Read little stories, tips and updates from From.Luve, handmade bracelets, keychains and stickers made for everyday joy.',canonical:'/journal'}
 };
 const names={index:'homeTitle',catalog:'catalogTitle',product:'productTitle',about:'aboutTitle',faq:'faqTitle',contact:'contactTitle',cart:'cartTitle',journal:'journalTitle'}
 const oldTitles={index:'Home',catalog:'Shop',product:'Product',about:'About',faq:'FAQ',contact:'Contact',cart:'Your Bag',journal:'Journal'}
 const base=defs[page]||defs.index;
 let pageTitle=String(cfg[names[page]]||'').trim();
 if(!pageTitle||pageTitle===oldTitles[page])pageTitle=base.title;
 let description=base.description;
 const oldDescription='Explore handmade bracelets, cute keychains and stickers by From.Luve.';
 if(page==='index'&&cfg.defaultDescription&&cfg.defaultDescription!==oldDescription)description=String(cfg.defaultDescription);
 let canonical='https://www.fromluveaccessories.com'+base.canonical;
 if(page==='product'){
  const id=new URLSearchParams(location.search).get('id');
  const item=byId(id)||items[0];
  if(item){pageTitle=item.plain;const detail=String(item.desc||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();if(detail)description=(item.plain+' from From.Luve. '+detail).slice(0,300);}
  if(id)canonical+='?id='+encodeURIComponent(id);
 }
  if(page==='journal'){
  const ps=location.pathname.split('/').filter(Boolean);
  const k=(ps[0]==='journal'&&ps[1])?decodeURIComponent(ps[1]):(new URLSearchParams(location.search).get('id')||new URLSearchParams(location.search).get('slug'));
  const ar=(Array.isArray(window.JOURNAL)?window.JOURNAL:[]).find(x=>x.slug===k||String(x.id)===k);
  if(ar){
   pageTitle=ar.title;
   if(ar.subtitle)description=String(ar.subtitle);
   canonical='https://www.fromluveaccessories.com/journal/'+encodeURIComponent(ar.slug||ar.id);
  }
 }
 const title=pageTitle+' | '+String(cfg.siteTitle||'From.Luve');
 document.title=title;
 const metaName=(name,value)=>{let el=document.querySelector('meta[name="'+name+'"]');if(!el){el=document.createElement('meta');el.name=name;document.head.append(el);}el.content=String(value).slice(0,300);};
 const metaProp=(name,value)=>{let el=document.querySelector('meta[property="'+name+'"]');if(!el){el=document.createElement('meta');el.setAttribute('property',name);document.head.append(el);}el.content=String(value).slice(0,300);};
 metaName('description',description);
 let canonicalEl=document.querySelector('link[rel="canonical"]');if(!canonicalEl){canonicalEl=document.createElement('link');canonicalEl.rel='canonical';document.head.append(canonicalEl);}canonicalEl.href=canonical;
 metaProp('og:title',title);metaProp('og:description',description);metaProp('og:url',canonical);
 if(page==='product'){const id=new URLSearchParams(location.search).get('id'),item=byId(id)||items[0];if(item&&item.img){try{const imageUrl=new URL(item.img,'https://www.fromluveaccessories.com/');if(imageUrl.protocol==='https:'){metaProp('og:image',imageUrl.href);metaName('twitter:image',imageUrl.href);}}catch{}}}
 metaName('twitter:title',title);metaName('twitter:description',description);
 if(page==='cart')metaName('robots','noindex,follow');
}
function render(){const root=$('#site');root.innerHTML='<a class="skip-to-content" href="#main-content">Skip to content</a>'+header()+({index:home,catalog,product,cart:cartPage,about,faq,journal,contact}[page]||home)()+(window.LUVE_BRAND_STORY?.render(t)||'')+footer();const main=$('main');if(main){main.id='main-content';main.tabIndex=-1;}applySectionVisibility();applyExtraPageSections();window.LUVE_SURFACE?.apply();applySeo();bind();updateBag();window.dispatchEvent(new Event('flsite:rendered'));}
window.addEventListener('popstate',()=>{if(page==='catalog')render()});
async function init(){cartLoad();const fallback=window.PRODUCTS||[];items=cleanList(fallback);applyAppearance();render();try{await Promise.race([window.LUVE_READY||Promise.resolve(),new Promise(resolve=>setTimeout(resolve,6500))]);const live=cleanList(window.PRODUCTS||[]);items=window.LUVE_DATA_OK?live:(live.length?live:cleanList(fallback));applyAppearance();render()}catch(e){console.warn('Fallback shop data used',e)}}
window.LUVE_STOREFRONT_RENDER=render;document.addEventListener('DOMContentLoaded',init);window.addEventListener('scroll',()=>document.body.classList.toggle('scrolled',window.scrollY>420),{passive:true});
})();
