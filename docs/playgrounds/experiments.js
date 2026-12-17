let ex={};
let experiment='';
const scenes = ['safe','custom','bridge','touch','region','keyboard','scroll','state','background','type','adaptive'];
function defaults(){
  const settings={pose:'closed',mag:'fit',width:0,height:212,scale:145,left:56,right:12,region:2,edge:1,bar:true,
    offset:56,progress:32,long:true,keyboard:225,query:'Cedar',target:1,changed:true,advance:0,
    moved:true,mode:0,notes:false,tab:0,zoom:200,focus:36};
  settings.pose=({pose:'book',system:'closed',region:'book',measure:'landscape',split:'landscape',
    keyboard:'closed',custom:'turned',adaptive:'turned',state:'landscape',background:'landscape'})[experiment]||'closed';
  settings.width=screenSpec(settings.pose).w;
  if(experiment==='measure'){settings.scale=100;settings.height=280;settings.width=720;}
  if(experiment==='type')settings.scale=185;
  if(experiment==='split')settings.width=500;
  const requested=devices.poses.find(p=>p.id===params.get('pose'));
  if(['pose','system'].includes(experiment)&&requested)settings.pose=requested.id;
  return settings;
}
const control = (k,name,min,max,step=1,unit='') =>
  `<label class="range"><span>${name}<output data-value="${k}" data-unit="${unit}">${ex[k]}${unit}</output></span><input type="range" data-input="${k}" min="${min}" max="${max}" value="${ex[k]}" step="${step}" aria-label="${name}"></label>`;
