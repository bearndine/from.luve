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
  ['Footer', [['footer_description','About text','textarea'],['footer_explore','Shop column title'],['footer_help','Help column title'],['footer_social','Social column title'],['footer_copyright','Copyright wording'],['footer_signature','Small signature'],['brand_story_title','Brand story heading'],['brand_story_paragraph1','Brand story paragraph 1','textarea'],['brand_story_paragraph2','Brand story paragraph 2','textarea']]]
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
const allStudioTabs=[['visual','Visual Site','✦'],['pagesv6','Pages & Journal','▦'],['overview','Overview','⌂'],['home','Homepage','♡'],['layout','Sections','▦'],['pages','Page copy','✎'],['appearance','Design system','◈'],['media','Images & products','▧'],['footer','Header & footer','☰'],['commerce','Shopping','♧'],['seo','SEO','◎'],['publish','Publish & history','✓']];
const tabs=[['visual','Visual Site','✦'],['pagesv6','Pages & Journal','▦'],['layout','Sections','▤'],['appearance','Brand kit','◈'],['footer','Global content','☷'],['publish','Publish & history','✓']];
let S,sb,toast,fail,draft,published,active='visual',viewPage='index',device='desktop',history=[],changed=false,previewTimer=null,initialized=false,fullSelection=null,previewCount=0;
const get=(path,obj=draft)=>path.split('.').reduce((o,k)=>o?.[k],obj);
const set=(path,value)=>{const [group,key]=path.split('.');if(group in draft&&key in draft[group])draft[group][key]=value;};
const clone=Z.clone;
function historyRead(raw){try{const x=JSON.parse(raw||'[]');return Array.isArray(x)?x.slice(0,8):[]}catch{return []}}
function saveLocal(){recordDraft();try{localStorage.setItem(Z.draftKey,JSON.stringify(draft));localSaved=true;}catch{localSaved=false;}changed=JSON.stringify(draft)!==JSON.stringify(published);updateStatus();}
function updateStatus(){const undo=document.querySelector('[data-studio-action=undo]'),redo=document.querySelector('[data-studio-action=redo]');if(undo)undo.disabled=timelineAt<=0;if(redo)redo.disabled=timelineAt>=timeline.length-1;const el=document.getElementById('studioStatus');if(el)el.textContent=!localSaved?'Draft could not save — export a backup':(navigator.onLine===false?'Offline · ':'')+(changed?'Draft saved on this browser · Not live':'Published · No pending changes');const b=document.getElementById('studioPublishTop');if(b)b.disabled=!changed;}
function mount(state,client,notify,report,route){if(route)active=route;S=state;sb=client;toast=notify;fail=report;published=Z.parse(S.set.studio_config);history=historyRead(S.set.studio_history);if(!initialized){initialized=true;let local=null;try{local=localStorage.getItem(Z.draftKey)}catch{}draft=local?Z.parse(local):clone(published);}changed=JSON.stringify(draft)!==JSON.stringify(published); draw();}
function option(val,label,selected){return `<option value="${esc(val)}"${String(val)===String(selected)?' selected':''}>${esc(label)}</option>`;}
function input(path,label,type='text',opts=null){const val=get(path);const id='field_'+path.replace('.','_');let input='';
  if(type==='textarea')input=`<textarea id="${id}" data-field="${path}" maxlength="1400" rows="3">${esc(val)}</textarea>`;
  else if(type==='color')input=`<select id="${id}" data-field="${path}">${[["#E77ABB","Pink"],["#F5ACCC","Soft Pink"],["#D1D193","Sage"],["#C7EBF9","Blue"],["#4A2B45","Dark Plum"],["#FBD6E6","Light Pink"],["#FFE9A8","Cream"],["#FFFFFF","White"]].map(x=>option(x[0],x[1],String(val).toUpperCase())).join("")}</select>`;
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
 return `${sectionNavigator()}<div class="studio-tip">Keyboard alternative: use ↑ and ↓ to arrange blocks. You can also add story, photo and call-to-action sections without changing code.</div><section class="studio-group"><div class="studio-group-head"><h3>Homepage order</h3><span>${draft.layout.sections.length} sections</span></div><div class="studio-sections">${draft.layout.sections.map(sectionRow).join('')}</div><button class="studio-primary" data-studio-action="add-section">+ Add new section</button></section>
 <section class="studio-group"><h3>Show or hide elements</h3><div class="studio-toggle-grid">${layoutFields.map(([id,label])=>`<label class="studio-toggle"><input type="checkbox" data-field="layout.${id}" ${get('layout.'+id)?'checked':''}><span>${label}</span></label>`).join('')}</div></section><section class="studio-group"><h3>Product display</h3>${input('layout.featuredCount','Featured products','range',[2,8,1])}${input('layout.relatedCount','Related products','range',[2,8,1])}</section>`;}
