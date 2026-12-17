// The only device presets are the screenshot matrices in devices.json.
// Live app code must still measure its current container and reserved regions.
const devices=DB.devices;
function screenSpec(key){
  const pose=devices.poses.find(p=>p.id===key);
  const [short,long]=devices.displays[pose.display].capture;
  const [px,py]=pose.wide?[long,short]:[short,long];
  const w=px/devices.renderScale,h=py/devices.renderScale;
  const axis=pose.partial?(pose.wide?'vertical':'horizontal'):'none';
  const side=pose.display==='outer'||pose.wide;
  return {...pose,w,h,px,py,axis,side};
}
function displayName(d){
  return d.display==='inner'?t('内屏','Inner'):t('外屏','Outer');
}
function screenCaption(d){
  return `<b>${displayName(d)} <span>${d.w} × ${d.h} pt</span></b><span>${t('截图','Capture')} ${d.px} × ${d.py} px · @${devices.renderScale}×</span>`;
}
function profileIcon(d){
  const scale=20/Math.max(d.w,d.h);
  const division=d.partial?(d.wide?`M${d.w/2} 0v${d.h}`:`M0 ${d.h/2}h${d.w}`):'';
  return `<svg aria-hidden="true" width="${d.w*scale}" height="${d.h*scale}" viewBox="0 0 ${d.w} ${d.h}" fill="none" stroke="currentColor">
    <rect x="0" y="0" width="${d.w}" height="${d.h}" rx="${d.w*.07}" vector-effect="non-scaling-stroke" stroke-width="1.5"/>
    ${division?`<path d="${division}" vector-effect="non-scaling-stroke" stroke-width="1.5"/>`:''}</svg>`;
}
function screenControls(scope,state,partials=true){
  const poses=devices.poses.filter(p=>partials||!p.partial);
  return `<div class="duo-tools" data-tools="${scope}">
    <div class="duo-poses ${partials?'six':'four'}" role="group" aria-label="${t('iPhone Duo 形态和方向','iPhone Duo pose and orientation')}">
    ${poses.map(p=>{
      const d=screenSpec(p.id);
      return `<button type="button" data-pose="${d.id}" aria-pressed="${state.pose===d.id}" title="${d[lang]} · ${d.w} × ${d.h} pt">${profileIcon(d)}<span>${d[lang]}</span></button>`;
    }).join('')}</div>
    <div class="duo-meter">
      <div class="duo-dim" aria-live="polite">${screenCaption(screenSpec(state.pose))}</div>
      <div class="duo-scales" role="group" aria-label="${t('预览缩放','Preview scale')}">
        <output class="duo-factor" aria-label="${t('当前倍率','Current scale')}"></output>
        ${[['fit',t('适应','Fit'),t('在当前区域内完整显示','Show the whole display')],['same',t('同倍率','Same scale'),t('按最长边统一缩放，比较各形态的相对大小','Use one common scale to compare dimensions across poses')],['actual','1∶1',t('1 pt 对应 1 CSS 像素，可滚动查看','One CSS pixel per point. Scroll to inspect.')]].map(([v,name,hint])=>`<button type="button" data-magnification="${v}" title="${hint}" aria-pressed="${state.mag===v}">${name}</button>`).join('')}
      </div>
    </div>
  </div>`;
}
function screenUpdate(scope,state){
  const tools=$(`[data-tools="${scope}"]`);
  if(!tools)return;
  $('.duo-dim',tools).innerHTML=screenCaption(screenSpec(state.pose));
  $$('[data-pose]',tools).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pose===state.pose)));
  $$('[data-magnification]',tools).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.magnification===state.mag)));
}
function screenFrame(d,content,scope){
  const name=`iPhone Duo · ${d[lang]} · ${d.w} × ${d.h} pt`;
  return `<div class="duo-viewport" data-viewport="${scope}">
    <div class="duo-rack"><div class="duo-canvas" role="group" aria-label="${name}" data-screen="${d.id}" data-axis="${d.axis}" style="width:${d.w}px;height:${d.h}px">${content}</div></div>
    </div>`;
}
// Only the wrapper changes with the browser. Never reflow the simulated point grid.
const trackedFrames=new Set();
const frameObserver=new ResizeObserver(()=>fitScreens());
function blockInset(el){
  const css=getComputedStyle(el);
  return ['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth']
    .reduce((sum,key)=>sum+parseFloat(css[key]),0);
}
function previewHeight(frame,tools){
  const modal=frame.closest('dialog[open]');
  if(!modal)return Math.min(610,Math.round(innerHeight*.60));
  const body=$('#modal-body',modal);
  const limit=Math.floor(Math.min(innerHeight,window.visualViewport?.height||innerHeight)*.94);
  const top=$('.dialog-top',modal).offsetHeight;
  const room=limit-top-blockInset(modal)-blockInset(body)-14;
  if(frame.dataset.viewport==='orbit'){
    const stacked=getComputedStyle(body).display!=='grid';
    const labels=stacked?tools.offsetHeight+$('.orbit-guide',modal).offsetHeight:0;
    return Math.max(96,Math.floor(room-labels-blockInset(frame.parentElement)));
  }
  const bench=frame.closest('#bench');
  const extra=bench.offsetHeight-$('#drawing',bench).offsetHeight;
  return Math.max(Math.min(290,Math.floor(innerHeight*.49)),room-extra-18);
}
function fitScreens(){
  for(const f of trackedFrames){
    if(!f.isConnected){frameObserver.unobserve(f);trackedFrames.delete(f);}
  }
  for(const frame of $$('.duo-viewport')){
    const scope=frame.dataset.viewport;
    const canvas=$('.duo-canvas',frame),d=screenSpec(canvas.dataset.screen);
    const tools=$(`[data-tools="${scope}"]`);
    if(!tools||!frame.clientWidth)continue;
    if(!trackedFrames.has(frame)){frameObserver.observe(frame);trackedFrames.add(frame);}
    const mag=$('[data-magnification][aria-pressed="true"]',tools).dataset.magnification;
    const maxH=previewHeight(frame,tools);
    const maxW=frame.clientWidth-12;
    const long=Math.max(...devices.displays.inner.capture)/devices.renderScale;
    const scale=mag==='actual'?1:Math.min(1,maxW/(mag==='same'?long:d.w),maxH/(mag==='same'?long:d.h));
    const rack=$('.duo-rack',frame);
    rack.style.width=(d.w*scale)+'px';
    rack.style.height=(d.h*scale)+'px';
    canvas.style.transform=`scale(${scale})`;
    frame.style.height=mag==='same'?(long*scale+12)+'px':'';
    frame.style.maxHeight=(maxH+12)+'px';
    frame.dataset.zoom=mag;
    if(mag==='actual')frame.tabIndex=0;
    else {frame.removeAttribute('tabindex');frame.scrollTop=frame.scrollLeft=0;}
    const factor=$('.duo-factor',tools);
    const text=(scale*100).toFixed(1).replace(/\.0$/,'')+'%';
    if(factor.value!==text)factor.value=text;
  }
}
window.addEventListener('resize',fitScreens);
window.visualViewport?.addEventListener('resize',fitScreens);
$('#overlay').addEventListener('close',()=>requestAnimationFrame(fitScreens));
document.addEventListener('click',event=>{
  const b=event.target.closest('[data-pose],[data-magnification]');
  if(!b)return;
  const scope=b.closest('[data-tools]').dataset.tools;
  const state=scope==='orbit'?orbit:ex;
  if(b.dataset.magnification){
    state.mag=b.dataset.magnification;
    screenUpdate(scope,state);fitScreens();return;
  }
  if(state.pose===b.dataset.pose)return;
  state.pose=b.dataset.pose;
  screenUpdate(scope,state);
  if(scope==='orbit')drawOrbit();
  else changeExperimentPose();
});
function geometryNote(){
  return t('整屏等比显示。1∶1 时 1 pt 对应 1 个 CSS 像素，可滚动查看。栏位、留白和折痕为教学示意。','Displays scale uniformly. At 1∶1 one CSS pixel represents one point. Scroll to inspect. Bars, insets and folds are illustrative.');
}
function sizeReference(){
  const rows=devices.poses.filter(p=>!p.partial).map(p=>screenSpec(p.id));
  return `<section class="duo-reference"><h2>${t('两块屏幕，四种全屏尺寸','Two displays, four full-screen sizes')}</h2>
    <p>${t('下图用相同倍率绘制四个显示区域。竖屏旋转后宽高互换。部分展开时，内屏的布局画布保持不变，橙色线标出折痕方向。','All four frames use the same scale. Rotation swaps the two axes. A partial fold keeps the inner canvas and introduces a division along the amber line.')}</p>
    <div class="duo-list">${rows.map(d=>`<div><div class="plate"><span style="width:${100*d.w/Math.max(...devices.displays.inner.capture)*devices.renderScale}%;aspect-ratio:${d.w}/${d.h}" data-plate="${d.id}"></span></div><b>${d[lang]}</b><span>${d.w} × ${d.h} pt</span><small>${d.px} × ${d.py} px</small></div>`).join('')}</div>
    <p>${t('这里把','We divide the ')}<a href="${devices.captureSource}" target="_blank" rel="noopener noreferrer">${t(' Apple 全屏截图宽高','Apple screenshot dimensions')}</a>${t('分别除以 3，得到本教程的标准布局点数。面板物理像素不参与换算。弹窗、分屏、显示缩放和兼容模式会改变 App 的可用空间，原生代码应读取当前窗口和容器。',' by three to get this guide’s full-screen point grid. Panel pixels are a separate measurement. Sheets, Split View, Display Zoom and compatibility modes can change the available space. Measure the actual container in app code.')}</p>
  </section>`;
}
