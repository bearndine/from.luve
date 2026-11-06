/* Non-invasive shortcut: only shown after the existing V5 admin shell is visible. */
(() => {
  'use strict';
  const app=document.getElementById('app');if(!app)return;
  const inject=()=>{
    const bar=app.querySelector('.top-bar');if(!bar||bar.querySelector('#fromluveV6Link'))return;
    const a=document.createElement('a');a.id='fromluveV6Link';a.href='studio-v6.html';a.className='link';a.textContent='V6 Builder (Beta)';a.setAttribute('aria-label','Open Creative Studio V6 visual website builder');
    bar.insertBefore(a,bar.querySelector('[data-a="out"]'));
  };
  const observer=new MutationObserver(inject);observer.observe(app,{childList:true,subtree:true});inject();
})();
