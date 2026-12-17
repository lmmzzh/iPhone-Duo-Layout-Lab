const root = document.documentElement;
const sourceNames={ui:'UIKit',swift:'SwiftUI',frame:'UIKit · Frame',objc:'Objective-C'};
const sourceByLab=n=>DB.code[pad(n)];
const defaultLab=()=>chapter===13?DB[lang].faults[selectedFault].lab:DB[lang].chapters[chapter].lab;
const checklist=()=>[
  [t('运行条件','Conditions'),t('记录设备、系统和 SDK 版本、框架、语言与字号。','Record the device, OS, SDK, framework, language and text size.'),t('记录 Duo 折叠、部分展开、展开各自的横竖屏窗口点数与截图像素，再测常规 iPhone 和分屏。','Record window points and screenshot pixels in both orientations when closed, partially open and fully open. Check a regular iPhone and Split View.'),t('在 iOS 27.1 以下单独检查回退入口。','Verify fallback routes below iOS 27.1.')],
  [t('空间与内容','Layout and content'),t('交换左右边距，检查正文中心与最后一排操作。','Swap edge insets. Check centering and the last row of actions.'),t('在部分展开时检查分隔与遮挡区域，验证替代入口。','Check division, occlusion and the alternative route in a partial fold.'),t('测试短窗口、大字号、最长翻译、从右至左和浅深色。','Test shallow windows, large type, long copy, RTL and both appearances.')],
  [t('连续操作','Continuity'),t('选中 Lyra Drift，加入计划，记录第 12 夜的阅读位置。','Select Lyra Drift, add it to the plan and bookmark Night 12.'),t('输入 Cedar，打开键盘，折叠、展开、旋转、再折回。','Type Cedar, show the keyboard, close, open, rotate and close again.'),t('比较搜索词、焦点、星图中心、倍率、选中项与返回路径。','Compare query, focus, map center, zoom, selection and back path.')],
  [t('交互与证据','Interaction and evidence'),t('逐一触摸中心、边缘、相邻控件、空白与原位置。','Hit-test the center, edges, neighbors, empty space and previous location.'),t('在设备上复核边缘手势、外接键盘和 VoiceOver 顺序。','Check edge gestures, hardware keyboard and VoiceOver order on device.'),t('分开记录代码检查、构建、运行画面和真实交互结果。','Report static checks, build, rendered appearance and interaction separately.')]
];
function drawChecks(){
  let n=0;
  return `<div class="checks">${checklist().map(([name,...items])=>`<fieldset><legend>${name}</legend>${items.map(s=>{
    const i=n++;return `<label><input type="checkbox" data-check="${i}" ${checks.has(i)?'checked':''}><span>${s}</span></label>`;
  }).join('')}</fieldset>`).join('')}
  <div class="row wrap"><strong id="total">${checks.size} / ${n}</strong>${button('reset-checks',t('清空','Clear'),'text-btn')}${native?'':button('export-checks',icon('down',16)+t('导出记录','Export notes'),'primary')}</div></div>`;
}
function saveNotes(){
  let n=0;
  const body=checklist().map(([name,...items])=>'## '+name+'\n\n'+items.map(s=>'- ['+(checks.has(n++)?'x':' ')+'] '+s).join('\n')).join('\n\n');
  const credit=`[iPhone Duo Layout Lab](${DB.project}) · © 2026 lmmzzh · [CC BY 4.0](${DB.cc})`;
  download('layout-checklist.md','# iPhone Duo Layout Lab\n\n'+t('设备 / 系统 / SDK / 条件','Device / OS / SDK / Conditions')+'\n\n'+body+'\n\n'+credit+'\n','text/markdown;charset=utf-8');
}
function header(){
  $('#mast').innerHTML=`<div class="brand">
    ${button('menu',icon('menu'),'icon-btn mobile',t('目录','Contents'))}
    <a href="#ch00"><img width="35" height="35" src="${DB.images.icon}" alt=""><span>Duo Layout Lab</span></a>
  </div>
  <div class="head-right">
    <label class="search desktop">${icon('search',17)}<input type="search" placeholder="${t('搜索章节、代码、故障…','Search lessons, code, failures…')}" aria-label="${t('全文搜索','Search everything')}" value="${esc(filter)}"><kbd>/</kbd></label>
    <div class="row head-actions">
      ${button('language',icon('globe',17)+t('EN','中文'),'text-btn')}
      ${button('theme',icon(mode==='dark'?'sun':'moon',19),'icon-btn',t('切换浅色与深色','Toggle appearance'))}
      ${native?'':button('download',icon('down',17)+`<span class="desktop">${t('下载离线版','Offline HTML')}</span>`,'line-btn',t('下载离线 HTML','Download offline guide'))}
    </div></div>`;
  $('#rail').innerHTML=`<label class="search mobile">${icon('search',17)}<input type="search" aria-label="${t('搜索','Search')}" placeholder="${t('搜索所有内容','Search the guide')}" value="${esc(filter)}"></label><nav id="toc"></nav>`;
  drawToc();
}
function matchText(s) {
  return s.toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,'');
}
function drawToc(){
  const content=DB[lang], groups=[t('基础与分区','Foundations'),t('排版与导航','Content & bars'),t('状态与验证','State & testing')];
  const query=filter.trim().toLowerCase().split(/\s+/).filter(Boolean).map(matchText);
  const results=content.chapters.filter(c=>{
    if(!query.length)return true;
    const collect=language=>{
      const x=DB[language].chapters[c.id];
      return [JSON.stringify(x),c.id===0?devices.poses.map(p=>{const d=screenSpec(p.id);return [d.w,d.h,d.px,d.py,p.zh,p.en].join(" ")}).join(" "):"",x.refs.map(i=>DB.sources[i].name).join(' '),JSON.stringify(DB.labs[x.lab-1]),x.id===13?JSON.stringify(DB[language].faults):'',x.id===14?JSON.stringify(checklist()):''].join(' ');
    };
    const corpus=matchText(collect('zh')+' '+collect('en')+' '+JSON.stringify(sourceByLab(c.lab))+' '+([5,11].includes(c.id)?JSON.stringify(sourceByLab(11)):''));
    return query.every(q=>corpus.includes(q));
  });
  $('#toc').innerHTML=(query.length?`<div class="group">${t('搜索结果','Results')} · ${results.length} ${button('clear',icon('close',15),'icon-btn',t('清除','Clear'))}</div>`:'')+
    results.map(c=>`${!query.length&&c.id%5===0?`<div class="group">${groups[c.id/5]}</div>`:''}<a href="${chapterLink(c.id)}" ${chapter===c.id?'aria-current="page"':''}><span>${pad(c.id)}</span>${c.name}</a>`).join('')+
    (results.length?'':`<p class="muted">${t('试试「折痕」或 ScrollView。','Try “fold” or ScrollView.')}</p>`)+
    `<div class="rail-bottom">${button('orbit',icon('compass',18)+'Orbit Notes'+icon('out',15),'text-btn')}
    <small>${t('独立社区项目','Independent project')} · lmmzzh</small></div>`;
}
function hero(){
  return `<section class="hero" aria-labelledby="hero-title">
  <div class="hero-copy"><div class="eyebrow"><i></i> NATIVE iOS &nbsp; / &nbsp; UIKIT + SWIFTUI</div>
  <h1 id="hero-title">iPhone Duo<br><span>${t('布局实验室','Layout Lab')}</span></h1>
  <p>${t('用一款观星应用，体验折叠与展开时的布局变化，验证安全区、避让和状态保留。','Explore safe areas, folds and state continuity through a stargazing app.')}</p>
  <div class="row wrap">${button('orbit',icon('play',16)+t('体验 Orbit Notes','Try Orbit Notes'),'primary')}
  <a href="#ch02" class="hero-link">${t('从安全区开始','Start with insets')} ${icon('arrow',16)}</a></div></div>
  <div class="designation"><span>ASTER VALE</span>20:10</div></section>
  <div class="stats"><span><b>15</b> ${t('个章节','Chapters')}</span><span><b>12</b> ${t('组原生实验','Native labs')}</span><span><b>10</b> ${t('个故障对照','Failure cases')}</span></div>`;
}
function illustration(c){
  const image={2:'insets',3:'regions',9:'anchor'}[c.id];
  if(!image)return '';
  const d=screenSpec({insets:'turned',regions:'book',anchor:'landscape'}[image]);
  return `<figure class="diagram"><button data-act="enlarge" data-image="${image}" aria-label="${t('放大教学示意图','Enlarge diagram')}"><img alt="${esc(c.name)}" src="${DB.images[image]}">${icon('expand',17)}</button><figcaption>${d[lang]} · ${d.w} × ${d.h} pt · ${c.rule}</figcaption></figure>`;
}
function concept(){
  return `<section class="design-study"><button data-act="enlarge" data-image="concept" aria-label="${t('放大 B 稿','Enlarge concept B')}"><img alt="Orbit Notes · B" src="${DB.images.concept}">${icon('expand',16)}</button>
  <div><div class="eyebrow">ORBIT NOTES &nbsp; / &nbsp; B</div><h2>${t('深空沉浸','Deep sky atlas')}</h2>
  <p>${t('这张设计概念图确定了观测焦点、时间和操作顺序。网页样机与原生工程分别实现这些控件。这张图仅用于选稿。请用上方标注尺寸的画布检查比例，并在设备上验证系统栏和触摸。','This design concept sets the visual focus, time and action order. The web study and the native project each implement those controls. Use the labeled canvases for proportions. Verify system bars and touch on device.')}</p>
  <p class="muted">Mobile UI Design Studio × ImageGen · ${t('虚构天体与合成数据','Fictional targets and sample data')}</p>
  ${button('orbit',t('体验交互样机','Try the prototype')+icon('arrow',16),'line-btn')}</div></section>`;
}
function codeRender(lab=defaultLab()){
  $('#code-panel').dataset.lab=lab;
  const sources=sourceByLab(lab);
  if(!sources[kit])kit='swift';
  const active=sources[kit];
  $('#code-panel').innerHTML=`<div class="row wrap code-titles"><h2>${t('对照源码','Compare implementations')}</h2>
  ${button('copy',icon('copy',16)+t('复制代码','Copy code'),'line-btn')}</div>
  <div class="seg wrap">${Object.keys(sources).map(k=>`<button aria-pressed="${k===kit}" data-source="${k}">${sourceNames[k]}</button>`).join('')}</div>
  <div class="code"><div class="filename">${active.path}</div><pre tabindex="0" dir="ltr"><code>${esc(active.text)}</code></pre></div>
  <p class="hint">${t('复制的是独立组件或辅助函数。完整运行入口在 Xcode 工程中。','Copy a standalone component or helper. The Xcode project provides the complete entry point.')}</p>`;
}
function labRender(n){
  const lab=DB.labs[n-1];
  $('#lab-panel').innerHTML=`<div class="eyebrow">XCODE &nbsp; / &nbsp; LAB ${pad(n)}</div>
  <h2>${t(lab.zh,lab.en)}</h2>
  <p>${t(lab.goalZH,lab.goal)}</p>
  <ol><li>${t('打开工程，选择框架，进入实验','Open the project, choose a framework and select Lab')} ${pad(n)}${t('。右上角滑杆按钮可调参数，书本按钮可读教程。','. The sliders open settings and the book opens the chapter.')}</li>
  <li>${t(lab.stepsZH,lab.steps)}</li>
  <li>${t(lab.expectZH,lab.expect)}</li></ol>
  <code class="project">Demo/DuoLayoutLab.xcodeproj</code>
  <p class="hint">${t('使用 iOS 27.1 或更新 SDK，最低部署版本 iOS 17。分区和保留区域在 iOS 27.1 起使用系统 API。','Use the iOS 27.1 SDK or later. The deployment target is iOS 17. System arrangements and reserved regions require iOS 27.1 or later.')}</p>
  ${[5,11,14].includes(chapter)&&n!==11?button('lab11',t('切换到导航路径实验 11','Switch to navigation lab 11'),'line-btn'):''}
  ${n===11&&[5,11].includes(chapter)?button('lab-original',t('返回本章主实验','Return to main lab'),'line-btn'):''}`;
  codeRender(n);
}
function references(c){
  return `<section class="references"><h3>${t('Apple 公开资料','Apple references')}</h3><div class="row wrap">${c.refs.map(x=>DB.sources[x]).map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.name} ${icon('out',14)}</a>`).join('')}</div></section>`;
}
function turn(){
  return `<nav class="next">${[chapter-1,chapter+1].map((id,i)=>{
    const c=DB[lang].chapters[id];
    return c?`<a href="${chapterLink(id)}"><small>${i?t('下一章','Next'):t('上一章','Previous')} · ${pad(id)}</small>${c.name}</a>`:'<span></span>';
  }).join('')}</nav>`;
}
function licenseFooter(){
  const link=(url,title)=>native?`${title} · ${url}`:`<a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>`;
  return `<div class="rights">${link(DB.project,'iPhone Duo Layout Lab')} · © 2026 lmmzzh<br>
    ${t('教程和原创图形','Tutorial and original graphics')} · ${link(DB.cc,'CC BY 4.0')}
    <details><summary>${t('代码及示例 · MIT 许可','Code and examples · MIT License')}</summary>
    <pre lang="en">${esc(DB.mit)}</pre></details></div>`;
}
function article(){
  const c=DB[lang].chapters[chapter];
  const tag=chapter?'h1':'h2';
  $('#page').innerHTML=`<div class="sheet" id="ch${pad(chapter)}">
    ${chapter===0?hero():''}
    <article>
      <div class="chapter-line"><span>${t('章节','Chapter')} ${pad(chapter)} &nbsp;/&nbsp; 14</span>
      <a href="#lab-panel">${t('原生实验','Native lab')} ${icon('more',14)}</a></div>
      <${tag} class="lesson-title">${c.title}</${tag}>
      <p class="lead">${c.lead}</p>
      <section id="workbench"></section>
      <div class="prose">${chapter===0?sizeReference():''}<h2>${c.topic}</h2><p>${c.explain}</p>
      ${illustration(c)}<h2>${c.method}</h2><p>${c.action}</p>
      ${[2,3,9].includes(c.id)?'':`<aside class="note">${icon('ruler',20)}<span>${c.rule}</span></aside>`}
      <p class="verify"><b>${t('复查','Verify')}</b> ${c.verify}</p></div>
      ${chapter===0?concept():''}
      <div id="lab-panel"></div><section id="code-panel"></section>
      ${references(c)}${turn()}
      <footer>${t('独立社区项目，与 Apple 无隶属关系。全屏几何基于截图规格。实验参数可调。','An independent community project, unaffiliated with Apple. Display geometry follows screenshot specifications. Other inputs are illustrative.')}${licenseFooter()}</footer>
    </article></div>`;
  openExperiment();
  labRender(chapter===5&&params.get('lab')==='11'?11:defaultLab());
}
function setMenu(open){
  menuOpen=open;
  document.body.classList.toggle('menu-open',open);
  $('#mast [data-act="menu"]')?.setAttribute('aria-expanded',String(open));
  $('#page').inert=open;
  if(open)$('#rail input').focus();
}
function route(){
  const match=/^#ch(\d{2})$/.exec(location.hash);
  if(!match&&['#workbench','#lab-panel','#page','#code-panel'].includes(location.hash))return;
  chapter=match&&Number(match[1])<15?Number(match[1]):0;
  setMenu(false);
  document.title=chapter?DB[lang].chapters[chapter].name+' · Duo Layout Lab':'iPhone Duo Layout Lab';
  filter='';
  $$('.search input').forEach(el=>el.value='');
  drawToc();
  article();
  $('#page').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function changeLanguage(){
  const keep={...ex};
  const previous=Number($('#code-panel')?.dataset.lab || defaultLab());
  lang=lang==='zh'?'en':'zh';
  root.lang=lang==='zh'?'zh-CN':'en';
  header();
  article();
  if($('#bench')){ex=keep;$('#bench .controls').innerHTML=experimentControls();redraw();}
  if(previous!==defaultLab())labRender(previous);
  document.title=chapter?DB[lang].chapters[chapter].name+' · Duo Layout Lab':'iPhone Duo Layout Lab';
}
async function copyCode(){
  const s=$('#code-panel code').textContent;
  let copied=false;
  try { await navigator.clipboard.writeText(s); copied=true; }
  catch {
    const tmp=document.createElement('textarea');
    tmp.value=s; tmp.style.position='fixed';tmp.style.top='0';
    document.body.append(tmp);
    tmp.select();
    try { copied=document.execCommand('copy'); } catch {}
    tmp.remove();
  }
  if(!copied){
    const range=document.createRange();
    range.selectNodeContents($('#code-panel code'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
  }
  showNotice(copied?t('代码已复制','Code copied'):t('已选中代码，请按复制快捷键','Code selected. Use the copy shortcut.'));
}
document.addEventListener('input',e=>{
  if(e.target.matches('.search input')){
    filter=e.target.value;
    drawToc();
    $$('.search input').forEach(box=>{if(box!==e.target)box.value=filter;});
  }
  if(e.target.matches('[data-check]')){
    const id=Number(e.target.dataset.check);
    if(e.target.checked)checks.add(id);else checks.delete(id);
    $('#total').textContent=checks.size+' / 12';
  }
});
document.addEventListener('click',e=>{
  if(e.target.closest('#veil'))setMenu(false);
  const link=e.target.closest('a[href^="#"]');
  if(link){
    const key=link.getAttribute('href');
    if(key.startsWith('#ch')&&key===location.hash){e.preventDefault();route();}
    else if(key==='#lab-panel'||key==='#page'){
      e.preventDefault();$(key).scrollIntoView({block:'start'});if(key==='#page')$('#page').focus();
    }
  }
  const src=e.target.closest('[data-source]');
  if(src){kit=src.dataset.source;codeRender(Number($('#code-panel').dataset.lab||defaultLab()));return;}
  const a=e.target.closest('[data-act]');
  if(!a)return;
  switch(a.dataset.act){
    case 'menu':setMenu(!menuOpen);break;
    case 'theme':mode=mode==='dark'?'light':'dark';root.dataset.theme=mode;header();break;
    case 'language':changeLanguage();break;
    case 'orbit':showOrbit();break;
    case 'close':$('#overlay').close();break;
    case 'clear':filter='';$$('.search input').forEach(el=>el.value='');drawToc();break;
    case 'copy':copyCode();break;
    case 'lab11':labRender(11);break;
    case 'lab-original':labRender(defaultLab());break;
    case 'reset-checks':checks.clear();$('#workbench').innerHTML=drawChecks();break;
    case 'export-checks':saveNotes();break;
    case 'enlarge':{
      const key=a.dataset.image;
      const d=key==='concept'?null:screenSpec({insets:'turned',regions:'book',anchor:'landscape'}[key]);
      const title=d?`${d[lang]} · ${d.w} × ${d.h} pt`:t('设计概念图 · B','Design concept · B');
      showDialog(title,`<img class="full-art" src="${DB.images[key]}" alt="${title}">`,'art-dialog');break;
    }
    case 'download':download('iPhone-Duo-Layout-Lab.html',pristine,'text/html;charset=utf-8');break;
  }
});
document.addEventListener('keydown',e=>{
  if($('#overlay').open)return;
  if(e.key==='Escape'){setMenu(false);filter='';$$('.search input').forEach(x=>{x.value='';x.blur();});drawToc();}
  if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
    e.preventDefault();
    if(matchMedia('(max-width: 930px)').matches)setMenu(true);else $('#mast input').focus();
  }
  if(e.key==='Enter'&&e.target.matches('.search input'))$('#toc a')?.click();
});
window.addEventListener('hashchange',route);
matchMedia('(max-width: 930px)').addEventListener('change',()=>setMenu(false));
root.lang=lang==='zh'?'zh-CN':'en';
// Blob URLs keep the CSS custom properties below browser token limits.
for(const key of ['aster','lyra','ember']){
  const encoded=DB.images[key].split(',')[1];
  const raw=atob(encoded), bytes=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
  root.style.setProperty('--'+key,'url("'+url+'")');
}
header();
route();
if(params.get('labview')==='1'&&chapter===0){
  window.addEventListener('load',()=>requestAnimationFrame(()=>{
    if(chapter===0)$('#workbench')?.scrollIntoView({block:'start'});
  }),{once:true});
}
if(params.get('preview')==='settings'&&chapter===0){
  orbit.pose=ex.pose;
  orbit.tab=3;
  showOrbit();
}
