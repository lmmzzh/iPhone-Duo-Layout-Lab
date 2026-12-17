#!/usr/bin/env node
// Independent black-box checks against Apple's iPhone Duo screenshot matrices.
// The expected bounds here intentionally do not come from devices.json.
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../docs/index.html'));
const url=pathToFileURL(file).href;
const expect={
  closed:[466,678,'none'],turned:[678,466,'none'],
  table:[669,951,'horizontal'],book:[951,669,'vertical'],
  portrait:[669,951,'none'],landscape:[951,669,'none']
};
const poses=Object.keys(expect);
const sizes=[[1366,860],[1172,686],[768,1024],[390,844],[320,639],[844,390]];
const problems=[];
let count=0,images=0;
const config={headless:true,args:['--disable-background-networking','--disable-extensions']};
if(process.env.BROWSER_BIN)config.executablePath=process.env.BROWSER_BIN;
function monitor(p){
  p.setDefaultTimeout(6500);
  p.on('pageerror',e=>problems.push(e.message.slice(0,160)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))problems.push('HTTP request');});
}
async function check(p,scope,context,options={}){
  const result=await p.evaluate(({scope,expect,options})=>{
    const root=document.querySelector(scope==='orbit'?'#overlay':'#bench');
    const controls=root.querySelector('[data-tools]');
    const views=Array.from(controls.querySelectorAll('[data-pose]'));
    const keys=views.map(v=>v.dataset.pose);
    const list=options.quick?views.filter(b=>b.getAttribute('aria-pressed')==='true'):views;
    const near=(a,b)=>Math.abs(a-b)<.09;
    const ok=(v,msg)=>{if(!v)throw new Error(msg);};
    const scales=options.quick?['fit']:['fit','same','actual'];
    let count=0;
    const rect=e=>e.getBoundingClientRect();
    const sizes={};
    for(const mag of scales){
      const chooser=controls.querySelector('[data-magnification="'+mag+'"]');
      chooser.click();
      let common=null;
      for(const b of list){
        b.click();
        const key=b.dataset.pose;
        const [w,h,axis]=expect[key];
        const label=key+' '+mag;
        ok(b.getAttribute('aria-pressed')==='true',label+' selected');
        const caption=controls.querySelector('.duo-dim').textContent;
        ok(caption.includes(w+' × '+h+' pt')&&caption.includes((w*3)+' × '+(h*3)+' px'),label+' caption '+caption);
        const frames=root.querySelectorAll('.duo-canvas');
        ok(frames.length>0,label+' absent');
        const dual=root.querySelector('#drawing.dual');
        if(dual)ok(frames.length===2,label+' comparison needs two frames');
        let firstScale=null;
        for(const f of frames){
          const stage=f.closest('.duo-viewport'),rack=f.parentElement;
          ok(f.dataset.screen===key&&f.dataset.axis===axis,label+' profile or axis');
          ok(f.clientWidth===w&&f.clientHeight===h,label+' logical '+[f.clientWidth,f.clientHeight]);
          const r=rect(f),s=rect(stage),box=rect(rack),scale=r.width/w;
          ok(scale>0&&scale<=1.0001&&near(r.height,h*scale),label+' distorted '+[r.width,r.height]);
          ok(near(box.width,r.width)&&near(box.height,r.height),label+' wrapper does not match');
          ok(Math.abs(parseFloat(controls.querySelector('.duo-factor').textContent)-100*scale)<.056,label+' scale label');
          if(mag==='actual'){
            ok(near(r.width,w)&&near(r.height,h),label+' 1:1');
            ok(stage.scrollWidth>=w&&stage.scrollHeight>=h,label+' cannot scroll to full extent');
          }else{
            ok(r.top>=s.top-.1&&r.bottom<=s.bottom+.1&&r.left>=s.left-.1&&r.right<=s.right+.1,label+' cut off');
          }
          if(mag==='same'){
            if(common===null)common=scale;
            ok(Math.abs(scale-common)<.00015,label+' changed common scale '+[scale,common]);
          }
          if(firstScale===null)firstScale=scale;
          ok(Math.abs(scale-firstScale)<.00015,label+' different comparison scales');
          const svg=f.querySelector('svg.sim');
          if(svg){
            const v=svg.viewBox.baseVal;
            ok(v.x===0&&v.y===0&&v.width===w&&v.height===h,label+' SVG viewBox');
            ok(near(rect(svg).width,r.width)&&near(rect(svg).height,r.height),label+' SVG CSS override');
            const band=svg.querySelector('[data-division]');
            ok((band?.dataset.division||'none')===axis,label+' division');
            if(band){
              const z=rect(band.querySelector('rect'));
              ok(near(z.left+z.width/2,r.left+r.width/2)&&near(z.top+z.height/2,r.top+r.height/2),label+' off-center fold');
              ok(axis==='vertical'?near(z.height,r.height):near(z.width,r.width),label+' fold length');
            }
            const nav=svg.querySelector('[data-bar]');
            if(nav)ok(nav.dataset.bar===(w===669?'bottom':'side'),label+' diagram bar direction');
          }
          if(scope==='orbit'){
            const app=f.querySelector('#orbit'),a=rect(app),nav=app.querySelector('.orbit-nav');
            if(mag!=='actual'){
              const dialog=rect(root),head=rect(root.querySelector('.dialog-top'));
              ok(r.left>=dialog.left-.1&&r.right<=dialog.right+.1&&r.top>=head.bottom-.1&&r.bottom<=dialog.bottom+.1,label+' display clipped by dialog');
            }
            ok(near(r.width,a.width)&&near(r.height,a.height)&&near(a.left,r.left)&&near(a.top,r.top),label+' content changed screen extent');
            if(nav){
              const n=rect(nav);
              ok(w===669?near(n.width,a.width)&&near(n.bottom,a.bottom):near(n.height,a.height)&&near(n.right,a.right),label+' navigation edge');
            }
            const panes=app.querySelectorAll('.fold-primary,.fold-secondary');
            if(axis==='none')ok(!panes.length,label+' unexpected fold');
            else{
              ok(panes.length===2,label+' missing fold');
              const l=rect(panes[0]),z=rect(panes[1]);
              const [before,after,mid]=axis==='vertical'?[l.right,z.left,r.left+r.width/2]:[l.bottom,z.top,r.top+r.height/2];
              ok(before<after&&near((before+after)/2,mid),label+' misplaced panes '+[before,after,mid]);
            }
            for(const el of app.querySelectorAll('.orbit-nav,.orbit-content,.fold-primary,.fold-secondary,.o-actions,.orbit-padded,.orbit-head,.orbit-layout')){
              ok(el.scrollWidth<=el.clientWidth+1,label+' '+el.className+' unexpected horizontal overflow '+[el.clientWidth,el.scrollWidth]);
            }
          }
          sizes[key]=[w,h];count++;
        }
        for(const item of [controls,root,document.documentElement]){
          ok(item.scrollWidth<=item.clientWidth+2,label+' page overflow '+[item.id,item.clientWidth,item.scrollWidth]);
        }
      }
    }
    controls.querySelector('[data-magnification="fit"]').click();
    return {count,keys,sizes};
  },{scope,expect,options}).catch(e=>{throw new Error(context+' '+e.message.slice(0,390));});
  assert.deepEqual(result.keys.sort(),(options.all?poses:poses.filter(k=>expect[k][2]==='none')).slice().sort(),context);
  count+=result.count;
}
async function plates(p){
  const rendered=await p.locator('[data-plate]').evaluateAll(items=>items.map(e=>{
    const r=e.getBoundingClientRect();
    return [e.dataset.plate,r.width,r.height];
  }));
  assert.equal(rendered.length,4);
  const first=rendered[0][1]/expect[rendered[0][0]][0];
  for(const [key,width,height] of rendered){
    const [w,h]=expect[key];
    assert.ok(Math.abs(w*first-width)<.09&&Math.abs(h*first-height)<.09,'reference scale '+key);
  }
}
async function run(browser){
 const p=await browser.newPage({offline:true});
 monitor(p);
 const pose=k=>p.locator('#overlay [data-pose="'+k+'"]').click();
 const action=k=>p.locator('#orbit [data-orbit="'+k+'"]').first().click();
 const visit=async n=>{
   const hash='#ch'+String(n).padStart(2,'0');
   await p.evaluate(h=>{location.hash=h;},hash);
   await p.waitForSelector(hash+' #bench');
 };
 for(const lang of ['zh','en']){
   await p.goto(url+'?lang='+lang);
   for(const [width,height] of sizes){
     await p.setViewportSize({width,height});
     const id=lang+' '+width+'x'+height;
     await visit(0);
     await check(p,'bench',id+' intro',{all:true});
     await plates(p);
     await p.locator('.hero [data-act=orbit]').click();
     await action('tab-3');
     await check(p,'orbit',id+' settings',{all:true});
     await p.locator('[data-orbit-toggle=large]').check();
     await p.locator('[data-orbit-toggle=light]').check();
     await check(p,'orbit',id+' large type',{all:true});
     await action('place');
     await p.locator('#location-search').fill('Cedar');
     await action('site-1');
     await check(p,'orbit',id+' location search',{all:true});
     assert.equal(await p.inputValue('#location-search'),'Cedar');
     assert.equal(await p.locator('[data-orbit=site-1]').getAttribute('aria-pressed'),'true');
     await action('done');
     await action('tab-0');
     await check(p,'orbit',id+' explore',{all:true});
     await action('detail');
     await check(p,'orbit',id+' detail',{all:true});
     await action('tab-1');
     await p.locator('#map-zoom').fill('2');
     await p.locator('.orbit-sky').press('ArrowRight');
     const before=await p.innerText('#map-status');
     await check(p,'orbit',id+' map',{all:true});
     assert.equal(await p.innerText('#map-status'),before);
     await action('tab-2');
     await check(p,'orbit',id+' saved',{all:true});
     await action('tab-3');await action('intro');
     await check(p,'orbit',id+' first night',{all:true});
     await action('tab-3');
     await p.locator('[data-orbit-toggle=large]').uncheck();
     await p.locator('[data-orbit-toggle=light]').uncheck();
     await pose('closed');
     await p.keyboard.press('Escape');
     await p.waitForSelector('#overlay[open]',{state:'hidden'});
     await visit(5);
     await check(p,'bench',id+' navigation',{all:true});
     if([1366,390].includes(width)){
       for(let i=1;i<=13;i++){
         await visit(i);
         const cases=i===13?10:1;
         for(let j=0;j<cases;j++){
           if(i===13)await p.selectOption('#case-select',String(j));
           const label=id+' ch'+i+' case'+j;
           const all=[3,5].includes(i)||(i===13&&j===9);
           await check(p,'bench',label,{all});
           for(const limit of ['min','max']){
             await p.evaluate(limit=>{
               for(const el of document.querySelectorAll('.controls input[type=range]')){
                 el.value=el[limit];el.dispatchEvent(new Event('input',{bubbles:true}));
               }
             },limit);
             await check(p,'bench',label+' '+limit,{all,quick:true});
           }
         }
       }
     }
   }
 }
 await p.setViewportSize({width:1220,height:852});
 for(const key of ['closed','landscape']){
   await p.goto(url+'?preview=settings&pose='+key+'#ch00');
   await p.waitForSelector('#orbit .o-switch');
   assert.equal(await p.getAttribute('#overlay .duo-canvas','data-screen'),key);
 }
 for(const key of ['book','portrait','landscape','closed']){
   await p.goto(url+'?labview=1&pose='+key+'#ch00');
   await p.waitForFunction(()=>window.scrollY>0);
   assert.equal(await p.getAttribute('#bench .duo-canvas','data-screen'),key);
   const bar=await p.locator('#mast').boundingBox(),bench=await p.locator('#bench').boundingBox();
   assert.ok(bench.y>=bar.y+bar.height&&bench.y<bar.y+bar.height+28,'visible lab controls');
 }
 await p.goto(url+'?native=1&kit=ui&lang=en#ch00');
 await p.locator('[data-act=maximize]').click();
 await check(p,'bench','expanded native reader',{all:true});
 await p.keyboard.press('Escape');
 await p.waitForSelector('#workbench #bench');
 await check(p,'bench','restored native reader',{all:true});
 await p.close();
}

