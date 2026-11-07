/* From.Luve Visual Builder V6 — schema, validation and safe DOM renderer.
   Shared by admin and public pages. No arbitrary HTML, scripts or CSS injection. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LUVE_V6 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const TYPES = ['section','columns','heading','text','button','image','products','quote','divider','spacer'];
  const CONTAINERS = ['section','columns'];
  const KINDS = ['page','post','header','footer'];
  const LIMITS = Object.freeze({depth:5,blocks:100,children:40,text:5000,documentBytes:240000});
  const COLORS = /^#[0-9a-f]{6}$/i;
  const UUID = /^[a-f0-9-]{36}$/i;
  const text = (v, n=LIMITS.text) => typeof v === 'string' ? v.slice(0,n) : '';
  const num = (v,low,high,fallback) => typeof v==='number' && Number.isFinite(v) ? Math.min(high,Math.max(low,v)) : fallback;
  const choice = (v,options,fallback) => options.includes(v) ? v : fallback;
  const color = (v,def) => typeof v==='string'&&COLORS.test(v) ? v : def;
  const deep = (v) => JSON.parse(JSON.stringify(v));
  const id = () => typeof crypto!=='undefined' && typeof crypto.randomUUID==='function' ? crypto.randomUUID() : 'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,12);
  const slug = v => text(v,80).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,72);
  function safeUrl(v, fallback = '') {
    const s=text(v,1500).trim();
    if(!s||s.startsWith('//')||/[\u0000-\u001f\\]/.test(s)||/\s/.test(s)) return fallback;
    if (/^https:\/\/[^\s]+$/i.test(s)) { try { const u=new URL(s); return u.username||u.password?'':u.href; } catch {return fallback;} }
    if (/^(?:mailto:[a-z0-9._%+\-]+@[a-z0-9.\-]+|tel:\+?[0-9\-]{6,20})$/i.test(s)) return s;
    if (/^(?:#[a-z0-9_-]+|\/(?!\/)[a-z0-9_/#?&=%+.-]*|(?:\.\/?|\.\.\/)?[a-z0-9_./?&=%+#-]+)$/i.test(s) && !s.includes('..')) return s;
    return fallback;
  }
  const defaults = {
    section:{name:'Section', background:'#fff3f9', children:[]},
    columns:{name:'Columns', columns:2, gap:20, children:[]},
    heading:{text:'Your lovely heading', level:2},
    text:{text:'Tell your story here. Double click or select this block to edit.'},
    button:{text:'Explore collection',url:'catalog.html'},
    image:{src:'assets/hero-poster.jpg',alt:'From.Luve collection',fit:'cover'},
    products:{title:'Shop our favorites',category:'',count:4},
    quote:{text:'Little things, big feelings.',attribution:'From.Luve'},
    divider:{},spacer:{height:36}
  };
  function createBlock(type){type=choice(type,TYPES,'text');return {id:id(),type,props:deep(defaults[type]),style:{}};}
  function normalizeStyle(raw){const r=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};return {
    bg:color(r.bg,'#ffffff'),ink:color(r.ink,'#4a2b45'),
    align:choice(r.align,['left','center','right'],'left'),
    padding:num(r.padding,0,100,16),margin:num(r.margin,0,90,0),radius:num(r.radius,0,70,16),
    fontSize:num(r.fontSize,11,78,18),width:num(r.width,25,100,100),
    shadow:choice(r.shadow,['none','soft','medium'],'none'),font:choice(r.font,['inherit','Workear','BubbleGum','System'],'inherit')
  };}
  function normalizeOverrides(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))return {};
    const next={};
    if(raw.bg!==undefined)next.bg=color(raw.bg,'#ffffff');
    if(raw.ink!==undefined)next.ink=color(raw.ink,'#4a2b45');
    if(raw.align!==undefined)next.align=choice(raw.align,['left','center','right'],'left');
    for(const [key,low,high] of [['padding',0,100],['margin',0,90],['radius',0,70],['fontSize',11,78],['width',25,100]]){if(raw[key]!==undefined)next[key]=num(raw[key],low,high,low);}
    if(raw.shadow!==undefined)next.shadow=choice(raw.shadow,['none','soft','medium'],'none');
    if(raw.font!==undefined)next.font=choice(raw.font,['inherit','Workear','BubbleGum','System'],'inherit');
    return next;
  }
  function normalizeBlock(raw,depth,seen,counter){
    if(!raw||typeof raw!=='object'||!TYPES.includes(raw.type))return null;
    if(counter.total>=LIMITS.blocks)return null;
    ++counter.total;
    let uid=typeof raw.id==='string'&&/^[a-z0-9-]{4,80}$/i.test(raw.id)?raw.id:id();
    if(seen.has(uid))uid=id();seen.add(uid);
    const type=raw.type, p=raw.props&&typeof raw.props==='object'?raw.props:{}, b={id:uid,type,props:{},style:normalizeStyle(raw.style),responsive:{tablet:normalizeOverrides(raw.responsive?.tablet),mobile:normalizeOverrides(raw.responsive?.mobile)}};
    if(type==='section'){b.props.name=text(p.name,64)||'Section';b.props.background=color(p.background,'#fff3f9');}
    if(type==='columns'){b.props.name=text(p.name,64)||'Columns';b.props.columns=num(p.columns,2,4,2);b.props.gap=num(p.gap,0,64,20);}
    if(type==='heading'){b.props.text=text(p.text,400);b.props.level=num(p.level,1,4,2);}
    if(type==='text'){b.props.text=text(p.text,5000);}
    if(type==='button'){b.props.text=text(p.text,120);b.props.url=safeUrl(p.url,'catalog.html');}
    if(type==='image'){b.props.src=safeUrl(p.src,'assets/hero-poster.jpg');b.props.alt=text(p.alt,180);b.props.fit=choice(p.fit,['contain','cover'],'cover');}
    if(type==='products'){b.props.title=text(p.title,150);b.props.category=text(p.category,64).replace(/[^a-z0-9-]/gi,'');b.props.count=num(p.count,1,12,4);}
    if(type==='quote'){b.props.text=text(p.text,1000);b.props.attribution=text(p.attribution,120);}
    if(type==='spacer'){b.props.height=num(p.height,8,240,36);}
    if(CONTAINERS.includes(type)){
      b.props.children=depth>=LIMITS.depth-1?[]:(Array.isArray(p.children)?p.children:[]).slice(0,LIMITS.children).map(x=>normalizeBlock(x,depth+1,seen,counter)).filter(Boolean);
    }
    return b;
  }
  function normalizeDocument(raw){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)) throw Error('Document must be an object.');
    if(raw.schema!==1)throw Error('Unsupported document schema; expected version 1.');
    const theme=raw.theme&&typeof raw.theme==='object'?raw.theme:{};
    const seo=raw.seo&&typeof raw.seo==='object'?raw.seo:{};
    const counter={total:0}, seen=new Set();
    const doc={schema:1,theme:{background:color(theme.background,'#fffafd'),ink:color(theme.ink,'#4a2b45'),accent:color(theme.accent,'#e77abb'),fontBody:choice(theme.fontBody,['Workear','BubbleGum','System'],'Workear'),fontHeading:choice(theme.fontHeading,['Workear','BubbleGum','System'],'BubbleGum'),maxWidth:num(theme.maxWidth,720,1440,1100)},seo:{description:text(seo.description,300),noindex:seo.noindex===true},blocks:(Array.isArray(raw.blocks)?raw.blocks:[]).slice(0,LIMITS.blocks).map(x=>normalizeBlock(x,0,seen,counter)).filter(Boolean)};
    if (JSON.stringify(doc).length>LIMITS.documentBytes)throw Error('Document too large for safe publishing.');
    return doc;
  }
  const makeDoc = (blocks=[]) => normalizeDocument({schema:1,blocks});
  function visit(nodes,fn,parent=null){for(const node of nodes){if(fn(node,parent)===false)return false;if(CONTAINERS.includes(node.type)&&visit(node.props.children,fn,node)===false)return false;}return true;}
  function find(doc,uid){let result=null;visit(doc.blocks,(node,parent)=>{if(node.id===uid){result={node,parent,list:parent?parent.props.children:doc.blocks};return false;}});return result;}
  function countBlocks(doc){let n=0;visit(doc.blocks,()=>{n++;});return n;}
  function remove(doc,uid){const at=find(doc,uid);if(!at)return null;const i=at.list.findIndex(x=>x.id===uid);return at.list.splice(i,1)[0]||null;}
  function insert(doc,node,parentId=null,index){
    const subtreeCount=(n)=>1+(CONTAINERS.includes(n.type)?(n.props?.children||[]).reduce((v,c)=>v+subtreeCount(c),0):0);
    if(countBlocks(doc)+subtreeCount(node)>LIMITS.blocks)throw Error('Maximum of 100 blocks per page.');
    const d=normalizeBlock(node,0,new Set(),{total:0});if(!d)throw Error('Invalid block.');
    if(find(doc,d.id))throw Error('Duplicate block ID.');
    const parent=parentId?find(doc,parentId):null;
    if(parentId&&(!parent||!CONTAINERS.includes(parent.node.type)))throw Error('Choose a container to insert inside.');
    const list=parent?parent.node.props.children:doc.blocks;
    if(list.length>=LIMITS.children)throw Error('Container is full.');
    const depth=parent?getDepth(doc,parentId)+1:0;
    if(depth+height(d)>LIMITS.depth)throw Error('Maximum nesting depth reached.');
    list.splice(index===undefined?list.length:Math.min(list.length,Math.max(0,index)),0,d);return d;
  }
  function getDepth(doc,uid){let out=0;function walk(nodes,d){for(const b of nodes){if(b.id===uid){out=d;return true;}if(CONTAINERS.includes(b.type)&&walk(b.props.children,d+1))return true;}return false;}walk(doc.blocks,0);return out;}
  function height(node){return CONTAINERS.includes(node.type)?1+Math.max(0,...node.props.children.map(height)):1;}
  function move(doc,uid,targetId,mode='before'){
    const source=find(doc,uid), dest=find(doc,targetId);
    if(!source||!dest||uid===targetId)return false;
    let ancestor=false;visit([source.node],n=>{if(n.id===targetId)ancestor=true;});if(ancestor)return false;
    const parentId=mode==='inside'?targetId:dest.parent?.id||null;
    if(mode==='inside'&&!CONTAINERS.includes(dest.node.type))return false;
    const wantedDepth=parentId?getDepth(doc,parentId)+1:0;
    if(wantedDepth+height(source.node)>LIMITS.depth)return false;
    const item=remove(doc,uid), target=find(doc,targetId),list=mode==='inside'?target.node.props.children:target.list;
    if(list.length>=LIMITS.children){insert(doc,item,source.parent?.id);return false;}
    let pos=mode==='inside'?list.length:list.indexOf(target.node)+(mode==='after'?1:0);
    list.splice(pos,0,item);return true;
  }
  function duplicate(doc,uid){const at=find(doc,uid);if(!at)return null;const copy=deep(at.node);const reset=n=>{n.id=id();if(CONTAINERS.includes(n.type))n.props.children.forEach(reset);};reset(copy);return insert(doc,copy,at.parent?.id,at.list.indexOf(at.node)+1);}
  function template(kind){
    let bs;
    if(kind==='post')bs=[createBlock('heading'),createBlock('image'),createBlock('text')];
    else if(kind==='header')bs=[createBlock('heading'),createBlock('button')];
    else if(kind==='footer')bs=[createBlock('divider'),createBlock('text')];
    else if(kind==='landing')bs=[createBlock('section'),createBlock('products')];
    else if(kind==='collection')bs=[createBlock('heading'),createBlock('text'),createBlock('products')];
    else if(kind==='story')bs=[createBlock('heading'),createBlock('image'),createBlock('quote'),createBlock('text')];
    else bs=[];
    if(kind==='landing'){bs[0].props.children=[createBlock('heading'),createBlock('text'),createBlock('button')];}
    return makeDoc(bs);
  }
  function validatePage(p){const kind=choice(p.kind,KINDS,'page');const s=slug(p.slug),title=text(p.title,120).trim();if(!s||s.length<2)throw Error('URL slug must have at least two characters.');if(!title)throw Error('Title is required.');if(kind==='header'&&s!=='site-header')throw Error('Header slug must be site-header.');if(kind==='footer'&&s!=='site-footer')throw Error('Footer slug must be site-footer.');if((kind==='page'||kind==='post')&&['site-header','site-footer'].includes(s))throw Error('Reserved slug.');return {title,slug:s,kind,document:normalizeDocument(p.document)};}
  function nodeElement(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;}
  function renderBlock(b,ctx={}){
    const el=nodeElement('div','v6-node v6-'+b.type);el.dataset.blockId=b.id;
    const device=ctx.device||'desktop';const st={...b.style,...(device!=='desktop'?b.responsive?.[device]:{})};const style=el.style;
    style.color=st.ink;if(st.font!=='inherit')style.setProperty('--v6-node-font',({Workear:'Workear, system-ui, sans-serif',BubbleGum:'BubbleGum, system-ui, sans-serif',System:'system-ui, sans-serif'}[st.font]));style.textAlign=st.align;style.padding=st.padding+'px';style.marginBottom=st.margin+'px';style.borderRadius=st.radius+'px';style.fontSize=st.fontSize+'px';style.width=st.width+'%';style.maxWidth='100%';style.backgroundColor=b.type==='section'?b.props.background:st.bg;
    if(st.shadow==='soft')style.boxShadow='0 7px 24px #4a2b4517';if(st.shadow==='medium')style.boxShadow='0 12px 35px #4a2b4530';
    const p=b.props;
    if(b.type==='heading')el.append(nodeElement('h'+p.level,'v6-head',p.text));
    else if(b.type==='text')el.append(nodeElement('p','v6-copy',p.text));
    else if(b.type==='quote'){const q=nodeElement('blockquote','v6-quote',p.text);q.append(nodeElement('cite','',p.attribution));el.append(q);}
    else if(b.type==='button'){const a=nodeElement('a','v6-button',p.text);a.href=safeUrl(p.url,'#');if(/^https:\/\//.test(a.href)){a.rel='noopener noreferrer';}el.append(a);}
    else if(b.type==='image'){const img=nodeElement('img','v6-picture');img.src=safeUrl(p.src,'assets/hero-poster.jpg');img.alt=p.alt;img.loading='lazy';img.style.objectFit=p.fit;el.append(img);}
    else if(b.type==='divider')el.append(nodeElement('hr','v6-divider'));
    else if(b.type==='spacer')el.style.minHeight=p.height+'px';
    else if(b.type==='products'){
      el.append(nodeElement('h3','v6-product-title',p.title));const grid=nodeElement('div','v6-product-grid');
      const products=(ctx.products||[]).filter(x=>x&&x.visible!==false&&(!p.category||x.category_slug===p.category)).slice(0,p.count);
      if(!products.length)grid.append(nodeElement('p','v6-muted',ctx.productsLoaded?'No matching products.':'Product preview will appear when connected.'));
      products.forEach(item=>{const card=nodeElement('a','v6-product');card.href='product.html?id='+encodeURIComponent(item.id);const img=nodeElement('img');img.loading='lazy';img.src=safeUrl(Array.isArray(item.images)?item.images[0]:'','assets/favicon.png');img.alt=text(item.name,150);card.append(img,nodeElement('strong','',text(item.name,150)));if(item.price!=null)card.append(nodeElement('span','',new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(item.price)));grid.append(card);});el.append(grid);
    } else if(CONTAINERS.includes(b.type)){
      const children=nodeElement('div',b.type==='columns'?'v6-cols':'v6-children');if(b.type==='columns'){children.style.setProperty('--v6-columns',String(device==='mobile'?1:p.columns));children.style.gap=p.gap+'px';}p.children.forEach(x=>children.append(renderBlock(x,ctx)));el.append(children);
      if(ctx.editable&&!p.children.length)el.append(nodeElement('div','v6-empty-slot','Empty container • select it and Add inside'));
    }
    if(ctx.editable){el.classList.add('v6-editable');if(ctx.selected===b.id)el.classList.add('is-selected');el.tabIndex=0;el.setAttribute('aria-label','Edit '+b.type);el.addEventListener('click',ev=>{if(ev.target.closest('a'))ev.preventDefault();ev.stopPropagation();ctx.select?.(b.id);});if(['heading','text','quote'].includes(b.type)&&ctx.inlineEdit)el.addEventListener('dblclick',ev=>{ev.preventDefault();ev.stopPropagation();ctx.inlineEdit(b.id,el);});}
    return el;
  }
  function renderDocument(doc,host,ctx={}){
    const d=normalizeDocument(doc);host.replaceChildren();host.classList.add('v6-document');host.style.background=d.theme.background;host.style.color=d.theme.ink;host.style.setProperty('--v6-accent',d.theme.accent);const fonts={Workear:'Workear, system-ui, sans-serif',BubbleGum:'BubbleGum, system-ui, sans-serif',System:'system-ui, sans-serif'};host.style.setProperty('--v6-body-font',fonts[d.theme.fontBody]);host.style.setProperty('--v6-heading-font',fonts[d.theme.fontHeading]);host.style.setProperty('--v6-max-width',d.theme.maxWidth+'px');d.blocks.forEach(b=>host.append(renderBlock(b,ctx)));return d;
  }
  return {TYPES,CONTAINERS,KINDS,LIMITS,createBlock,normalizeDocument,normalizeBlock,normalizeStyle,normalizeOverrides,makeDoc,template,safeUrl,slug,deep,find,visit,countBlocks,insert,remove,move,duplicate,validatePage,renderBlock,renderDocument};
});