const option = (k,items,name='') =>
  `<div class="option">${name?`<small>${name}</small>`:''}<div class="seg wrap">${items.map((s,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${ex[k]===i}">${s}</button>`).join('')}</div></div>`;
const toggle = (k,txt) => `<label class="toggle"><input type="checkbox" data-toggle="${k}" ${ex[k]?'checked':''}>${txt}</label>`;
const queryBox=()=>`<label class="query">${t('地点','Site')}<input type="text" data-query maxlength="30" value="${esc(ex.query)}" placeholder="Cedar"></label>`;
function experimentControls(){
  const d=screenSpec(ex.pose);
  const width=control('width',t('子容器宽度','Container width'),320,d.w,1,' pt');
  const height=control('height',t('子容器高度','Container height'),160,390,2,' pt');
  const scale=control('scale',t('字号比例','Type scale'),90,200,5,'%');
  const long=toggle('long',t('长文案','Long copy'));
  const bar=option('edge',t(['底部','侧边'],['Bottom','Side']))+toggle('bar',t('显示导航','Show bar'));
  switch(experiment) {
    case 'safe': return control('left',t('左留白 L','Left L'),0,96)+control('right',t('右留白 R','Right R'),0,96)+button('swap',icon('swap',15)+t('互换','Swap'),'line-btn');
    case 'region':return option('region',t(['摄像头','折痕','两者','无模拟区域'],['Lens','Fold','Both','Clear']))+control('offset',t('模拟摄像头位置','Camera position'),12,88,2,'%');
    case 'pose':return '';
    case 'system':return option('tab',t(['探索','星图','收藏','设置'],['Explore','Sky Map','Saved','Settings']));
    case 'measure':return width+scale+height;
    case 'split':return width+toggle('notes',t('打开说明','Open notes'));
    case 'custom':return bar;
    case 'bridge':return control('left',t('容器边距','Outer inset'),0,72,2,' pt');
    case 'keyboard':return queryBox()+control('keyboard',t('键盘占位','Keyboard height'),0,310,5,' pt');
    case 'scroll':return control('scale',t('新行高比例','New row scale'),70,210,5,'%')+control('progress',t('行内进度','Row progress'),0,95,1,'%');
    case 'type':return scale+long;
    case 'adaptive':return height+scale+long;
    case 'background':return width;
    case 'touch':return toggle('moved',t('移动按钮','Move the button'));
    case 'state':return queryBox()+option('target',['Aster Vale','Lyra Drift','Ember Arc'])+toggle('changed',t('已变换形态','After resizing'))+
      (chapter===11?control('zoom',t('倍率','Zoom'),100,400,10,'%')+control('focus',t('星图中心','Map center'),0,100,1,'%'):'');
    default:return '';
  }
}
function openExperiment(){
  const c=DB[lang].chapters[chapter],f=chapter===13?DB[lang].faults[selectedFault]:null;
  const area=$('#workbench');
  if(c.play==='checklist'){area.innerHTML=drawChecks();fitScreens();return;}
  experiment=f?f.play:c.play;
  ex=defaults();
  const comparison=scenes.includes(experiment);
  const faults=f?`<div class="case-list"><div class="case-top">
    <label>${t('选择故障','Select a failure')}<select id="case-select">${DB[lang].faults.map(x=>`<option value="${x.id-1}" ${x.id===f.id?'selected':''}>${pad(x.id)} · ${x.name}</option>`).join('')}</select></label>
    <a class="lesson-link" href="${chapterLink(f.chapter)}">${t('原理','Lesson')} ${pad(f.chapter)} ${icon('out',14)}</a>
  </div><div class="case-grid">${[[t('复现','Trigger'),f.trigger],[t('原因','Cause'),f.why],[t('错误算法','Faulty logic'),f.bad],[t('修复算法','Repair logic'),f.good]].map(([label,s],i)=>`<div><b>0${i+1} · ${label}</b>${i>=2?`<code>${esc(s)}</code>`:esc(s)}</div>`).join('')}</div></div>`:'';
  area.innerHTML=faults+`<div id="bench">
    <div class="bench-head"><b>${f?'05 · ':''}${t('交互实验','Interactive lab')}</b>
    <div class="row">${button('reset-ex',icon('reset',17),'icon-btn',t('恢复默认','Reset'))}${button('maximize',icon('expand',17),'icon-btn',t('展开实验','Expand lab'))}</div></div>
    ${screenControls('bench',ex,['pose','system','region'].includes(experiment))}
    <div class="controls">${experimentControls()}</div>
    ${comparison?`<div class="comparison">${option('mode',t(['并排对照','只看错误','只看修复'],['Compare','Fault only','Repair only']))}</div>`:''}
    <div id="drawing"></div>
    <div class="reading"><span class="dot"></span><span id="readout" aria-live="polite"></span></div>
    <div class="teaching">${geometryNote()}</div>
  </div>`+(f?`<div class="case-end"><b>06 · ${t('复查结果','Check')}</b>${f.verify} ${button('next-case',t('下个故障','Next case')+icon('arrow',16),'text-btn')}</div>`:'');
  redraw();
}
function changeExperimentPose(){
  const d=screenSpec(ex.pose);
  ex.width=d.w;
  if(experiment==='region'){
    const camera=ex.region===0||ex.region===2;
    ex.region=d.partial?(camera?2:1):(camera?0:3);
  }
  if(experiment==='state')ex.changed=true;
  $('#bench .controls').innerHTML=experimentControls();
  redraw();
}
function svg(content,desc=''){
  const d=screenSpec(ex.pose);
  return `<svg class="sim" role="img" aria-label="${esc(desc||t('布局教学示意','Layout illustration'))}" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}" preserveAspectRatio="xMidYMid meet">${content}</svg>`;
}
const rect=(x,y,w,h,fill,r=7,stroke='none')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const label=(x,y,text,color='#e7f1ff',size=14,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="550" fill="${color}">${esc(text)}</text>`;
const line=(x,y,a,b,c,dash='')=>`<path d="M${x} ${y} L${a} ${b}" fill="none" stroke="${c}" stroke-width="1.4" stroke-dasharray="${dash}"/>`;
const orb=(cx,cy,r)=>`<g transform="translate(${cx} ${cy}) rotate(-22)"><circle r="${r}" fill="#be7548"/><path d="M${-r*.98} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="#ffd399"/><ellipse rx="${r*1.5}" ry="${r*.26}" stroke="#ffe1b4" fill="none" stroke-width="2.3"/></g>`;
const mint='#82efd9',peach='#ffaf81',ink='#09172a',steel='#213a58';
const tint=bad=>bad?peach:mint;

function safeScene(bad){
  const {w:W,h:H}=screenSpec(ex.pose);
  const L=ex.left,R=ex.right,w=W-L-R,mid=bad?W/2:L+w/2;
  const h=Math.min(334,H*.59),y=(H-h)/2,r=Math.min(w*.19,h*.26);
  const grid=x=>line(x,70,x,H-75,x===W/2?peach:mint,'6 6');
  return svg(rect(0,0,W,H,ink,0)+rect(0,0,L,H,'#543830',0)+rect(W-R,0,R,H,'#543830',0)+
    rect(mid-w/2,y,w,h,'#16324b',18,tint(bad))+orb(mid,y+h*.4,r)+
    grid(W/2)+grid(L+w/2)+label(mid,y+h*.83,'Aster Vale','#f4f8fc',26)+
    line(L,86,W-R,86,mint)+line(L,74,L,98,mint)+line(W-R,74,W-R,98,mint)+
    label(L+w/2,60,`w = ${w} pt`,mint,22)+label(mid,H-37,`x = ${mid} pt`,tint(bad),22));
}
function division(d){
  if(!d.partial)return '';
  const vertical=d.axis==='vertical',band=32;
  const pos=vertical?[d.w/2-band/2,0,band,d.h]:[0,d.h/2-band/2,d.w,band];
  const edge=vertical?line(d.w/2,0,d.w/2,d.h,peach,'7 6'):line(0,d.h/2,d.w,d.h/2,peach,'7 6');
  return `<g data-division="${d.axis}">${rect(...pos,'#603e32',0)}${edge}</g>`;
}
function sampleNav(d){
  const {w,h,side}=d;
  const names=t(['探索','星图','收藏','设置'],['Explore','Sky Map','Saved','Settings']);
  let out=side?rect(w-78,0,78,h,'#152c45',0):rect(0,h-80,w,80,'#152c45',0);
  for(let i=0;i<names.length;i++){
    const x=side?w-39:w*(i+.5)/4,y=side?h-56-(3-i)*Math.min(90,h/5):h-40;
    if(i===ex.tab)out+=rect(x-(side?33:57),y-32,side?66:114,64,'#22485a',15);
    const color=i===ex.tab?mint:'#aecced';
    out+=`<g color="${color}" transform="translate(${x-13} ${y-23})">${icon(['compass','map','saved','gear'][i],26)}</g>`+
      label(x,y+21,names[i],color,14);
  }
  return `<g data-bar="${side?'side':'bottom'}">${out}</g>`;
}
function poseScene(){
  const d=screenSpec(ex.pose),{w,h,wide,side}=d;
  const cw=w-(side?78:0),ch=h-(side?0:80);
  // A fixed screen hinge belongs to display space, not the remaining pane.
  const splitAt=wide?(d.partial?w/2:cw/2):(d.partial?h/2:ch*.52);
  const ax=wide?splitAt/2:cw/2, ay=wide?ch/2:splitAt*.53;
  const tx=wide?(splitAt+cw)/2:cw/2, ty=wide?ch/2:(splitAt+ch)/2;
  const radius=Math.min(wide?splitAt*.267:cw*.257,wide?ch*.245:splitAt*.35);
  const title=['Aster Vale',t('星图','Sky Map'),t('收藏','Saved'),t('设置','Settings')][ex.tab];
  const subtitle=['20:10','2.0×','Aster Vale','Cedar Ridge'][ex.tab];
  const action=t(['＋ 加入计划','自动取景','查看详情','选择地点'],['+ Add to plan','Fit chart','Details','Choose site'])[ex.tab];
  const small=cw<640;
  let art=rect(0,0,w,h,'#0b1c32',0);
  for(let i=0;i<95;i++){
    const x=(i*173.47+31)%cw,y=(i*419.13+42)%ch;
    art+=`<circle cx="${x}" cy="${y}" r="${i%9===1?1.7:1}" opacity="${.19+i%4*.085}" fill="#accff7"/>`;
  }
  art+=label(30,47,'Orbit Notes','#9bbad7',20,'start');
  art+=`<ellipse cx="${ax}" cy="${ay}" rx="${radius*1.56}" ry="${radius*1.22}" fill="none" stroke="#2b415a" stroke-dasharray="3 8"/>`;
  art+=orb(ax,ay,radius)+label(tx,ty-45,title,'#f7fbff',small?35:43)+
    label(tx,ty+4,subtitle,'#c9dbef',small?27:31)+rect(tx-102,ty+39,204,58,mint,29)+
    label(tx,ty+76,action,ink,23)+division(d)+sampleNav(d);
  return svg(art,`${d[lang]} · ${title} · ${subtitle} · ${action}`);
}
function regionScene(bad){
  const d=screenSpec(ex.pose),{w,h}=d,fold=d.partial,camera=ex.region===0||ex.region===2;
  const position=ex.offset/100;
  const cx=fold&&d.wide?w/2:w*position,cy=fold&&!d.wide?h/2:84;
  const lensX=w*position,lensY=fold&&!d.wide?h/2:84;
  const conflict=fold||camera;
  const at=bad||!conflict?cx:position>.5?65:w-65, top=bad||!conflict?cy:84;
  let drawing=rect(0,0,w,h,ink,0)+orb(w*.5,h*.51,Math.min(w,h)*.21)+division(d);
  if(camera)drawing+=rect(lensX-50,lensY-38,100,76,peach,36);
  drawing+=rect(at-34,top-34,68,68,bad&&conflict?'#683839':'#105454',34,tint(bad))+label(at,top+11,'+',tint(bad),35);
  const statusX=fold&&d.wide?w*.75:w/2;
  return svg(drawing+label(statusX,h-46,bad&&conflict?t('热区相交','Intersection'):t('热区可用','Clear target'),tint(bad),25));
}
function widthScene(){
  const d=screenSpec(ex.pose);
  const budget=280+330*ex.scale/100+16;
  const pair=experiment==='split'?ex.width>=620:ex.width>=budget&&ex.height>=240;
  const w=ex.width,h=experiment==='split'?340:ex.height,x=(d.w-w)/2,y=(d.h-h)/2,mid=d.w/2;
  let art=rect(0,0,d.w,d.h,ink,0)+rect(x,y,w,h,'#132a43',12,'#5c8ba4');
  if(pair){
    const left=experiment==='split'?(w-16)*.48:280;
    const tx=x+left+16+(w-left-16)/2,tw=w-left-16;
    art+=rect(x+8,y+8,left-8,h-16,'#183450',9)+orb(x+left/2,y+h/2,Math.min(left*.27,h*.3));
    art+=label(tx,y+h*.38,'Aster Vale','#f1f8ff',experiment==='split'?29:ex.scale*.23)+label(tx,y+h*.54,'20:10',mint,20);
    for(let j=0;j<3;j++)art+=rect(tx-tw*.34,y+h*.67+j*14,tw*(j===2?.42:.68),5,'#6082a7',2);
  }else if(experiment==='split'&&ex.notes){
    art+=label(mid,y+60,'Aster Vale · 20:10',mint,26)+label(mid,y+111,t('观测笔记','Observation notes'),'#d9e5ff',21);
    for(let j=0;j<5;j++)art+=rect(x+24,y+145+24*j,w-48-(j===4?40:0),7,'#5c7da3',3);
  }else{
    art+=orb(mid,y+h*.25,Math.min(h*.185,58))+label(mid,y+h*.56,'Aster Vale · 20:10','#fff',Math.min(25,h*.123))+
      rect(mid-78,y+h*.67,156,Math.min(48,h*.266),mint,24)+
      label(mid,y+h*.67+Math.min(31,h*.18),t('详情','Details'),ink,18);
  }
  return svg(art+label(mid,y-12,`${w} × ${h} pt`,mint,18));
}
function barScene(bad){
  const {w:W,h:H}=screenSpec(ex.pose);
  const b=ex.bar?64:0,side=ex.edge===1;
  const gutter=experiment==='bridge'?ex.left:0,n=bad?2:1;
  const x=gutter*n,right=(gutter+(experiment==='custom'&&side?b:0))*n,bottom=experiment==='custom'&&!side?b*n:0;
  const w=W-x-right,h=H-bottom;
  let art=rect(0,0,W,H,ink,0)+rect(x+6,6,w-12,h-12,'#172e49',20,tint(bad));
  if(experiment==='custom'&&ex.bar){
    art+=side?rect(W-b,0,b,H,'#2c4a68',0):rect(0,H-b,W,b,'#2c4a68',0);
    for(let i=0;i<4;i++)art+=rect(side?W-41:(i+.5)*W/4-9,side?(i+.5)*H/4-9:H-41,18,18,i?'#87a7c9':mint,9);
  }
  if(experiment==='bridge')art+=line(gutter,0,gutter,H,mint,'4 4')+line(W-gutter,0,W-gutter,H,mint,'4 4');
  return svg(art+orb(x+w/2,h*.36,Math.min(w*.205,h*.17))+label(x+w/2,h*.66,'Aster Vale','#fff',28)+label(x+w/2,h*.66+40,w+' × '+h,tint(bad),22));
}
function scrollScene(bad){
  const {w,h}=screenSpec(ex.pose);
  const row=66*ex.scale/100,progress=ex.progress/100;
  const offset=(11+progress)*(bad?66:row),start=Math.floor(offset/row),top=64;
  let art=rect(0,0,w,h,ink,0);
  for(let i=start;i<start+Math.ceil(h/row)+1;i++){
    const y=top+i*row-offset;
    art+=rect(16,y+3,w-32,row-6,i===11?'#1b5e59':steel)+
      label(32,y+row/2+7,t('第 '+(i+1)+' 夜','Night '+(i+1)),i===11?mint:'#d7e3f7',21,'start')+
      label(w-33,y+row/2+7,['Aster Vale','Lyra Drift','Ember Arc'][i%3],'#d7e3f7',19,'end');
  }
  art+=rect(0,0,w,top,ink,0)+label(w/2,42,'ID  r'+pad(start+1)+'   ·   '+Math.round((offset/row-start)*100)+'%',tint(bad),23)+line(0,top,w,top,tint(bad));
  return svg(art);
}
function keyboardScene(bad){
  const {w,h:H}=screenSpec(ex.pose),h=ex.keyboard,y=bad?H-75:H-75-h;
  return svg(rect(0,0,w,H,ink,0)+rect(20,22,w-40,49,steel)+label(38,54,Array.from(ex.query).slice(0,18).join('')||'…','#fff',21,'start')+
    label(38,108,'Cedar Lake',mint,21,'start')+rect(0,y-12,w,87,ink,0)+line(0,y-12,w,y-12,steel)+
    label(79,y+34,t('取消','Cancel'),'#b2d5f1',21)+rect(w-152,y,128,52,mint,26)+label(w-88,y+34,t('完成','Done'),ink,21)+
    (h?rect(0,H-h,w,h,'#39506b',0)+(h>36?label(w/2,H-h/2+7,`${h} pt`,'#d5e3f7',21):''):''));
}
function stateScene(bad){
  const {w,h}=screenSpec(ex.pose),lost=bad&&ex.changed,names=['Aster Vale','Lyra Drift','Ember Arc'];
  const q=lost?'—':ex.query||'—',a=lost?0:ex.target;
  const zoom=lost?1:ex.zoom/100,focus=lost?50:ex.focus;
  return svg(rect(0,0,w,h,ink,0)+rect(24,24,w-48,56,steel)+label(42,60,Array.from(q).slice(0,17).join(''),'#fff',21,'start')+
    orb(w/2+(50-focus)*w*.005,h*.48,Math.min(h*.19,w*.22,37*zoom))+
    line(w/2-21,h*.48,w/2+21,h*.48,'white')+line(w/2,h*.48-21,w/2,h*.48+21,'white')+
    label(w/2,h-99,names[a],tint(bad),30)+label(w/2,h-53,zoom.toFixed(1)+'×   ·   x '+(focus/100).toFixed(2),'#c4dbf7',23));
}
function htmlScene(bad){
  if(experiment==='background'){
    return `<div class="strip-sim" style="width:${ex.width}px"><div style="width:${bad?320:ex.width}px"></div><b>Aster Vale</b></div>`;
  }
  if(experiment==='touch'){
    const actual=ex.moved?74:26, hit=bad?26:actual;
    return `<button class="hit-sim" data-hit="${hit}" aria-label="${t('测试点击热区','Test hit area')}"><span style="left:${actual}%">+</span><i style="left:${hit}%"></i><em>${t('点击圆形或虚线框','Tap the circle or outline')}</em></button>`;
  }
  const words=ex.long?t('当所选天体越过西侧山脊，到达今晚的最佳观测位置时提醒我','Remind me when the selected target reaches its best position above the western ridge'):t('观测提醒','Reminders');
  if(experiment==='type'){
    return `<div class="type-sim ${bad?'bad':''}"><div style="font-size:${ex.scale*.16}px"><span>${words}</span><i></i></div><footer>Cedar Ridge &nbsp; · &nbsp; 20:10</footer></div>`;
  }
  return `<div class="short-wrap"><div class="short-sim ${bad?'bad':''}" style="height:${ex.height}px" tabindex="0">
    <div style="height:${bad?126:Math.min(100,ex.height*.19)}px"></div><b>Aster Vale</b>
    <p style="font-size:${ex.scale*.142}px">${words}</p>
    <button data-act="advance" ${bad&&ex.height<230?'tabindex="-1"':''}>${ex.advance?t('已完成','Completed'):t('继续','Continue')}</button></div></div>`;
}
function describeExperiment(){
  switch(experiment){
    case 'safe':return `W = ${screenSpec(ex.pose).w}  ·  L = ${ex.left}  ·  R = ${ex.right}  ·  Δx = ${(ex.left-ex.right)/2} pt`;
    case 'pose':case 'system':{
      const d=screenSpec(ex.pose);
      const note={
        closed:t('折叠竖屏，单栏保留目标和操作。','Closed portrait. Keep the target and action together.'),
        turned:t('折叠横屏，用紧凑高度检验操作是否仍然可见。','Closed landscape. Verify important actions at a compact height.'),
        table:t('部分展开，横向折痕将星图和计划分到上下两侧。','Partially open. A horizontal fold separates the chart above from the plan below.'),
        book:t('部分展开，纵向折痕将星图和计划分到左右两侧。','Partially open. A vertical fold separates the chart from the plan.'),
        portrait:t('内屏竖向展开，给图像和说明更多高度。','Open portrait. More height is available for art and notes.'),
        landscape:t('内屏横向展开，有足够空间并排阅读。','Open landscape. Read the two panes side by side.')
      }[d.id];
      return note+' '+(d.side?t('本例用侧栏。','This example uses a side bar.'):t('本例用底栏。','This example uses a bottom bar.'));
    }
    case 'split':return t('调整内层容器宽度。单栏时可单独打开详情。','Resize the inner container. Use Details in a single pane.');
    case 'background':return t('只调整子容器宽度，比较背景的覆盖范围。','Resize the inner container and compare the background coverage.');
    case 'measure':return `${t('双栏所需','Pair needs')} ≥ ${(296+330*ex.scale/100).toFixed(1)} × 240 pt`;
    case 'region':return t('折痕固定在内屏中线，滑杆只移动模拟摄像头。检查完整热区能否避开两者。','The fold stays on the inner midline. The slider moves only the simulated camera. Check the entire hit area.');
    case 'scroll':return `r12 · ${ex.progress}%  /  ${t('新偏移量','Restored offset')} ${((11+ex.progress/100)*66*ex.scale/100).toFixed(1)} pt`;
    case 'keyboard':return t('键盘上方剩余','Space above keyboard')+' '+(screenSpec(ex.pose).h-ex.keyboard)+' pt';
    case 'bridge':return t('每边只增加一次','Add this amount once per side')+' · '+ex.left+' pt';
    case 'touch':return t('圆形是绘制位置，虚线是命中范围。点击查看结果。','The circle is visible. The outline receives taps. Try both.');
    case 'adaptive':return t('尝试在两块区域内向下滚动，再点击继续。','Scroll each panel and try Continue.');
    case 'state':return t('关闭再打开形态变化，比较搜索词、选中目标和星图。','Toggle the resize. Compare query, selection and chart.');
    default:return DB[lang].chapters[chapter].verify;
  }
}
function redraw(){
  const drawing=$('#drawing');
  if(!drawing)return;
  const d=screenSpec(ex.pose);
  screenUpdate('bench',ex);
  const offset=$('[data-input="offset"]');
  if(offset)offset.disabled=![0,2].includes(ex.region);
  const fn=({pose:poseScene,system:poseScene,measure:widthScene,split:widthScene,safe:safeScene,
    region:regionScene,custom:barScene,bridge:barScene,scroll:scrollScene,keyboard:keyboardScene,state:stateScene})[experiment]||htmlScene;
  drawing.className=scenes.includes(experiment)&&ex.mode===0?'dual':'single';
  if(!scenes.includes(experiment)) drawing.innerHTML=screenFrame(d,fn(false),'bench');
  else drawing.innerHTML=[true,false].filter(b=>!ex.mode||(b?ex.mode===1:ex.mode===2)).map(b=>
    `<div class="scene ${b?'fault':'repair'}"><small>${b?t('错误','Fault'):t('修复','Repair')}</small>${screenFrame(d,fn(b),'bench')}</div>`).join('');
  fitScreens();
  $('#readout').textContent=describeExperiment();
  $$('#bench [data-value]').forEach(o=>o.value=ex[o.dataset.value]+o.dataset.unit);
  $$('#bench [data-k]').forEach(el=>el.setAttribute('aria-pressed',String(ex[el.dataset.k]===Number(el.dataset.i))));
}
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.matches('[data-input]'))ex[el.dataset.input]=Number(el.value);
  else if(el.matches('[data-toggle]'))ex[el.dataset.toggle]=el.checked;
  else if(el.matches('[data-query]'))ex.query=el.value;
  else return;
  redraw();
});
function switchCase(i){
  selectedFault=i;
  openExperiment();
  labRender(defaultLab());
}
document.addEventListener('change',e=>{
  if(e.target.id==='case-select')switchCase(Number(e.target.value));
});
document.addEventListener('click',e=>{
  const part=e.target.closest('[data-k]');
  if(part){
    const key=part.dataset.k;
    ex[key]=Number(part.dataset.i);
    if(key==='region'){
      const d=screenSpec(ex.pose);
      if([1,2].includes(ex.region))ex.pose=d.wide?'book':'table';
      else if(d.partial)ex.pose=d.wide?'landscape':'portrait';
    }
    redraw();return;
  }
  const panel=e.target.closest('[data-hit]');
  if(panel){
    const bounds=$('i',panel).getBoundingClientRect();
    const hit=e.detail===0||(e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom);
    $('em',panel).textContent=hit?t('命中 · 计划已更新','Hit · Plan updated'):t('未命中','Miss');
    return;
  }
  const action=e.target.closest('[data-act]')?.dataset.act;
  if(action==='next-case'){switchCase((selectedFault+1)%10);$('#workbench').scrollIntoView();}
  if(action==='advance'){ex.advance=1;e.target.textContent=t('已完成','Completed');}
  if(action==='swap'){
    [ex.left,ex.right]=[ex.right,ex.left];
    $$('#bench [data-input]').forEach(el=>el.value=ex[el.dataset.input]);redraw();
  }
  if(action==='reset-ex'){
    ex=defaults();
    $('#bench .controls').innerHTML=experimentControls();redraw();
  }
  if(action==='maximize'){
    const bench=$('#bench'),modal=$('#overlay');
    const marker=document.createElement('div');
    bench.replaceWith(marker);
    showDialog(t('交互实验','Interactive lab'),'','bench-dialog');
    $('#modal-body').append(bench);fitScreens();
    modal.addEventListener('close',()=>{marker.replaceWith(bench);fitScreens();},{once:true});
  }
});
