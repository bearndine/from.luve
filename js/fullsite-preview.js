/* From.Luve Full-Site Studio visual selection bridge. No public editor permissions.
   Runs ONLY when framed by the same-origin admin Studio in explicit preview mode.
   Text is stored as escaped content via V5 Studio config; commerce mechanics are untouched. */
(()=>{'use strict';
 const params=new URLSearchParams(location.search);
 if(params.get('studio_preview')!=='1'||params.get('fullsite_edit')!=='1'||window.top===window)return;
 let sameOrigin=false;try{sameOrigin=window.parent.location.origin===location.origin;}catch{};
 if(!sameOrigin)return;
 const content=window.LUVE_STUDIO?.current()?.content||{};
 const original=window.LUVE_STUDIO?.DEFAULTS?.content||{};
 const validKeys=new Set(Object.keys(original));
 let activeKey='', editing=false, activeSection='',cleanPreview=false,dragging='';
 const canon=s=>String(s||'').replace(/\u2014/g,',').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 function send(data){window.parent.postMessage({kind:'flv7-fullsite',...data},location.origin);}
 function candidates(){return Array.from(document.querySelectorAll('#site h1,#site h2,#site h3,#site h4,#site p,#site a,#site button,#site span,#site small,#site strong,#site label,#site summary,#site blockquote'));
 }
 function preference(key,element){
  const isFoot=!!element.closest('footer'),isNav=!!element.closest('header,nav,.announcement');
  const isHero=!!element.closest('.hero-shell'),isProduct=!!element.closest('.product-detail,.product-page,.product-section');
  let n=0;
  if(isFoot)n+=key.startsWith('footer_')?100:-40;
  if(isNav)n+=(key.startsWith('nav_')||key==='announce'||key.startsWith('search_')||key==='cart_sticky')?100:-25;
  if(isHero)n+=key.startsWith('hero_')?70:0;
  if(isProduct)n+=key.startsWith('product_')?35:0;
  if(key.startsWith('nav_')&&!isNav)n-=30;
  if(key.startsWith('footer_')&&!isFoot)n-=30;
  return n;
 }
 function annotate(){
  if(editing)return;
  const site=document.getElementById('site');if(!site)return;
  site.querySelectorAll('[data-fl-edit-key]').forEach(el=>el.removeAttribute('data-fl-edit-key'));
  const byText=new Map();
  for(const key of validKeys){
   const value=canon(content[key]??original[key]);if(!value||value.length<2)continue;
   if(!byText.has(value))byText.set(value,[]);byText.get(value).push(key);
  }
  const elements=candidates();
  // Prefer leaf nodes over wrappers: clicking any text maps to its closest editable node.
  for(const el of elements){
   if(el.closest('#toast')||el.hidden||el.closest('[hidden]'))continue;
   const value=canon(el.textContent);
   const keys=byText.get(value);if(!keys?.length)continue;
   // Avoid assigning a container when a child is already an exact match.
   if(Array.from(el.querySelectorAll('[data-fl-edit-key]')).some(child=>canon(child.textContent)===value))continue;
   const key=keys.slice().sort((a,b)=>preference(b,el)-preference(a,el))[0];
   el.dataset.flEditKey=key;
  }
  const chosen=activeKey&&site.querySelector('[data-fl-edit-key="'+CSS.escape(activeKey)+'"]');
  if(chosen)chosen.classList.add('flv7-selected');
  attachSectionHandles();send({type:'ready',page:document.body.dataset.page,count:site.querySelectorAll('[data-fl-edit-key]').length});
 }
 function toolbar(el){
  document.getElementById('flv7TextToolbar')?.remove();if(!el?.dataset.flEditKey||cleanPreview)return;
  const bar=document.createElement('div');bar.id='flv7TextToolbar';bar.className='flv7-text-toolbar';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Selected text actions');
  bar.innerHTML='<button type="button" data-inline-edit>Edit text ↵</button><button type="button" data-inline-reset>Reset</button>';
  const rect=el.getBoundingClientRect();bar.style.top=Math.max(4,rect.top+scrollY-44)+'px';bar.style.left=Math.max(8,Math.min(innerWidth-215,rect.left))+'px';
  document.body.append(bar);bar.querySelector('[data-inline-edit]').onclick=()=>inline(el);bar.querySelector('[data-inline-reset]').onclick=()=>send({type:'change',key:activeKey,value:original[activeKey]||''});
 }
 function dragTargets(){
  document.getElementById('flv7DragTargets')?.remove();
  const layer=document.createElement('div');layer.id='flv7DragTargets';layer.className='flv7-drag-targets';
  const title=document.createElement('strong');title.textContent='Drop to move section';layer.append(title);
  document.querySelectorAll('[data-home-section],[data-site-extra-id]').forEach(section=>{const id=section.dataset.homeSection||section.dataset.siteExtraId;if(id===dragging)return;const target=document.createElement('div');target.dataset.dropSection=id;target.textContent='↕ '+(section.querySelector('h2')?.textContent||id).slice(0,70);layer.append(target);});
  document.body.append(layer);
 }
 function attachSectionHandles(){
  if(cleanPreview)return;
  document.querySelectorAll('[data-studio-section]').forEach(section=>{
   if(section.querySelector(':scope>.flv7-section-handle'))return;
   const id=section.dataset.studioSection;const handle=document.createElement('button');handle.type='button';handle.className='flv7-section-handle';handle.textContent='⠿ '+id.replaceAll('-',' ');handle.setAttribute('aria-label','Select or drag '+id+' section');handle.dataset.canvasSection=id;handle.draggable=!['hero','brand-story'].includes(id);section.append(handle);
  });
 }
 function select(el){
  document.querySelectorAll('.flv7-selected').forEach(x=>x.classList.remove('flv7-selected'));
  if(el){el.classList.add('flv7-selected');el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});toolbar(el);}
 }
 function pick(e){
  const handle=e.target.closest('[data-canvas-section]');if(handle){activeKey='';activeSection=handle.dataset.canvasSection;select(handle.parentElement);send({type:'select',selection:activeSection.startsWith('site-')?'page-section':'section',id:activeSection});return handle.parentElement;}
  const img=e.target.closest('img');if(img){activeKey='';activeSection='';select(img);const key=img.closest('.spotlight-photo')?'spotlightImage':img.closest('.story-grid')?'aboutImage':'';const protectedAsset=!!img.closest('.brand,.hero-video,.footer-brand');send({type:'select',selection:'image',key,protected:protectedAsset});return img;}

  const node=e.target.closest('[data-fl-edit-key]');
  if(node){const repeat=activeKey===node.dataset.flEditKey&&node.classList.contains('flv7-selected');activeKey=node.dataset.flEditKey;activeSection='';select(node);send({type:'select',selection:'text',key:activeKey});if(repeat)inline(node);return node;}
  const extra=e.target.closest('[data-site-extra-id]');
  if(extra){activeKey='';activeSection=extra.dataset.siteExtraId;select(extra);send({type:'select',selection:'page-section',id:activeSection});return extra;}
  const section=e.target.closest('[data-home-section]');
  if(section){activeKey='';activeSection=section.dataset.homeSection;select(section);send({type:'select',selection:'section',id:activeSection});return section;}
  const product=e.target.closest('.catalog-card,.mini-card,.product-detail,.product-main,.product-info');
  if(product){activeKey='';activeSection='';select(product);send({type:'select',selection:'product'});return product;}
  return null;
 }
 // Capture before original storefront handlers: never navigate, submit an order or add to bag in edit preview.
 document.addEventListener('click',e=>{
  if(cleanPreview&&e.target.closest('#site')){if(e.target.closest('a,button,form'))e.preventDefault();e.stopImmediatePropagation();return;}
  if(editing&&e.target.closest('#site')){e.preventDefault();e.stopImmediatePropagation();return;}
  if(e.target.closest('#site')){e.preventDefault();e.stopImmediatePropagation();pick(e);}
 },true);
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();},true);
 document.addEventListener('dblclick',e=>{
  e.preventDefault();e.stopImmediatePropagation();
  if(cleanPreview)return;const node=e.target.closest('[data-fl-edit-key]');if(!node)return;
  activeKey=node.dataset.flEditKey;select(node);inline(node);
 },true);
 function inline(el){
  if(editing||!el||!validKeys.has(activeKey))return;
  editing=true;document.getElementById('flv7TextToolbar')?.remove();
  const start=String(content[activeKey]??original[activeKey]??'');
  const textarea=document.createElement('textarea');textarea.className='flv7-inline-text';textarea.value=start;textarea.setAttribute('aria-label','Edit '+activeKey.replaceAll('_',' '));
  const rect=el.getBoundingClientRect();
  textarea.style.position='absolute';textarea.style.zIndex='2147483646';
  const st=window.getComputedStyle(el);textarea.style.fontFamily=st.fontFamily;textarea.style.fontSize=st.fontSize;textarea.style.fontWeight=st.fontWeight;
  textarea.style.left=(rect.left+window.scrollX)+'px';textarea.style.top=(rect.top+window.scrollY)+'px';
  textarea.style.width=Math.min(document.documentElement.clientWidth-20,Math.max(180,rect.width))+'px';textarea.style.left=Math.max(10,Math.min(rect.left,innerWidth-parseFloat(textarea.style.width)-10))+'px';
  textarea.style.height=Math.max(60,rect.height+18)+'px';
  document.body.appendChild(textarea);textarea.focus();textarea.select();
  let closed=false;
  function finish(save){if(closed)return;closed=true;const value=textarea.value.slice(0,1400);textarea.remove();editing=false;
   if(save&&value!==start)send({type:'change',key:activeKey,value});else send({type:'select',selection:'text',key:activeKey});
  }
  textarea.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish(false);}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();finish(true);}});
  textarea.addEventListener('blur',()=>finish(true),{once:true});
 }
 window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==window.parent||e.data?.kind!=='flv7-fullsite')return;
  if(e.data.type==='preview-mode'){
   cleanPreview=e.data.enabled===true;document.body.classList.toggle('flv7-clean-preview',cleanPreview);document.getElementById('flv7TextToolbar')?.remove();document.querySelectorAll('.flv7-selected').forEach(el=>el.classList.remove('flv7-selected'));return;
  }
  if(e.data.type==='focus-section'&&typeof e.data.id==='string'){
   const section=document.querySelector('[data-studio-section="'+CSS.escape(e.data.id)+'"]');if(section){section.scrollIntoView({block:'center'});select(section);}return;
  }
  if(e.data.type==='refresh'){document.getElementById('flv7TextToolbar')?.remove();
   activeKey=typeof e.data.key==='string'&&validKeys.has(e.data.key)?e.data.key:activeKey;
   Object.assign(content,window.LUVE_STUDIO?.current()?.content||{});
   window.LUVE_STOREFRONT_RENDER?.();
  }
  if(e.data.type==='focus'&&validKeys.has(e.data.key)){
   activeKey=e.data.key;const node=document.querySelector('[data-fl-edit-key="'+CSS.escape(activeKey)+'"]');if(node)select(node);
  }
 });
 document.addEventListener('keydown',e=>{
  if(editing||e.target.matches('textarea,input'))return;
  if((e.ctrlKey||e.metaKey)&&['z','k'].includes(e.key.toLowerCase())){e.preventDefault();send({type:'action',action:e.key.toLowerCase()==='k'?'commands':e.shiftKey?'redo':'undo'});return;}
  if(e.key==='Enter'&&activeKey&&!cleanPreview){e.preventDefault();inline(document.querySelector('[data-fl-edit-key="'+CSS.escape(activeKey)+'"]'));}
  if(e.key==='Escape'){activeKey='';activeSection='';document.querySelectorAll('.flv7-selected').forEach(x=>x.classList.remove('flv7-selected'));document.getElementById('flv7TextToolbar')?.remove();}
 });
 document.addEventListener('dragstart',e=>{const handle=e.target.closest('[data-canvas-section]');if(!handle)return;dragging=handle.dataset.canvasSection;e.dataTransfer.setData('text/plain',dragging);e.dataTransfer.effectAllowed='move';dragTargets();});
 document.addEventListener('dragover',e=>{const section=e.target.closest('[data-drop-section],[data-home-section],[data-site-extra-id]');if(section&&dragging){e.preventDefault();document.querySelectorAll('.flv7-drop-target').forEach(el=>el.classList.remove('flv7-drop-target'));section.classList.add('flv7-drop-target');}});
 document.addEventListener('drop',e=>{const section=e.target.closest('[data-drop-section],[data-home-section],[data-site-extra-id]');if(section&&dragging){e.preventDefault();send({type:'reorder',from:dragging,to:section.dataset.dropSection||section.dataset.homeSection||section.dataset.siteExtraId});}dragging='';document.getElementById('flv7DragTargets')?.remove();document.querySelectorAll('.flv7-drop-target').forEach(el=>el.classList.remove('flv7-drop-target'));});
 document.addEventListener('dragend',()=>{dragging='';document.getElementById('flv7DragTargets')?.remove();document.querySelectorAll('.flv7-drop-target').forEach(el=>el.classList.remove('flv7-drop-target'));});
 window.addEventListener('flsite:rendered',annotate);
 document.addEventListener('DOMContentLoaded',()=>{document.body.classList.add('flv7-edit-surface');const css=document.createElement('link');css.rel='stylesheet';css.href='css/fullsite-canvas.css';document.head.appendChild(css);setTimeout(annotate,250);});
})();