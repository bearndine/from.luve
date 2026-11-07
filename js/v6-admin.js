/* From.Luve V6 Admin: isolated visual editor for preview/staging.
   Server authorization/RLS is enforced by SQL; this client check improves UX only. */
(async function(){'use strict';
const $=s=>document.querySelector(s), app=$('#v6app'), B=window.LUVE_V6, C=window.LUVE;
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const NOTICE='Page Builder manages additional pages and journal posts. For the original storefront, use Admin → Studio. Publishing here updates only V6 pages; test with staging Supabase first.';
let sb=null, state={user:null,pages:[],page:null,draft:null,dirty:false,selected:null,device:'desktop',products:[],productsLoaded:false,revisions:[],undo:[],redo:[],busy:false,dragging:null,importRestore:null};
function toast(message,error=false){document.querySelector('.v6-toast')?.remove();const el=document.createElement('div');el.className='v6-toast'+(error?' error':'');el.role='status';el.textContent=message;document.body.append(el);setTimeout(()=>el.remove(),5200);}
function explain(err){const msg=String(err?.message||err||'Unknown error');if(/VERSION_CONFLICT/.test(msg))return 'Another admin saved this page. Your local edits are preserved. Reload the page to compare before overwriting.';if(/duplicate key/.test(msg))return 'That URL slug is already used. Choose another one.';if(/relation .*does not exist|could not find the table|function .*does not exist|schema cache/i.test(msg))return 'V6 database migration is not installed in this Supabase project. Follow docs/V6-SETUP.md, preferably in staging.';return msg.slice(0,350);}
const btn=(label,act,cl='')=>`<button type="button" class="v6-btn ${cl}" data-action="${act}">${label}</button>`;
function setBusy(v){state.busy=v;document.querySelectorAll('[data-write]').forEach(b=>b.disabled=v);}
function status(){const el=$('#v6Status');if(el){el.textContent=state.dirty?'Unsaved changes (local backup)':'Saved draft';el.classList.toggle('is-dirty',state.dirty);}}
function draftKey(){return state.page?'fromluve:v6:local:'+state.page.id:null;}
function backup(){try{if(state.dirty)localStorage.setItem(draftKey(),JSON.stringify({document:state.draft,title:state.page.title,slug:state.page.slug,dbVersion:state.page.version,date:new Date().toISOString()}));}catch{toast('Local backup unavailable: browser storage is full or blocked.',true);}}
function clearBackup(){try{localStorage.removeItem(draftKey());}catch{}}
function checkpoint(){if(!state.draft)return;state.undo.push(B.deep({document:state.draft,title:state.page.title,slug:state.page.slug}));if(state.undo.length>35)state.undo.shift();state.redo=[];}
function mutated(){state.dirty=true;backup();status();renderCanvas();renderLayers();}
function restoreState(snapshot){state.draft=B.normalizeDocument(snapshot.document);state.page.title=snapshot.title;state.page.slug=snapshot.slug;state.dirty=true;backup();renderEditor();}
function undo(){if(!state.undo.length)return;state.redo.push(B.deep({document:state.draft,title:state.page.title,slug:state.page.slug}));restoreState(state.undo.pop());}
function redo(){if(!state.redo.length)return;state.undo.push(B.deep({document:state.draft,title:state.page.title,slug:state.page.slug}));restoreState(state.redo.pop());}
function ensureSafeAction(){if(state.busy)throw Error('Another operation is in progress.');}
async function dialog(title,body,submitLabel='Save'){
 return new Promise(resolve=>{const overlay=document.createElement('div');overlay.className='v6-dialog';overlay.innerHTML=`<div class="v6-dialog-body" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><h2>${escapeHTML(title)}</h2><form id="v6DialogForm">${body}<div class="v6-dialog-actions"><button class="v6-btn" type="button" id="v6DlgCancel">Cancel</button><button class="v6-btn v6-btn-primary" type="submit">${escapeHTML(submitLabel)}</button></div></form></div>`;document.body.append(overlay);const end=value=>{overlay.remove();resolve(value);};overlay.querySelector('#v6DlgCancel').onclick=()=>end(null);overlay.addEventListener('click',e=>{if(e.target===overlay)end(null);});overlay.querySelector('form').onsubmit=e=>{e.preventDefault();end(Object.fromEntries(new FormData(e.target)));};overlay.querySelector('input,select,textarea')?.focus();});
}
function authForm(error=''){
 app.innerHTML=`<main class="v6-auth"><img src="assets/luve-logo.png" alt="From.Luve"><h1>Creative Studio V6</h1><p>Sign in with one of the approved From.Luve admin accounts.</p><form id="v6Login"><label class="v6-field"><span>Email</span><input type="email" name="email" autocomplete="username" required></label><label class="v6-field"><span>Password</span><input type="password" name="password" autocomplete="current-password" required></label><p class="v6-error" role="alert">${escapeHTML(error)}</p><button class="v6-btn v6-btn-primary">Sign in</button></form><p><a href="admin.html">Back to Admin Studio</a></p></main>`;
 $('#v6Login').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),button=e.target.querySelector('button');button.disabled=true;const {error}=await sb.auth.signInWithPassword({email:String(f.get('email')).trim(),password:f.get('password')});if(error){authForm('Could not sign in. Check email and password.');return;}await verify();};
}
async function verify(){
 try{
  const {data:{user},error}=await sb.auth.getUser();if(error||!user){authForm();return;}
  const check=await sb.from('site_admins').select('user_id').eq('user_id',user.id).maybeSingle();
  if(check.error)throw check.error;if(!check.data){app.innerHTML='<main class="v6-auth"><h1>Access denied</h1><p>This user is not in site_admins. Sign in with an authorized account.</p><a class="v6-btn" href="admin.html">Back to Admin Studio</a></main>';return;}
  state.user=user;await loadLibrary();
 }catch(err){app.innerHTML=`<main class="v6-auth"><h1>Could not verify admin</h1><p class="v6-error">${escapeHTML(explain(err))}</p><button id="v6Retry" class="v6-btn">Retry</button></main>`;$('#v6Retry').onclick=verify;}
}
async function loadLibrary(){
 const result=await sb.from('studio_v6_pages').select('id,title,slug,live_slug,kind,status,version,updated_at,published_at').order('updated_at',{ascending:false});
 if(result.error)throw result.error;state.pages=result.data||[];
 app.innerHTML=`<header class="v6-toolbar"><div class="v6-brand"><img src="assets/luve-logo.png" alt=""><div><strong>Creative Studio V6</strong><small>Pages & Journal • From.Luve</small></div></div><div class="v6-actions"><a href="admin.html" class="v6-btn">← Admin Studio</a><a href="journal-v6.html" class="v6-btn" target="_blank" rel="noopener">View Journal</a><button class="v6-btn" data-action="logout">Sign out</button></div></header><main class="v6-library"><div class="v6-library-head"><div><h1>Pages & content</h1><p class="v6-muted">Create landing pages, blog posts and shared header/footer templates.</p></div>${btn('+ New page / post','new','v6-btn-primary')}</div><p class="v6-notice">${NOTICE}</p><section id="v6Pages" class="v6-library-grid"></section></main>`;
 renderLibrary();
}
function renderLibrary(){
 const host=$('#v6Pages');if(!host)return;host.innerHTML=state.pages.map(p=>`<article class="v6-page-card"><span class="v6-pill ${p.status==='published'?'live':''}">${escapeHTML(p.status)}</span><h2>${escapeHTML(p.title)}</h2><small>${escapeHTML(p.kind.toUpperCase())} • Version ${p.version}</small><p>/p/${escapeHTML(p.live_slug||p.slug)}</p><div class="v6-card-actions"><button class="v6-btn v6-btn-primary" data-open="${escapeHTML(p.id)}">Edit</button>${p.status==='published'&&p.kind!=='header'&&p.kind!=='footer'?`<a class="v6-btn" target="_blank" rel="noopener" href="page-v6.html?slug=${encodeURIComponent(p.live_slug)}">View live</a>`:''}</div></article>`).join('')||'<p class="v6-muted">No V6 pages yet. Start with a landing page or a journal post.</p>';
}
async function createPage(){const fields=`<label class="v6-field"><span>Content type</span><select name="kind"><option value="page">Page / landing</option><option value="post">Blog post</option><option value="header">Shared V6 header</option><option value="footer">Shared V6 footer</option></select></label><label class="v6-field"><span>Title</span><input name="title" maxlength="120" value="New From.Luve page" required></label><label class="v6-field"><span>URL slug (not for header/footer)</span><input name="slug" value="new-fromluve-page" maxlength="72" required></label><label class="v6-field"><span>Starter template</span><select name="template"><option value="landing">Landing page</option><option value="collection">Product collection</option><option value="story">Editorial story</option><option value="post">Journal article</option><option value="blank">Blank canvas</option></select></label>`;
 const v=await dialog('Create new content',fields,'Create draft');if(!v)return;
 let kind=v.kind, slug=B.slug(v.slug);if(kind==='header')slug='site-header';if(kind==='footer')slug='site-footer';const doc=B.template(kind==='header'||kind==='footer'?kind:v.template);
 try{const valid=B.validatePage({kind,title:v.title,slug,document:doc});setBusy(true);const {data,error}=await sb.rpc('studio_v6_save_page',{p_id:null,p_expected:0,p_kind:valid.kind,p_title:valid.title,p_slug:valid.slug,p_document:valid.document});if(error)throw error;await openPage(data.id);}catch(e){toast(explain(e),true);}finally{setBusy(false);}
}
async function openPage(pageId){
 if(state.dirty&&!confirm('Leave this page? Your unsaved edits will remain only in the local backup for this browser.'))return;
 const {data,error}=await sb.from('studio_v6_pages').select('*').eq('id',pageId).single();if(error){toast(explain(error),true);return;}
 state.page=data;state.draft=B.normalizeDocument(data.draft);state.dirty=false;state.selected=null;state.undo=[];state.redo=[];state.revisions=[];
 const key=draftKey();state.importRestore=null;try{const backupData=JSON.parse(localStorage.getItem(key)||'null');if(backupData&&backupData.document){state.importRestore=backupData;}}catch{state.importRestore=null;}
 await loadProducts();renderEditor();
}
async function loadProducts(){const {data,error}=await sb.from('products').select('id,name,images,price,visible,category_slug').eq('visible',true).order('sort_order').limit(60);state.products=error?[]:data||[];state.productsLoaded=!error;}
function renderEditor(){
 if(!state.page)return;
 app.innerHTML=`<header class="v6-toolbar"><div class="v6-brand"><img src="assets/luve-logo.png" alt=""><div><strong>Creative Studio V6</strong><small id="v6DocName">${escapeHTML(state.page.title)} / ${escapeHTML(state.page.kind)}</small></div></div><div class="v6-actions"><a class="v6-btn" href="admin.html" aria-label="Back to Admin Studio">← Admin</a><button class="v6-btn" data-action="back">Library</button><span class="v6-status" id="v6Status">Saved draft</span>${btn('Undo','undo')}${btn('Redo','redo')}${btn('Export JSON','export')}${btn('Import JSON','import')}${btn('Save Draft','save')}${btn('Publish','publish','v6-btn-primary')}</div></header>
 <div class="v6-workspace"><aside class="v6-side"><h2>Elements</h2><div class="v6-block-picker">${B.TYPES.map(t=>`<button type="button" data-add="${t}">+ ${escapeHTML(t[0].toUpperCase()+t.slice(1))}</button>`).join('')}</div><hr class="v6-divider-ui"><h2>Page structure</h2><p class="v6-muted" style="font-size:12px">Drag layers to reorder. Drop onto a container to nest.</p><div id="v6Layers"></div><hr class="v6-divider-ui"><button class="v6-btn" data-action="revisions">Version history</button></aside>
 <section class="v6-canvas-pane"><div class="v6-canvas-top"><div><h1>Live draft canvas</h1><span class="v6-muted" style="font-size:12px">Click to select • Double-click text to edit • Delete via toolbar or Layers.</span></div><div id="v6SelectionTools" class="v6-selection-tools" aria-label="Selected element actions" hidden></div><div class="v6-device-set">${['desktop','tablet','mobile'].map(x=>`<button data-device="${x}" class="${state.device===x?'active':''}">${x}</button>`).join('')}</div></div><div class="v6-canvas-frame device-${state.device}" id="v6CanvasFrame"><div id="v6Canvas" class="v6-document"></div></div></section>
 <aside class="v6-side right"><h2>Properties</h2><div id="v6Inspector"></div></aside></div><input hidden type="file" id="v6Import" accept="application/json,.json">`;
 renderLayers();renderCanvas();renderInspector();status();
 if(state.importRestore){const b=state.importRestore;state.importRestore=null;const banner=document.createElement('div');banner.className='v6-notice';banner.style.margin='10px 20px';banner.innerHTML=`Local backup found (${escapeHTML(b.date||'unknown date')}). <button class="v6-btn v6-btn-sm" id="v6Restore">Restore local draft</button> <button class="v6-btn v6-btn-sm" id="v6IgnoreRestore">Ignore</button>`;app.querySelector('.v6-workspace').before(banner);banner.querySelector('#v6Restore').onclick=()=>{try{const p=B.validatePage({title:b.title,slug:b.slug,kind:state.page.kind,document:b.document});checkpoint();state.draft=p.document;state.page.title=p.title;state.page.slug=p.slug;state.dirty=true;backup();banner.remove();renderEditor();toast('Local draft restored; review before saving.');}catch(e){toast(explain(e),true);}};banner.querySelector('#v6IgnoreRestore').onclick=()=>banner.remove();}
}
function renderLayers(){const root=$('#v6Layers');if(!root||!state.draft)return;root.replaceChildren();function rec(nodes){const ul=document.createElement('ul');ul.className='v6-layer-list';for(const b of nodes){const li=document.createElement('li');const row=document.createElement('div');row.className='v6-layer-item'+(state.selected===b.id?' is-selected':'');row.dataset.layerId=b.id;row.draggable=true;const sel=document.createElement('button');sel.type='button';sel.className='v6-layer-target';sel.textContent=(b.type==='heading'||b.type==='text'?b.props.text.slice(0,18):b.props.name||b.type)||b.type;sel.dataset.select=b.id;const grip=document.createElement('span');grip.textContent='⠿';grip.title='Drag block to reorder';const actions=document.createElement('div');actions.className='v6-layer-quick';for(const [op,label,title] of [['duplicate','⧉','Duplicate element'],['delete','×','Delete element']]){const button=document.createElement('button');button.type='button';button.textContent=label;button.title=title;button.setAttribute('aria-label',title+': '+sel.textContent);button.dataset.blockOp=op;button.dataset.blockId=b.id;actions.append(button);}row.append(grip,sel,actions);li.append(row);if(B.CONTAINERS.includes(b.type)&&b.props.children.length)li.append(rec(b.props.children));ul.append(li);}return ul;}root.append(rec(state.draft.blocks));}
function syncSelectionUI(){
 // Preserve canvas DOM nodes on a click. Replacing them here makes the browser
 // lose the first click target and prevents its native dblclick event.
 const host=$('#v6Canvas');if(host){host.querySelectorAll('[data-block-id]').forEach(el=>el.classList.toggle('is-selected',el.dataset.blockId===state.selected));}
 const bar=$('#v6SelectionTools');if(!bar)return;
 const match=state.selected&&B.find(state.draft,state.selected);if(!match){bar.hidden=true;bar.replaceChildren();return;}
 const kind=match.node.type;bar.hidden=false;
 bar.innerHTML=`<span class="v6-quick-label">Selected: ${escapeHTML(kind)}</span>${['heading','text','quote'].includes(kind)?btn('Edit text','inline-edit','v6-btn-sm'):''}${btn('Duplicate','duplicate','v6-btn-sm')}${btn('Delete','delete','v6-btn-sm v6-btn-danger')}`;
}
function inlineEdit(uid,element){
 const found=B.find(state.draft,uid);if(!found||!['heading','text','quote'].includes(found.node.type)||element.querySelector('.v6-inline-text'))return;
 state.selected=uid;syncSelectionUI();renderLayers();renderInspector();
 const original=found.node.props.text;const box=document.createElement('textarea');box.className='v6-inline-text';box.setAttribute('aria-label','Edit text inline');box.value=original;
 element.append(box);box.focus();box.select();
 // The textarea is inside an editable canvas block. Do not trigger its parent's
 // click/double-click handlers while typing or selecting text.
 box.addEventListener('click',ev=>ev.stopPropagation());box.addEventListener('dblclick',ev=>ev.stopPropagation());
 let finished=false;const done=commit=>{if(finished)return;finished=true;if(commit&&box.value!==original){checkpoint();found.node.props.text=box.value;state.draft=B.normalizeDocument(state.draft);mutated();renderInspector();}else box.remove();};
 box.addEventListener('blur',()=>done(true));box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();done(false);}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();done(true);box.blur();}});
}
function editSelectedInline(){const at=state.selected&&B.find(state.draft,state.selected);if(!at)return;if(!['heading','text','quote'].includes(at.node.type)){toast('Inline text editing is available for heading, text and quote blocks.');return;}const el=Array.from($('#v6Canvas')?.querySelectorAll('[data-block-id]')||[]).find(el=>el.dataset.blockId===state.selected);if(el)inlineEdit(state.selected,el);}
function renderCanvas(){const host=$('#v6Canvas');if(!host)return;try{B.renderDocument(state.draft,host,{editable:true,selected:state.selected,device:state.device,inlineEdit:(id,el)=>inlineEdit(id,el),select:id=>{if(state.selected===id)return;state.selected=id;syncSelectionUI();renderLayers();renderInspector();},products:state.products,productsLoaded:state.productsLoaded});syncSelectionUI();}catch(e){host.textContent='The page preview could not render: '+explain(e);}}
function field(label,key,value,type='text',options=[],path='prop'){
 let input;if(type==='select')input=`<select data-${path}="${key}">${options.map(([v,l])=>`<option value="${escapeHTML(v)}" ${String(value)===String(v)?'selected':''}>${escapeHTML(l)}</option>`).join('')}</select>`;
 else if(type==='textarea')input=`<textarea data-${path}="${key}">${escapeHTML(value)}</textarea>`;
 else if(type==='color')input=`<input type="color" data-${path}="${key}" value="${escapeHTML(value)}">`;
 else if(type==='number')input=`<input type="number" data-${path}="${key}" value="${escapeHTML(value)}" step="1">`;
 else if(type==='checkbox')input=`<input type="checkbox" data-${path}="${key}" ${value?'checked':''}>`;
 else input=`<input type="text" data-${path}="${key}" value="${escapeHTML(value)}">`;
 return `<label class="v6-field"><span>${escapeHTML(label)}</span>${input}</label>`;
}
function renderInspector(){const el=$('#v6Inspector');if(!el)return;const d=state.draft;
 const selected=state.selected&&B.find(d,state.selected);
 let html=`<details class="v6-page-settings" ${selected?'':'open'}><summary>Page &amp; global settings</summary><section class="v6-inspector-section"><h3>Page settings</h3>${field('Title','title',state.page.title,'text',[],'meta')}${field('URL slug','slug',state.page.slug,'text',[],'meta')}${field('SEO description','description',d.seo.description,'textarea',[],'seo')}${field('Noindex (hide from search)','noindex',d.seo.noindex,'checkbox',[],'seo')}
 <h3>Global colors</h3>${field('Background','background',d.theme.background,'color',[],'theme')}${field('Text','ink',d.theme.ink,'color',[],'theme')}${field('Accent','accent',d.theme.accent,'color',[],'theme')}${field('Body font','fontBody',d.theme.fontBody,'select',[['Workear','Workear (original)'],['BubbleGum','BubbleGum'],['System','System Sans']],'theme')}${field('Heading font','fontHeading',d.theme.fontHeading,'select',[['BubbleGum','BubbleGum (original)'],['Workear','Workear'],['System','System Sans']],'theme')}${field('Max width (720–1440px)','maxWidth',d.theme.maxWidth,'number',[],'theme')}</section></details>`;
 if(selected){const b=selected.node,p=b.props,st={...b.style,...(state.device!=='desktop'?b.responsive[state.device]:{})};html+=`<hr class="v6-divider-ui"><h3>Selected: ${escapeHTML(b.type)}</h3><div class="v6-inspector-buttons">${btn('↑','block-up','v6-btn-sm')}${btn('↓','block-down','v6-btn-sm')}${btn('Duplicate','duplicate','v6-btn-sm')}${btn('Delete','delete','v6-btn-sm v6-btn-danger')}${B.CONTAINERS.includes(b.type)?btn('+ Add inside','add-inside','v6-btn-sm'):''}</div>`;
 if(b.type==='heading')html+=field('Heading','text',p.text,'textarea')+field('Level (1–4)','level',p.level,'number');
 if(b.type==='text')html+=field('Paragraph','text',p.text,'textarea');
 if(b.type==='button')html+=field('Label','text',p.text)+field('Link','url',p.url);
 if(b.type==='image')html+=field('Image URL','src',p.src)+field('Alt description','alt',p.alt)+field('Fit','fit',p.fit,'select',[['cover','Cover'],['contain','Contain']])+`<label class="v6-field"><span>Upload image to Supabase (JPEG/PNG/WebP, max 7 MB)</span><input id="v6ImageUpload" type="file" accept="image/jpeg,image/png,image/webp"></label>`;
 if(b.type==='quote')html+=field('Quote','text',p.text,'textarea')+field('Attribution','attribution',p.attribution);
 if(b.type==='products')html+=field('Title','title',p.title)+field('Category slug (optional)','category',p.category)+field('Number of products (1–12)','count',p.count,'number');
 if(b.type==='spacer')html+=field('Height (8–240px)','height',p.height,'number');
 if(b.type==='section')html+=field('Section name','name',p.name)+field('Section background','background',p.background,'color');
 if(b.type==='columns')html+=field('Group name','name',p.name)+field('Columns (2–4)','columns',p.columns,'number')+field('Gap (0–64)','gap',p.gap,'number');
 html+=`<hr class="v6-divider-ui"><h3>Block styling (${escapeHTML(state.device)})</h3>${field('Background','bg',st.bg,'color',[],'style')}${field('Text color','ink',st.ink,'color',[],'style')}${field('Alignment','align',st.align,'select',[['left','Left'],['center','Center'],['right','Right']],'style')}${field('Padding (0–100px)','padding',st.padding,'number',[],'style')}${field('Bottom spacing (0–90px)','margin',st.margin,'number',[],'style')}${field('Radius (0–70px)','radius',st.radius,'number',[],'style')}${field('Font size (11–78px)','fontSize',st.fontSize,'number',[],'style')}${field('Width (25–100%)','width',st.width,'number',[],'style')}${field('Shadow','shadow',st.shadow,'select',[['none','None'],['soft','Soft'],['medium','Medium']],'style')}${field('Font','font',st.font,'select',[['inherit','Use global'],['Workear','Workear'],['BubbleGum','BubbleGum'],['System','System Sans']],'style')}`;
 }else html+='<p class="v6-muted">Select any block on the canvas or in the structure list to edit its content and style.</p>';
 html+=`<hr class="v6-divider-ui"><h3>Publishing</h3><p class="v6-muted">Page status: ${escapeHTML(state.page.status)} (v${state.page.version}). Only V6 public pages use this content.</p><div class="v6-inspector-buttons">${btn('Versions','revisions','v6-btn-sm')}${state.page.status==='published'?btn('Unpublish','unpublish','v6-btn-sm v6-btn-danger'):''}${state.page.status!=='published'?btn('Delete page','delete-page','v6-btn-sm v6-btn-danger'):''}</div>`;
 el.innerHTML=html;
}
function replaceProp(kind,key,value){if(!state.draft)return;const b=state.selected&&B.find(state.draft,state.selected)?.node;
 if(kind==='meta'){state.page[key]=key==='slug'?B.slug(value):String(value).slice(0,120);$('#v6DocName').textContent=state.page.title+' / '+state.page.kind;}
 else if(kind==='seo'){state.draft.seo[key]=key==='noindex'?!!value:String(value).slice(0,300);}
 else if(kind==='theme'){state.draft.theme[key]=key==='maxWidth'?Math.min(1440,Math.max(720,Number(value)||1100)):value;}
 else if(b&&(kind==='prop'||kind==='style')){
  if(kind==='prop'){const numeric=['level','columns','gap','height','count'];b.props[key]=numeric.includes(key)?Number(value):String(value);}
  else {const destination=state.device==='desktop'?b.style:b.responsive[state.device];destination[key]=['padding','margin','radius','fontSize','width'].includes(key)?Number(value):value;}
 }
 // Keep partially entered URLs/text while typing. The renderer normalizes a safe copy,
 // and Save/Publish enforce the validated schema before writing to Supabase.
 mutated();
}
async function save(){ensureSafeAction();const v=B.validatePage({kind:state.page.kind,title:state.page.title,slug:state.page.slug,document:state.draft});setBusy(true);try{
 const {data,error}=await sb.rpc('studio_v6_save_page',{p_id:state.page.id,p_expected:state.page.version,p_kind:v.kind,p_title:v.title,p_slug:v.slug,p_document:v.document});if(error)throw error;state.page=data;state.draft=v.document;state.dirty=false;clearBackup();status();renderInspector();toast('Draft saved securely. Public website unchanged.');
 }catch(e){backup();toast(explain(e),true);}finally{setBusy(false);}
}
async function publish(){ensureSafeAction();const v=B.validatePage({kind:state.page.kind,title:state.page.title,slug:state.page.slug,document:state.draft});if(!confirm('Publish this page to the V6 public preview? V5 website and product tables are not changed.'))return;setBusy(true);
 try{const {data,error}=await sb.rpc('studio_v6_publish_page',{p_id:state.page.id,p_expected:state.page.version,p_title:v.title,p_slug:v.slug,p_document:v.document});if(error)throw error;state.page=data;state.draft=v.document;state.dirty=false;clearBackup();renderEditor();toast('Published to the V6 preview.');}catch(e){backup();toast(explain(e),true);}finally{setBusy(false);}
}
async function unpublish(){if(!confirm('Unpublish this V6 page? Its public URL will stop showing the page.'))return;setBusy(true);try{const {data,error}=await sb.rpc('studio_v6_unpublish_page',{p_id:state.page.id,p_expected:state.page.version});if(error)throw error;state.page=data;renderInspector();toast('V6 page unpublished.');}catch(e){toast(explain(e),true);}finally{setBusy(false);}}
async function deletePage(){if(!confirm('Permanently delete this unpublished V6 page and its history?'))return;setBusy(true);try{const {error}=await sb.rpc('studio_v6_delete_page',{p_id:state.page.id,p_expected:state.page.version});if(error)throw error;clearBackup();state.dirty=false;state.page=null;await loadLibrary();toast('Page deleted.');}catch(e){toast(explain(e),true);}finally{setBusy(false);}}
async function revisions(){const {data,error}=await sb.from('studio_v6_revisions').select('id,version,title,slug,document,published_at').eq('page_id',state.page.id).order('version',{ascending:false}).limit(30);if(error){toast(explain(error),true);return;}state.revisions=data||[];
 const rows=state.revisions.map(r=>`<div class="v6-revision"><div><strong>v${r.version}</strong> · ${escapeHTML(r.title)}<small>${escapeHTML(new Date(r.published_at).toLocaleString('id-ID'))}</small></div><button type="button" class="v6-btn v6-btn-sm" data-version="${r.version}">Load</button></div>`).join('')||'<p>No published versions yet.</p>';
 const modal=document.createElement('div');modal.className='v6-dialog';modal.innerHTML=`<div class="v6-dialog-body" role="dialog" aria-modal="true"><h2>Version history</h2><p>Loading a previous revision creates a local draft. It does not publish automatically.</p><div class="v6-revisions">${rows}</div><div class="v6-dialog-actions"><button class="v6-btn" id="v6CloseVersions">Close</button></div></div>`;document.body.append(modal);modal.querySelector('#v6CloseVersions').onclick=()=>modal.remove();modal.querySelectorAll('[data-version]').forEach(b=>b.onclick=()=>{const r=state.revisions.find(x=>String(x.version)===b.dataset.version);if(!r)return;if(!confirm('Replace your local draft with this revision?'))return;checkpoint();state.draft=B.normalizeDocument(r.document);state.page.title=r.title;state.page.slug=r.slug;state.dirty=true;backup();modal.remove();renderEditor();toast('Revision loaded as local draft.');});
}
function addBlock(type,forcedInside=false){checkpoint();const b=B.createBlock(type);try{const selected=state.selected&&B.find(state.draft,state.selected);let parentId=null,index;
 if(selected&&B.CONTAINERS.includes(selected.node.type)&&forcedInside)parentId=selected.node.id;
 else if(selected){parentId=selected.parent?.id||null;index=selected.list.indexOf(selected.node)+1;}
 const inserted=B.insert(state.draft,b,parentId,index);state.selected=inserted.id;mutated();renderInspector();}catch(e){toast(explain(e),true);}}
