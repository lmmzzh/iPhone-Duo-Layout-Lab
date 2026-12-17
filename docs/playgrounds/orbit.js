const sky=[
  {key:'aster',name:'Aster Vale',time:'20:10',en:'Follow the pale rings past the shadow. Look for the bright arc above the western ridge.',zh:'沿浅色光环越过阴影，向西侧山脊上方寻找亮弧。'},
  {key:'lyra',name:'Lyra Drift',time:'21:45',en:'Start at the blue core. Trace the faint thread curling toward the upper left.',zh:'从蓝色核心找起，沿微弱的光丝向左上方观察。'},
  {key:'ember',name:'Ember Arc',time:'23:20',en:'Trace the line between night and day. Look for the tiny craters along the rim.',zh:'沿明暗交界线移动视线，辨认边缘的小型环形山。'}
];
const places=['Cedar Ridge','Cedar Lake','East Summit','Juniper Field','Quiet Bay','River Bend'];
const orbit={tab:0,selected:0,saved:new Set(),pose:'closed',mag:'fit',sub:'',site:places[0],draft:places[0],query:'',large:false,light:false,
  alert:false,zoom:1,x:.5,y:.5,detailReturn:0};
function showOrbit(){
  showDialog(t('Orbit Notes · 交互样机','Orbit Notes · Web prototype'),
    screenControls('orbit',orbit)+`<div class="duo-stage"></div>
    <div class="orbit-guide">${t('网页样机','Web prototype')}<span> · ${geometryNote()}</span></div>`,'orbit-dialog');
  drawOrbit();
}
function orbitAction(key,title,cls='',extra=''){
  return `<button data-orbit="${key}" class="${cls}" ${extra}>${title}</button>`;
}
function skyField(){
  // Deterministic background decoration. It never receives a gesture.
  const stars=Array.from({length:200},(_,i)=>{
    const x=10+(i*139.3)%403, y=(i*317.9)%585;
    return '<circle cx="'+x+'" cy="'+y+'" r="'+(i%13===0?.8:.48)+'" opacity="'+(.2+i%6*.08)+'"/>';
  }).join('');
  return '<svg class="orbit-field" aria-hidden="true" viewBox="0 0 420 585" preserveAspectRatio="xMidYMid slice"><g fill="#9cbce9">'+stars+'</g><g fill="none" stroke="#6284a5" stroke-width=".6" opacity=".46"><path d="M60 123Q200 -22 428 34M151 102Q285 48 489 100M21 93Q139 9 246 0"/><path d="M270 12v10M326 18l-2 8M97 45l4 6"/></g></svg>';
}
function drawOrbit(){
  const stage=$('.orbit-dialog .duo-stage');
  if(!stage)return;
  const d=screenSpec(orbit.pose);
  const previous=$('#orbit'), oldScroll=$('.orbit-content')?.scrollTop||0;
  const samePage=previous?.dataset.page===orbit.sub+'-'+orbit.tab;
  stage.innerHTML=screenFrame(d,'<div id="orbit"></div>','orbit');
  const host=$('#orbit');
  host.dataset.page=orbit.sub+'-'+orbit.tab;
  host.className=[d.display,d.side?'side':'',d.wide?'wide':'',d.partial?'folded':'',orbit.large?'big':'',orbit.light?'day':''].join(' ');
  host.style.setProperty('--nav',orbit.sub==='place'?'0px':d.side?'76px':'80px');
  const o=orbit,current=sky[o.selected],saved=o.saved.has(o.selected);
  const head=`<div class="orbit-head"><div><b>Orbit Notes</b><h2>${t('今晚','Tonight')}</h2></div><span>${icon('calendar',18)} ${t('10 月 16 日 周五','Fri, Oct 16')}</span></div>`;
  const picture=`<div class="orbit-planet" style="--art:var(--${current.key})"><div class="time-pin">${current.time}</div></div>`;
  const plan=orbitAction('plan',icon(saved?'check':'plus',19)+(saved?t('已加入计划','In plan'):t('加入计划','Add to plan')),'o-primary',`aria-pressed="${saved}"`);
  const name=`<h2 class="object-name">${current.name}</h2>`;
  const others=`<div class="orbit-others">${sky.map((obj,i)=>i===o.selected?'':orbitAction('select-'+i,
    `<span><b>${obj.name}</b><small>${obj.time}</small></span>${icon('more',17)}`,'orbit-thumb',`style="--art:var(--${obj.key})"`)).join('')}</div>`;
  const names=t(['探索','星图','收藏','设置'],['Explore','Sky Map','Saved','Settings']);
  const nav=`<nav class="orbit-nav">${names.map((s,i)=>orbitAction('tab-'+i,icon(['compass','map','saved','gear'][i],23)+s,'',`aria-pressed="${o.tab===i}"`)).join('')}</nav>`;
  const back=orbitAction('back',icon('back',16)+t('返回','Back'),'o-link');
  let body='',focus='',task='';
  if(o.sub==='detail'){
    body=`<div class="orbit-padded">${back}</div><div class="orbit-layout">${picture}<div class="o-actions">${name}
      <p>${current[lang]}</p><p>${icon('pin',16)} ${o.site} · ${current.time}</p><div class="orbit-row">${orbitAction('tab-1',names[1],'o-line')}${plan}</div></div></div>`;
  }else if(o.sub==='place'){
    body=`<div class="orbit-padded"><div class="orbit-row spread">${orbitAction('cancel',t('取消','Cancel'),'o-link')}${orbitAction('done',t('完成','Done'),'o-link')}</div>
    <h2>${t('观测地点','Observation site')}</h2><input type="search" id="location-search" aria-label="${t('搜索地点','Find a location')}" value="${esc(o.query)}" placeholder="Cedar"><div id="site-options"></div></div>`;
  }else if(o.sub==='intro'){
    body=`<div class="orbit-layout">${picture}<div class="o-actions"><h2>${t('第一次观测','Your first night')}</h2><p>${current[lang]}</p>${orbitAction('tab-0',t('继续','Continue'),'o-primary')}</div></div>`;
  }else if(o.tab===0){
    body=head+`<div class="orbit-layout">${picture}<div class="o-actions">${name}<div class="orbit-row">${orbitAction('detail',t('查看详情','Details'),'o-line')}${plan}</div>${others}</div></div>`;
  }else if(o.tab===1){
    body=`<div class="orbit-padded"><h2>${names[1]}</h2><div class="orbit-sky" tabindex="0" aria-label="${t('拖动或用方向键移动星图','Drag the chart or use arrow keys')}"><div></div><span>⊕</span></div>
    <p id="map-status"></p><div class="orbit-row"><input aria-label="${t('地图倍率','Zoom')}" id="map-zoom" type="range" min="1" max="4" step=".05" value="${o.zoom}">${orbitAction('fit',t('自动','Fit'),'o-link')}</div><p>${t('拖动星图或使用方向键，再切换形态查看观测中心。','Pan with a drag or the arrow keys. Change the pose and check the center.')}</p></div>`;
  }else if(o.tab===2){
    const list=[...o.saved].map(i=>orbitAction('saved-'+i,`<img src="${DB.images[sky[i].key]}" alt=""><span>${sky[i].name}<small>${sky[i].time}</small></span>${icon('more',18)}`,'saved-item')).join('');
    body=`<div class="orbit-padded"><h2>${names[2]}</h2><p>${t('今晚的计划','Tonight’s plan')} · ${o.saved.size}</p>
    ${list||`<p>${t('还没有选择观测目标。','No targets planned yet.')}</p>`}${orbitAction('tab-0',t('探索今晚的星空','Explore tonight')+icon('arrow',16),'o-link')}</div>`;
  }else{
    body=`<div class="orbit-padded"><h2>${names[3]}</h2>
    ${orbitAction('place',icon('pin',18)+esc(o.site)+icon('more',16),'saved-item')}
    ${[['large',t('放大字号','Larger text')],['light',t('浅色外观','Light appearance')],['alert',t('观测提醒（仅示例）','Observation reminders (demo only)')]].map(([key,txt])=>`<label class="o-switch">${txt}<input type="checkbox" data-orbit-toggle="${key}" ${o[key]?'checked':''}></label>`).join('')}
    ${orbitAction('intro',t('观测入门','First night')+icon('arrow',17),'o-link')}</div>`;
  }
  if(d.partial){
    // Split exactly at the display midpoint, even with a trailing navigation bar.
    // Move complete controls to a scrollable pane instead of hiding them under a band.
    const node=document.createElement('div');
    node.innerHTML=body;
    const layout=$('.orbit-layout',node);
    if(layout){
      focus=(o.sub==='detail'?`<div class="orbit-padded">${back}</div>`:head)+picture;
      task=$('.o-actions',layout).outerHTML;
    }else if($('.orbit-sky',node)){
      const map=$('.orbit-sky',node);
      focus=`<div class="orbit-padded">${map.outerHTML}</div>`;
      map.remove();task=node.innerHTML;
    }else{
      focus=head+picture;
      task=body;
    }
    body=`<div class="fold-primary">${skyField()}${focus}</div><div class="fold-secondary">${task}</div>`;
  }
  host.innerHTML=`<div class="orbit-content">${!d.partial&&o.tab===0?skyField():''}${body}</div>${o.sub==='place'?'':nav}`;
  if(samePage&&!d.partial)$('.orbit-content',host).scrollTop=oldScroll;
  updatePlaces();
  fitScreens();
  initChart();
}
function updatePlaces(){
  const target=$('#site-options');
  if(!target)return;
  target.innerHTML=places.map((site,i)=>site.toLowerCase().includes(orbit.query.toLowerCase())?orbitAction('site-'+i,
    esc(site)+(site===orbit.draft?icon('check',18):''),'saved-item',`aria-pressed="${site===orbit.draft}"`):'').join('')||`<p>${t('没有匹配的地点','No matching locations')}</p>`;
}
function initChart(){
  const surface=$('.orbit-sky');
  if(!surface)return;
  let p=null;
  const update=()=>{
    const w=Math.max(surface.clientWidth,surface.clientHeight*1.5)*orbit.zoom;
    const art=$('div',surface);
    art.style.width=w+'px'; art.style.height=w/1.5+'px';
    art.style.transform=`translate(${-orbit.x*100}%,${-orbit.y*100}%)`;
    $('#map-status').textContent=`${orbit.zoom.toFixed(2)}× · (${orbit.x.toFixed(2)}, ${orbit.y.toFixed(2)})`;
  };
  const move=(dx,dy,pointer=false)=>{
    const art=$('div',surface);
    const rect=art.getBoundingClientRect();
    orbit.x=Math.min(1,Math.max(0,orbit.x-dx/(pointer?rect.width:art.clientWidth)));
    orbit.y=Math.min(1,Math.max(0,orbit.y-dy/(pointer?rect.height:art.clientHeight)));update();
  };
  surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);p=[e.clientX,e.clientY];};
  surface.onpointermove=e=>{if(p){move(e.clientX-p[0],e.clientY-p[1],true);p=[e.clientX,e.clientY];}};
  surface.onpointercancel=surface.onpointerup=()=>{p=null;};
  surface.onkeydown=e=>{
    const dir={ArrowLeft:[20,0],ArrowRight:[-20,0],ArrowDown:[0,-20],ArrowUp:[0,20]}[e.key];
    if(dir){e.preventDefault();move(...dir);}
  };
  $('#map-zoom').oninput=e=>{orbit.zoom=Number(e.target.value);update();};
  update();
  const observer=new ResizeObserver(()=>{if(surface.isConnected)update();else observer.disconnect();});
  observer.observe(surface);
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-orbit]');
  if(!button)return;
  const [key,id]=button.dataset.orbit.split('-'),o=orbit;
  switch(key){
    case 'tab':o.tab=Number(id);o.sub='';break;
    case 'select':o.selected=Number(id);break;
    case 'saved':o.selected=Number(id);o.sub='detail';break;
    case 'detail':case 'intro':o.sub=key;break;
    case 'plan':
      if(!o.saved.delete(o.selected))o.saved.add(o.selected);break;
    case 'back':case 'cancel':o.sub='';break;
    case 'place':o.sub='place';o.draft=o.site;break;
    case 'done':o.site=o.draft;o.sub='';break;
    case 'site':o.draft=places[Number(id)];updatePlaces();return;
    case 'fit':o.x=o.y=.5;o.zoom=1;break;
  }
  drawOrbit();
  if(['tab','back','saved','intro','cancel','done','detail','place'].includes(key))$('#overlay').scrollTop=0;
  if(key==='place')$('#location-search').focus();
});
document.addEventListener('input',e=>{
  if(e.target.id==='location-search'){orbit.query=e.target.value;updatePlaces();}
  if(e.target.matches('[data-orbit-toggle]')){orbit[e.target.dataset.orbitToggle]=e.target.checked;drawOrbit();}
});
