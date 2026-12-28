/* Vigilio Performance v304 */
window.VigilioPerformance=(()=>{
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const velocity=(e,target)=>{
 const r=target.getBoundingClientRect();
 return Math.round(32+95*clamp((e.clientY-r.top)/Math.max(1,r.height),0,1));
};
// One owner per pointer. End gestures even when a view is replaced mid-stroke.
function gesture(el,start,move,stop){
 const fingers=new Map();
 const end=e=>{
  const f=fingers.get(e.pointerId);
  if(!f)return;
  fingers.delete(e.pointerId);
  stop(f,e);
  if(!fingers.size){
   window.removeEventListener('blur',clear);
   document.removeEventListener('lostpointercapture',end,true);
   observer.disconnect();
  }
 };
 const clear=()=>{for(const pointerId of fingers.keys())end({pointerId})};
 const observer=new MutationObserver(()=>{if(!el.isConnected)clear()});
 el.onpointerdown=e=>{
  if(e.button!==0||fingers.has(e.pointerId))return;
  const f=start(e);
  if(!f)return;
  e.preventDefault();
  fingers.set(e.pointerId,f);
  if(fingers.size===1){
   window.addEventListener('blur',clear);
   document.addEventListener('lostpointercapture',end,true);
   observer.observe(document.body,{subtree:true,childList:true});
  }
  try{el.setPointerCapture(e.pointerId)}catch{end(e)}
 };
 el.onpointermove=e=>{const f=fingers.get(e.pointerId);if(f)move(f,e)};
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
}
function cross(from,to,play){
 if(from===to)return;
 const d=Math.sign(to-from);
 for(let i=from+d;i!==to+d;i+=d)play(i);
}
function keyboard(wrap,tr,st){
 const keys=[...wrap.querySelectorAll('[data-skbnote]')];
 const whites=keys.filter(k=>k.classList.contains('whitekey'));
 const press=(f,b,e)=>{
  if(f.key)window.vdLiveNoteOff(f.key);
  const pitch=+b.dataset.skbnote;
  f.key='skb_'+tr.id+'_p'+e.pointerId+'_'+pitch;
  window.vdLiveNoteOn(f.key,pitch,{track:tr,vel:velocity(e,b)});
  f.b=b;
 };
 gesture(wrap,e=>{
  const b=e.target.closest('[data-skbnote]');
  if(!b)return;
  if(st.hold){
   const n=+b.dataset.skbnote,id='skb_'+tr.id+'_'+n;
   if(st.held.delete(n))window.vdLiveNoteOff(id);
   else{st.held.add(n);window.vdLiveNoteOn(id,n,{track:tr,vel:velocity(e,b)})}
   b.classList.toggle('latched',st.held.has(n));
   return {};
  }
  const f={};press(f,b,e);return f;
 },(f,e)=>{
  if(!f.b||!wrap.isConnected)return;
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-skbnote]');
  if(!b||!wrap.contains(b)||b===f.b)return;
  // Traverse white keys only on the exposed lower half of the keyboard.
  const white=b.classList.contains('whitekey')&&f.b.classList.contains('whitekey');
  const row=white?whites:keys;
  cross(row.indexOf(f.b),row.indexOf(b),i=>press(f,row[i],e));
 },f=>{if(f.key)window.vdLiveNoteOff(f.key)});
}
// Bridge lanes run from the highest string to the lowest. Interpolate skipped
// lanes and allow a new attack when the player reverses direction.
function sweep(el,count,hit,finish=()=>{}){
 const at=e=>{
  const r=el.getBoundingClientRect();
  return clamp(Math.floor((e.clientY-r.top)*count/Math.max(1,r.height)),0,count-1);
 };
 gesture(el,e=>{
  const f={i:at(e),y:e.clientY,t:e.timeStamp,id:e.pointerId};
  hit(f.i,velocity(e,el),0,f,e);
  return f;
 },(f,e)=>{
  const i=at(e);
  if(i===f.i)return;
  const speed=Math.abs(e.clientY-f.y)/Math.max(4,e.timeStamp-f.t);
  const v=clamp(Math.round(52+speed*36),50,126);
  cross(f.i,i,j=>hit(j,v,Math.sign(i-f.i),f,e));
  f.i=i;f.y=e.clientY;f.t=e.timeStamp;
 },finish);
}
function sweepKeys(strip,selector,play,end=()=>{}){
 const keys=[...strip.querySelectorAll(selector)];
 gesture(strip,e=>{
  const i=keys.indexOf(e.target.closest(selector));
  if(i===-1)return;
  play(keys[i],e);return {i};
 },(f,e)=>{
  const i=keys.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest(selector));
  if(i<0)return;
  if(keys[i].parentElement!==keys[f.i].parentElement)play(keys[i],e);
  else cross(f.i,i,j=>play(keys[j],e));
  f.i=i;
 },(_,e)=>end(e));
}
function guitar(host,tr,grip,ui,api){
 const grid=host.querySelector('.gp-grid'),bar=host.querySelector('.gp-live');
 if(!grid||!bar)return;
 const rows=[...grid.querySelectorAll('.nut')],byString=new Map(grip.map(x=>[x.string,x]));
 const state=()=>bar.querySelector('[data-gpmode]')?.value||'brush';
 const summary=bar.querySelector('output'),chord=summary.textContent;
 const reset=()=>{grid.style.removeProperty('--pick-y');summary.textContent=chord};
 const mark=i=>{summary.textContent='S'+(i+1);grid.style.setProperty('--pick-y',rows[i].offsetTop+rows[i].offsetHeight/2+'px')};
 const sound=(x,art,v)=>{
  if(!x)return;
  mark(x.string-1);
  api.pluck(x.p,x.string,ui.mute?'palmMute':art,v);
 };
 const stroke=up=>{
  const list=up?[...grip].reverse():grip;
  const gap=clamp(tr.pluginParams.strumMs??11,0,50);
  list.forEach((x,i)=>api.later(()=>{if(grid.isConnected)sound(x,up?'up':'down',Math.max(80,110-i*3))},i*gap));
  api.later(reset,list.length*gap+120);
 };
 bar.querySelectorAll('[data-sweep]').forEach(b=>b.onclick=()=>stroke(b.dataset.sweep==='up'));
 const palm=bar.querySelector('[data-palm]');
 palm.onclick=()=>{ui.mute=!ui.mute;palm.setAttribute('aria-pressed',String(ui.mute))};
 function keys(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
  if(!['ArrowDown','ArrowUp','KeyM'].includes(e.code))return;
  e.preventDefault();e.stopPropagation();
  if(!e.repeat){
   if(e.code==='KeyM')palm.click();else stroke(e.code==='ArrowUp');
  }
 }
 bar.onkeydown=grid.onkeydown=keys;
 grid.tabIndex=0;
 grid.setAttribute('aria-label','Rasgueo. Flechas arriba y abajo para tocar. M para apagar.');
 const y=e=>{
  const r=rows[0].getBoundingClientRect();
  return clamp(Math.floor((e.clientY-r.top)/Math.max(1,r.height)),0,rows.length-1);
 };
 gesture(grid,e=>{
  const b=e.target.closest('[data-gpn]');
  if(!b)return;
  const i=+b.dataset.string-1,kind=state();
  if(kind==='edit'){api.edit(i,+b.dataset.gpn-Number(rows[i].dataset.gpn));return}
  grid.focus({preventScroll:true});
  const f={kind,i,t:e.timeStamp,y:e.clientY,id:'neck_'+tr.id+'_'+e.pointerId};
  if(kind==='solo'){
   f.n=+b.dataset.gpn;
   api.start(f.id,f.n,i+1,ui.mute?'palmMute':null,100);
  }else{
   const upwards=i+1===grip.at(-1)?.string;
   sound(byString.get(i+1),upwards!==e.shiftKey?'up':'down',100);
  }
  return f;
 },(f,e)=>{
  if(f.kind==='solo'){
   const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-gpn]');
   if(b&&grid.contains(b)&&+b.dataset.string===f.i+1&&+b.dataset.gpn!==f.n){
    const from=f.n;
    window.vdLiveNoteOff(f.id);f.n=+b.dataset.gpn;
    api.start(f.id,f.n,f.i+1,ui.mute?'palmMute':'slide',96,from);
    f.bend=0;
   }
   const cents=clamp(Math.round((f.y-e.clientY)*4),-200,200);
   if(cents!==(f.bend||0)){api.bend(f.id,cents,f.i);f.bend=cents}
   return;
  }
  const i=y(e);
  if(i===f.i)return;
  const v=clamp(Math.round(52+36*Math.abs(e.clientY-f.y)/Math.max(4,e.timeStamp-f.t)),52,126);
  cross(f.i,i,j=>sound(byString.get(j+1),i>f.i?'up':'down',v));
  f.i=i;f.t=e.timeStamp;f.y=e.clientY;
 },f=>{
  if(f.kind==='solo'){if(f.bend)api.bend(f.id,0,f.i);window.vdLiveNoteOff(f.id)}
  reset();
 });
}