function moveSibling(dir){const at=state.selected&&B.find(state.draft,state.selected);if(!at)return;const i=at.list.indexOf(at.node),j=i+dir;if(j<0||j>=at.list.length)return;checkpoint();[at.list[i],at.list[j]]=[at.list[j],at.list[i]];mutated();}
function blockAction(act){const at=state.selected&&B.find(state.draft,state.selected);if(!at)return;
 if(act==='block-up')moveSibling(-1);if(act==='block-down')moveSibling(1);
 if(act==='duplicate'){try{checkpoint();const x=B.duplicate(state.draft,state.selected);state.selected=x.id;mutated();renderInspector();}catch(e){toast(explain(e),true);}}
 if(act==='delete'&&confirm('Delete this block from your draft?')){checkpoint();B.remove(state.draft,state.selected);state.selected=null;mutated();renderInspector();}
 if(act==='add-inside'){const what=prompt('Element to add inside this container: '+B.TYPES.join(', '),'text');if(what&&B.TYPES.includes(what)){addBlock(what,true);}else if(what)toast('Unknown element type.',true);}
 syncSelectionUI();
}
function exportJSON(){const doc=B.validatePage({kind:state.page.kind,title:state.page.title,slug:state.page.slug,document:state.draft});const blob=new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='fromluve-v6-'+doc.slug+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000);}
async function importJSON(file){if(!file||file.size>250000){toast('JSON file must be under 250 KB.',true);return;}try{const obj=JSON.parse(await file.text()),v=B.validatePage({...obj,kind:state.page.kind});if(!confirm('Replace the current draft with the imported design?'))return;checkpoint();state.draft=v.document;state.page.title=v.title;state.page.slug=v.slug;mutated();renderEditor();toast('Imported as a local draft.');}catch(e){toast('Import rejected: '+explain(e),true);}}
async function hasImageSignature(file){
 const v=new Uint8Array(await file.slice(0,16).arrayBuffer());
 if(file.type==='image/jpeg')return v[0]===255&&v[1]===216&&v[2]===255;
 if(file.type==='image/png')return [137,80,78,71,13,10,26,10].every((b,i)=>v[i]===b);
 if(file.type==='image/webp')return [82,73,70,70].every((b,i)=>v[i]===b)&&[87,69,66,80].every((b,i)=>v[i+8]===b);
 return false;
}
async function uploadImage(file){if(!file)return;if(file.size>7_000_000||!['image/jpeg','image/png','image/webp'].includes(file.type)){toast('Use a JPEG, PNG or WebP under 7 MB.',true);return;}const b=state.selected&&B.find(state.draft,state.selected)?.node;if(!b||b.type!=='image')return;setBusy(true);try{if(!await hasImageSignature(file))throw Error('File content does not match JPEG/PNG/WebP. Upload a real image, not a renamed file.');const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[file.type];const path='studio/v6/'+Date.now()+'-'+Math.random().toString(36).slice(2)+'.'+ext;const {error}=await sb.storage.from('product-images').upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;checkpoint();b.props.src=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl;mutated();renderInspector();toast('Image uploaded and linked in this draft.');}catch(e){toast(explain(e),true);}finally{setBusy(false);}}
app.addEventListener('click',async e=>{
 const button=e.target.closest('button,a');if(!button)return;
 const open=button.dataset.open;if(open){await openPage(open);return;}
 const layerOp=button.dataset.blockOp;if(layerOp){state.selected=button.dataset.blockId;blockAction(layerOp);syncSelectionUI();renderLayers();renderInspector();return;}
 const select=button.dataset.select;if(select){state.selected=select;syncSelectionUI();renderLayers();renderInspector();return;}
 const add=button.dataset.add;if(add){addBlock(add);return;}
 const device=button.dataset.device;if(device){state.device=device;document.querySelector('#v6CanvasFrame')?.setAttribute('class','v6-canvas-frame device-'+device);document.querySelectorAll('[data-device]').forEach(b=>b.classList.toggle('active',b.dataset.device===device));renderCanvas();renderInspector();return;}
 const act=button.dataset.action;if(!act)return;
 if(state.busy&&['new','save','publish','delete-page','unpublish','back','logout'].includes(act))return;
 try{if(act==='inline-edit')editSelectedInline();
 else if(['undo','redo','duplicate','delete','block-up','block-down','add-inside'].includes(act)){if(act==='undo')undo();else if(act==='redo')redo();else blockAction(act);}
 else if(act==='new')await createPage();else if(act==='back'){if(state.dirty&&!confirm('Leave? Your draft is backed up only in this browser.'))return;state.dirty=false;state.page=null;await loadLibrary();}
 else if(act==='save')await save();else if(act==='publish')await publish();else if(act==='revisions')await revisions();else if(act==='unpublish')await unpublish();else if(act==='delete-page')await deletePage();else if(act==='export')exportJSON();else if(act==='import')$('#v6Import')?.click();else if(act==='logout'){if(state.dirty&&!confirm('Sign out with unsaved changes?'))return;await sb.auth.signOut();state.page=null;state.dirty=false;authForm();}
 }catch(err){toast(explain(err),true);}
});
app.addEventListener('focusin',e=>{if(e.target.matches('[data-meta],[data-prop],[data-style],[data-seo],[data-theme]'))checkpoint();});
app.addEventListener('input',e=>{
 const el=e.target,kind=['prop','style','meta','seo','theme'].find(t=>el.hasAttribute('data-'+t));if(!kind)return;
 let value=el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;
 if(kind==='prop'||kind==='style'||kind==='theme'){
   // Color values are browser-validated; numeric values are clamped by the schema.
   if(el.type==='number'&&!Number.isFinite(value))return;
 }
 replaceProp(kind,el.getAttribute('data-'+kind),value);
});
app.addEventListener('change',e=>{if(e.target.id==='v6Import'){importJSON(e.target.files?.[0]);e.target.value='';}if(e.target.id==='v6ImageUpload'){uploadImage(e.target.files?.[0]);e.target.value='';}});
// Delete/backspace shortcuts apply to a selected block only, never while typing.
app.addEventListener('keydown',e=>{if(!state.page||!state.selected||!['Delete','Backspace'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const t=e.target;if(t.closest('input,textarea,select,[contenteditable],button,[role="dialog"]'))return;e.preventDefault();blockAction('delete');});
app.addEventListener('dragstart',e=>{const row=e.target.closest('[data-layer-id]');if(!row)return;state.dragging=row.dataset.layerId;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',state.dragging);});
app.addEventListener('dragover',e=>{const row=e.target.closest('[data-layer-id]');if(!row||!state.dragging)return;e.preventDefault();row.classList.add('v6-drop-target');});
app.addEventListener('dragleave',e=>{const row=e.target.closest('[data-layer-id]');row?.classList.remove('v6-drop-target');});
app.addEventListener('drop',e=>{const row=e.target.closest('[data-layer-id]');if(!row)return;e.preventDefault();row.classList.remove('v6-drop-target');const uid=state.dragging,target=row.dataset.layerId;if(!uid||uid===target)return;const targetNode=B.find(state.draft,target)?.node;const mode=targetNode&&B.CONTAINERS.includes(targetNode.type)?'inside':'before';checkpoint();if(B.move(state.draft,uid,target,mode)){state.selected=uid;mutated();renderInspector();}else toast('Cannot move there: check nesting depth or target container.',true);state.dragging=null;});
app.addEventListener('dragend',()=>{state.dragging=null;document.querySelectorAll('.v6-drop-target').forEach(el=>el.classList.remove('v6-drop-target'));});
window.addEventListener('beforeunload',e=>{if(state.dirty){e.preventDefault();e.returnValue='';}});
try{
 if(!C?.supabaseUrl||!C?.supabaseKey||!window.supabase||!B)throw Error('Supabase client or V6 builder not loaded. Check internet and js/config.js.');
 sb=window.supabase.createClient(C.supabaseUrl,C.supabaseKey);await verify();
}catch(e){app.innerHTML=`<main class="v6-auth"><h1>Creative Studio unavailable</h1><p class="v6-error">${escapeHTML(explain(e))}</p><p>V5 is not affected.</p></main>`;}
})();
