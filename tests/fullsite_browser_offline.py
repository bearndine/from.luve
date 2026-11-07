"""Offline DOM browser QA for V7 using about:blank + iframe srcdoc (no network).
The managed browser blocks all URL navigations, so mock same-origin checks are adapted only in-memory in the fixture.
No changes to the distributed product code or config.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
ROOT=Path(__file__).resolve().parents[1]
MOCK=r'''(() => {
  let bag={},db={settings:{}};
  const storage={getItem:k=>Object.hasOwn(bag,k)?bag[k]:null,setItem:(k,v)=>{bag[k]=String(v)},removeItem:k=>{delete bag[k]}};
  Object.defineProperty(window,'localStorage',{configurable:true,value:storage});window.__store=storage;
  const ADMIN='aaaa-aaaa';
  const products=[{id:'rosetest',name:'ROSE DUST',images:['assets/favicon.png'],price:75000,visible:true,category_slug:'bracelet',featured:true,in_stock:true,variants:['Standard'],sort_order:1}];
  function from(name){let filters=[];let columns='*';let api={select(x){columns=x;return api},eq(k,v){filters.push([k,v]);return api},order(){return api},limit(){return api},maybeSingle(){return Promise.resolve({data:result()[0]||null,error:null})},upsert(rows){db.settings={...db.settings,...Object.fromEntries(rows.map(x=>[x.key,x.value]))};window.__db=db;return Promise.resolve({error:null})},then(fn,rej){return Promise.resolve({data:result(),error:null}).then(fn,rej)}};
  function result(){let rows=({site_admins:[{user_id:ADMIN}],products,categories:[{slug:'bracelet',label:'Bracelets',sort_order:1}],faqs:[],settings:Object.entries(db.settings).map(([key,value])=>({key,value})),social_links:[]})[name]||[];rows=rows.filter(r=>filters.every(([k,v])=>r[k]===v));return columns==='*'?rows:rows.map(r=>Object.fromEntries(columns.split(',').map(k=>[k,r[k]])))}
  return api;}
  window.LUVE={logo:'assets/luve-logo.png',supabaseUrl:'https://mock.supabase.co',supabaseKey:'sb_publishable_example'};
  window.supabase={createClient:()=>({auth:{getSession:async()=>({data:{session:{user:{id:ADMIN}}}}),signOut:async()=>({error:null}),signInWithPassword:async()=>({error:null}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},from})};
})();'''

PUBLIC_BOOT=r'''<script>
Object.defineProperty(window,'localStorage',{configurable:true,value:window.parent.__store});
window.LUVE={brand:'from.luve',logo:'assets/luve-logo.png',supabaseUrl:'',supabaseKey:''};
window.PRODUCTS=[{id:'rosetest',name:'ROSE DUST',cat:'bracelet',price:75000,img:'assets/favicon.png',featured:true,soldOut:false,desc:'Original photo',variants:['Standard']}];
window.LUVE_READY=Promise.resolve();window.LUVE_DATA_OK=true;
const OldParams=window.URLSearchParams;window.URLSearchParams=class extends OldParams {constructor(v){super(v||'?studio_preview=1&fullsite_edit=1')}};
</script>'''

def inline(path):
 s=(ROOT/path).read_text()
 if path=='js/fullsite-preview.js':s=s.replace('},location.origin);',"},'*');")
 return '<script>'+s.replace('</script>','<\\/script>')+'</script>'

def prep_parent(page):
 html=(ROOT/'admin.html').read_text()
 html=re.sub(r'<script[^>]*src="[^"]+"[^>]*></script>','',html)
 html=re.sub(r'<link[^>]*rel="stylesheet"[^>]*>','',html)
 page.set_content(html,wait_until='domcontentloaded')
 for path in ['css/style.css','css/admin.css','css/admin-v3.css','css/studio.css','css/v6-unified-admin.css','css/fullsite-admin.css']:
  page.add_style_tag(content=(ROOT/path).read_text())
 page.add_script_tag(content=MOCK)
 for path in ['js/studio-config.js','js/admin-studio.js','js/admin.js','js/v6-entry.js']:
  s=(ROOT/path).read_text()
  if path=='js/admin-studio.js':
   # opaque origin simulation: parent and srcdoc share about:blank opaque origins
   s=s.replace('frame.contentWindow.postMessage({kind:\'flv7-fullsite\',type:\'refresh\',key:fullSelection?.key||\'\'},location.origin)',"frame.contentWindow.postMessage({kind:'flv7-fullsite',type:'refresh',key:fullSelection?.key||''},'*')")
  page.add_script_tag(content=s)


def inject_frame(page,page_name):
 s='''<!doctype html><html><head><meta charset="utf-8"><style>'''+(ROOT/'css/editorial.css').read_text()+(ROOT/'css/polish.css').read_text()+(ROOT/'css/responsive-v4.css').read_text()+(ROOT/'css/studio-storefront.css').read_text()+(ROOT/'css/fullsite-canvas.css').read_text()+'''</style></head><body data-page="'''+page_name+'''"><div id="site"></div>'''+PUBLIC_BOOT+inline('js/studio-config.js')+inline('js/editorial.js')+inline('js/fullsite-preview.js')+'''</body></html>'''
 # native iframe srcdoc is same-origin as parent if both about:blank; browser will fire DOMContentLoaded
 page.locator('#studioPreviewFrame').evaluate('(frame,html)=>{frame.removeAttribute("src");frame.srcdoc=html;}',s)

with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1512,'height':900},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append('parent:'+str(e)))
 prep_parent(page)
 page.get_by_role('heading',name='Full-site visual editor').wait_for(timeout=8000)
 print('PASS admin fullsite mode')
 inject_frame(page,'index')
 child=page.frame_locator('#studioPreviewFrame')
 child.locator('[data-fl-edit-key="hero_title"]').wait_for(timeout=8000)
 num=child.locator('[data-fl-edit-key]').count();print('editable count:',num)
 assert num>=15,num
 print('PASS rendered original homepage with editable fields')
 child.locator('[data-fl-edit-key="hero_title"]').click(force=True)
 field=page.locator('.flv7-inspector textarea[data-field="content.hero_title"]')
 field.wait_for(timeout=8000)
 print('PASS click-to-select updates inspector')
 field.fill('From Luve custom headline')
 child.locator('[data-fl-edit-key="hero_title"]').get_by_text('From Luve custom headline').wait_for(timeout=8000)
 print('PASS editing inspector immediately updates canvas')
 child.locator('[data-fl-edit-key="hero_title"]').dblclick(force=True)
 editor=child.locator('textarea.flv7-inline-text');editor.wait_for(timeout=8000)
 editor.fill('Direct canvas editing works')
 editor.press('Control+Enter')
 child.locator('[data-fl-edit-key="hero_title"]').get_by_text('Direct canvas editing works').wait_for(timeout=8000)
 print('PASS inline editing round-trip')
 # Single-product homepage does not necessarily contain an Add to Bag button.
 # page selector exercises 4 of 7 page copy maps
 for pageid,key in [('catalog','catalog_title'),('about','about_title'),('faq','faq_title'),('contact','contact_title'),('cart','cart_title'),('product','product_add')]:
  page.locator('#studioPreviewPage').select_option(pageid)
  inject_frame(page,pageid)
  child.locator(f'[data-fl-edit-key="{key}"]').wait_for(timeout=8000)
  print('PASS',pageid,'field annotation')
  if pageid=='catalog':
   child.locator('button[data-add]').first.click(force=True)
   assert page.evaluate("window.__store.getItem('fromluve:cart:v1')") is None
   print('PASS editing view blocks cart writes')
 # Add and edit a brand-new section on an original non-homepage template.
 page.locator('#studioPreviewPage').select_option('about');inject_frame(page,'about')
 page.locator('[data-studio-action="add-page-section"]').first.click()
 name=page.locator('[data-page-block-field="title"]');name.wait_for(timeout=8000)
 name.fill('Our favorite little memories')
 child.locator('[data-site-extra-id]').get_by_text('Our favorite little memories').wait_for(timeout=8000)
 print('PASS add custom section to original About page')
 child.locator('[data-site-extra-id]').click(force=True)
 page.locator('[data-page-block-field="body"]').wait_for(timeout=5000)
 page.locator('[data-page-action="duplicate"]').click()
 assert page.evaluate("JSON.parse(window.__store.getItem('fromluve:studio:draft:v1')).layout.pageSections.about.length")==2
 print('PASS duplicate custom page section')
 page.on('dialog',lambda d:d.accept())
 page.locator('[data-page-action="delete"]').click()
 assert page.evaluate("JSON.parse(window.__store.getItem('fromluve:studio:draft:v1')).layout.pageSections.about.length")==1
 print('PASS delete custom page section from draft')
 # Wire V6 Journal to original shop navigation.
 page.locator('[data-studio-tab="footer"]').first.click()
 page.locator('[data-studio-action="add-journal-link"]').click()
 page.locator('[data-nav-field="label"]').wait_for(timeout=6000)
 assert page.locator('[data-nav-field="href"]').input_value()=='journal-v6.html'
 page.locator('[data-studio-tab="visual"]').first.click()
 inject_frame(page,'about')
 child.locator('nav a[href="journal-v6.html"]').wait_for(timeout=8000)
 print('PASS V6 Journal connected to original shop header navigation')
 page.locator('#studioPublishTop').click()
 page.get_by_text('Your design has been published').wait_for(timeout=8000)
 data=page.evaluate('window.__db.settings.studio_config')
 assert json.loads(data)['content']['hero_title']=='Direct canvas editing works'
 print('PASS saved design using existing settings publish')
 # preserve custom sections with metadata in normalize
 section=page.evaluate('''() => {const s=window.LUVE_STUDIO.clone(window.LUVE_STUDIO.DEFAULTS);s.layout.sections.push({id:'custom-abcdef',enabled:true,title:'My special block',body:'Words',type:'cta',buttonText:'Read more',buttonUrl:'about.html',image:'assets/hero-poster.jpg',background:'#FBD6E6'});return window.LUVE_STUDIO.normalize(s).layout.sections.find(x=>x.id==='custom-abcdef')}''')
 assert section['title']=='My special block',section
 print('PASS custom block metadata roundtrip')
 invalid=page.evaluate('''''''''() => {const d=window.LUVE_STUDIO.clone(window.LUVE_STUDIO.DEFAULTS);d.layout.navLinks=[{label:'Danger',href:'javascript:alert(1)'},{label:'Journal',href:'journal-v6.html'}];return window.LUVE_STUDIO.normalize(d).layout.navLinks;}''''''''' )
 assert invalid==[{'label':'Journal','href':'journal-v6.html'}]
 print('PASS navigation sanitizes unsafe URL schemes')
 page.locator('#studioPreviewPage').select_option('index');inject_frame(page,'index')
 page.screenshot(path='/mnt/data/FromLuve_V7_Fullsite_Desktop_QA.png',full_page=True)
 page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(500)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 page.screenshot(path='/mnt/data/FromLuve_V7_Fullsite_Mobile_QA.png',full_page=True)
 print('PASS mobile width 390px')
 # One Studio, two editing engines: V6 pages live in an embedded Admin workspace.
 page.locator('.studio-menu [data-studio-tab="pagesv6"]').click()
 page.locator('#flv7V6Frame').wait_for(timeout=5000)
 assert page.locator('#studioPreviewFrame').is_hidden()
 print('PASS V6 Pages & Journal tab embeds existing builder in same Admin')
 page.locator('#flv7V6Frame').evaluate("(f,html)=>{f.removeAttribute('src');f.srcdoc=html;}", "<a href='admin.html'>Admin Studio</a>")
 page.frame_locator('#flv7V6Frame').get_by_text('Admin Studio').click()
 page.locator('#studioPreviewFrame').wait_for(timeout=5000)
 print('PASS V6 back-to-admin link returns to Visual Site in same dashboard')
 print('runtime errors',errors)
 assert not errors
 b.close()
