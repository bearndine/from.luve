/* Validated Studio presentation metadata; no remote writes. */
(()=>{'use strict';
const spacing={compact:[48,32],comfortable:[80,52],spacious:[112,72]};
function apply(){
 const page=document.body.dataset.page,cfg=window.LUVE_STUDIO?.current()?.layout||{};
 const main=document.querySelector('#site main');if(!main)return;
 const hero=main.querySelector('.hero-shell');if(hero)hero.dataset.studioSection='hero';
 const story=document.querySelector('.luve-brand-story');if(story)story.dataset.studioSection='brand-story';
 main.querySelectorAll('[data-home-section]').forEach(e=>e.dataset.studioSection=e.dataset.homeSection);
 main.querySelectorAll('[data-site-extra-id]').forEach(e=>e.dataset.studioSection=e.dataset.siteExtraId);
 document.querySelectorAll('[data-studio-section]').forEach(el=>{
  const style=cfg.sectionStyles?.[page+'/'+el.dataset.studioSection];if(!style)return;
  if(style.background)el.style.background=style.background;
  el.style.setProperty('--studio-pad-desktop',(spacing[style.desktop]||spacing.comfortable)[0]+'px');
  el.style.setProperty('--studio-pad-mobile',(spacing[style.mobile]||spacing.comfortable)[1]+'px');
  el.classList.add('studio-spacing-override');el.classList.toggle('studio-hide-desktop',style.hideDesktop);el.classList.toggle('studio-hide-mobile',style.hideMobile);
 });
 for(const [selector,id] of [['.spotlight-photo img','spotlightImage'],['.story-grid>img','aboutImage']]){
  const el=document.querySelector(selector),meta=cfg.mediaMeta?.[id];if(!el||!meta)continue;
  if(meta.alt)el.alt=meta.alt;el.style.objectFit=meta.fit;el.style.objectPosition=meta.position;
 }
}
window.LUVE_SURFACE={apply};
})();