// A performance surface changes the sounding voice without rewriting its preset.
function surface(model,id,family,noteName){
 const strings=family==='vorchestra',brass=family==='vbrass';
 const slide=brass&&/Trombone/.test(id);
 const valve=brass&&!slide&&['trumpetBb','trumpetC','mutedTrumpet','flugelhorn','cornet'].includes(id);
 const base=slide?(id==='bassTrombone'?46:58):valve?(id==='trumpetC'?60:58):model.root;
 const offsets=slide||valve?[0,-1,-2,-3,-4,-5,-6]:[0,2,4,5,7,9,11,12];
 const labels=valve?['0','2','1','1+2','2+3','1+3','1+2+3']:null;
 const label=strings?'Arco':slide?'Vara':valve?'Pistones':'Soplo';
 const axis=strings?'Presión ↑ · Contacto →':'Soplo ↑ · Brillo →';
 return `<details class="vi-touch"><summary>Interpretar · ${label} / XY</summary>
 <div>${slide?'Posición de la vara':valve?'Combinación de pistones':'Notas'} · ${valve||slide?'ejercicio cromático en tono real':'elige una altura'}
 ${offsets.map((d,i)=>`<button type="button" data-ex-note="${base+d}" aria-pressed="${!i}">${valve?labels[i]+' · ':slide?i+1+' · ':''}${noteName(base+d)}</button>`).join('')}</div>
 <button type="button" data-ex-xy aria-label="${axis}. Mantén y arrastra para tocar, o pulsa espacio.">${axis}<output></output></button></details>`;
}
function express(host,tr,engine,record,update){
 const pad=host.querySelector('[data-ex-xy]');
 if(!pad)return;
 const choices=host.querySelectorAll('[data-ex-note]');
 let n=+choices[0].dataset.exNote,active=null;
 for(const b of choices)b.onclick=()=>{
  n=+b.dataset.exNote;
  for(const other of choices)other.setAttribute('aria-pressed',String(other===b));
 };
 function play(f,e,first=false){
  const r=pad.getBoundingClientRect();
  const x=clamp(Math.round(127*(e.clientX-r.left)/r.width),0,127);
  const y=clamp(Math.round(127*(r.bottom-e.clientY)/r.height),0,127);
  if(x===f.x&&y===f.y)return;
  if(f.x!==x)record(tr,176,[74,x]);
  if(f.y!==y)record(tr,176,[2,y]);
  f.x=x;f.y=y;
  const values={...engine.convert('breath',y),...engine.convert('timbre',x)};
  if(first){
   f.input=values;
   window.vdLiveNoteOn(f.key,n,{track:tr,channel:0,vel:100,windInput:f.input});
  }else{Object.assign(f.input,values);update(f.key,values)}
  pad.style.setProperty('--x',100*x/127+'%');
  pad.style.setProperty('--y',100*(1-y/127)+'%');
  pad.querySelector('output').textContent=' · '+y+' / '+x;
 }
 function start(e){
  if(active)return;
  active={key:'xy_'+tr.id+'_'+e.pointerId};
  play(active,e,true);return active;
 }
 function release(f){
  window.vdLiveNoteOff(f.key);
  if(active===f)active=null;
 }
 gesture(pad,start,play,release);
 pad.onclick=e=>{
  if(e.detail!==0||active)return;
  const r=pad.getBoundingClientRect(),f=start({clientX:r.left+r.width*.55,clientY:r.top+r.height*.28,pointerId:'kb'});
  setTimeout(()=>release(f),360);
 };
}
function padMode(){
 return '<label class="vi-repeat">Golpe <select data-vi-repeat aria-label="Repetición de golpes"><option value="1">Normal</option><option value="flam">Flam</option><option value="8">Roll 1/8</option><option value="16">Roll 1/16</option><option value="24">Roll 1/16T</option><option value="32">Roll 1/32</option></select></label>';
}
function percussion(b,mode,tempo,hit,enabled=()=>true){
 if(!mode)return;
 b.style.touchAction='none';
 const activate=e=>{
  const v=e.detail===0&&e.type==='click'?105:velocity(e,b);
  if(mode.value==='flam'){
   hit(Math.round(v*.5));setTimeout(()=>{if(b.isConnected)hit(v)},28);
   return {};
  }
  hit(v);
  const division=+mode.value,f={v};
  if(division>1&&e.type!=='click'){
   let next=performance.now();
   const schedule=()=>{
    const ms=240000/(Math.max(1,tempo())*division);
    next=Math.max(next+ms,performance.now()+ms*.5);
    f.timer=setTimeout(()=>{if(b.isConnected&&enabled()){hit(f.v);schedule()}},next-performance.now());
   };
   schedule();
  }
  return f;
 };
 gesture(b,e=>enabled()?activate(e):null,(f,e)=>{f.v=velocity(e,b)},f=>clearTimeout(f.timer));
 const fallback=b.onclick;
 b.onclick=e=>{
  if(!enabled())return fallback?.(e);
  if(!e.detail)activate(e);
 };
}
function drumPadFamily(pad){
 const name=(pad.name||'').toLowerCase();
 if(/\b(kick|bombo|sub)\b/.test(name))return 'kick';
 if(/\b(snare|caja|rim|rimshot|clap)\b/.test(name))return 'snare';
 if(/\b(hi[ -]?hat|hats?|ride|crash|cymbal|shaker|plato)\b/.test(name))return 'hat';
 if(/\b(tom|perc|fx|impact|zap|conga|bongo)\b/.test(name))return 'perc';
 const model=pad.synthModel||pad.type;
 return model==='sub'?'kick':['kick','snare','hat'].includes(model)?model:'perc';
}
// Canvas and accessible SVG share grid hierarchy and pad captions.
function rollDivisions(stepW,tm,grid,pal,stroke){
 const px=grid.steps*stepW;
 // At very low zoom, draw every nth subdivision rather than overlapping pixels.
 const minor=grid.steps*Math.max(1,Math.ceil(3/Math.max(px,1e-6)));
 const aligns=(step,division)=>division>0&&Math.abs(step/division-Math.round(step/division))<1e-6;
 const onBar=step=>aligns(step,tm.stepsPerBar);
 stroke(minor,pal.pianoSubLine,1,step=>onBar(step)||aligns(step,tm.stepPerBeat));
 stroke(tm.stepPerBeat,pal.pianoBeatLine,1,step=>onBar(step)||aligns(step,grid.steps),.38);
 if(grid.steps>0)stroke(tm.stepPerBeat,pal.pianoBeatLine,1,step=>onBar(step)||!aligns(step,grid.steps));
 stroke(tm.stepsPerBar,pal.pianoBarLine,1.5);
}

function padCaption(escapedName){
 return '<b><i class="vd-drum-dot" aria-hidden="true"></i><span class="vd-drum-name">'+escapedName+'</span></b>'
}
function clipVelocity(v){return clamp(((v??100)-20)/107,0,1)}
// Canonical labels for new Academy tracks. Accept older lesson payloads without
// renaming user tracks or persisted projects.
const lessonTracks=Object.freeze(['Drums','Bass','Pad','Melody']);
const oldLessonTracks=['Batería','Bajo','Fondo','Melodía'];
function lessonRole(name){
 const index=lessonTracks.indexOf(name);
 return ['drum','sub','pad','lead'][index<0?oldLessonTracks.indexOf(name):index]
}
return {lessonTracks,lessonRole,clipVelocity,rollDivisions,drumPadFamily,padCaption,gesture,guitar,keyboard,sweep,sweepKeys,velocity,surface,express,percussion,padMode};
})();
