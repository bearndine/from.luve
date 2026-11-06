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
 let activeKey='', editing=false, activeSection='';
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
  send({type:'ready',page:document.body.dataset.page,count:site.querySelectorAll('[data-fl-edit-key]').length});
 }
 function select(el){
  document.querySelectorAll('.flv7-selected').forEach(x=>x.classList.remove('flv7-selected'));
  if(el){el.classList.add('flv7-selected');el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}
 }
 function pick(e){
  const node=e.target.closest('[data-fl-edit-key]');
  if(node){activeKey=node.dataset.flEditKey;activeSection='';select(node);send({type:'select',selection:'text',key:activeKey});return node;}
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
  if(editing&&e.target.closest('#site')){e.preventDefault();e.stopImmediatePropagation();return;}
  if(e.target.closest('#site')){e.preventDefault();e.stopImmediatePropagation();pick(e);}
 },true);
 document.addEventListener('submit',e=>{e.preventDefault();e.stopImmediatePropagation();},true);
 document.addEventListener('dblclick',e=>{
  e.preventDefault();e.stopImmediatePropagation();
  const node=e.target.closest('[data-fl-edit-key]');if(!node)return;
  activeKey=node.dataset.flEditKey;select(node);inline(node);
 },true);
 function inline(el){
  if(editing||!el||!validKeys.has(activeKey))return;
  editing=true;
  const start=String(content[activeKey]??original[activeKey]??'');
  const textarea=document.createElement('textarea');textarea.className='flv7-inline-text';textarea.value=start;textarea.setAttribute('aria-label','Edit '+activeKey.replaceAll('_',' '));
  const rect=el.getBoundingClientRect();
  textarea.style.position='absolute';textarea.style.zIndex='2147483646';
  const st=window.getComputedStyle(el);textarea.style.fontFamily=st.fontFamily;textarea.style.fontSize=st.fontSize;textarea.style.fontWeight=st.fontWeight;
  textarea.style.left=(rect.left+window.scrollX)+'px';textarea.style.top=(rect.top+window.scrollY)+'px';
  textarea.style.width=Math.max(180,Math.min(document.documentElement.clientWidth-rect.left-10,rect.width))+'px';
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
  if(e.data.type==='refresh'){
   activeKey=typeof e.data.key==='string'&&validKeys.has(e.data.key)?e.data.key:activeKey;
   Object.assign(content,window.LUVE_STUDIO?.current()?.content||{});
   window.LUVE_STOREFRONT_RENDER?.();
  }
  if(e.data.type==='focus'&&validKeys.has(e.data.key)){
   activeKey=e.data.key;const node=document.querySelector('[data-fl-edit-key="'+CSS.escape(activeKey)+'"]');if(node)select(node);
  }
 });
 window.addEventListener('flsite:rendered',annotate);
 document.addEventListener('DOMContentLoaded',()=>{document.body.classList.add('flv7-edit-surface');const css=document.createElement('link');css.rel='stylesheet';css.href='css/fullsite-canvas.css';document.head.appendChild(css);setTimeout(annotate,250);});
})();