function appearanceEditor(){return `<div class="studio-tip">All From.Luve brand colors and fonts remain the default. Adjust them intentionally, with preview before publishing.</div>${appearanceFields.map(([title,kind,fields])=>group(title,kind==='color'?fields.map(x=>[x[0],x[1],'color']):fields.filter(x=>!['fontBody','fontHeading'].includes(x[0])),'appearance')).join('')}<section class="studio-group"><h3>Protected brand typography</h3><p>BubbleGum headings and Workear body text stay original. You can adjust heading scale and text size above.</p></section><button class="studio-quiet" data-studio-action="reset-appearance">Restore original brand appearance</button>`;}
function mediaEditor(){const products=S.prods||[];const selectProduct=(key,label,category)=>{const pool=category?products.filter(p=>p.category_slug===category):products;return `<div class="studio-field"><label>${label}</label><select data-field="media.${key}">${option('','Automatic (default)',get('media.'+key))}${pool.map(p=>option(p.id,p.name,get('media.'+key))).join('')}</select></div>`};
return `${mediaLibrary()}<div class="studio-tip">The official logo and original hero GIF are intentionally protected. Their size and surrounding layout are customizable under Design system.</div><section class="studio-group"><h3>Choose products for visual sections</h3><div class="studio-field-grid">${mediaFields.map(x=>selectProduct(...x)).join('')}</div></section>
<section class="studio-group"><h3>Optional editorial image uploads</h3><p class="studio-help">You can select an uploaded image for the story or About section. Use original bracelet photography unless you explicitly approve a different product photo.</p><div class="studio-media-grid">${mediaUploads.map(([key,label])=>`<div class="studio-upload"><strong>${label}</strong>${get('media.'+key)?`<img src="${esc(get('media.'+key))}" alt="Selected media preview">`:'<div class="studio-upload-empty">♡ No custom image</div>'}<label class="studio-upload-button">Upload photo<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="${key}" hidden></label><button class="studio-quiet" data-clear-media="${key}" ${!get('media.'+key)?'disabled':''}>Use original image</button></div>`).join('')}</div></section>`;}
function publishEditor(){const changes=draftChanges();return `<section class="studio-group"><h3>${changed?"Review before publishing":"Published"}</h3><p>${changes.length} content/design fields differ from the published version. Your draft is saved only on this browser.</p><ul>${changes.slice(0,30).map(key=>`<li>${esc(key.replaceAll("_"," "))}</li>`).join("")}</ul></section><section class="studio-group"><div class="studio-publish-head"><div><span class="studio-brow">SAFE CONTENT RELEASE</span><h3>Ready to make it live?</h3><p>Preview first. Publishing changes your website content and design settings in Supabase, but never deploys new code or changes the domain.</p></div><span class="studio-status ${changed?'unpublished':''}">${changed?'Unpublished edits':'Up to date'}</span></div><div class="studio-publish-actions"><button class="studio-primary" data-studio-action="publish" ${!changed?'disabled':''}>Publish website changes</button><button class="studio-quiet" data-studio-action="discard" ${!changed?'disabled':''}>Discard local draft</button></div></section>
 <section class="studio-group"><div class="studio-group-head"><h3>Version history</h3><span>Previous published designs</span></div>${history.length?history.map((x,i)=>`<div class="studio-history"><div><strong>${esc(new Date(x.date).toLocaleString('id-ID'))}</strong><small>Restore this version as a draft, then publish when ready</small></div><button data-restore="${i}">Load as draft</button></div>`).join(''):'<p class="studio-help">Your first published revision will create a restore point here.</p>'}</section>
 <section class="studio-group"><h3>Brand-safe reset</h3><p class="studio-help">Restore the original brand defaults for all content and design. This only updates your local draft until you Publish.</p><button class="studio-quiet" data-studio-action="reset-all">Reset all Studio settings</button><div class="studio-publish-actions"><button class="studio-quiet" data-studio-action="export">Download settings backup</button><label class="studio-upload-button">Import saved settings as draft <input type="file" accept="application/json,.json" id="studioImport" hidden></label></div></section>`;}
