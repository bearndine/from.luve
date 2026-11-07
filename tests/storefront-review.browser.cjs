const {chromium}=require(process.env.LUVE_PLAYWRIGHT_MODULE||'playwright');const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.LUVE_BROWSER_EXECUTABLE});const page=await browser.newPage();
await page.route('**/*',r=>{const u=new URL(r.request().url());if(u.hostname!=='luve.test')return r.abort();const p=path.resolve(ROOT,'.'+u.pathname);const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.gif':'image/gif','.ttf':'font/ttf','.woff2':'font/woff2'};return r.fulfill(fs.existsSync(p)?{body:fs.readFileSync(p),contentType:types[path.extname(p)]||'text/plain'}:{status:404,body:''});});
let failures=[];const check=(name,ok,data)=>{console.log((ok?'PASS ':'FAIL ')+name+' '+JSON.stringify(data));if(!ok)failures.push(name)};
for(const width of [1440,393]){await page.setViewportSize({width,height:852});await page.goto('http://luve.test/index.html');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(120);
const metrics=await page.evaluate(()=>{const h=document.querySelector('.header-inner').getBoundingClientRect(),a=document.querySelector('.brand').getBoundingClientRect(),i=document.querySelector('.brand img').getBoundingClientRect();return {header:{top:h.top,bottom:h.bottom,height:h.height},anchor:{top:a.top,bottom:a.bottom},img:{height:i.height,width:i.width,top:i.top,bottom:i.bottom}}});
check(`Logo contained at ${width}`,metrics.anchor.bottom<=metrics.header.bottom+.5&&metrics.anchor.top>=metrics.header.top-.5,metrics);
if(width===393){check('Mobile logo bounded',metrics.img.width<=115,metrics.img);
await page.locator('#menuToggle').click();check('Hamburger becomes close',await page.locator('#menuToggle').getAttribute('aria-label')==='Close menu');await page.keyboard.press('Escape');}
else{await page.locator('#searchToggle').click();const shifted=await page.locator('.hero-shell').evaluate(e=>e.getBoundingClientRect().top);check('Search does not push page down',shifted<=metrics.header.bottom+1,{heroTop:shifted,headerBottom:metrics.header.bottom});}
}
await page.goto('http://luve.test/contact.html');check('Straight apostrophe in contact',await page.locator('h1').textContent()==="Let's keep in touch.",await page.locator('h1').textContent());
await browser.close();if(failures.length)process.exitCode=1;})();
