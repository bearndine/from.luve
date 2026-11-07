const test=require('node:test');const assert=require('node:assert/strict');
const B=require('../js/v6-core.js');
class Elem{
  constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.attributes={};this.style={setProperty:(k,v)=>{this.style[k]=v}};this.className='';this.classList={add:()=>{}};this.textContent='';this.href='';this.src='';this.alt='';}
  append(...els){this.children.push(...els);}
  replaceChildren(...els){this.children=[...els];}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(){}
  get innerText(){return this.textContent+this.children.map(c=>c.innerText).join('');}
  get innerTextNodes(){return this.children.flatMap(c=>[c,...c.innerTextNodes||[]]);}
}
global.document={createElement:t=>new Elem(t)};
test('renderer never interprets user text as markup and drops unsafe links',()=>{
 let d=B.makeDoc([{type:'heading',id:'inject-01',props:{text:'<img src=x onerror=alert(1)>',level:2},style:{}},{type:'button',id:'inject-02',props:{text:'Click',url:'javascript:alert(1)'},style:{}}]);
 const host=new Elem('main');B.renderDocument(d,host);assert.equal(host.innerText.includes('<img src=x onerror=alert(1)>'),true);assert.equal(host.innerTextNodes.some(x=>x.tagName==='IMG'),false);const buttons=host.innerTextNodes.filter(x=>x.tagName==='A');assert.equal(buttons.length,1);assert.equal(buttons[0].href,'catalog.html');
});
test('responsive block style uses device override',()=>{
 const d=B.template('story'),first=d.blocks[0];first.responsive.mobile={padding:6,fontSize:14};
 const host=new Elem('main');B.renderDocument(d,host,{device:'mobile'});assert.equal(host.children[0].style.padding,'6px');assert.equal(host.children[0].style.fontSize,'14px');
 B.renderDocument(d,host,{device:'desktop'});assert.notEqual(host.children[0].style.padding,'6px');
});
test('product cards link to original product detail',()=>{
 const doc=B.makeDoc([B.createBlock('products')]),host=new Elem('main');
 B.renderDocument(doc,host,{products:[{id:'123',name:'Bracelet',images:['assets/favicon.png'],price:25000,visible:true,category_slug:'bracelet'}],productsLoaded:true});
 const anchors=host.innerTextNodes.filter(x=>x.tagName==='A');assert.equal(anchors.length,1);assert.equal(anchors[0].href,'product.html?id=123');
});
test('rejects inserting a large nested subtree over max',()=>{const d=B.makeDoc(Array.from({length:99},()=>B.createBlock('text'))),group=B.createBlock('section');group.props.children=[B.createBlock('text'),B.createBlock('text')];assert.throws(()=>B.insert(d,group),/Maximum/);});