// Studio workspace tools use the existing draft and normalization contract.
let timeline=[],timelineAt=-1,restoringDraft=false,localSaved=true,focusMode=false,cleanPreview=false;
const sectionNames={hero:'Hero',featured:'Featured collection',categories:'Shop by category',spotlight:'Editorial story',journey:'Shopping journey','brand-story':'Global brand story'};
function recordDraft(){const value=JSON.stringify(draft);if(restoringDraft||timeline[timelineAt]===value)return;timeline=timeline.slice(0,timelineAt+1);timeline.push(value);if(timeline.length>60)timeline.shift();timelineAt=timeline.length-1;}
function undoDraft(dir){const next=timelineAt+dir;if(next<0||next>=timeline.length)return;clearTimeout(previewTimer);timelineAt=next;restoringDraft=true;draft=Z.parse(timeline[next]);saveLocal();restoringDraft=false;draw();toast(dir<0?'Change undone — draft only':'Change restored — draft only');}
function draftChanges(){const changes=[];for(const group of Object.keys(Z.DEFAULTS)){for(const key of Object.keys(draft[group]||{})){if(JSON.stringify(draft[group][key])!==JSON.stringify(published[group]?.[key]))changes.push(group+'.'+key);}}return changes;}
function styleEditor(id){const key=viewPage+'/'+id,style=draft.layout.sectionStyles[key]||{};return `<div class="studio-section-style"><h4>Section appearance</h4><p class="studio-help">Desktop and mobile spacing are saved separately.</p>${['desktop','mobile'].map(size=>`<label>${size==='desktop'?'Desktop':'Mobile'} spacing<select data-style-id="${esc(id)}" data-style-key="${size}">${['compact','comfortable','spacious'].map(x=>option(x,x,style[size]||'comfortable')).join('')}</select></label>`).join('')}<label>Background<select data-style-id="${esc(id)}" data-style-key="background">${[['','Original'],['#FBD6E6','Light pink'],['#F5ACCC','Soft pink'],['#E77ABB','Pink'],['#C7EBF9','Blue'],['#D1D193','Sage'],['#FFE9A8','Cream'],['#FFFFFF','White'],['linear-gradient(135deg,#FBD6E6 0%,#F5ACCC 100%)','Rose blend'],['linear-gradient(135deg,#C7EBF9 0%,#FFFFFF 100%)','Blue cloud'],['linear-gradient(135deg,#FFE9A8 0%,#FBD6E6 100%)','Peach & pink'],['linear-gradient(135deg,#D1D193 0%,#FFFFFF 100%)','Sage mist']].map(x=>option(x[0],x[1],style.background||'')).join('')}</select></label>${['hideDesktop','hideMobile'].map(x=>`<label class="studio-toggle"><input type="checkbox" data-style-id="${esc(id)}" data-style-key="${x}" ${style[x]?'checked':''}>Hide on ${x==='hideDesktop'?'desktop':'mobile'}</label>`).join('')}</div>`;}
function sectionNavigator(){const rows=viewPage==='index'?[{id:'hero',enabled:true},...draft.layout.sections,{id:'brand-story',enabled:true}]:(draft.layout.pageSections?.[viewPage]||[]).concat([{id:'brand-story',enabled:true}]);return `<div class="studio-section-navigator"><h3>Sections</h3><p>Drag to reorder. Use ↑ ↓ in section settings with a keyboard.</p>${rows.map(row=>`<button type="button" draggable="${!['hero','brand-story'].includes(row.id)}" data-navigate-section="${esc(row.id)}" data-drag-section="${esc(row.id)}" class="${fullSelection?.id===row.id?'selected':''}" aria-label="Select ${esc(row.title||sectionNames[row.id]||row.id)}"><span aria-hidden="true">⠿</span>${esc(row.title||sectionNames[row.id]||row.id)}${row.enabled?'':' · hidden'}</button>`).join('')}<button class="studio-primary" data-studio-action="section-library">+ Add section</button></div>`;}
function workspaceBar(){if(active!=='visual')return '';return `<div class="studio-workspace-bar"><div><button data-studio-action="undo" ${timelineAt<=0?'disabled':''} title="Ctrl+Z">Undo</button><button data-studio-action="redo" ${timelineAt>=timeline.length-1?'disabled':''} title="Ctrl+Shift+Z">Redo</button></div><div><button data-studio-action="toggle-panels" aria-pressed="${focusMode}">${focusMode?'Show panels':'Focus canvas'}</button><button data-studio-action="clean-preview" aria-pressed="${cleanPreview}">${cleanPreview?'Back to editing':'Preview'}</button><button data-studio-action="commands">Find action <kbd>Ctrl K</kbd></button></div></div>`;}
function experienceDialog(title,html){document.querySelector('.studio-modal')?.remove();const dialog=document.createElement('dialog');dialog.className='studio-modal';dialog.setAttribute('aria-label',title);dialog.innerHTML=`<div class="studio-modal-head"><h2>${esc(title)}</h2><button type="button" data-close-modal aria-label="Close dialog">×</button></div>${html}`;document.body.append(dialog);dialog.querySelector('[data-close-modal]').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}},true);dialog.showModal();return dialog;}
function sectionLibrary(){const presets=[['story','Story','A heading and a thoughtful message.'],['photo','Editorial','Original photography with a story.'],['cta','Call to action','One message and one clear next step.'],...(viewPage==='index'?[['featured','Linked product grid','A second view of your featured collection.'],['categories','Linked categories','Reuse your category collection.']]:[])];const dialog=experienceDialog('Add a section',`<p>Start with a brand-safe layout. You can edit the content next.</p><div class="studio-library">${presets.map(([id,name,body])=>`<button data-preset="${id}"><strong>${name}</strong><span>${body}</span></button>`).join('')}</div>`);dialog.addEventListener('click',e=>{const b=e.target.closest('[data-preset]');if(!b)return;const kind=b.dataset.preset,arr=viewPage==='index'?draft.layout.sections:draft.layout.pageSections[viewPage];if(arr.length>=(viewPage==='index'?18:12)){toast('Section limit reached',true);return;}const source=['featured','categories'].includes(kind)?kind:'';const row={id:(viewPage==='index'?'custom-':'site-')+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),enabled:true,type:['photo','cta'].includes(kind)?kind:'text',title:'A little story to share',body:'Make space for the little things that brighten your day.',buttonText:'Explore collection',buttonUrl:'catalog.html',image:'',background:'#FBD6E6',...(source?{source}:{})};arr.push(row);fullSelection={selection:viewPage==='index'?'section':'page-section',id:row.id};saveLocal();dialog.close();draw();});}
function rearrange(from,to){const arr=viewPage==='index'?draft.layout.sections:draft.layout.pageSections[viewPage];const a=arr?.findIndex(x=>x.id===from),b=arr?.findIndex(x=>x.id===to);if(a==null||a<0||b<0||a===b)return;const [row]=arr.splice(a,1);arr.splice(b,0,row);saveLocal();draw();}
function selectSection(id){fullSelection={selection:viewPage==='index'||id==='brand-story'?'section':'page-section',id};if(id==='hero')active='home';else if(id==='brand-story')active='footer';else active='visual';draw();const frame=document.getElementById('studioPreviewFrame');frame?.addEventListener('load',()=>frame.contentWindow.postMessage({kind:'flv7-fullsite',type:'focus-section',id},location.origin),{once:true});}
function sectionAction(action){const arr=draft.layout.sections,idx=arr.findIndex(x=>x.id===fullSelection?.id);if(idx<0)return;
 if(action==='duplicate'){if(arr.length>=18){toast('Section limit reached',true);return;}const copy=clone(arr[idx]);copy.id='custom-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6);if(!arr[idx].id.startsWith('custom-'))copy.source=arr[idx].id;arr.splice(idx+1,0,copy);fullSelection={selection:'section',id:copy.id};}
 if(action==='delete'){if(!confirm('Remove this section from the draft? You can Undo before publishing.'))return;if(arr[idx].id.startsWith('custom-'))arr.splice(idx,1);else arr[idx].enabled=false;fullSelection=null;}
 saveLocal();draw();}
function commandSearch(){const commands=[['visual','Open visual editor'],['pagesv6','Pages & Journal'],['home','Edit homepage copy'],['pages','Edit page copy'],['layout','Arrange sections'],['appearance','Brand kit'],['media','Media library'],['footer','Header, footer & brand story'],['commerce','Checkout wording'],['seo','SEO settings'],['publish','Review & publish']];const dialog=experienceDialog('Find an action',`<label class="studio-command-label">Search actions<input type="search" id="studioCommandSearch" placeholder="Try: brand story, media, publish…" autocomplete="off"></label><div class="studio-command-results"></div>`);const render=query=>{dialog.querySelector('.studio-command-results').innerHTML=commands.filter(x=>x[1].toLowerCase().includes(query.toLowerCase())).map(([id,label])=>`<button data-command="${id}">${esc(label)}</button>`).join('')||'<p>No matching action.</p>';};render('');dialog.querySelector('input').oninput=e=>render(e.target.value);dialog.onclick=e=>{const b=e.target.closest('[data-command]');if(b){active=b.dataset.command;dialog.close();draw();}};}
function mediaInspector(picked){const protectedAsset=picked.protected;const key=picked.key||'',valid=['spotlightImage','aboutImage'].includes(key);if(!valid)return `<section class="studio-group"><h3>${protectedAsset?'Protected brand asset':'Product photography'}</h3><p>${protectedAsset?'The official logo and 38-frame hero GIF stay original. Adjust the surrounding layout in section settings.':'Product photos stay attached to their catalog records. Manage them in Products.'}</p>${!protectedAsset?'<button class="studio-primary" data-studio-action="products">Open Products</button>':''}</section>`;const meta=draft.layout.mediaMeta[key]||{};return `<section class="studio-group"><h3>Editorial image</h3><p class="studio-help">Replace the editorial photo, or adjust its display without modifying the original file.</p><label class="studio-upload-button">Replace image<input type="file" accept="image/jpeg,image/png,image/webp" data-upload="${key}" hidden></label><button class="studio-quiet" data-clear-media="${key}">Use original photo</button><label>Alt text<input data-media-meta="${key}" data-meta-key="alt" maxlength="180" value="${esc(meta.alt||'')}"></label><label>Photo fit<select data-media-meta="${key}" data-meta-key="fit">${[['contain','Show full image'],['cover','Fill frame (display crop)']].map(x=>option(x[0],x[1],meta.fit||'contain')).join('')}</select></label><label>Crop focus<select data-media-meta="${key}" data-meta-key="position">${['center','top','bottom','left','right'].map(x=>option(x,x,meta.position||'center')).join('')}</select></label></section>`;}
function mediaLibrary(){
 const references=new Map();const add=(url,label)=>{if(!url||!(/^(assets\/|https?:\/\/)/i.test(url)))return;const entry=references.get(url)||{url,labels:[]};entry.labels.push(label);references.set(url,entry);};
 (S.prods||[]).forEach(p=>(p.images||[]).forEach(url=>add(url,'Product: '+p.name)));
 for(const [key,label] of mediaUploads)add(draft.media[key],label);
 draft.layout.sections.forEach(row=>add(row.image,'Homepage: '+row.title));
 Object.entries(draft.layout.pageSections).forEach(([page,rows])=>rows.forEach(row=>add(row.image,page+': '+row.title)));
 return `<section class="studio-group"><h3>Protected brand assets</h3><div class="studio-protected-assets"><article><img src="assets/luve-logo.png" alt="Official logo"><strong>Official logo</strong><span>Protected · Original file</span></article><article><img src="assets/hero-poster.jpg" alt="Hero campaign poster"><strong>Hero GIF</strong><span>Protected · 38 original frames</span></article><article><b aria-hidden="true">Aa</b><strong>Brand fonts</strong><span>Protected · BubbleGum & Workear</span></article></div></section><section class="studio-group"><h3>Media in use</h3><p>These files are already attached to your products and sections. Repeated references are grouped. Replace product photos in Products; editorial uploads are below.</p><label>Find an image<input type="search" id="studioMediaSearch" placeholder="Search by product, section or filename"></label><div class="studio-media-catalog">${[...references.values()].map(({url,labels})=>`<article data-media-search="${esc((url+' '+labels.join(' ')).toLowerCase())}"><img loading="lazy" src="${esc(url)}" alt="${esc(labels[0])}"><strong>${esc(labels[0])}</strong><span>Used in ${labels.length} place${labels.length===1?'':'s'}</span><small>${labels.map(esc).join('<br>')}</small></article>`).join('')||'<p>No attached media yet. Add a product photo or an editorial upload below.</p>'}</div><p class="studio-help">Files in use are protected from deletion here. Display crops and alt text can be edited by selecting an editorial image on the canvas.</p></section>`;
}
document.addEventListener('input',event=>{if(event.target.id!=='studioMediaSearch')return;const value=event.target.value.toLowerCase().trim();document.querySelectorAll('[data-media-search]').forEach(el=>el.hidden=!el.dataset.mediaSearch.includes(value));});


function visualInspector(){
 const picked=fullSelection;
 const pageName={index:'Homepage',catalog:'Catalog',product:'Product page',cart:'Shopping bag',about:'About',faq:'FAQ',contact:'Contact'}[viewPage]||'Website';
 let pane='';
 if(picked?.selection==='text'&&picked.key in draft.content){
  const key=picked.key,title=key.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
  pane=`<section class="studio-group flv7-inspector"><span class="studio-brow">SELECTED ELEMENT · ${esc(pageName)}</span><h3>${esc(title)}</h3><p class="studio-help">Edit here, press Enter on the selected text, or click Edit text in its toolbar. Changes appear in the draft only.</p>
   ${input('content.'+key,'Text content','textarea')}
   <div class="flv7-action-row"><button class="studio-quiet" data-studio-action="reset-selected">Reset text</button><button class="studio-quiet" data-studio-action="select-color">Edit colors</button></div></section>`;
 }else if(picked?.selection==='image'){pane=mediaInspector(picked);
 }else if(picked?.selection==='section'){
  const row=draft.layout.sections.find(x=>x.id===picked.id),label=row?.title||picked.id;
  pane=`<section class="studio-group flv7-inspector"><span class="studio-brow">HOMEPAGE SECTION</span><h3>${esc(label||'Section')}</h3><p class="studio-help">Rearrange or hide this section from the original website. Data remains safe in your draft.</p>
   ${row?`<div class="flv7-action-row"><button class="studio-quiet" data-studio-action="section-up">Move up</button><button class="studio-quiet" data-studio-action="section-down">Move down</button><button class="studio-quiet" data-studio-action="section-visibility">${row.enabled?'Hide':'Show'}</button></div>`:'<p>Some built-in sections can be customized using Homepage or Sections.</p>'}
   ${row?'<div class="flv7-action-row"><button class="studio-quiet" data-studio-action="section-duplicate">Duplicate</button><button class="studio-quiet" data-studio-action="section-delete">Remove</button></div>':`<button class="studio-quiet" data-studio-tab="${picked.id==='hero'?'home':'footer'}">Edit ${picked.id==='hero'?'hero content':'global brand story'}</button>`}${styleEditor(picked.id)}</section>`;
 }else if(picked?.selection==='page-section'){
  const sections=draft.layout.pageSections?.[viewPage]||[];
  const row=sections.find(x=>x.id===picked.id);
  pane=row?`<section class="studio-group flv7-inspector"><span class="studio-brow">CUSTOM ${esc(viewPage.toUpperCase())} SECTION</span><h3>${esc(row.title)}</h3>
     <div class="studio-field-grid"><div class="studio-field"><label>Block layout</label><select data-page-block="${esc(row.id)}" data-page-block-field="type">${[['text','Text'],['photo','Photo and text'],['cta','Call to action']].map(x=>option(x[0],x[1],row.type)).join('')}</select></div>
     <div class="studio-field"><label>Heading</label><input data-page-block="${esc(row.id)}" data-page-block-field="title" maxlength="160" value="${esc(row.title)}"></div>
     <div class="studio-field"><label>Description</label><textarea data-page-block="${esc(row.id)}" data-page-block-field="body" maxlength="1200">${esc(row.body)}</textarea></div>
     <div class="studio-field"><label>Button label</label><input data-page-block="${esc(row.id)}" data-page-block-field="buttonText" maxlength="80" value="${esc(row.buttonText)}"></div>
     <div class="studio-field"><label>Button URL</label><input data-page-block="${esc(row.id)}" data-page-block-field="buttonUrl" maxlength="300" value="${esc(row.buttonUrl)}"></div>
     <div class="studio-field"><label>Optional image URL</label><input data-page-block="${esc(row.id)}" data-page-block-field="image" maxlength="1200" value="${esc(row.image)}"></div>
     <div class="studio-field"><label>Background color</label><input type="color" data-page-block="${esc(row.id)}" data-page-block-field="background" value="${esc(row.background)}"></div></div>
     ${styleEditor(row.id)}<div class="flv7-action-row"><button class="studio-quiet" data-page-action="up">Move up</button><button class="studio-quiet" data-page-action="down">Move down</button><button class="studio-quiet" data-page-action="duplicate">Duplicate</button><button class="studio-quiet" data-page-action="toggle">${row.enabled?'Hide':'Show'}</button><button class="studio-quiet" data-page-action="delete">Delete</button></div></section>`:'<p>Select the section again.</p>';
 }else if(picked?.selection==='product'){
  pane=`<section class="studio-group flv7-inspector"><span class="studio-brow">STORE DATA</span><h3>Original product content</h3><p class="studio-help">To protect photos, stock, prices, and checkout logic, edit products in the Products area. The Studio preview reads those original records.</p><button class="studio-primary" data-studio-action="products">Open Products</button></section>`;
 }else{
  pane=`<section class="studio-group flv7-inspector"><span class="studio-brow">VISUAL SELECTOR</span><h3>Click anything you want to edit ♡</h3><p class="studio-help">Click text once to select it. Click Edit text, click it again, or press Enter to type directly. Ctrl+Z undoes a change. Protected product/checkout controls cannot be changed as free-form HTML.</p><p class="flv7-count" id="fullsiteEditableCount">${previewCount?previewCount+' text targets found on this page.':'Waiting for live canvas...'}</p></section>`;
 }
 return `<section class="flv7-inspector-start"><div class="flv7-inspector-label">Editing: <strong>${esc(pageName)}</strong></div><p>Changes are private until you publish; test on staging.</p><div class="flv7-action-row">${viewPage==='index'?'<button class="studio-quiet" data-studio-tab="layout">+ Add / arrange section</button>':'<button class="studio-quiet" data-studio-action="add-page-section">+ Add section to this page</button>'}<button class="studio-quiet" data-studio-tab="appearance">Design system</button></div></section>${pane}
 <section class="studio-group flv7-quicklook"><h3>Quick appearance</h3><div class="studio-field-grid">${input('appearance.pink','Brand pink','color')}${input('appearance.ink','Text color','color')}<p class="studio-help">Protected type: BubbleGum headings · Workear body</p>${input('appearance.cardRadius','Card radius','range',[8,42,2])}</div></section>
 ${viewPage!=='index'?`<section class="studio-group flv7-pages-blocks"><h3>Sections on this page</h3>${(draft.layout.pageSections?.[viewPage]||[]).map((x,i)=>`<button data-page-select="${esc(x.id)}" class="flv7-section-select">${i+1}. ${esc(x.title)} ${x.enabled?'':'(hidden)'}</button>`).join('')||'<p class="studio-help">No additional sections yet. Your original content is still preserved.</p>'}<button class="studio-quiet" data-studio-action="add-page-section">+ Add section</button></section>`:''}
 <section class="studio-group flv7-navigator"><h3>All website pages</h3><p class="studio-help">Homepage • Catalog • Product • Cart • About • FAQ • Contact</p><button class="studio-quiet" data-studio-tab="pages">Edit all page copy</button><button class="studio-quiet" data-studio-tab="footer">Header &amp; footer</button><button class="studio-quiet" data-studio-tab="seo">SEO</button><a href="studio-v6.html" data-studio-tab="pagesv6" class="studio-quiet flv7-go-pages">Pages &amp; Journal builder ↗</a></section>`;
}
function navigationEditor(){
 const links=draft.layout.navLinks||[];
 return `<section class="studio-group flv7-nav-editor"><h3>Extra navigation links</h3><p class="studio-help">Connect your new V6 landing pages or Journal to the original storefront header. Add only published URLs. Existing Home/Shop/About/FAQ/Contact links remain intact.</p>
 ${links.map((x,i)=>`<div class="flv7-nav-row"><span>${i+1}</span><div class="studio-field"><label>Label</label><input data-nav-index="${i}" data-nav-field="label" maxlength="35" value="${esc(x.label)}"></div><div class="studio-field"><label>Destination</label><input data-nav-index="${i}" data-nav-field="href" maxlength="150" value="${esc(x.href)}"></div><button class="studio-quiet" data-nav-remove="${i}">Remove</button></div>`).join('')||'<p class="studio-help">No extra navigation links yet.</p>'}
 <div class="flv7-action-row"><button class="studio-quiet" data-studio-action="add-journal-link">+ Journal link</button><button class="studio-quiet" data-studio-action="add-page-link">+ V6 page link</button></div>
 <p class="studio-help">Accepted destination: <code>journal-v6.html</code>, <code>page-v6.html?slug=your-slug</code> or an existing shop page. V6 pages must be published before customers can open them.</p></section>`;
}
function editor(){if(active==='pagesv6')return `<div class="flv7-v6-host"><div class="flv7-v6-note">Build new landing pages, blog posts, and reusable V6 templates here. The V6 Save Draft and Publish buttons are inside this workspace. Save your draft before switching tabs.</div><iframe id="flv7V6Frame" src="studio-v6.html" title="V6 Pages and Journal builder" loading="eager"></iframe></div>`;if(active==='visual')return visualInspector();if(active==='overview')return dashboard();if(active==='layout')return sectionEditor();if(active==='appearance')return appearanceEditor();if(active==='media')return mediaEditor();if(active==='publish')return publishEditor();if(active==='footer')return navigationEditor()+`<div class="studio-tip">Social URLs and WhatsApp contact details can be edited in Social & Settings without changing code. <button class="studio-quiet" data-studio-action="social">Edit Instagram, Threads, TikTok and WhatsApp ↗</button></div>`+H.footer.groups.map(g=>group(g[0],g[1],'content')).join('');return `<div class="studio-tip">Every change saves to your private browser draft automatically. Check the live preview before publishing.</div>${H[active].groups.map(g=>group(g[0],g[1],active==='commerce'?'commerce':active==='seo'?'seo':'content')).join('')}`;}
function draw(){const el=document.getElementById('view');if(!el)return;
const labels={pagesv6:['Pages & Journal','Your V6 page builder, inside the same Admin Studio.'],visual:['Full-site visual editor','Click any text in the canvas to edit the real storefront draft.'],overview:['Overview','Manage your little world in one place.'],layout:['Section arrangement','Change the flow of your homepage.'],appearance:['Design system','Typography, colors, spacing and details.'],media:['Media library','Choose the right visuals for every section.'],publish:['Publish & restore','Save changes safely and review previous versions.']};const title=labels[active]||[H[active]?.title||'Studio',H[active]?.subtitle||''];
const main=`<div class="studio-shell ${active==='visual'?'fullsite-mode':active==='pagesv6'?'v6pages-mode':active==='media'?'media-library-mode':''}"><aside class="studio-side"><div class="studio-side-head"><span>FROM.LUVE</span><strong>Creative Studio ♡</strong><small>Draft → Preview → Publish</small></div>${active==='visual'?sectionNavigator():''}<details class="studio-tools-disclosure" ${active!=='visual'?'open':''}><summary>Workspace tools</summary><div class="studio-menu">${tabs.map(([id,label,ico])=>`<button data-studio-tab="${id}" class="${active===id?'on':''}"><span>${ico}</span>${label}</button>`).join('')}</div></details><div class="studio-side-bottom"><p>Logo and original GIF protected ♡</p><button data-studio-action="open-preview">Open full preview ↗</button></div></aside><section class="studio-work"><div class="studio-work-header"><div><span class="studio-brow">FROM.LUVE / WEBSITE EDITOR</span><h1>${title[0]}</h1><p>${title[1]}</p></div><div class="studio-header-actions"><span class="studio-status" id="studioStatus">${changed?'Unpublished edits':'All changes published'}</span><button class="studio-primary" id="studioPublishTop" data-studio-action="publish" ${!changed?'disabled':''}>Publish</button></div></div><div class="studio-work-body">${editor()}</div></section><aside class="studio-preview"><div class="studio-preview-head"><div><strong>${active==='visual'?'Editable site canvas':'Live preview'}</strong><small>Draft only • ${active==='visual'?'click text to select':'customers cannot see this'}</small></div><button data-studio-action="open-preview" aria-label="Open full preview">↗</button></div><div class="studio-preview-tools"><select id="studioPreviewPage" aria-label="Preview page">${[['index','Homepage'],['catalog','Shop'],['product','Product detail'],['cart','Shopping bag'],['about','About'],['faq','FAQ'],['contact','Contact']].map(x=>option(x[0],x[1],viewPage)).join('')}</select><div><button data-studio-device="desktop" class="${device==='desktop'?'on':''}">Desktop</button><button data-studio-device="mobile" class="${device==='mobile'?'on':''}">Mobile</button></div></div>${workspaceBar()}<div class="studio-preview-surface ${device}"><iframe id="studioPreviewFrame" title="From.Luve draft website preview" loading="lazy" src="${viewPage}.html?studio_preview=1${active==='visual'?'&fullsite_edit=1':''}"></iframe></div><div class="studio-preview-foot">${active==='visual'?'Select once · Edit text or Enter · Ctrl+Z to undo · Preview is view-only.':'Preview refreshes when you edit. Real checkout should be tested separately before launch.'}</div></aside></div>`;
el.innerHTML=main;el.classList.add('studio-view');bind();saveLocal();document.querySelector('.studio-shell')?.classList.toggle('studio-focus-mode',focusMode);resizeVisualCanvas();const preview=document.getElementById('studioPreviewFrame');preview?.addEventListener('load',()=>preview.contentWindow.postMessage({kind:'flv7-fullsite',type:'preview-mode',enabled:cleanPreview},location.origin));
 if(active==='pagesv6'){
   const nested=el.querySelector('#flv7V6Frame');nested?.addEventListener('load',()=>{
     try{nested.contentDocument?.addEventListener('click',e=>{
       if(e.target.closest('a[href="admin.html"],a[href^="admin.html?"]')){e.preventDefault();e.stopPropagation();active='visual';draw();}
     },true);}catch{} // Preview can still open builder in a separate tab when framed on another origin.
   });
 }
 }
function resizeVisualCanvas(){
 if(active!=='visual')return;
 const surface=document.querySelector('.fullsite-mode .studio-preview-surface');
 const frame=surface?.querySelector('iframe');if(!surface||!frame)return;
 const width=device==='mobile'?390:1200;
 const scale=Math.min(1,Math.max(0.2,(surface.clientWidth-4)/width));
 frame.style.width=width+'px';frame.style.maxWidth='none';
 frame.style.height=Math.ceil(Math.max(550,surface.clientHeight-8)/scale)+'px';
 frame.style.transform='scale('+scale+')';frame.style.transformOrigin='top left';
 frame.style.margin='0';
}
window.addEventListener('resize',resizeVisualCanvas);
function requestPreview(){saveLocal();clearTimeout(previewTimer);previewTimer=setTimeout(()=>{const frame=document.getElementById('studioPreviewFrame');if(!frame)return;
 if(active==='visual'&&frame.contentWindow){frame.contentWindow.postMessage({kind:'flv7-fullsite',type:'refresh',key:fullSelection?.key||''},location.origin);}
 else frame.src=viewPage+'.html?studio_preview=1&draft='+Date.now();
 },active==='visual'?220:550);}

function bind(){const root=document.querySelector('.studio-shell');if(!root)return;
root.addEventListener('input',event=>{
 const el=event.target;
 if(el.dataset.styleId&&el.dataset.styleKey){const key=viewPage+'/'+el.dataset.styleId;const value=draft.layout.sectionStyles[key]||{};value[el.dataset.styleKey]=el.type==='checkbox'?el.checked:el.value;draft.layout.sectionStyles[key]=value;requestPreview();return;}
 if(el.dataset.mediaMeta&&el.dataset.metaKey){const key=el.dataset.mediaMeta;draft.layout.mediaMeta[key]={...(draft.layout.mediaMeta[key]||{}),[el.dataset.metaKey]:el.value};requestPreview();return;}
 if(el.dataset.pageBlock&&el.dataset.pageBlockField){
   const block=(draft.layout.pageSections?.[viewPage]||[]).find(x=>x.id===el.dataset.pageBlock);
   if(block){let v=el.value;const key=el.dataset.pageBlockField;
    if(key==='background'&&!/^#[0-9a-f]{6}$/i.test(v))return;
    if(key==='buttonUrl'&&!/^(?:https?:\/\/|[a-z0-9][a-z0-9./?=&_#-]*)$/i.test(v))return;
    if(key==='image'&&v&&!/^(?:https?:\/\/|assets\/)/i.test(v))return;
    block[key]=v.slice(0,key==='body'?1200:key==='image'?1200:300);requestPreview();
   }return;
 }
 if(el.dataset.navIndex&&el.dataset.navField){const entry=draft.layout.navLinks?.[Number(el.dataset.navIndex)];if(entry){entry[el.dataset.navField]=el.value.slice(0,150);requestPreview();}return;}
 if(el.dataset.block&&el.dataset.blockField){const block=draft.layout.sections.find(x=>x.id===el.dataset.block);if(block){block[el.dataset.blockField]=el.value;requestPreview();}return;}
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
 if(el.id==='studioPreviewPage'){viewPage=el.value;fullSelection=null;draw();}
 });
root.addEventListener('click',async event=>{
 const tab=event.target.closest('[data-studio-tab]');if(tab){event.preventDefault();active=tab.dataset.studioTab;draw();return;}
 const deviceBtn=event.target.closest('[data-studio-device]');if(deviceBtn){device=deviceBtn.dataset.studioDevice;draw();return;}
 const move=event.target.closest('[data-move]');if(move){const arr=draft.layout.sections;const i=arr.findIndex(x=>x.id===move.dataset.move),j=i+Number(move.dataset.dir);if(i>=0&&j>=0&&j<arr.length){[arr[i],arr[j]]=[arr[j],arr[i]];saveLocal();draw();}return;}
 const clear=event.target.closest('[data-clear-media]');if(clear){set('media.'+clear.dataset.clearMedia,'');saveLocal();draw();return;}
 const restore=event.target.closest('[data-restore]');if(restore){const x=history[Number(restore.dataset.restore)];if(x?.config&&confirm('Load this old design into your local draft? Nothing will publish yet.')){draft=Z.parse(x.config);active='overview';saveLocal();draw();}return;}
 const clearFont=event.target.closest('[data-clear-font]');if(clearFont){set('appearance.'+clearFont.dataset.clearFont,'');saveLocal();draw();return;}
 const remove=event.target.closest('[data-delete-block]');if(remove){if(confirm('Remove this custom homepage section from your draft?')){draft.layout.sections=draft.layout.sections.filter(x=>x.id!==remove.dataset.deleteBlock);saveLocal();draw();}return;}
 const sectionPick=event.target.closest('[data-page-select]');if(sectionPick){fullSelection={selection:'page-section',id:sectionPick.dataset.pageSelect};const work=document.querySelector('.studio-work-body');if(work)work.innerHTML=editor();return;}
 const pageAction=event.target.closest('[data-page-action]');if(pageAction){
   const sections=draft.layout.pageSections?.[viewPage]||[],i=sections.findIndex(x=>x.id===fullSelection?.id),action=pageAction.dataset.pageAction;
   if(i<0)return;
   if(action==='delete'){if(!confirm('Remove this custom section from the draft?'))return;sections.splice(i,1);fullSelection=null;}
   else if(action==='toggle')sections[i].enabled=!sections[i].enabled;
   else if(action==='duplicate'){
     if(sections.length>=12){toast('Maximum 12 custom sections per page',true);return;}
     const copy=clone(sections[i]);copy.id='site-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);copy.title+=' (copy)';sections.splice(i+1,0,copy);fullSelection={selection:'page-section',id:copy.id};
   }else {const j=i+(action==='up'?-1:1);if(j>=0&&j<sections.length)[sections[i],sections[j]]=[sections[j],sections[i]];}
   requestPreview();const work=document.querySelector('.studio-work-body');if(work)work.innerHTML=editor();return;
 }
 const navRemove=event.target.closest('[data-nav-remove]');if(navRemove){draft.layout.navLinks.splice(Number(navRemove.dataset.navRemove),1);saveLocal();draw();return;}
 const action=event.target.closest('[data-studio-action]');if(!action)return;
 if(['undo','redo','commands','toggle-panels','clean-preview','section-library','section-duplicate','section-delete'].includes(action.dataset.studioAction)){
  const command=action.dataset.studioAction;
  if(command==='undo'||command==='redo')undoDraft(command==='undo'?-1:1);
  if(command==='commands')commandSearch();
  if(command==='section-library')sectionLibrary();
  if(command==='section-duplicate'||command==='section-delete')sectionAction(command.slice(8));
  if(command==='toggle-panels'){focusMode=!focusMode;draw();}
  if(command==='clean-preview'){cleanPreview=!cleanPreview;document.getElementById('studioPreviewFrame')?.contentWindow.postMessage({kind:'flv7-fullsite',type:'preview-mode',enabled:cleanPreview},location.origin);action.textContent=cleanPreview?'Back to editing':'Preview';action.setAttribute('aria-pressed',String(cleanPreview));}
  return;
 }
 if(action.dataset.studioAction==='add-page-section'){
   if(viewPage==='index'){active='layout';draw();return;}
   const arr=draft.layout.pageSections?.[viewPage];if(!arr)return;
   if(arr.length>=12){toast('Maximum 12 custom sections per page',true);return;}
   const row={id:'site-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),enabled:true,type:'text',title:'Your lovely new section',body:'Tell a little story here ♡',buttonText:'Explore collection',buttonUrl:'catalog.html',image:'',background:'#FBD6E6'};
   arr.push(row);fullSelection={selection:'page-section',id:row.id};requestPreview();const work=document.querySelector('.studio-work-body');if(work)work.innerHTML=editor();return;
 }
 if(action.dataset.studioAction==='add-journal-link'||action.dataset.studioAction==='add-page-link'){
   const a=draft.layout.navLinks||(draft.layout.navLinks=[]);
   if(a.length>=8){toast('Maximum 8 extra navigation links',true);return;}
   a.push(action.dataset.studioAction==='add-journal-link'?{label:'Journal',href:'journal-v6.html'}:{label:'New page',href:'page-v6.html?slug=new-page'});
   saveLocal();draw();return;
 }
 if(action.dataset.studioAction==='reset-selected'){
   if(fullSelection?.key&&Object.hasOwn(Z.DEFAULTS.content,fullSelection.key)){
     set('content.'+fullSelection.key,Z.DEFAULTS.content[fullSelection.key]);requestPreview();draw();
   }return;
 }
 if(action.dataset.studioAction==='select-color'){active='appearance';draw();return;}
 if(action.dataset.studioAction==='products'){document.querySelector('[data-t="products"]')?.click();return;}
 if(['section-up','section-down','section-visibility'].includes(action.dataset.studioAction)){
   const id=fullSelection?.id,arr=draft.layout.sections,idx=arr.findIndex(x=>x.id===id);if(idx<0)return;
   const cmd=action.dataset.studioAction;
   if(cmd==='section-visibility')arr[idx].enabled=!arr[idx].enabled;
   else {const j=idx+(cmd==='section-up'?-1:1);if(j>=0&&j<arr.length)[arr[idx],arr[j]]=[arr[j],arr[idx]];}
   requestPreview();draw();return;
 }
 if(action.dataset.studioAction==='export'){
   const blob=new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),href=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=href;a.download='fromluve-studio-settings.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);return;
 }
 if(action.dataset.studioAction==='add-section'){sectionLibrary();return;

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
 const changes=draftChanges();if(!confirm('Publish '+changes.length+' content/design changes?\n\n'+changes.slice(0,12).map(x=>x.replaceAll('_',' ')).join('\n')+'\n\nThis makes the draft visible to customers.'))return;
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
window.addEventListener('message',event=>{
 if(event.origin!==location.origin||event.data?.kind!=='flv7-fullsite'||active!=='visual')return;
 const frame=document.getElementById('studioPreviewFrame');
 if(!frame||event.source!==frame.contentWindow||S?.tab!=='studio')return;
 if(event.data.type==='action'){if(event.data.action==='undo')undoDraft(-1);if(event.data.action==='redo')undoDraft(1);if(event.data.action==='commands')commandSearch();return;}
 if(event.data.type==='reorder'&&typeof event.data.from==='string'&&typeof event.data.to==='string'){rearrange(event.data.from,event.data.to);return;}
 if(event.data.type==='ready'){
   previewCount=Number(event.data.count)||0;
   const count=document.getElementById('fullsiteEditableCount');if(count)count.textContent=previewCount+' editable text targets found on this page.';
 }
 if(event.data.type==='select'){
   if(event.data.selection==='text'&&Object.hasOwn(Z.DEFAULTS.content,event.data.key)){
     fullSelection={selection:'text',key:event.data.key};
   }else if(event.data.selection==='section'&&typeof event.data.id==='string'){
     fullSelection={selection:'section',id:event.data.id.slice(0,80)};
   }else if(event.data.selection==='page-section'&&typeof event.data.id==='string'){
     fullSelection={selection:'page-section',id:event.data.id.slice(0,80)};
   }else if(event.data.selection==='image'){const key=['spotlightImage','aboutImage'].includes(event.data.key)?event.data.key:'';fullSelection={selection:'image',key,protected:event.data.protected===true};
   }else if(event.data.selection==='product')fullSelection={selection:'product'};
   else return;
   const work=document.querySelector('.studio-work-body');if(work){work.innerHTML=editor();}
 }
 if(event.data.type==='change'&&Object.hasOwn(Z.DEFAULTS.content,event.data.key)&&typeof event.data.value==='string'){
   fullSelection={selection:'text',key:event.data.key};
   set('content.'+event.data.key,event.data.value.slice(0,1400));requestPreview();
   const work=document.querySelector('.studio-work-body');if(work)work.innerHTML=editor();
 }
});
document.addEventListener('keydown',event=>{
 if(!S||!['studio','media'].includes(S.tab))return;
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'){event.preventDefault();commandSearch();return;}
 if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z'&&!event.target.matches('input,textarea,[contenteditable=true]')){event.preventDefault();undoDraft(event.shiftKey?1:-1);}
});
window.addEventListener('online',updateStatus);window.addEventListener('offline',updateStatus);
window.addEventListener('beforeunload',event=>{if(changed&&!localSaved){event.preventDefault();event.returnValue='';}});
window.addEventListener('storage',event=>{if(event.key===Z.draftKey&&event.newValue&&event.newValue!==JSON.stringify(draft)&&initialized)toast('Another tab changed this browser draft. Export your work before reloading.',true);});
document.addEventListener('click',event=>{const nav=event.target.closest('[data-navigate-section]');if(nav&&S&&['studio','media'].includes(S.tab))selectSection(nav.dataset.navigateSection);});
let draggingSection='';
document.addEventListener('dragstart',event=>{const row=event.target.closest('[data-drag-section]');if(!row||row.draggable===false)return;draggingSection=row.dataset.dragSection;event.dataTransfer.setData('text/plain',draggingSection);event.dataTransfer.effectAllowed='move';});
document.addEventListener('dragover',event=>{const row=event.target.closest('[data-drag-section]');if(row&&row.draggable&&draggingSection){event.preventDefault();document.querySelectorAll('.studio-drop-target').forEach(x=>x.classList.remove('studio-drop-target'));row.classList.add('studio-drop-target');}});
document.addEventListener('drop',event=>{const row=event.target.closest('[data-drag-section]');if(row&&draggingSection){event.preventDefault();rearrange(draggingSection,row.dataset.dragSection);}draggingSection='';document.querySelectorAll('.studio-drop-target').forEach(x=>x.classList.remove('studio-drop-target'));});
document.addEventListener('dragend',()=>{draggingSection='';document.querySelectorAll('.studio-drop-target').forEach(x=>x.classList.remove('studio-drop-target'));});
window.LUVE_STUDIO_ADMIN={mount,open(route){active=route;draw();}};
})();
