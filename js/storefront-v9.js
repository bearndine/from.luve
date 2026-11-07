/* Progressive public UI: content is always visible if motion is unavailable. */
(()=>{'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let observer;let previousCount=null;
const animations=new Set();
function animate(el,frames,options){
 if(reduce.matches||!el.animate)return;
 const animation=el.animate(frames,options);animations.add(animation);
 animation.finished.catch(()=>{}).finally(()=>animations.delete(animation));
}
function setup(){
 observer?.disconnect();
 if(!reduce.matches&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   observer.unobserve(entry.target);
   animate(entry.target,[{opacity:.45,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'cubic-bezier(.2,.7,.2,1)'});
  }),{threshold:.08});
  document.querySelectorAll('#site .section-head,#site .featured-story-grid,#site .category-showcase,#site .spotlight,#site .step-rail,#site .luve-story-inner').forEach(el=>observer.observe(el));
 }
 const badge=document.getElementById('bagCounter');
 const update=()=>{
  const count=Number(badge?.textContent||0);
  if(previousCount!==null&&count>previousCount)animate(document.querySelector('.bag-btn'),[{transform:'scale(1)'},{transform:'scale(1.16) rotate(-8deg)',offset:.45},{transform:'scale(1)'}],{duration:380,easing:'ease-out'});
  previousCount=count;
 };
 window.__luveBagObserver?.disconnect();
 if(badge){update();window.__luveBagObserver=new MutationObserver(update);window.__luveBagObserver.observe(badge,{childList:true,subtree:true,characterData:true});}
}
function closeMenu(){
 const menu=document.getElementById('topNav'),button=document.getElementById('menuToggle');
 menu?.classList.remove('open');button?.setAttribute('aria-expanded','false');
}
document.addEventListener('click',e=>{
 const insideHeader=!!e.target.closest('.header'),clickedSearch=!!e.target.closest('#searchToggle'),clickedMenu=!!e.target.closest('#menuToggle');
 if(!insideHeader){closeMenu();document.getElementById('singleSearch')?.classList.remove('open');document.getElementById('searchToggle')?.setAttribute('aria-expanded','false');}
 if(clickedSearch)closeMenu();
 if(clickedMenu){document.getElementById('singleSearch')?.classList.remove('open');document.getElementById('searchToggle')?.setAttribute('aria-expanded','false');}
 const menu=document.getElementById('topNav'),button=document.getElementById('menuToggle');
 if(button){const open=menu?.classList.contains('open');button.setAttribute('aria-label',open?'Close menu':'Open menu');button.innerHTML=open?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';}
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const menu=document.getElementById('topNav'),search=document.getElementById('singleSearch');
 const focus=search?.classList.contains('open')?'searchToggle':menu?.classList.contains('open')?'menuToggle':null;
 for(const [panel,toggle] of [[menu,'menuToggle'],[search,'searchToggle']]){panel?.classList.remove('open');document.getElementById(toggle)?.setAttribute('aria-expanded','false');}
 const menuButton=document.getElementById('menuToggle');if(menuButton){menuButton.setAttribute('aria-label','Open menu');menuButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';}
 if(focus)document.getElementById(focus)?.focus();
});
reduce.addEventListener('change',()=>{animations.forEach(a=>a.cancel());setup();});
window.addEventListener('flsite:rendered',setup);
})();
