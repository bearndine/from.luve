/* From.Luve V6 published pages. Reads ONLY the sanitized public view.
   No secret key, no draft rendering, no arbitrary HTML injection. */
(async function(){'use strict';
const B=window.LUVE_V6,C=window.LUVE;
const main=document.getElementById('v6page'),journal=document.getElementById('v6journal');
function show(el,title,body){if(!el)return;el.replaceChildren();const h=document.createElement('h1'),p=document.createElement('p');h.textContent=title;p.textContent=body;el.append(h,p);}
try{
 if(!B||!C?.supabaseUrl||!C?.supabaseKey||!window.supabase)throw Error('Public data connection is not configured.');
 const sb=window.supabase.createClient(C.supabaseUrl,C.supabaseKey);
 const productsPromise=sb.from('products').select('id,name,images,price,category_slug').eq('visible',true).order('sort_order').limit(60);
 if(main){
  let slug=new URLSearchParams(location.search).get('slug');
  if(!slug){const path=location.pathname.match(/^\/(?:p|journal)\/([a-z0-9-]+)\/?$/i);if(path)slug=path[1];}
  if(!slug||B.slug(slug)!==slug)throw Error('No valid page URL was supplied.');
  const {data,error}=await sb.from('studio_v6_public_pages').select('id,kind,title,slug,document,published_at').eq('slug',slug).maybeSingle();
  if(error)throw error;
  if(!data||!['page','post'].includes(data.kind)){show(main,'Page not found','This page is not published or the link has changed.');return;}
  const [{data:shared,error:sharedError}, {data:products,error:productError}]=await Promise.all([
   sb.from('studio_v6_public_pages').select('kind,slug,document').in('slug',['site-header','site-footer']),productsPromise
  ]);
  if(sharedError)console.warn('Shared V6 templates unavailable:',sharedError.message);
  const opts={products:products||[],productsLoaded:!productError,device:window.innerWidth<=600?'mobile':window.innerWidth<=1000?'tablet':'desktop'};
  const doc=B.normalizeDocument(data.document);
   document.title=data.title+' | From.Luve';
  const seoDescription=doc.seo.description||'Explore this From.Luve story or page.';
  let meta=document.querySelector('meta[name="description"]');if(meta)meta.content=seoDescription;
  const canonical=document.querySelector('link[rel="canonical"]')||document.head.appendChild(Object.assign(document.createElement('link'),{rel:'canonical'}));
  canonical.href='https://www.fromluveaccessories.com/page-v6.html?slug='+encodeURIComponent(data.slug);
  let robots=document.querySelector('meta[name="robots"]');
  if(doc.seo.noindex){if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots);}robots.content='noindex,nofollow';}
  else if(robots)robots.remove();
  const setProp=(name,value)=>{let el=document.querySelector('meta[property="'+name+'"]');if(!el){el=document.createElement('meta');el.setAttribute('property',name);document.head.append(el);}el.content=value;};
  setProp('og:title',document.title);setProp('og:description',seoDescription);setProp('og:url',canonical.href);
  B.renderDocument(doc,main,opts);
  (shared||[]).forEach(item=>{try{const d=B.normalizeDocument(item.document),host=document.getElementById(item.kind==='header'?'v6header':'v6footer');if(host){host.className='v6-public-content';B.renderDocument(d,host,opts);}}catch(e){console.warn('Invalid shared template:',e);}});
 }else if(journal){
  const {data,error}=await sb.from('studio_v6_public_pages').select('id,kind,title,slug,document,published_at').eq('kind','post').order('published_at',{ascending:false}).limit(50);
  if(error)throw error;
  journal.replaceChildren();if(!data?.length){show(journal,'No stories yet','Check back soon for new journal posts.');return;}
  data.forEach(row=>{
   const a=document.createElement('a');a.className='v6-journal-article';a.href='page-v6.html?slug='+encodeURIComponent(row.slug);
   const time=document.createElement('small');time.textContent=row.published_at?new Date(row.published_at).toLocaleDateString('id-ID',{year:'numeric',month:'long',day:'numeric'}):'From.Luve Journal';
   const h=document.createElement('h2');h.textContent=row.title;
   const excerpt=document.createElement('p');try{const d=B.normalizeDocument(row.document);excerpt.textContent=d.seo.description||'Read this little story from From.Luve.';}catch{excerpt.textContent='Explore this story.';}
   a.append(time,h,excerpt);journal.append(a);
  });
 }
}catch(error){console.error('V6 public page:',error);show(main||journal,'Could not load this page','Please try again later. The main From.Luve shop is still available.');}
})();

