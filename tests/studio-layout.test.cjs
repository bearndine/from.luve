const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const win={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/studio-config.js'),'utf8'),{window:win,location:{search:''}});const Z=win.LUVE_STUDIO,plain=o=>JSON.parse(JSON.stringify(o));
test('section appearance limits device spacing, colors and identifiers',()=>{
 const d=plain(Z.normalize({layout:{sectionStyles:{'index/featured':{desktop:'spacious',mobile:'compact',background:'#fbd6e6',hideMobile:true,hideDesktop:'yes'},'index/__proto__':{background:'#FFFFFF'},'other/featured':{},'index/journey':{desktop:'999px',mobile:'invalid',background:'url(javascript:x)'}}}}));
 assert.deepEqual(d.layout.sectionStyles['index/featured'],{desktop:'spacious',mobile:'compact',background:'#FBD6E6',hideMobile:true,hideDesktop:false});assert.equal(Object.keys(d.layout.sectionStyles).length,2);assert.equal(d.layout.sectionStyles['index/journey'].background,'');assert.equal(d.layout.sectionStyles['index/journey'].desktop,'comfortable');
});
test('linked copies only reference existing built-in sections',()=>{
 const d=plain(Z.normalize({layout:{sections:[{id:'custom-good-0001',enabled:true,source:'featured'},{id:'custom-bad-0001',enabled:true,source:'custom-good-0001'}]}}));assert.equal(d.layout.sections[0].source,'featured');assert.equal(d.layout.sections[1].source,undefined);
});
test('editorial display crop stores no executable style or protected asset metadata',()=>{
 const d=plain(Z.normalize({layout:{mediaMeta:{spotlightImage:{alt:'A real photo',fit:'cover',position:'top'},aboutImage:{fit:'url(x)',position:'expression(x)'},hero:{alt:'changed'},logo:{fit:'cover'}}}}));assert.deepEqual(d.layout.mediaMeta.spotlightImage,{alt:'A real photo',fit:'cover',position:'top'});assert.equal(d.layout.mediaMeta.aboutImage.fit,'contain');assert.equal(d.layout.mediaMeta.aboutImage.position,'center');assert.equal(d.layout.mediaMeta.hero,undefined);assert.equal(d.layout.mediaMeta.logo,undefined);
});
