/* Shared public brand statement. No data writes or external requests. */
(()=>{'use strict';
const defaults={"brand_story_title": "A LITTLE WORLD FULL OF COLOR", "brand_story_paragraph1": "Luve was created with the belief that happiness doesn't always come from big things. Sometimes, it's found in a little accessory, a kind reminder, or a moment of being gentle with yourself.", "brand_story_paragraph2": "Through our cute and colorful keychains, bracelets, and stickers, we aim to make mental health awareness feel more approachable and bring messages of self love, comfort, and positivity into everyday life."};
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(get=(key,fallback)=>fallback){
 return `<section class="luve-brand-story" aria-labelledby="luve-brand-story-title" lang="en"><div class="luve-story-inner"><div class="luve-story-flower" aria-hidden="true"><svg viewBox="0 0 80 80" fill="none"><path d="M40 26C13-9 0 37 26 40 0 66 39 88 40 54c27 35 41-11 14-14C80 14 41-8 40 26Z" fill="currentColor"/><circle cx="40" cy="40" r="8" fill="var(--yellow,#FFE9A8)"/></svg></div><h2 id="luve-brand-story-title">${escape(get('brand_story_title',defaults.brand_story_title))}</h2><div class="luve-story-copy"><p>${escape(get('brand_story_paragraph1',defaults.brand_story_paragraph1))}</p><p>${escape(get('brand_story_paragraph2',defaults.brand_story_paragraph2))}</p></div><div class="luve-story-colors" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div></section>`;
}
window.LUVE_BRAND_STORY={defaults,render};
document.addEventListener('DOMContentLoaded',()=>{
 if(!document.body.classList.contains('v6-public'))return;
 const footer=document.querySelector('.v6-site-foot');
 if(footer&&!document.querySelector('.luve-brand-story'))footer.insertAdjacentHTML('beforebegin',render());
});
})();
