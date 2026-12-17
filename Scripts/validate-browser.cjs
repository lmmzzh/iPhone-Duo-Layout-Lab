#!/usr/bin/env node
// Optional browser checks. Supply playwright-core via the local Node installation.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..');
const url=pathToFileURL(path.join(root,'docs/index.html')).href;
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'duo-reader-'));
const desktop={width:1366,height:860};
const log=[],traffic=[],faults=[];
const config={headless:true,args:['--disable-background-networking','--disable-extensions']};
if(process.env.BROWSER_BIN)config.executablePath=process.env.BROWSER_BIN;

(async()=>{
 const browser=await chromium.launch(config);
 try {
 const ctx=await browser.newContext({viewport:desktop,offline:true,acceptDownloads:true});
 const p=await ctx.newPage();
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>log.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))traffic.push(new URL(r.url()).host)});
 p.on('console',m=>{if(m.type()==='error')log.push(m.text().slice(0,150));});
 const click=s=>p.locator(s).first().click();
 const action=a=>click('[data-act="'+a+'"]');
 const orbit=a=>click('[data-orbit="'+a+'"]');
 const pose=a=>click('[data-tools="orbit"] [data-pose="'+a+'"]');
 const close=async()=>{await p.keyboard.press('Escape');await p.waitForSelector('dialog[open]',{state:'hidden'});};
 async function visit(n) {
   const hash='#ch'+String(n).padStart(2,'0');
   await p.evaluate(h=>{location.hash=h},hash);
   await p.waitForSelector(hash+' article');
 }
 const check=async(key)=>{
   const bad=await p.evaluate(()=>{
     const root=document.documentElement, issues=[];
     if(root.scrollWidth>root.clientWidth+1)issues.push('viewport '+root.scrollWidth+' > '+root.clientWidth);
     for(const item of document.querySelectorAll('#mast,.sheet,article,.controls,#drawing,.case-list,.range,.chapter-line,.seg,.next,#lab-panel,#code-panel,.hero-copy,.hero .row,.orbit-nav,.o-actions,.orbit-head')){
       if(item.clientWidth>0 && item.scrollWidth>item.clientWidth+3)issues.push((item.className||item.id)+' '+item.scrollWidth+' > '+item.clientWidth);
     }
     return issues;
   });
   if(bad.length)faults.push([key,bad]);
 };
 await p.goto(url);
 await p.waitForSelector('#ch00');
 assert.equal(await p.locator('#toc a').count(),15);
 const checkCredits=async ()=>{
   assert.equal(await p.locator('article>footer .rights pre').textContent(),fs.readFileSync(path.join(root,'LICENSE'),'utf8'));
   assert.equal(await p.locator('article>footer .rights a').last().getAttribute('href'),'https://creativecommons.org/licenses/by/4.0/');
   assert.equal(await p.locator('article>footer .rights a').first().getAttribute('href'),'https://github.com/lmmzzh/iPhone-Duo-Layout-Lab');
 };
 await checkCredits();
 assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.hero'),'::before').backgroundImage.includes('blob:')),true);
 assert.equal(await p.evaluate(()=>document.querySelector('.design-study img').naturalWidth),1024);
 await click('.hero [data-act="orbit"]');
 await orbit('select-1'); await orbit('plan'); await pose('landscape');
 assert.match(await p.innerText('#orbit .object-name'),/Lyra Drift/);
 await orbit('detail'); await orbit('back'); await orbit('tab-2');
 assert.match(await p.innerText('#orbit'),/Lyra Drift/);
 await orbit('saved-1'); await orbit('tab-1');
 await p.locator('#map-zoom').fill('2.5');
 await p.locator('.orbit-sky').press('ArrowRight');
 const prev=await p.innerText('#map-status');
 await pose('closed');
 assert.equal(await p.innerText('#map-status'),prev);
 await orbit('fit');assert.match(await p.innerText('#map-status'),/1.00×/);
 await orbit('tab-3');await orbit('place');
 await p.fill('#location-search','Cedar');await orbit('site-1');await orbit('cancel');
 assert.match(await p.innerText('#orbit'),/Cedar Ridge/);
 await orbit('place');await orbit('site-1');await orbit('done');assert.match(await p.innerText('#orbit'),/Cedar Lake/);
 await p.check('[data-orbit-toggle="large"]');await p.check('[data-orbit-toggle="light"]');
 await orbit('intro');await click('.o-actions button');await check('large intro');
 await close();
 await click('.design-study [data-act="enlarge"]');await p.waitForSelector('.full-art');await close();
 await p.fill('#mast input','UIKeyboardLayoutGuide');assert.equal(await p.locator('#toc a[href="#ch10"]').count(),1);
 await p.keyboard.press('Escape');
 await p.fill('#mast input','折痕');assert.ok(await p.locator('#toc a').count()>0);await p.keyboard.press('Escape');
 await visit(2);await action('swap');assert.match(await p.innerText('#readout'),/-22/);
 await action('language');assert.match(await p.innerText('#readout'),/-22/);await action('language');
 await action('maximize');await p.waitForSelector('dialog #bench');await action('reset-ex');await close();
 await p.waitForSelector('#workbench #bench');assert.match(await p.innerText('#readout'),/Δx = 22/);
 for(const key of ['ui','swift','frame','objc']){
   await click('[data-source="'+key+'"]');
   const source=await p.innerText('.filename');
   assert.equal(await p.textContent('#code-panel code'),fs.readFileSync(path.join(root,source),'utf8'));
 }
 await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copiedExample=s;}}}));
 await action('copy');
 await p.waitForSelector('#notice.visible');
 assert.equal(await p.evaluate(()=>window.copiedExample),await p.textContent('#code-panel code'));
 await visit(5);await action('lab11');await click('[data-source="swift"]');
 assert.match(await p.innerText('.filename'),/11Navigation/);
 await action('lab-original');assert.match(await p.innerText('.filename'),/04SystemTabs/);
 for(const lang of ['zh','en']){
   if(lang==='en'){await action('language');await action('theme');}
   await p.setViewportSize(desktop);
   for(let i=0;i<15;i++){
     await visit(i);
     const code=await p.evaluate(()=>[...document.querySelectorAll('[data-source]')].map(b=>{
       b.click();return [document.querySelector('.filename').textContent,document.querySelector('#code-panel code').textContent];
     }));
     for(const [file,actual] of code)assert.equal(fs.readFileSync(path.join(root,file),'utf8'),actual);
     for(const width of [320,390,680,768,931,1120,1440]){
       await p.setViewportSize({width,height:824});await check(lang+' / '+i+' / '+width);
     }
     await p.evaluate(()=>{
       for(const el of [...document.querySelectorAll('#bench [type=range]')]){
         for(const value of [el.max,el.min]){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}
       }
       for(const el of document.querySelectorAll('.controls [data-k],.controls [data-toggle]'))el.click();
     });
   }
   await visit(13);
   for(let j=0;j<10;j++){
     await p.selectOption('#case-select',String(j));
     assert.equal(await p.locator('#drawing .scene').count(),2);
     await click('[data-k="mode"][data-i="1"]');assert.equal(await p.locator('.repair').count(),0);
     await click('[data-k="mode"][data-i="2"]');assert.equal(await p.locator('.fault').count(),0);
     await click('[data-k="mode"][data-i="0"]');
     if(j===6){
       const overlap=await p.evaluate(()=>['fault','repair'].map(name=>{
         const box=document.querySelector('.'+name+' .type-sim');
         return box.querySelector('span').getBoundingClientRect().bottom > box.querySelector('footer').getBoundingClientRect().top;
       }));
       assert.deepEqual(overlap,[true,false]);
     }
     if(j===7){
       await p.locator('.repair .hit-sim span').evaluate(el=>el.scrollIntoView({block:'center'}));
       for (const [side,ok] of [['fault',false],['repair',true]]){
         const bounds=await p.locator('.'+side+' .hit-sim span').boundingBox();
         await p.mouse.click(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
         assert.equal(/Hit|命中 ·/.test(await p.innerText('.'+side+' em')),ok);
       }
     }
     if(j===1){
       await click('.repair .short-sim button');
       assert.match(await p.innerText('.repair .short-sim button'),/已完成|Completed/);
     }
     if(j===8){
       await p.fill('[data-query]','<img src=x onerror=alert(1)>');
       assert.equal(await p.locator('#drawing img').count(),0);
     }
     await p.setViewportSize({width:320,height:639});await check(lang+' fault '+j);await p.setViewportSize(desktop);
   }
   await visit(14);await p.check('[data-check="0"]');assert.equal(await p.innerText('#total'),'1 / 12');
   const save=p.waitForEvent('download');await action('export-checks');
   const notes=await save;const file=path.join(tmp,'review.md');await notes.saveAs(file);
   const markdown=fs.readFileSync(file,'utf8');
   assert.ok(markdown.includes('[x]') && markdown.includes('lmmzzh') && markdown.includes('https://creativecommons.org/licenses/by/4.0/'));
   await action('reset-checks');assert.equal(await p.innerText('#total'),'0 / 12');
 }
 await p.setViewportSize({width:390,height:844});
 await action('menu');await click('#toc a[href="#ch00"]');
 await p.waitForSelector('.hero');
 await click('.hero [data-act="orbit"]');await check('mobile large');
 await orbit('tab-3');await check('mobile settings');
 await orbit('place');await p.fill('#location-search','unpublished-local-sentinel');await action('close');await p.waitForSelector('dialog[open]',{state:'hidden'});
 const save=p.waitForEvent('download');await action('download');
 const offline=await save;
 const outfile=path.join(tmp,offline.suggestedFilename());
 await offline.saveAs(outfile);
 assert.ok(!fs.readFileSync(outfile,'utf8').includes('unpublished-local-sentinel'));
 if(process.env.DUO_TEST_OUTPUT){
   const out=path.resolve(process.env.DUO_TEST_OUTPUT);
   fs.mkdirSync(out,{recursive:true});
   fs.copyFileSync(outfile,path.join(out,'offline.html'));
   fs.copyFileSync(path.join(tmp,'review.md'),path.join(out,'checklist.md'));
 }
 await p.goto(pathToFileURL(outfile).href+'#ch02');
 await p.waitForSelector('#ch02 #bench');await checkCredits();await action('swap');assert.match(await p.innerText('#readout'),/-22/);
 await p.goto(url+'?native=1&lang=en&kit=ui#ch03');
 await p.waitForSelector('#ch03');
 assert.equal(await p.locator('[data-act="download"]').count(),0);
 assert.equal(await p.getAttribute('html','lang'),'en');
 assert.match(await p.innerText('.filename'),/UIKit/);
 await p.goto(url+'?native=1&lang=en&kit=ui&lab=11#ch05');
 await p.waitForSelector('#ch05');
 assert.match(await p.innerText('.filename'),/11NavigationUIKit/);
 assert.deepEqual(log,[]);assert.deepEqual(traffic,[]);
 if(faults.length)console.log('Overflow details',JSON.stringify(faults.slice(0,10)));
 assert.equal(faults.length,0);
 console.log('PASS · 2 languages × 15 chapters × 7 widths, 10 failures in both languages, source parity, Orbit Notes, clipboard feedback, enlarged views, offline export, checklist and native reader settings. No HTTP requests.');
 }finally{await browser.close();fs.rmSync(tmp,{recursive:true,force:true});}
})().catch(e=>{console.error(e.message.slice(0,1100),e.stack?.split('\n').filter(s=>s.includes('.cjs')).slice(-2));process.exitCode=1});
