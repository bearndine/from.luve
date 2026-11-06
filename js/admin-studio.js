/* Visual CMS for From.Luve, using the existing Supabase settings table.
   Local drafts never publish without clicking Publish. */
(function(){'use strict';
const Z=window.LUVE_STUDIO;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const H={
 home:{title:'Homepage',subtitle:'Everything that makes your first impression.',groups:[
  ['Hero & introduction', [['hero_badge','Tiny tag'],['hero_title','Hero headline','textarea'],['hero_description','Hero description','textarea'],['hero_primary','Primary button'],['hero_secondary','Secondary button'],['hero_micro','Small tagline'],['hero_media_caption','GIF caption'],['hero_sticker','Floating label']]],
  ['Three brand values', [['benefit1_title','First title'],['benefit1_body','First subtitle'],['benefit2_title','Second title'],['benefit2_body','Second subtitle'],['benefit3_title','Third title'],['benefit3_body','Third subtitle']]],
  ['Featured products', [['featured_kicker','Small label'],['featured_title','Main heading'],['featured_description','Description','textarea'],['featured_badge','Featured tag'],['featured_lead_kicker','Featured label'],['featured_lead_prefix','Featured title prefix'],['featured_lead_body','Featured description'],['featured_cta','Featured button']]],
  ['Shop by category', [['categories_kicker','Small label'],['categories_title','Main heading'],['categories_description','Subtitle'],['category_bracelet','Bracelet subtitle'],['category_keychain','Keychain subtitle'],['category_sticker','Sticker subtitle']]],
  ['Editorial story', [['spotlight_kicker','Small label'],['spotlight_title','Story heading','textarea'],['spotlight_description','Story paragraph','textarea'],['spotlight_cta','Story button'],['spotlight_caption','Photo caption']]],
  ['How to order', [['journey_kicker','Small label'],['journey_title','Main heading'],['journey_description','Introduction'],['step1_title','Step one'],['step1_desc','Step one text'],['step2_title','Step two'],['step2_desc','Step two text'],['step3_title','Step three'],['step3_desc','Step three text']]]
 ]},
 pages:{title:'Page content',subtitle:'Write the words customers see on each page.',groups:[
  ['Catalog', [['catalog_kicker','Label'],['catalog_title','Heading'],['catalog_description','Description','textarea']]],
  ['Product page', [['product_add','Add to bag button'],['product_soldout','Sold out button'],['product_option','Variant label'],['product_quantity','Quantity label'],['product_materials','Materials accordion'],['product_included','Included accordion'],['product_story','Story accordion'],['product_recommended_kicker','Related products label'],['product_recommended_title','Related products heading'],['product_recommended_desc','Related products description']]],
  ['Your bag', [['cart_kicker','Label'],['cart_title','Heading'],['cart_description','Introduction'],['cart_items_title','Cart contents title'],['cart_note_label','Buyer note label'],['cart_checkout','WhatsApp checkout button'],['cart_empty_title','Empty cart heading'],['cart_empty_desc','Empty cart description']]],
  ['About', [['about_kicker','Label'],['about_title','Heading'],['about_description','Introduction'],['about_section_kicker','Story label'],['about_heading','Story heading'],['about_paragraph1','First paragraph','textarea'],['about_paragraph2','Second paragraph','textarea']]],
  ['FAQ', [['faq_kicker','Label'],['faq_title','Heading'],['faq_description','Introduction']]],
  ['Contact', [['contact_kicker','Label'],['contact_title','Heading'],['contact_description','Introduction'],['contact_social_title','Social heading'],['contact_social_desc','Social description'],['contact_message_title','Contact heading'],['contact_message_desc','Contact description']]]
 ]},
 footer:{title:'Header & footer',subtitle:'Navigation labels, small messages and footer details.',groups:[
  ['Header', [['announce','Announcement bar'],['search_placeholder','Search hint'],['search_button','Search button'],['nav_home','Home navigation'],['nav_shop','Shop navigation'],['nav_about','About navigation'],['nav_faq','FAQ navigation'],['nav_contact','Contact navigation'],['cart_sticky','Mobile bag button']]],
  ['Footer', [['footer_description','About text','textarea'],['footer_explore','Shop column title'],['footer_help','Help column title'],['footer_social','Social column title'],['footer_copyright','Copyright wording'],['footer_signature','Small signature']]]
 ]},
 commerce:{title:'Shopping experience',subtitle:'Checkout copy and behavior. Real prices stay attached to products.',groups:[
  ['Shopping copy', [['priceRequest','No-price label'],['cartNotice','Totals & shipping note','textarea'],['notePlaceholder','Buyer note placeholder'],['waGreeting','WhatsApp greeting'],['waClosing','WhatsApp ending']]],
  ['Catalog behavior', [['defaultSort','Default sorting','select',[['featured','Featured first'],['name','A to Z'],['price-low','Lowest price'],['price-high','Highest price']]]]]
 ]},
 seo:{title:'Search appearance',subtitle:'Page titles and descriptions. No code or domain changes needed.',groups:[
  ['Site metadata', [['siteTitle','Brand title'],['defaultDescription','Search description','textarea']]],
  ['Page title prefixes', [['homeTitle','Homepage'],['catalogTitle','Catalog'],['productTitle','Product'],['aboutTitle','About'],['faqTitle','FAQ'],['contactTitle','Contact'],['cartTitle','Cart']]]
 ]}
};
const appearanceFields=[
 ['Brand colors','color',[['pink','Main pink'],['accent','Accent pink'],['soft','Soft pink'],['blue','Baby blue'],['green','Pastel green'],['yellow','Pastel yellow'],['ink','Text color'],['cream','Page background']]],
 ['Typography','mixed',[['fontBody','Body font','select',[['Workear','Workear (original)'],['BubbleGum','BubbleGum'],['system-ui','System Sans']]],['fontHeading','Heading font','select',[['BubbleGum','BubbleGum (original)'],['Workear','Workear'],['system-ui','System Sans']]],['fontSize','Body text size','range',12,19,1],['headingScale','Heading size','range',.75,1.35,.05]]],
 ['Layout proportions','mixed',[['container','Page width','range',920,1480,20],['gutter','Side padding desktop','range',20,100,4],['sectionSpace','Gap between sections','range',40,140,5],['productGap','Space between products','range',8,36,2],['logoWidth','Official logo size','range',72,175,1],['headerHeight','Header height','range',64,110,2]]],
 ['Card styling','mixed',[['cardRadius','Card corner radius','range',8,42,2],['buttonRadius','Button corner radius','range',8,999,1],['shadow','Shadow intensity','range',0,100,5],['heroImageRadius','Hero frame radius','range',8,58,2]]]
];
const layoutFields=[['announcement','Announcement bar'],['stickyHeader','Sticky header'],['mobileStickyBag','Sticky bag on mobile'],['showBenefits','Three brand messages'],['showHeroSticker','Floating decoration'],['showHeroCaption','Hero media label'],['showCategoryLabels','Category captions'],['showBreadcrumbs','Product breadcrumbs'],['showFooterSocial','Social links in footer']];
const mediaFields=[['featuredProduct','Big featured product','product'],['spotlightProduct','Story spotlight product','product'],['aboutProduct','About page product','product'],['categoryBracelet','Bracelets category image','bracelet'],['categoryKeychain','Keychains category image','keychain'],['categorySticker','Stickers category image','sticker']];
const mediaUploads=[['spotlightImage','Optional story photo'],['aboutImage','Optional About page photo']];
const tabs=[['overview','Overview','⌂'],['home','Homepage','♡'],['layout','Sections','▦'],['pages','Page copy','✎'],['appearance','Design system','◈'],['media','Images & products','▧'],['footer','Header & footer','☰'],['commerce','Shopping','♧'],['seo','SEO','◎'],['publish','Publish & history','✓']];
let S,sb,toast,fail,draft,published,active='overview',viewPage='index',device='desktop',history=[],changed=false,previewTimer=null,initialized=false;
const get=(path,obj=draft)=>path.split('.').reduce((o,k)=>o?.[k],obj);
const set=(path,value)=>{const [group,key]=path.split('.');if(group in draft&&key in draft[group])draft[group][key]=value;};
const clone=Z.clone;
function historyRead(raw){try{const x=JSON.parse(raw||'[]');return Array.isArray(x)?x.slice(0,8):[]}catch{return []}}
function saveLocal(){try{localStorage.setItem(Z.draftKey,JSON.stringify(draft))}catch{};changed=JSON.stringify(draft)!==JSON.stringify(published);updateStatus();}
function updateStatus(){const el=document.getElementById('studioStatus');if(el)el.textContent=changed?'Unpublished edits':'All changes published';const b=document.getElementById('studioPublishTop');if(b)b.disabled=!changed;}
function mount(state,client,notify,report){S=state;sb=client;toast=notify;fail=report;published=Z.parse(S.set.studio_config);history=historyRead(S.set.studio_history);if(!initialized){initialized=true;let local=null;try{local=localStorage.getItem(Z.draftKey)}catch{}draft=local?Z.parse(local):clone(published);}changed=JSON.stringify(draft)!==JSON.stringify(published); draw();}
function option(val,label,selected){return `<option value="${esc(val)}"${String(val)===String(selected)?' selected':''}>${esc(label)}</option>`;}
function input(path,label,type='text',opts=null){const val=get(path);const id='field_'+path.replace('.','_');let input='';
  if(type==='textarea')input=`<textarea id="${id}" data-field="${path}" maxlength="1400" rows="3">${esc(val)}</textarea>`;
  else if(type==='color')input=`<div class="studio-color"><input id="${id}" data-field="${path}" type="color" value="${esc(val)}"><span>${esc(val)}</span></div>`;
  else if(type==='select')input=`<select id="${id}" data-field="${path}">${(opts||[]).map(x=>option(x[0],x[1],val)).join('')}</select>`;
  else if(type==='range')input=`<div class="studio-range"><input id="${id}" data-field="${path}" type="range" min="${opts[0]}" max="${opts[1]}" step="${opts[2]}" value="${esc(val)}"><output>${esc(val)}</output></div>`;
  else input=`<input id="${id}" data-field="${path}" type="text" maxlength="300" value="${esc(val)}">`;
  return `<div class="studio-field"><label for="${id}">${esc(label)}</label>${input}</div>`;
}
const group=(title,fields,prefix='content')=>`<section class="studio-group"><div class="studio-group-head"><h3>${esc(title)}</h3><span>${fields.length} controls</span></div><div class="studio-field-grid">${fields.map(x=>input(prefix+'.'+x[0],x[1],x[2]||'text',x[2]==='range'?x.slice(3):x[3])).join('')}</div></section>`;
function dashboard(){return `<div class="studio-hero"><span class="studio-brow">YOUR LITTLE CREATIVE SPACE</span><h2>Make it feel like From.Luve ♡</h2><p>Change anything here without touching HTML. Your edits become a draft first, so your customers will not see them until you publish.</p><div class="studio-stats"><span><b>${Object.keys(draft.content).length}</b> text fields</span><span><b>${Object.keys(draft.appearance).length}</b> design controls</span><span><b>${draft.layout.sections.filter(s=>s.enabled).length}</b> live sections</span></div></div>
 <div class="studio-overview-grid">${[['home','Edit homepage','Hero, feature area, categories and story.','Edit copy'],['appearance','Design system','Your pink palette, font sizes, spacing and cards.','Customize style'],['layout','Arrange sections','Show, hide, and move sections with one tap.','Arrange sections'],['media','Choose photographs','Original product images or optional uploaded scene images.','Edit images'],['publish','Publish safely','Preview your draft and restore previous versions.','Review changes']].map(x=>`<button class="studio-feature" data-studio-tab="${x[0]}"><strong>${x[1]}</strong><span>${x[2]}</span><em>${x[3]} ↗</em></button>`).join('')}</div>`}
function sectionEditor(){const names={featured:'Featured collection',categories:'Shop by category',spotlight:'Editorial story',journey:'How to order'};
 const sectionRow=(row,i)=>{const custom=row.id.startsWith('custom-'),title=custom?(row.title||'Custom section'):names[row.id];return `<div class="studio-section-entry"><div class="studio-section-row"><div class="studio-section-num">${i+1}</div><div class="studio-section-name"><strong>${esc(title)}</strong><small>${custom?'Custom '+row.type+' block · ':''}${row.enabled?'Visible on website':'Hidden from website'}</small></div><button data-move="${row.id}" data-dir="-1" aria-label="Move ${esc(title)} up" ${i===0?'disabled':''}>↑</button><button data-move="${row.id}" data-dir="1" aria-label="Move ${esc(title)} down" ${i===draft.layout.sections.length-1?'disabled':''}>↓</button><label class="studio-switch"><input type="checkbox" data-section="${row.id}" ${row.enabled?'checked':''}><span>Show</span></label></div>
 ${custom?`<details class="studio-block-detail"><summary>Edit this section</summary><div class="studio-field-grid"><div class="studio-field"><label>Section layout</label><select data-block="${row.id}" data-block-field="type">${[['text','Text & story'],['photo','Image and text'],['cta','Call to action']].map(x=>option(x[0],x[1],row.type)).join('')}</select></div><div class="studio-field"><label>Title</label><input data-block="${row.id}" data-block-field="title" value="${esc(row.title)}"></div><div class="studio-field"><label>Description</label><textarea data-block="${row.id}" data-block-field="body">${esc(row.body)}</textarea></div><div class="studio-field"><label>Background color</label><input type="color" data-block="${row.id}" data-block-field="background" value="${esc(row.background)}"></div><div class="studio-field"><label>Button text</label><input data-block="${row.id}" data-block-field="buttonText" value="${esc(row.buttonText)}"></div><div class="studio-field"><label>Button destination</label><input data-block="${row.id}" data-block-field="buttonUrl" value="${esc(row.buttonUrl)}" placeholder="catalog.html"></div><div class="studio-field"><label>Optional image URL</label><input data-block="${row.id}" data-block-field="image" value="${esc(row.image)}" placeholder="https://..."></div><div class="studio-field"><label>Upload custom image</label><label class="studio-upload-button">Choose a picture<input type="file" accept="image/jpeg,image/png,image/webp" data-custom-upload="${row.id}" hidden></label></div></div><button class="studio-quiet" data-delete-block="${row.id}">Remove this section</button></details>`:''}</div>`};
 return `<div class="studio-tip">Drag-free editing: use ↑ and ↓ to arrange blocks. You can also add story, photo and call-to-action sections without changing code.</div><section class="studio-group"><div class="studio-group-head"><h3>Homepage order</h3><span>${draft.layout.sections.length} sections</span></div><div class="studio-sections">${draft.layout.sections.map(sectionRow).join('')}</div><button class="studio-primary" data-studio-action="add-section">+ Add new section</button></section>
 <section class="studio-group"><h3>Show or hide elements</h3><div class="studio-toggle-grid">${layoutFields.map(([id,label])=>`<label class="studio-toggle"><input type="checkbox" data-field="layout.${id}" ${get('layout.'+id)?'checked':''}><span>${label}</span></label>`).join('')}</div></section><section class="studio-group"><h3>Product display</h3>${input('layout.featuredCount','Featured products','range',[2,8,1])}${input('layout.relatedCount','Related products','range',[2,8,1])}</section>`;}
function appearanceEditor(){return `<div class="studio-tip">All From.Luve brand colors and fonts remain the default. Adjust them intentionally, with preview before publishing.</div>${appearanceFields.map(([title,kind,fields])=>group(title,kind==='color'?fields.map(x=>[x[0],x[1],'color']):fields,'appearance')).join('')}<section class="studio-group"><h3>Optional custom fonts</h3><p class="studio-help">Original BubbleGum and Workear stay as the defaults. If you want, upload your own licensed WOFF2 font for a heading or body variation. The official logo is still unchanged.</p><div class="studio-media-grid">${[['customHeadingFontUrl','Heading font'],['customBodyFontUrl','Body font']].map(([id,label])=>`<div class="studio-upload"><strong>${label}</strong><small>${get('appearance.'+id)?'Custom font selected':'Using selected brand font'}</small><label class="studio-upload-button">Upload WOFF2<input data-font-upload="${id}" type="file" accept=".woff2,font/woff2,application/font-woff2" hidden></label><button class="studio-quiet" data-clear-font="${id}" ${!get('appearance.'+id)?'disabled':''}>Use default font</button></div>`).join('')}</div></section><button class="studio-quiet" data-studio-action="reset-appearance">Restore original brand appearance</button>`;}
function mediaEditor(){const products=S.prods||[];const selectProduct=(key,label,category)=>{const pool=category?products.filter(p=>p.category_slug===category):products;return `<div class="studio-field"><label>${label}</label><select data-field="media.${key}">${option('','Automatic (default)',get('media.'+key))}${pool.map(p=>option(p.id,p.name,get('media.'+key))).join('')}</select></div>`};
return `<div class="studio-tip">The official logo and original hero GIF are intentionally protected. Their size and surrounding layout are customizable under Design system.</div><section class="studio-group"><h3>Choose products for visual sections</h3><div class="studio-field-grid">${mediaFields.map(x=>selectProduct(...x)).join('')}</div></section>
<section class="studio-group"><h3>Optional editorial image uploads</h3><p class="studio-help">You can select an uploaded image for the story or About section. Use original bracelet photography unless you explicitly approve a different product photo.</p><div class="studio-media-grid">${mediaUploads.map(([key,label])=>`<div class="studio-upload"><strong>${label}</strong>${get('media.'+key)?`<img src="${esc(get('media.'+key))}" alt="Selected media preview">`:'<div class="studio-upload-empty">♡ No custom image</div>'}<label class="studio-upload-button">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="${key}" hidden></label><button class="studio-quiet" data-clear-media="${key}" ${!get('media.'+key)?'disabled':''}>Use original image</button></div>`).join('')}</div></section>`;}
function publishEditor(){return `<section class="studio-group"><div class="studio-publish-head"><div><span class="studio-brow">SAFE CONTENT RELEASE</span><h3>Ready to make it live?</h3><p>Preview first. Publishing changes your website content and design settings in Supabase, but never deploys new code or changes the domain.</p></div><span class="studio-status ${changed?'unpublished':''}">${changed?'Unpublished edits':'Up to date'}</span></div><div class="studio-publish-actions"><button class="studio-primary" data-studio-action="publish" ${!changed?'disabled':''}>Publish website changes</button><button class="studio-quiet" data-studio-action="discard" ${!changed?'disabled':''}>Discard local draft</button></div></section>
 <section class="studio-group"><div class="studio-group-head"><h3>Version history</h3><span>Previous published designs</span></div>${history.length?history.map((x,i)=>`<div class="studio-history"><div><strong>${esc(new Date(x.date).toLocaleString('id-ID'))}</strong><small>Restore this version as a draft, then publish when ready</small></div><button data-restore="${i}">Load as draft</button></div>`).join(''):'<p class="studio-help">Your first published revision will create a restore point here.</p>'}</section>
 <section class="studio-group"><h3>Brand-safe reset</h3><p class="studio-help">Restore the original brand defaults for all content and design. This only updates your local draft until you Publish.</p><button class="studio-quiet" data-studio-action="reset-all">Reset all Studio settings</button><div class="studio-publish-actions"><button class="studio-quiet" data-studio-action="export">Download settings backup</button><label class="studio-upload-button">Import saved settings as draft <input type="file" accept="application/json,.json" id="studioImport" hidden></label></div></section>`;}
function editor(){if(active==='overview')return dashboard();if(active==='layout')return sectionEditor();if(active==='appearance')return appearanceEditor();if(active==='media')return mediaEditor();if(active==='publish')return publishEditor();if(active==='footer')return `<div class="studio-tip">Social URLs and WhatsApp contact details can be edited in Social & Settings without changing code. <button class="studio-quiet" data-studio-action="social">Edit Instagram, Threads, TikTok and WhatsApp ↗</button></div>`+H.footer.groups.map(g=>group(g[0],g[1],'content')).join('');return `<div class="studio-tip">Every change saves to your private browser draft automatically. Check the live preview before publishing.</div>${H[active].groups.map(g=>group(g[0],g[1],active==='commerce'?'commerce':active==='seo'?'seo':'content')).join('')}`;}
function draw(){const el=document.getElementById('view');if(!el)return;
const labels={overview:['Overview','Manage your little world in one place.'],layout:['Section arrangement','Change the flow of your homepage.'],appearance:['Design system','Typography, colors, spacing and details.'],media:['Media library','Choose the right visuals for every section.'],publish:['Publish & restore','Save changes safely and review previous versions.']};const title=labels[active]||[H[active]?.title||'Studio',H[active]?.subtitle||''];
const main=`<div class="studio-shell"><aside class="studio-side"><div class="studio-side-head"><span>FROM.LUVE</span><strong>Creative Studio ♡</strong><small>Manage website appearance</small></div><div class="studio-menu">${tabs.map(([id,label,ico])=>`<button data-studio-tab="${id}" class="${active===id?'on':''}"><span>${ico}</span>${label}</button>`).join('')}</div><div class="studio-side-bottom"><p>Logo and original GIF protected ♡</p><button data-studio-action="open-preview">Open full preview ↗</button></div></aside><section class="studio-work"><div class="studio-work-header"><div><span class="studio-brow">FROM.LUVE / WEBSITE EDITOR</span><h1>${title[0]}</h1><p>${title[1]}</p></div><div class="studio-header-actions"><span class="studio-status" id="studioStatus">${changed?'Unpublished edits':'All changes published'}</span><button class="studio-primary" id="studioPublishTop" data-studio-action="publish" ${!changed?'disabled':''}>Publish</button></div></div><div class="studio-work-body">${editor()}</div></section><aside class="studio-preview"><div class="studio-preview-head"><div><strong>Live preview</strong><small>Draft only, customers cannot see this</small></div><button data-studio-action="open-preview" aria-label="Open full preview">↗</button></div><div class="studio-preview-tools"><select id="studioPreviewPage" aria-label="Preview page">${[['index','Homepage'],['catalog','Shop'],['product','Product detail'],['cart','Shopping bag'],['about','About'],['faq','FAQ'],['contact','Contact']].map(x=>option(x[0],x[1],viewPage)).join('')}</select><div><button data-studio-device="desktop" class="${device==='desktop'?'on':''}">Desktop</button><button data-studio-device="mobile" class="${device==='mobile'?'on':''}">Mobile</button></div></div><div class="studio-preview-surface ${device}"><iframe id="studioPreviewFrame" title="From.Luve draft website preview" loading="lazy" src="${viewPage}.html?studio_preview=1"></iframe></div><div class="studio-preview-foot">Preview refreshes when you edit. Real checkout should be tested separately before launch.</div></aside></div>`;
el.innerHTML=main;el.classList.add('studio-view');bind();saveLocal();}
function requestPreview(){saveLocal();clearTimeout(previewTimer);previewTimer=setTimeout(()=>{const frame=document.getElementById('studioPreviewFrame');if(frame){const url=viewPage+'.html?studio_preview=1&draft='+Date.now();frame.src=url;}},550);}
function bind(){const root=document.querySelector('.studio-shell');if(!root)return;
root.addEventListener('input',event=>{
 const el=event.target;if(el.dataset.block&&el.dataset.blockField){const block=draft.layout.sections.find(x=>x.id===el.dataset.block);if(block){block[el.dataset.blockField]=el.value;requestPreview();}return;}
 if(!el.dataset.field)return;let val=el.type==='checkbox'?el.checked:el.value;
 if(el.type==='range') {val=Number(val);el.nextElementSibling.textContent=String(val)}
 if(el.type==='color')el.nextElementSibling.textContent=val;
 set(el.dataset.field,val);requestPreview();
 });
root.addEventListener('change',async event=>{const el=event.target;
 if(el.dataset.section){const s=draft.layout.sections.find(x=>x.id===el.dataset.section);if(s)s.enabled=el.checked;requestPreview();}
 if(el.dataset.upload){const f=el.files?.[0];if(!f)return;if(f.size>7_000_000){toast('Maximum image size is 7 MB',true);return;}if(!['image/jpeg','image/png','image/webp'].includes(f.type)){toast('Please upload JPG, PNG or WebP',true);return;}
  const b=el.parentElement;b.textContent='Uploading...';try{
   const path='studio/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+(f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg');
   const r=await sb.storage.from('product-images').upload(path,f,{contentType:f.type,upsert:false});if(r.error)throw r.error;
   set('media.'+el.dataset.upload,sb.storage.from('product-images').getPublicUrl(path).data.publicUrl);saveLocal();draw();toast('Photo uploaded to your draft');
  }catch(err){fail(err);draw();}
 }
 if(el.dataset.fontUpload){const f=el.files?.[0];if(!f)return;
  if(!/\.woff2$/i.test(f.name)||f.size>2_000_000){toast('Upload a licensed WOFF2 font smaller than 2 MB',true);return;}
  try{const path='studio/fonts/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.woff2',r=await sb.storage.from('product-images').upload(path,f,{contentType:'font/woff2',upsert:false});if(r.error)throw r.error;
   set('appearance.'+el.dataset.fontUpload,sb.storage.from('product-images').getPublicUrl(path).data.publicUrl);saveLocal();draw();toast('Custom font added to your draft');
  }catch(err){fail(err);}
 }
 if(el.dataset.customUpload){const f=el.files?.[0];if(!f)return;
  if(f.size>7_000_000||!['image/jpeg','image/png','image/webp'].includes(f.type)){toast('Use a JPG, PNG or WebP under 7 MB',true);return;}
  try{const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg',path='studio/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+ext;
   const r=await sb.storage.from('product-images').upload(path,f,{contentType:f.type,upsert:false});if(r.error)throw r.error;
   const block=draft.layout.sections.find(x=>x.id===el.dataset.customUpload);if(block)block.image=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl;
   saveLocal();draw();toast('Section picture uploaded');
  }catch(err){fail(err);}
 }
 if(el.id==='studioImport'){const f=el.files?.[0];if(!f)return;
  if(f.size>1_000_000){toast('The settings file is too large',true);return;}
  try{const obj=JSON.parse(await f.text());if(!obj||typeof obj!=='object'||!('content' in obj))throw new Error('Not a From.Luve Studio settings file');
   if(confirm('Import these settings into your draft? Nothing is published yet.')){draft=Z.normalize(obj);saveLocal();draw();toast('Settings imported into your draft');}
  }catch(err){fail(err);}
 }
 if(el.id==='studioPreviewPage'){viewPage=el.value;requestPreview();}
 });
root.addEventListener('click',async event=>{
 const tab=event.target.closest('[data-studio-tab]');if(tab){active=tab.dataset.studioTab;draw();return;}
 const deviceBtn=event.target.closest('[data-studio-device]');if(deviceBtn){device=deviceBtn.dataset.studioDevice;draw();return;}
 const move=event.target.closest('[data-move]');if(move){const arr=draft.layout.sections;const i=arr.findIndex(x=>x.id===move.dataset.move),j=i+Number(move.dataset.dir);if(i>=0&&j>=0&&j<arr.length){[arr[i],arr[j]]=[arr[j],arr[i]];saveLocal();draw();}return;}
 const clear=event.target.closest('[data-clear-media]');if(clear){set('media.'+clear.dataset.clearMedia,'');saveLocal();draw();return;}
 const restore=event.target.closest('[data-restore]');if(restore){const x=history[Number(restore.dataset.restore)];if(x?.config&&confirm('Load this old design into your local draft? Nothing will publish yet.')){draft=Z.parse(x.config);active='overview';saveLocal();draw();}return;}
 const clearFont=event.target.closest('[data-clear-font]');if(clearFont){set('appearance.'+clearFont.dataset.clearFont,'');saveLocal();draw();return;}
 const remove=event.target.closest('[data-delete-block]');if(remove){if(confirm('Remove this custom homepage section from your draft?')){draft.layout.sections=draft.layout.sections.filter(x=>x.id!==remove.dataset.deleteBlock);saveLocal();draw();}return;}
 const action=event.target.closest('[data-studio-action]');if(!action)return;
 if(action.dataset.studioAction==='export'){
   const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),href=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=href;a.download='fromluve-studio-settings.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);return;
 }
 if(action.dataset.studioAction==='add-section'){
   if(draft.layout.sections.length>=18){toast('Maximum 18 homepage sections',true);return;}
   const id='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);
   draft.layout.sections.push({id,enabled:true,type:'text',title:'A little something special',body:'Tell your story in a few lovely sentences.',buttonText:'Explore collection',buttonUrl:'catalog.html',image:'',background:'#FBD6E6'});
   saveLocal();draw();toast('New section added to your draft');return;
 }
 if(action.dataset.studioAction==='social'){document.querySelector('[data-t="settings"]')?.click();return;}
 if(action.dataset.studioAction==='open-preview'){saveLocal();window.open(viewPage+'.html?studio_preview=1','_blank','noopener');return;}
 if(action.dataset.studioAction==='reset-appearance'){if(confirm('Restore original From.Luve colors, fonts and spacing in your draft?')){draft.appearance=clone(Z.DEFAULTS.appearance);saveLocal();draw();}return;}
 if(action.dataset.studioAction==='reset-all'){if(confirm('Reset all Studio settings to original defaults in the draft?')){draft=clone(Z.DEFAULTS);saveLocal();draw();}return;}
 if(action.dataset.studioAction==='discard'){if(confirm('Discard unpublished edits on this device?')){draft=clone(published);saveLocal();draw();}return;}
 if(action.dataset.studioAction==='publish'){await publish();return;}
 });
}
async function publish(){if(!changed)return;
 if(!confirm('Publish these Studio changes to the live website? Product data, Supabase and the website domain are not changed.'))return;
 const btns=Array.from(document.querySelectorAll('[data-studio-action="publish"]'));btns.forEach(x=>{x.disabled=true;x.textContent='Publishing...'});
 try{
   const now=await sb.from('settings').select('value').eq('key','studio_config').maybeSingle();if(now.error)throw now.error;
   const remote=Z.parse(now.data?.value);if(JSON.stringify(remote)!==JSON.stringify(published))throw new Error('Someone else published changes since you opened this editor. Reload the admin page to review the latest version before publishing.');
   const nextHistory=[{date:new Date().toISOString(),config:published},...history].slice(0,7);
   const rows=[{key:'studio_history',value:JSON.stringify(nextHistory)},{key:'studio_config',value:JSON.stringify(draft)}];
   const result=await sb.from('settings').upsert(rows);if(result.error)throw result.error;
   history=nextHistory;published=clone(draft);S.set.studio_config=JSON.stringify(published);S.set.studio_history=JSON.stringify(history);saveLocal();toast('Your design has been published ♡');draw();
 }catch(err){fail(err);btns.forEach(x=>{x.disabled=false;x.textContent='Publish'});}
}
window.LUVE_STUDIO_ADMIN={mount};
})();
