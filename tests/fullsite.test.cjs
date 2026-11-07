'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../js/studio-config.js'),'utf8');
const win={};vm.runInNewContext(code,{window:win,location:{search:''}});
const Z=win.LUVE_STUDIO;
const plain=x=>JSON.parse(JSON.stringify(x));
test('backwards compatibility: V5 defaults retain brand fonts, colors and four sections',()=>{
 const d=plain(Z.normalize({}));
 assert.equal(d.appearance.fontHeading,'BubbleGum');assert.equal(d.appearance.fontBody,'Workear');
 assert.deepEqual(d.layout.sections.map(s=>s.id),['featured','categories','spotlight','journey']);
 assert.deepEqual(d.layout.navLinks,[]);assert.deepEqual(d.layout.pageSections.about,[]);
});
test('custom homepage section retains metadata across normalize',()=>{
 const raw=Z.clone(Z.DEFAULTS);raw.layout.sections.push({id:'custom-spring-001',enabled:true,type:'photo',title:'Spring memories',body:'A little spring',buttonText:'Explore',buttonUrl:'catalog.html',image:'assets/hero-poster.jpg',background:'#FBD6E6'});
 const got=plain(Z.normalize(raw).layout.sections.find(s=>s.id==='custom-spring-001'));
 assert.equal(got.title,'Spring memories');assert.equal(got.image,'assets/hero-poster.jpg');assert.equal(got.buttonText,'Explore');assert.equal(got.type,'photo');
});
test('new original page sections: sanitize, clamp and preserve order',()=>{
 const raw=Z.clone(Z.DEFAULTS);
 raw.layout.pageSections.about=[
  {id:'site-about-abc1',enabled:true,type:'cta',title:'Hello',body:'Nice things',buttonText:'See it',buttonUrl:'catalog.html',image:'assets/hero-poster.jpg',background:'#fbd6e6'},
  {id:'site-about-abc2',enabled:false,type:'html',title:'Second',body:'<script>alert(1)</script>',image:'javascript:alert(1)',buttonUrl:'javascript:alert(1)',background:'red'},
  {id:'site-about-abc1',enabled:true,type:'text',title:'Duplicate'},
  {id:'pwn',enabled:true,title:'Bad id'}];
 const list=plain(Z.normalize(raw).layout.pageSections.about);
 assert.equal(list.length,2);assert.deepEqual(list.map(x=>x.id),['site-about-abc1','site-about-abc2']);
 assert.equal(list[0].background,'#fbd6e6');assert.equal(list[1].background,'#FBD6E6');
 assert.equal(list[1].type,'text');assert.equal(list[1].image,'');assert.equal(list[1].buttonUrl,'catalog.html');
 // Content strings do not become executable HTML: editorial renderer escapes before insertion.
 assert.equal(list[1].body,'<script>alert(1)</script>');
});
test('navigation allows only known internal links, no javascript/data/external URLs',()=>{
 const raw=Z.clone(Z.DEFAULTS);
 raw.layout.navLinks=[
  {label:'Journal',href:'journal-v6.html'},
  {label:'Art',href:'page-v6.html?slug=about-us'},
  {label:'phish',href:'https://evil.example'},
  {label:'xss',href:'javascript:alert(1)'},
  {label:'dup',href:'journal-v6.html'},
  {label:'Old About',href:'about.html'}];
 const links=plain(Z.normalize(raw).layout.navLinks);
 assert.deepEqual(links,[{label:'Journal',href:'journal-v6.html'},{label:'Art',href:'page-v6.html?slug=about-us'},{label:'Old About',href:'about.html'}]);
});
test('section count cap per page, non-array input rejected',()=>{
 const raw=Z.clone(Z.DEFAULTS);raw.layout.pageSections.faq=Array.from({length:20},(_,i)=>({id:'site-custom-'+String(i).padStart(4,'0'),title:'A'+i}));raw.layout.pageSections.contact='bad';
 const got=Z.normalize(raw);assert.equal(got.layout.pageSections.faq.length,12);assert.equal(got.layout.pageSections.contact.length,0);
});
test('malformed config does not change known store layout',()=>{
 for(const v of [null,[],5,{layout:{pageSections:{about:'no'},navLinks:'no',sections:[]}}]){
  const norm=Z.normalize(v);assert.ok(Array.isArray(norm.layout.pageSections.about));assert.ok(Array.isArray(norm.layout.navLinks));}
});