// Read the PNG IHDR produced by Chromium at @3x. Keep images in memory unless
// a caller explicitly supplies an output directory for a local visual review.
async function capture(browser){
  const p=await browser.newPage({offline:true,viewport:{width:1392,height:1432},deviceScaleFactor:3});
  monitor(p);
  await p.goto(url);
  await p.locator('.hero [data-act=orbit]').click();
  await p.locator('#overlay [data-magnification=actual]').click();
  for(const key of poses){
    const [w,h]=expect[key];
    await p.setViewportSize({width:1392+w%2,height:1432});
    await p.locator('#overlay [data-pose="'+key+'"]').click();
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const r=await p.locator('#orbit').boundingBox();
    assert.equal(r.width,w);assert.equal(r.height,h);
    assert.ok(r.x>=0&&r.y>=0&&r.y+h<=1432,'screen within viewport');
    const png=await p.screenshot({clip:{...r,x:Math.round(r.x),y:Math.round(r.y)},scale:'device'});
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[3*w,3*h],key+' PNG');
    if(process.env.DUO_DISPLAY_OUTPUT){
      const dir=path.resolve(process.env.DUO_DISPLAY_OUTPUT);
      fs.mkdirSync(dir,{recursive:true});
      fs.writeFileSync(path.join(dir,'orbit-'+key+'@3x.png'),png);
    }
    images++;
  }
  await p.close();
}
(async()=>{
 const browser=await chromium.launch(config);
 try{
   await run(browser);
   await capture(browser);
   assert.deepEqual(problems,[]);
   console.log('PASS · '+count+' measured frames, '+images+' PNG dimensions at @3x, both languages, '+sizes.length+' viewport sizes, full-screen SVGs, two fold axes, native reader mode and 3 scale modes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1;});
