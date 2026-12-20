/* Vigilio Modulation v201 */
window.VigilioMod=(()=>{
 'use strict';
 const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const num=(x,f,a=0,b=1)=>Number.isFinite(x)?clip(x,a,b):f;
 const waves={sine:'Seno',triangle:'Triángulo',up:'Rampa ↑',down:'Rampa ↓',square:'Cuadrada',random:'Aleatorio · S&H',draw:'Dibujo'};
 const divisions={'4 compases':-4,'2 compases':-2,'1 compás':-1,'1/2':2,'1/4.':1.5,'1/4':1,'1/4T':2/3,'1/8':.5,'1/8T':1/3,'1/16':.25,'1/16T':1/6,'1/32':.125};
 const LIMIT=24, ROUTES=32;
 const defaults=()=>({shape:'sine',rate:'1/4',hz:1,depth:1,phase:0,offset:0,jitter:0,smooth:0,restart:false,on:true,seed:Math.floor(Math.random()*1e8),targets:[]});
 const presets={
  Pump:[[0,0,-.55],[.55,1],[1,1]],
  Gate:[[0,1,0,true],[.375,0,0,true],[.5,1,0,true],[.75,0,0,true],[1,0]],
  Rebote:[[0,1,.6],[.25,.05],[.375,.7],[.625,0],[.75,.5],[1,0]],
  Pulso:[[0,0],[.125,1],[.5,.15],[.625,.75],[1,0]],
  Escalera:[[0,.25,0,true],[.25,.5,0,true],[.5,.75,0,true],[.75,1,0,true],[1,1]],
  Subida:[[0,0],[1,1]],Bajada:[[0,1],[1,0]]
 };
 const kind=l=>l?.kind==='macro'||l?.kind==='shaper'||l?.kind==='follow'?l.kind:'lfo';
 const macroKey=l=>'macro:'+l.id;
 const makeId=()=>Math.random().toString(36).slice(2)+Date.now().toString(36);
 const cleanName=v=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,32):'';
 // Points are [phase, level, curvature to the next point, hold].
 function points(input){
  const m=new Map();
  for(const a of Array.isArray(input)?input.slice(0,65):[]){
   if(!Number.isFinite(a?.[0])||!Number.isFinite(a[1]))continue;
   const x=clip(a[0]);
   m.set(x,[x,clip(a[1]),num(a[2],0,-1),a[3]==='jump'?'jump':a[3]===true]);
  }
  if(m.size<2)return points(presets.Pump);
  const sorted=[...m.values()].sort((a,b)=>a[0]-b[0]);
  sorted[0][0]=0;sorted.at(-1)[0]=1;
  return sorted;
 }
 function segment(a,x){
  let lo=0,hi=a.length-1;
  while(lo+1<hi){const mid=(lo+hi)>>1;if(a[mid][0]<=x)lo=mid;else hi=mid;}
  const [x0,y,c,hold]=a[lo],b=a[hi];
  if(hold)return hold==='jump'&&x>x0?b[1]:y;
  const u=clip((x-x0)/(b[0]-x0));
  return y+(b[1]-y)*(c>0?u**(1+c*4):c<0?1-(1-u)**(1-c*4):u);
 }
 function response(r,x){
  const u=r.curve>0?x**(1+r.curve*3):r.curve<0?1-(1-x)**(1-r.curve*3):x;
  return r.lo+(r.hi-r.lo)*u;
 }
 function macroSpecs(list){
  return (list||[]).filter(l=>kind(l)==='macro').map((l,i)=>({
   id:macroKey(l),label:'Macro '+(i+1)+(l.name?' · '+l.name:''),min:0,max:100,unit:'%',scale:'linear'
  }));
 }
 function sanitize(list){
  if(!Array.isArray(list))return [];
  const ids=new Set();
  return list.slice(0,LIMIT).filter(l=>l&&typeof l==='object').map(l=>{
   const seen=new Set(),targets=[];
   for(const r of Array.isArray(l.targets)?l.targets.slice(0,ROUTES):[]){
    if(typeof r?.field!=='string'||!r.field||r.field.length>240||seen.has(r.field))continue;
    if(kind(l)==='macro'&&r.field.startsWith('macro:'))continue;
    const curve=kind(l)==='macro'?num(r.curve,0,-1,1):0;
    targets.push({...(curve?{curve}:{}),field:r.field,lo:num(r.lo,.25),hi:num(r.hi,.75),on:r.on!==false});
    seen.add(r.field);
   }
   const meta={on:l.on!==false,depth:num(l.depth,1),targets};
   const source=typeof l.source==='string'?l.source.slice(0,160):'';
   if(kind(l)==='follow'){
    const low=num(l.low,20,20,16000);
    return {...meta,kind:'follow',source,name:cleanName(l.name),attack:num(l.attack,5,.1,500),
     hold:num(l.hold,0,0,500),release:num(l.release,120,1,3000),gain:num(l.gain,6,-36,48),
     low,high:num(l.high,20000,low+1,20000),rms:!!l.rms,targets:targets.filter(r=>audioField(r.field))};
   }
   if(kind(l)==='macro'){
    let id=typeof l.id==='string'&&/^[a-zA-Z0-9_-]{1,56}$/.test(l.id)?l.id:'m'+ids.size;
    if(ids.has(id)){let n=ids.size;do{id='m'+n++;}while(ids.has(id));}
    ids.add(id);
    const scenes=(Array.isArray(l.scenes)?l.scenes:[]).slice(0,16).filter(v=>cleanName(v?.name)).map(v=>({name:cleanName(v.name),value:num(v.value,.5)}));
    return {...meta,kind:'macro',scenes,name:cleanName(l.name),id,value:num(l.value,.5)};
   }
   if(kind(l)==='shaper')Object.assign(meta,{kind:'shaper',name:cleanName(l.name),source,midi:!!l.midi,postFx:!!l.postFx,repeat:!!l.repeat,
    note:Math.round(num(l.note,-1,-1,127)),velocity:Math.round(num(l.velocity,1,1,127)),points:points(l.points),grid:[0,4,8,12,16,24,32,64].includes(l.grid)?l.grid:16});
   return {...meta,shape:Object.hasOwn(waves,l.shape)?l.shape:'sine',rate:l.rate==='Hz'||Object.hasOwn(divisions,l.rate)?l.rate:'1/4',
    hz:num(l.hz,1,.01,20),phase:num(l.phase,0),offset:num(l.offset,0,-1),jitter:num(l.jitter,0),smooth:num(l.smooth,0),
    restart:l.restart===true&&!meta.midi,seed:num(l.seed,1,0,2147483647)|0,
    curve:kind(l)==='shaper'?undefined:Array.from({length:33},(_,i)=>num(l.curve?.[i],.5-.5*Math.cos(i*Math.PI/16)))};
  });
 }
 function random(seed,i){
  let x=Math.imul((i|0)^seed,0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return ((x^(x>>>16))>>>0)/4294967296;
 }
 function wave(l,t){
  const n=Math.floor(t),u=t-n;
  if(l.kind==='shaper')return segment(l.points,u);
  switch(l.shape){
   case 'triangle':return 1-Math.abs(2*u-1);
   case 'up':return u;
   case 'down':return 1-u;
   case 'square':return u<.5?1:0;
   case 'random':return random(l.seed,n);
   case 'draw':{const i=Math.floor(u*32);return l.curve[i]+(l.curve[i+1]-l.curve[i])*(u*32-i);}
   default:return .5-.5*Math.cos(2*Math.PI*u);
  }
 }
 function sample(l,t){
  if(l.jitter){
   const i=Math.floor(t),a=random(l.seed+47,i),b=random(l.seed+47,i+1);
   t+=l.jitter*.72*(a+(b-a)*(t-i)-.5);
  }
  let y=wave(l,t);
  if(l.smooth){
   const d=l.smooth*.04;
   for(let i=1;i<=5;i++)y+=wave(l,t-i*d);
   y/=6;
  }
  return clip(y+l.offset);
 }
 // Integrate quarter notes and seconds once per tempo segment. A seek never reseeds the LFO.
 function clock(project){
  const events=project.tempoMap?.length>1?[...project.tempoMap].sort((a,b)=>a.bar-b.bar):[];
  const parts=[];
  function add(ev,bar){
   const last=parts.at(-1),q=4*(ev.tsNum||project.tsNum||4)/(ev.tsDen||project.tsDen||4);
   const bpm=clip(ev.bpm||project.bpm||140,40,300);
   parts.push({bar,q,bpm,dur:60*q/bpm,sec:last?last.sec+(bar-last.bar)*last.dur:0,beat:last?last.beat+(bar-last.bar)*last.q:0});
  }
  add(project,0);
  for(const ev of events)if(Number.isFinite(ev.bar)&&ev.bar>=0)add(ev,ev.bar);
  let i=0;
  function at(k,x){
   while(i>0&&parts[i][k]>x)i--;
   while(i+1<parts.length&&parts[i+1][k]<=x)i++;
   return parts[i];
  }
  return {parts,bar(sec){const p=at('sec',sec);return p.bar+(sec-p.sec)/p.dur;},
   phase(l,bar){
    const p=at('bar',bar),u=bar-p.bar,div=divisions[l.rate],whole=Math.floor(bar),delta=bar-whole;
    const root=l.restart?at('bar',whole):null;
    return l.phase+(l.rate==='Hz'?(p.sec+u*p.dur-(root?root.sec+(whole-root.bar)*root.dur:0))*l.hz:
      div<0?(l.restart?delta:bar)/-div:(p.beat+u*p.q-(root?root.beat+(whole-root.bar)*root.q:0))/div);
   }};
 }
 function mapped(t,field){
  return Array.isArray(t?.modulators)&&t.modulators.some(l=>l?.on!==false&&l?.depth!==0&&Array.isArray(l?.targets)&&l.targets.some(r=>r?.on!==false&&r?.field===field));
 }
 function valueAtSortedAuto(s,bar,def){
  if(!s?.length)return def;
  if(bar<=s[0].bar)return s[0].v;
  let lo=1,hi=s.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(s[mid].bar<bar)lo=mid+1;else hi=mid;}
  const i=lo;
  if(i<s.length){
    if(bar===s[i].bar)return s[i].v;
    const previous=s[i-1];
    if(previous.shape==='step')return previous.v;
    let u=clip((bar-previous.bar)/(s[i].bar-previous.bar||1),0,1);
    const cv=previous.curve||0;
    if(previous.shape==='s')u=u*u*(3-2*u);
    else if(cv!==0)u=Math.pow(u,cv>0?(1+cv*2.2):(1/(1-cv*2.2)));
    return s[i-1].v+(s[i].v-s[i-1].v)*u;
  }
  return s[s.length-1].v;
 }

 // One detector per follower, shared by every mapped AudioParam.
 function registerFollower(){
  class Envelope extends AudioWorkletProcessor{
   constructor({processorOptions:p}){
    super();
    this.env=0;this.left=0;
    this.attack=1-Math.exp(-1000/(sampleRate*p.attack));
    this.release=1-Math.exp(-1000/(sampleRate*p.release));
    this.hold=Math.round(p.hold*sampleRate*.001);
    this.gain=10**(p.gain/20);
    this.rms=p.rms;
    this.closed=false;
    this.port.onmessage=()=>{this.closed=true;};
   }
   process(inputs,outputs){
    if(this.closed)return false;
    const channels=inputs[0],out=outputs[0][0],a=channels[0],b=channels[1]||a;
    let y=this.env,h=this.left;
    for(let i=0;i<out.length;i++){
     const l=a?a[i]:0,r=b?b[i]:0;
     const x=this.rms?(l*l+r*r)*.5:Math.max(Math.abs(l),Math.abs(r));
     if(x>=y){y+=(x-y)*this.attack;h=this.hold;}
     else if(h>0)h--;
     else y+=(x-y)*this.release;
     out[i]=Math.min(1,this.gain*(this.rms?Math.sqrt(y):y));
    }
    this.env=y;this.left=h;
    return true;
   }
  }
  registerProcessor('vigilio-follow',Envelope);
 }
 const audioField=k=>/^(vol|pan|cutoff|sendA|sendB)$/.test(k)||k.startsWith('dev:');
 function sourceIndex(l,t,p){
  const i=l.source?p.tracks.findIndex(s=>s.id===l.source):p.tracks.findIndex(s=>s===t||s.id===t.id);
  if(i<0)return -1;
  // Audio from downstream groups can contain the destination itself.
  if(l.kind==='follow'&&i!==p.tracks.indexOf(t)&&p.tracks[i].kind==='bus')return -1;
  return i;
 }
 function followerSources(t,p){
  const ids=new Set();
  for(const l of t.modulators||[]){
   if(l.kind!=='follow'||l.on===false||l.depth===0||!l.targets?.some(r=>r.on!==false))continue;
   const i=sourceIndex(l,t,p);if(i>=0)ids.add(i);
  }
  return ids;
 }
 function attachFollowers(ctx,t,p,mod,inputs){
  if(!mod?.followers.length)return;
  for(const l of mod.followers){
   let source=inputs.get(sourceIndex(l,t,p));if(!source)continue;
   if(l.low>20||l.high<20000){
    for(const [type,hz] of [['highpass',l.low],['lowpass',l.high]]){
     if(type==='highpass'?hz<=20:hz>=20000)continue;
     const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=Math.min(ctx.sampleRate*.49,hz);filter.Q.value=0;
     source=source.connect(filter);
    }
   }
   const {attack,release,hold,gain,rms}=l;
   const detector=new AudioWorkletNode(ctx,'vigilio-follow',{outputChannelCount:[1],processorOptions:{attack,release,hold,gain,rms}});
   source.connect(detector);
   (mod.detectors??=[]).push(detector);
   for(const r of l.targets)if(r.on&&audioField(r.field)){
    const map=mod.audio??=new Map();
    if(!map.has(r.field))map.set(r.field,[]);
    map.get(r.field).push({detector,r,depth:l.depth});
   }
  }
 }
 function patchFollower(ctx,param,mod,field,base,points,map,start,dur,when,move){
  const routes=mod?.audio?.get(field);
  if(!routes?.length||!(dur>0))return false;
  const sum=ctx.createGain(),dc=ctx.createConstantSource(),convert=ctx.createWaveShaper();
  let shift=0;
  for(const {detector,r,depth} of routes){
   const scale=ctx.createGain();scale.gain.value=depth*(r.hi-r.lo);
   detector.connect(scale).connect(sum);
   shift+=depth*(r.lo-base);
  }
  // Sum in normalized space, clamp once, then convert to real Hz, dB etc.
  const lut=new Float32Array(4097),baseline=param.value;
  for(let i=0;i<lut.length;i++)lut[i]=map(Math.max(0,(i-2048)/2048))-baseline;
  convert.curve=lut;
  const read=bar=>{
   const v=valueAtSortedAuto(points,bar,base);
   return shift+(move?move(bar,v):v);
  };
  if(points||move&&mod.rates.get(field))schedule(dc.offset,mod,start,dur,when,read,field);
  else dc.offset.value=read(mod.time.bar(start));
  dc.connect(sum);sum.connect(convert).connect(param);
  dc.start(when);dc.stop(when+dur+30);
  (mod.sources??=new Map()).set(param,{stop:()=>dc.stop(),disconnect:()=>{convert.disconnect();dc.disconnect();sum.disconnect();}});
  return true;
 }
 let getMidi;
 function bindMidi(fn){getMidi=fn;}
 function triggered(l,t,p,time){
  const i=sourceIndex(l,t,p);
  const hits=i<0?[]:getMidi?.(p,i,l)||[];
  // The latest note restarts the shape. Return to the base between one-shots.
  return bar=>{
   let a=0,b=hits.length;
   while(a<b){const m=(a+b)>>>1;if(hits[m]<=bar+1e-10)a=m+1;else b=m;}
   if(!a)return null;
   const phase=time.phase(l,bar)-time.phase(l,hits[a-1]);
   if(!l.repeat&&phase>=1-1e-10)return null;
   return sample(l,l.phase+Math.max(0,phase));
  };
 }
 function compile(t,p,accept=()=>true){
  if(!t?.modulators?.length)return null;
  if(!Array.isArray(t.modulators)||!t.modulators.some(l=>Array.isArray(l?.targets)&&l.targets.some(r=>typeof r?.field==='string'&&accept(r.field))))return null;
  const fields=new Map(),rates=new Map(),time=clock(p),list=sanitize(t.modulators);
  // Compile upstream signals first. Macros only feed physical destinations.
  const needed=new Set(list.filter(l=>l.kind==='macro'&&l.on&&l.depth&&l.targets.some(r=>r.on&&accept(r.field))).map(macroKey));
  const internal=new Map();
  const followers=[];
  let fastest=0;
  function add(l,read,speed){
   let lastBar=NaN,y;
   const get=bar=>{
    if(bar!==lastBar){lastBar=bar;y=read(bar);}
    return y;
   };
   for(const r of l.targets){
    if(!r.on)continue;
    const exposed=accept(r.field);
    if(!exposed&&!needed.has(r.field))continue;
    const dest=exposed?fields:internal;
    if(!dest.has(r.field))dest.set(r.field,[]);
    dest.get(r.field).push({get,r,depth:l.depth});
    if(exposed)fastest=Math.max(fastest,speed);
    rates.set(r.field,Math.max(rates.get(r.field)||0,speed));
   }
  }
  function bind(field,base){
   const routes=fields.get(field)||internal.get(field);
   if(!routes)return null;
   return (bar,value=base)=>{
    for(const {get,r,depth} of routes){
     const y=get(bar);
     if(y!==null)value+=depth*(response(r,y)-base);
    }
    return clip(value);
   };
  }
  for(const l of list){
   if(!l.on||!l.depth||l.kind==='macro'||!l.targets.some(r=>r.on&&(accept(r.field)||needed.has(r.field))))continue;
   if(l.kind==='follow'){followers.push(l);continue;}
   const div=divisions[l.rate];
   let speed=0;
   for(const s of time.parts)speed=Math.max(speed,l.rate==='Hz'?l.hz:div<0?1/(-div*s.dur):s.bpm/(60*div));
   if(l.kind==='shaper')speed*=Math.max(2,l.points.length-1,l.grid/4);
   add(l,l.midi?triggered(l,t,p,time):bar=>sample(l,time.phase(l,bar)),speed);
  }
  for(const l of list){
   if(l.kind!=='macro'||!needed.has(macroKey(l)))continue;
   const key=macroKey(l),move=bind(key,l.value),a=t.automation?.[key];
   const pts=Array.isArray(a)?a.slice().sort((a,b)=>a.bar-b.bar):null;
   add(l,bar=>{
    const v=valueAtSortedAuto(pts,bar,l.value);
    return move?move(bar,v):v;
   },Math.max(rates.get(key)||0,pts?.length?6:0));
  }
  if(!fields.size&&!followers.length)return null;
  return {fields,time,fastest,rates,bind,followers};
 }

 // Bounded Web Audio curves. No JS polling or timers during playback.
 function schedule(param,mod,start,duration,when,read,field){
  if(!(duration>0)||!Number.isFinite(duration))throw new RangeError('Duración de modulación inválida');
  const hz=clip(Math.ceil(32*(mod.rates.get(field)??mod.fastest)),100,960);
  // Anchor the control grid to song time, including fractional seeks. Only
  // the two edge fragments depend on the requested render window.
  const origin=start*hz,end=(start+duration)*hz;
  if(!Number.isSafeInteger(Math.floor(origin))||!Number.isSafeInteger(Math.ceil(end))||!(end>origin))throw new RangeError('Rango de modulación inválido');
  const emit=(a,b,values)=>{
   const at=when+(a-origin)/hz,dt=(b-a)/hz;
   if(dt>1e-8)param.setValueCurveAtTime(values,at,dt*(1-1e-9));
  };
  const edge=(a,b)=>{
   const i=Math.floor(a),u=read(mod.time.bar(i/hz)),d=read(mod.time.bar((i+1)/hz))-u;
   emit(a,b,new Float32Array([u+d*(a-i),u+d*(b-i)]));
  };
  const first=Math.ceil(origin),last=Math.floor(end);
  if(first>origin)edge(origin,Math.min(end,first));
  if(first>=end)return;
  for(let i=first;i<last;){
   const n=Math.min(8192,last-i),values=new Float32Array(n+1);
   for(let j=0;j<=n;j++)values[j]=read(mod.time.bar((i+j)/hz));
   emit(i,i+n,values);i+=n;
  }
  if(end>last)edge(last,end);
 }
 function setupShaper(l,cv,$,getIndex,select,history,future,setDrag){
  const row=document.createElement('div');
  row.className='mr';
  row.innerHTML=`<select id="vmPreset" aria-label="Forma inicial"></select>
   <select id="vmGrid" aria-label="Divisiones por ciclo"></select>
   <button id="vmFlip">Invertir</button><button id="vmReverse">Reversa</button>
   <button id="vmUndo" aria-label="Deshacer forma">↶</button><button id="vmRedo" aria-label="Rehacer forma">↷</button>`;
  cv.before(row);
  const tools=document.createElement('div');
  tools.className='mr point';
  tools.innerHTML=`<select id="vmPoint" aria-label="Punto"></select>
   <label>Pos. % <input type="number" step="any" min="0" max="100" id="vmX"></label>
   <label>Nivel % <input type="number" step="any" min="0" max="100" id="vmY"></label>
   <label>Curva <input type="range" min="-100" max="100" value="0" id="vmCurve"></label>
   <label><input type="checkbox" id="vmHold"> Escalón</label>
   <button id="vmInsert" title="Añadir entre puntos">+</button><button id="vmRemove" title="Quitar punto">−</button>`;
  cv.after(tools);
  cv.setAttribute('aria-label','Shaper. Edita los puntos con el puntero o los controles inferiores.');
  cv.parentElement.querySelector('.mc + .hint').textContent='Clic para añadir, arrastra para mover. Mayús libera la rejilla. Clic derecho borra. La línea fina muestra el dibujo y la turquesa el movimiento. Curva y Escalón afectan al tramo siguiente.';
  $('Preset').add(new Option('Cargar forma…',''));
  for(const name of Object.keys(presets))$('Preset').add(new Option(name,name));
  for(const n of [0,4,8,12,16,24,32,64])$('Grid').add(new Option(n?n+' divisiones':'Libre',n));
  $('Grid').value=l.grid;
  $('Grid').onchange=e=>{l.grid=+e.target.value;};
  function sync(i=getIndex()){
   i=clip(i,0,l.points.length-1);select(i);
   const a=l.points[i],end=i===l.points.length-1;
   if($('Point').length!==l.points.length){
    $('Point').replaceChildren();
    l.points.forEach((_,j)=>$('Point').add(new Option('Punto '+(j+1),j)));
   }
   $('Point').value=i;
   $('X').disabled=$('Remove').disabled=i===0||end;
   $('Insert').disabled=end||l.points.length>=65||l.points[i+1][0]-a[0]<.002;
   $('X').value=+(a[0]*100).toFixed(4);$('Y').value=+(a[1]*100).toFixed(4);
   $('Curve').value=a[2]*100;$('Hold').checked=!!a[3];$('Hold').parentElement.lastChild.textContent=a[3]==='jump'?' Salto inicial':' Escalón';
   $('Hold').disabled=end;$('Curve').disabled=end||a[3];
   $('Undo').disabled=!history.length;$('Redo').disabled=!future.length;
  }
  const snapshot=()=>({points:l.points.map(a=>a.slice()),i:getIndex()});
  function mark(){
   if(history.length>=48)history.shift();
   history.push(snapshot());future.length=0;
  }
  function restore(src,dst){
   if(!src.length)return;
   dst.push(snapshot());const state=src.pop();l.points=state.points;sync(state.i);
  }
  $('Undo').onclick=()=>restore(history,future);
  $('Redo').onclick=()=>restore(future,history);
  $('Preset').onchange=e=>{
   if(!e.target.value)return;
   mark();l.points=points(presets[e.target.value]);e.target.value='';sync(0);
  };
  $('Flip').onclick=()=>{mark();for(const a of l.points)a[1]=1-a[1];sync();};
  $('Reverse').onclick=()=>{
   mark();const old=l.points;
   l.points=old.map(([x,y],i)=>[1-x,y,-(old[i-1]?.[2]||0),old[i-1]?.[3]==='jump'?true:old[i-1]?.[3]?'jump':false]).reverse();
   sync(old.length-1-getIndex());
  };
  $('Point').onchange=e=>sync(+e.target.value);
  function place(i,x,y){
   const a=l.points;
   if(i>0&&i<a.length-1)a[i][0]=clip(x,a[i-1][0]+.00001,a[i+1][0]-.00001);
   a[i][1]=clip(y);sync(i);
  }
  for(const k of ['X','Y'])$(k).onchange=()=>{
   const i=getIndex(),x=$('X').valueAsNumber,y=$('Y').valueAsNumber;
   if(Number.isFinite(x+y)){mark();place(i,x/100,y/100);}else sync();
  };
  let bending=false;
  $('Curve').oninput=e=>{
   if(!bending){mark();bending=true;}
   l.points[getIndex()][2]=+e.target.value/100;sync();
  };
  $('Curve').onchange=()=>{bending=false;};
  $('Hold').onchange=e=>{mark();l.points[getIndex()][3]=e.target.checked;sync();};
  function remove(i){
   if(i<=0||i>=l.points.length-1)return;
   mark();l.points.splice(i,1);sync(i-1);
  }
  $('Remove').onclick=()=>remove(getIndex());
  $('Insert').onclick=()=>{
   const i=getIndex(),x=(l.points[i][0]+l.points[i+1][0])/2;
   mark();l.points.splice(i+1,0,[x,segment(l.points,x),0,false]);sync(i+1);
  };
  let active=null;
  function coords(e){
   const b=cv.getBoundingClientRect(),u=clip((e.clientX-b.left)/b.width),y=clip((.98-(e.clientY-b.top)/b.height)/.96);
   let hit=-1,d=14;
   l.points.forEach(([x,v],i)=>{
    const r=Math.hypot((x-u)*b.width,(v-y)*b.height);
    if(r<d){d=r;hit=i;}
   });
   return {x:l.grid&&!e.shiftKey?Math.round(u*l.grid)/l.grid:u,y,hit};
  }
  cv.oncontextmenu=e=>{e.preventDefault();remove(coords(e).hit);};
  cv.onpointerdown=e=>{
   if(e.button!==0||active!==null)return;
   const {x,y,hit}=coords(e);
   let i=hit>=0?hit:l.points.findIndex(a=>Math.abs(a[0]-x)<.00001);
   if(i<0&&l.points.length>=65)return;
   mark();
   if(i<0){i=l.points.findIndex(a=>a[0]>x);l.points.splice(i,0,[x,y,0,false]);}
   else if(hit<0)l.points[i][1]=y;
   sync(i);active=e.pointerId;cv.setPointerCapture(active);setDrag(true);
  };
  cv.onpointermove=e=>{
   if(active!==e.pointerId)return;
   const {x,y}=coords(e),i=getIndex();
   // A snapped drag never stacks points on a neighbouring step.
   const blocked=l.grid&&!e.shiftKey&&i>0&&i<l.points.length-1&&(x<=l.points[i-1][0]||x>=l.points[i+1][0]);
   place(i,blocked?l.points[i][0]:x,y);
  };
  cv.onlostpointercapture=()=>{active=null;setDrag(null);};
  sync();
 }
 const style=`
 #vdModPanel{box-sizing:border-box;width:min(720px,96vw);max-height:92dvh;padding:0;overflow:auto;color:#e6f2ff;background:#10151e;border:1px solid #3d536c;border-radius:13px;box-shadow:0 14px 54px #000b;font:12px/1.4 system-ui}
 #vdModPanel::backdrop{background:#030810ab}
 #vdModPanel *{box-sizing:border-box;min-width:0}
 #vdModPanel :is(input,button,select){font:inherit;color:inherit;height:30px;max-width:100%;background:#192331;border:1px solid #364659;border-radius:6px;padding:4px 8px}
 #vdModPanel button{cursor:pointer} #vdModPanel button:disabled{opacity:.5;cursor:default}
 #vdModPanel :is(button:hover,select:focus,input:focus){border-color:#56caff}
 #vdModPanel button.primary{color:#041818;background:#58e1c1;font-weight:700}
 #vdModPanel header,#vdModPanel footer,#vdModPanel .mr{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
 #vdModPanel header,#vdModPanel footer{padding:12px 16px;background:#151d28;position:sticky;z-index:2}
 #vdModPanel header{top:0;border-bottom:1px solid #29384b} #vdModPanel footer{bottom:0;border-top:1px solid #29384b}
 #vdModPanel .fill{flex:1 1 110px;overflow-wrap:anywhere}
 #vdModPanel main{padding:14px 16px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
 #vdModPanel .mr select{flex:1 1 100px}
 #vdModPanel .mc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 18px}
 #vdModPanel output,#vdModPanel strong{color:#70edda;font-variant-numeric:tabular-nums}
 #vdModPanel output{float:right}
 #vdModPanel input[type=range]{width:100%;height:20px;padding:0;accent-color:#54c8ff;background:none}
 #vdModPanel canvas{display:block;width:100%;height:125px;border:1px solid #364659;border-radius:8px;touch-action:none;cursor:crosshair}
 #vdModPanel .hint{font-size:11px;color:#b2c5da}
 #vdModPanel .dest{border-top:1px solid #2d3949;padding:8px 0;display:grid;gap:6px;align-items:center;grid-template-columns:1fr 96px 96px 34px 34px}
 #vdModPanel .dest label:first-child{overflow-wrap:anywhere}
 #vdModPanel input[type=checkbox]{height:auto;accent-color:#5be3cc}
 #vdModPanel .dest input[type=number]{width:100%}
 #vdModPanel .types,#vmBank{display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
 #vdModPanel .types{grid-template-columns:repeat(4,minmax(0,1fr))}
 #vdModPanel .types button{font-weight:650;height:34px;letter-spacing:.4px}
 #vdModPanel .types small{opacity:.7;margin-left:5px}
 #vdModPanel button[aria-pressed=true],#vdModPanel .card.current{background:#113335;border-color:#48d4ba;color:#84ffdc}
 #vdModPanel .card{padding:9px;border:1px solid #34475c;background:#141f2d;border-radius:9px}
 #vdModPanel .card>button{width:100%;font-weight:bold;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
 #vdModPanel .card output{float:none;font-size:19px;display:block;margin-top:4px}
 #vdModPanel .card .mr button{font-size:11px;height:24px;padding:1px 6px}
 #vdModPanel .point input[type=number]{width:68px}
 #vdModPanel .point input[type=range]{width:95px;vertical-align:middle}
 #vdModPanel .point{padding:6px 0}
 @media(max-width:540px){#vmBank,#vdModPanel .types{grid-template-columns:1fr 1fr}#vdModPanel .types button{padding:2px}}
 @media(max-width:540px){#vdModPanel .mc{grid-template-columns:1fr 1fr}#vdModPanel .dest{grid-template-columns:1fr 1fr 34px 34px}#vdModPanel .dest label:first-child{grid-column:1/-1}#vdModPanel main{padding:10px}}
 `;
 function triggerPanel(l,el,project,track,render){
  const follow=l.kind==='follow';
  const header=document.createElement('div');header.className='mr';
  if(!follow){
   header.innerHTML='<select id="vmTrigger" aria-label="Disparo"><option value="time">Transporte</option><option value="note">Shaper MIDI · Arrangement</option></select>';
   el.before(header);
   const mode=header.firstChild;mode.value=l.midi?'note':'time';
   mode.onchange=()=>{l.midi=mode.value==='note';l.restart=false;render();};
   if(!l.midi)return;
  }else el.append(header);
  const option=(sel,value,label)=>sel.add(new Option(label,value));
  const src=document.createElement('select');src.id='vmSource';src.setAttribute('aria-label','Pista de origen');
  option(src,'',follow?'Esta pista · Pre FX':'MIDI de esta pista');
  for(const t of project.tracks){
   if(t===track||(follow?t.kind==='bus':!['vinst','serum','drum','midi'].includes(t.kind)))continue;
   option(src,t.id,t.name);
  }
  src.value=l.source;
  if(src.selectedIndex<0){option(src,l.source,'Fuente ausente · elige otra');src.value=l.source;}
  src.onchange=()=>{l.source=src.value;if(!follow)render();};
  header.append(src);
  if(!follow){
   const controls=document.createElement('div');controls.className='mr';
   controls.innerHTML='<select aria-label="Nota de disparo" id="vmNote"></select><label>Velocity mín. <input type="number" min="1" max="127" id="vmVelocity"></label><label><input type="checkbox" id="vmRepeat"> Repetir desde el golpe</label>';
   header.after(controls);
   const note=controls.firstChild;
   option(note,-1,'Cualquier nota');
   for(let i=0;i<=127;i++)option(note,i,i+' · '+['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][i%12]+(Math.floor(i/12)+(window.vdGetOctaveOffset?.()??-1)));
   note.value=l.note;note.onchange=()=>{l.note=+note.value;render();};
   const [vel,repeat]=controls.querySelectorAll('input');
   vel.value=l.velocity;vel.onchange=()=>{l.velocity=num(vel.valueAsNumber,1,1,127);render();};
   repeat.checked=l.repeat;repeat.onchange=()=>{l.repeat=repeat.checked;};
   const tap=document.createElement('select');
   tap.id='vmMidiTap';tap.setAttribute('aria-label','Punto de disparo MIDI');
   option(tap,'input','Notas del clip');
   option(tap,'post','Después de MIDI FX y capas');
   tap.value=l.postFx?'post':'input';
   tap.onchange=()=>{l.postFx=tap.value==='post';};
   controls.append(tap);
   return;
  }
  const detect=document.createElement('select');detect.id='vmDetect';detect.setAttribute('aria-label','Detector');
  option(detect,'peak','Pico · ataques');option(detect,'rms','RMS · cuerpo');
  detect.value=l.rms?'rms':'peak';detect.onchange=()=>{l.rms=detect.value==='rms';};header.append(detect);
  const graph=document.createElement('canvas');graph.width=1000;graph.height=200;
  graph.style.cssText='cursor:default;margin:10px 0;touch-action:auto';
  graph.setAttribute('aria-label','Respuesta a un pulso de prueba');
  const controls=document.createElement('div');controls.className='mc';
  const msg=document.createElement('div');msg.className='hint';
  const caption=document.createElement('div');caption.className='hint';
  el.append(caption,graph,controls,msg);
  function plot(){
   const c=graph.getContext('2d'),span=500+l.hold+l.release*2+l.attack*2;
   const ms=i=>i*span/1000,on=span*.1,off=on+120+l.attack;
   c.fillStyle='#09101b';c.fillRect(0,0,1000,200);
   c.fillStyle='#213347';c.fillRect(on/span*1000,0,(off-on)/span*1000,200);
   caption.textContent='PRUEBA · −12 dB  /  '+Math.round(span)+' ms';
   c.strokeStyle='#55dece';c.lineWidth=3;c.beginPath();
   let y=0;
   for(let i=0;i<1000;i++){
    const t=ms(i),a=t>=on&&t<off;
    if(a||t>=off+l.hold)y+=((a?1:0)-y)*(1-Math.exp(-span/1000/(a?l.attack:l.release)));
    c.lineTo(i,195-165*clip((l.rms?Math.sqrt(y):y)*10**((l.gain-12)/20))*l.depth);
   }
   c.stroke();
   msg.textContent='Vista de respuesta simulada. La señal real se toma antes de los efectos. Asigna destinos continuos del mezclador y los efectos. Invierte el rango para hacer ducking.';
  }
  for(const [k,name,min,max,unit] of [['attack','Ataque',.1,500,'ms'],['hold','Hold',0,500,'ms'],['release','Release',1,3000,'ms'],['gain','Sensibilidad',-36,48,'dB'],['low','Pasa altos',20,16000,'Hz'],['high','Pasa bajos',21,20000,'Hz'],['depth','Depth',0,100,'%']]){
   const label=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input');
   label.append(name,out,input);controls.append(label);
   input.id='vm'+k;input.type='range';input.min=min;input.max=max;input.step=k==='attack' ? .1 : 1;
   input.value=k==='depth'?l[k]*100:l[k];
   input.oninput=()=>{
    l[k]=+input.value/(k==='depth'?100:1);
    if(k==='low'||k==='high'){
     const low=controls.querySelector('#vmlow'),high=controls.querySelector('#vmhigh');
     if(l.high<=l.low){
      if(k==='low'){l.high=l.low+1;high.value=l.high;high.previousSibling.textContent=l.high+' Hz';}
      else{l.low=l.high-1;low.value=l.low;low.previousSibling.textContent=l.low+' Hz';}
     }
    }
    out.textContent=input.value+' '+unit;plot();
   };
   out.textContent=input.value+' '+unit;
  }
  plot();
 }
 function variations(list,bank,render){
  const ms=list.filter(l=>l.kind==='macro'),box=document.createElement('div');
  box.className='mr';
  box.innerHTML='<strong>VARIACIONES</strong><select id="vmScenes" aria-label="Variación"></select><button id="vmRecall">Recuperar</button><button id="vmForget">Quitar</button><input class="fill" id="vmSceneName" maxlength="32" placeholder="Ej. Drop" aria-label="Nombre de variación"><button id="vmStore">Capturar</button>';
  bank.before(box);
  const sel=box.querySelector('select'),name=box.querySelector('input'),[recall,forget,store]=box.querySelectorAll('button');
  const names=new Set(ms.flatMap(m=>m.scenes.map(v=>v.name)));
  for(const title of names)sel.add(new Option(title,title));
  recall.disabled=forget.disabled=!names.size;
  recall.onclick=()=>{
   for(const m of ms){const v=m.scenes.find(s=>s.name===sel.value);if(v)m.value=v.value;}
   render();
  };
  forget.onclick=()=>{for(const m of ms)m.scenes=m.scenes.filter(v=>v.name!==sel.value);render();};
  store.onclick=()=>{
   const title=cleanName(name.value);
   if(!title||!names.has(title)&&names.size>=16){
    name.setCustomValidity(title?'Máximo 16 variaciones.':'Escribe un nombre.');name.reportValidity();return;
   }
   if(names.has(title)&&!confirm('¿Actualizar los valores de esta variación?'))return;
   for(const m of ms)m.scenes=[{name:title,value:m.value},...m.scenes.filter(v=>v.name!==title)];
   render();
  };
  name.oninput=()=>name.setCustomValidity('');
 }
 function open({track,specs,field,save,lane,position,project,base,mode,print}){
  if(document.getElementById('vdModPanel'))return;
  const dlg=document.createElement('dialog');
  dlg.id='vdModPanel';dlg.setAttribute('aria-label','Modulación y automatización');
  document.body.appendChild(dlg);
  const list=sanitize(track.modulators),physical=specs.filter(s=>!s.id.startsWith('macro:')),time=clock(project);
  let idx=-1,frame,drag=null,selected=0,history=[],future=[];
  const $=id=>dlg.querySelector('#vm'+id);
  const modes={lfo:'LFO',macro:'Macro',shaper:'Shaper',follow:'Follower'};
  const title=m=>m.name|| (m.kind==='follow'?'Envolvente':m.midi?'Shaper MIDI':m.kind==='shaper'?'Forma':m.kind==='macro'?'Control':waves[m.shape]);
  function add(type='lfo'){
   if(list.length>=LIMIT)return;
   const m={...defaults(),kind:type,id:makeId(),rate:type==='shaper'?'1 compás':'1/4'};
   list.push(sanitize([m])[0]);idx=list.length-1;resetEdit();
  }
  function resetEdit(){selected=0;history=[];future=[];}
  const match=m=>m.targets.some(r=>r.field===field);
  if(field?.startsWith('macro:')&&!mode)idx=list.findIndex(m=>m.kind==='macro'&&macroKey(m)===field);
  if(idx<0)idx=list.findIndex(m=>(!mode||kind(m)===mode)&&(!field||match(m)));
  if(idx<0&&list.length<LIMIT)add(mode||'lfo');
  if(idx<0)idx=0;
  function map(id){
   const l=list[idx];
   if(!l||!id||l.kind==='follow'&&!audioField(id)||!(physical.some(s=>s.id===id)||l.kind!=='macro'&&macroSpecs(list).some(s=>s.id===id))||l.targets.some(r=>r.field===id)||l.targets.length>=ROUTES)return;
   const center=clip(id.startsWith('macro:')?list.find(m=>macroKey(m)===id).value:base(id)),span=(id==='vol'||id.startsWith('send')) ? .1 : .16;
   l.targets.push({field:id,lo:clip(center-span),hi:clip(center+span),on:true});
  }
  if(field&&(!mode||kind(list[idx])===mode))map(field);
  const option=(el,k,title)=>el.add(new Option(title,k));
  const knobs={depth:['Depth',0,100,'%'],offset:['Offset',-100,100,'%'],phase:['Fase',0,360,'°'],smooth:['Smooth',0,100,'%'],jitter:['Jitter',0,100,'%'],hz:['Rate',.01,20,' Hz']};
  function render(){
   cancelAnimationFrame(frame);drag=null;
   dlg.oninput=dlg.onchange=dlg.onclick=dlg.onpointerdown=dlg.onpointerup=dlg.oncontextmenu=null;
   const l=list[idx],macro=l.kind==='macro',shaper=l.kind==='shaper';
   const follow=l.kind==='follow';
   const specs=follow?physical.filter(s=>audioField(s.id)):macro?physical:[...physical,...macroSpecs(list)];
   const targets=new Map(specs.map(s=>[s.id,s]));
   const meters=[];
   dlg.innerHTML=`<style>${style}</style>
    <header><strong>MODULACIÓN</strong><span class="fill" id="vmName"></span><button id="vmClose" aria-label="Cerrar sin aplicar">✕</button></header>
    <main>
     <div class="types">${Object.entries(modes).map(([k,n])=>`<button id="vmNew${k}" aria-pressed="${kind(l)===k}">${n} <small>${list.filter(m=>kind(m)===k).length}</small></button>`).join('')}</div>
     <div class="mr"><select id="vmIndex"  aria-label="Modulador"></select><button id="vmAdd">+ LFO</button><button id="vmCopy">Duplicar</button><button id="vmDel">Eliminar</button><label><input type="checkbox" id="vmOn"> Activo</label></div>
     ${macro||shaper||follow?'<div class="mr"><label for="vmLabel">Nombre</label><input id="vmLabel" maxlength="32" placeholder="Ej. Apertura" class="fill"></div>':''}
     ${follow?'<div id="vmFollow"></div>':macro?'<div id="vmBank" ></div><div class="hint">Ajusta varios destinos con un control. Un carril de macro sustituye el valor manual durante la reproducción. Aplica para escuchar.</div>':`
     <div class="mr"><select aria-label="Forma"  id="vmWave"></select><select aria-label="Velocidad sincronizada o libre" id="vmRate"></select><label><input type="checkbox" id="vmReset"> Reiniciar por compás</label></div>
     <canvas id="vmPlot" width="1000" height="200" aria-label="Forma de onda. Arrastra para dibujar."></canvas>
     <div class="mc">${Object.entries(knobs).map(([k,[name,min,max]])=>`<label>${name} <output id="vmOut${k}"></output><input type="range" min="${min}" max="${max}" step="${k==='hz' ? .01 : 1}" id="vm${k}"></label>`).join('')}</div>
     <div class="hint">Arrastra en la gráfica para dibujar. Rate en Hz solo se usa en modo libre. Depth a cero conserva el sonido base.</div>
     `}
     <div class="mr"><strong>DESTINOS</strong><input class="fill" type="search" id="vmSearch" placeholder="Buscar plugin o perilla…" aria-label="Filtrar destinos"></div>
     <div class="mr"><select id="vmDest" aria-label="Destino de pista"></select><button id="vmMap">+ Vincular</button><button id="vmLane">Crear / ver carril</button></div>
     <div id="vmRoutes"></div>
     <div class="hint">Las barras muestran este control. Desde y Hasta usan las unidades de la perilla. ⇄ invierte el movimiento. Los carriles y otros moduladores suman sus cambios sobre la base. «Por nota» y «Por golpe» cambian al inicio de cada nota o golpe del arreglo. Activa la banda o el módulo de destino para oírlo.</div>
    </main>
    <footer><span class="hint fill" id="vmInfo" role="status"></span><button id="vmCancel">Cerrar</button><button id="vmKeep" title="Guarda el ajuste y sigue editando">Aplicar y seguir</button><button class="primary" id="vmSave">Aplicar</button></footer>`;
   $('Name').textContent=track.name;
   const ordinal=i=>list.slice(0,i+1).filter(m=>kind(m)===kind(list[i])).length;
   function caption(m,i){return modes[kind(m)]+' '+ordinal(i)+' · '+title(m)+' ('+m.targets.length+')'+(m.on?'':' · OFF');}
   list.forEach((m,i)=>option($('Index'),i,caption(m,i)));
   $('Index').value=idx;
   function select(i){idx=i;resetEdit();render();}
   $('Index').onchange=e=>select(+e.target.value);
   for(const k of Object.keys(modes)){
    const first=list.findIndex(m=>kind(m)===k);
    $('New'+k).disabled=first<0&&list.length>=LIMIT;
    $('New'+k).onclick=()=>{
     if(first<0){
      if(list.length===1&&!l.kind&&!l.targets.length&&l.shape==='sine')list.pop();
      add(k);render();
     }else if(kind(l)!==k)select(first);
    };
   }
   $('Add').textContent='+ '+modes[kind(l)];
   $('Add').disabled=$('Copy').disabled=list.length>=LIMIT;
   $('Add').onclick=()=>{add(kind(l));render();};
   $('Copy').onclick=()=>{
    const copy=sanitize([l])[0];
    if(macro)copy.id=makeId();
    if(macro||shaper||follow)copy.name=(title(l).slice(0,26)+' copia');
    list.push(copy);select(list.length-1);
   };
   $('Del').onclick=()=>{
    if(macro){
     const key=macroKey(l);
     if((track.automation?.[key]?.length||list.some(m=>m.targets.some(r=>r.field===key)))&&!confirm('Al aplicar se eliminarán también el carril y los vínculos de esta macro. ¿Continuar?'))return;
     for(const m of list)m.targets=m.targets.filter(r=>r.field!==key);
    }
    list.splice(idx,1);if(!list.length)add();select(Math.min(idx,list.length-1));
   };
   $('Close').onclick=$('Cancel').onclick=()=>dlg.close();
   $('On').checked=l.on;$('On').onchange=e=>{l.on=e.target.checked;render();};
   if($('Label')){
    $('Label').value=l.name;
    $('Label').oninput=e=>{
     l.name=cleanName(e.target.value);
     $('Index').selectedOptions[0].textContent=caption(l,idx);
     if(macro)$('Card'+idx).textContent=l.name||'Macro '+ordinal(idx);
    };
   }
   if(follow)triggerPanel(l,$('Follow'),project,track,render);
   if(!macro&&!follow){
   $('Reset').checked=l.restart;$('Reset').onchange=e=>{l.restart=e.target.checked;};
   for(const [k,n] of Object.entries(waves))option($('Wave'),k,n);
   for(const k of [...Object.keys(divisions),'Hz'])option($('Rate'),k,k);
   $('Wave').value=l.shape;$('Wave').onchange=e=>{l.shape=e.target.value;render();};
   function rate(){
    $('hz').disabled=l.rate!=='Hz';
    $('Reset').disabled=l.midi||divisions[l.rate]<-1;
    if($('Reset').disabled)$('Reset').checked=l.restart=false;
   }
   $('Rate').value=l.rate;$('Rate').onchange=e=>{l.rate=e.target.value;rate();};
   for(const [k,[,min,max,u]] of Object.entries(knobs)){
    const input=$(k),factor=k==='hz'?1:max;
    input.value=l[k]*factor;
    input.oninput=()=>{l[k]=+input.value/factor;$('Out'+k).textContent=input.value+u;};
    $('Out'+k).textContent=input.value+u;
   }
   rate();
   }
   const dest=$('Dest');
   function filter(){
    const prev=dest.value||field;
    dest.replaceChildren();
    const words=$('Search').value.toLowerCase().trim().split(/\s+/);
    for(const s of specs){
     // Match labels and control keys, not random device or macro IDs.
     const key=s.id.startsWith('dev:')?s.id.split(':').at(-1):s.id.startsWith('macro:')?'macro':s.id;
     const haystack=(s.label+' '+key).toLowerCase();
     if(words.every(w=>haystack.includes(w)))option(dest,s.id,s.label);
    }
    if([...dest.options].some(o=>o.value===prev))dest.value=prev;
    dest.onchange();
   }
   dest.onchange=()=>{
    $('Map').disabled=!dest.value||l.targets.length>=ROUTES||l.targets.some(r=>r.field===dest.value);
    $('Lane').disabled=!dest.value;
   };
   $('Search').oninput=filter;filter();
   function apply(withLane,keep=false){
    const key=typeof withLane==='string'?withLane:withLane?dest.value:null;
    const invalid=dlg.querySelector('input:invalid');if(invalid){invalid.reportValidity();return;}
    if(save(sanitize(list.filter(m=>m.targets.length||m.kind)),key)!==false){
     if(keep){$('Info').textContent='Aplicado a la pista. Puedes seguir editando.';return;}
     dlg.close();if(key)lane(key);
    }
   }
   $('Lane').onclick=()=>apply(true);
   $('Save').onclick=()=>apply(false);
   $('Keep').onclick=()=>apply(false,true);
   $('Map').onclick=()=>{field=dest.value;map(field);render();};
   $('Info').textContent=list.length>=LIMIT?'Límite de 24 moduladores. Elige uno para editar sus destinos.':
    l.targets.length>=ROUTES?'Límite de 32 destinos para este control.':
    !l.targets.length&&l.kind?'Sin destinos. Puedes guardar este diseño y vincularlo después.':
    'Aplicar guarda los controles y los LFO con destino.';
   l.targets.forEach((r,i)=>{
    const s=targets.get(r.field),row=document.createElement('div');
    row.className='dest';
    row.innerHTML='<label><input type="checkbox"> </label><label>Desde<input type="number" required step="any"></label><label>Hasta<input type="number" required step="any"></label><button title="Invertir rango">⇄</button><button title="Desvincular">×</button>';
    const [toggle,lo,hi]=row.querySelectorAll('input'),[flip,remove]=row.querySelectorAll('button');
    toggle.parentElement.append(s?s.label+(s.unit?' · '+s.unit:''):'Destino ausente · '+r.field);
    toggle.checked=r.on;toggle.onchange=()=>{r.on=toggle.checked;if(macro)render();};
    if(s){
     const meter=document.createElement('div');
     meter.style.cssText='height:3px;border-radius:3px;margin:5px 0 0 4px;background:#313d4e;overflow:hidden';
     const fill=document.createElement('div');
     fill.style.cssText='height:100%;background:#58e1c1;transform-origin:left';
     meter.appendChild(fill);toggle.parentElement.appendChild(meter);
     meters.push({fill,r,center:clip(s.id.startsWith('macro:')?list.find(m=>macroKey(m)===s.id).value:base(s.id))});
    }
    for(const [el,k] of [[lo,'lo'],[hi,'hi']]){
     if(!s){el.disabled=true;continue;}
     el.min=s.min;el.max=s.max;
     const log=s.scale==='log',ratio=s.max/s.min;
     el.value=+((log?s.min*ratio**r[k]:s.min+(s.max-s.min)*r[k]).toFixed(4));
     el.oninput=()=>{
      if(!el.validity.valid)return;
      r[k]=clip(log?Math.log(+el.value/s.min)/Math.log(ratio):(+el.value-s.min)/(s.max-s.min));
      if(macro)updateMeters(l.value);
     };
    }
    flip.onclick=()=>{[r.lo,r.hi]=[r.hi,r.lo];render();};
    remove.onclick=()=>{l.targets.splice(i,1);render();};
    if(macro&&s){
     const responseSelect=document.createElement('select');
     responseSelect.setAttribute('aria-label','Respuesta de '+s.label);
     responseSelect.style.cssText='grid-column:1/-1;max-width:190px;height:26px;font-size:11px';
     for(const [k,v] of [[0,'Lineal'],[-.5,'Apertura rápida'],[-1,'Rápida intensa'],[.5,'Apertura progresiva'],[1,'Progresiva intensa']])option(responseSelect,k,v);
     responseSelect.value=r.curve||0;
     responseSelect.onchange=()=>{r.curve=+responseSelect.value;updateMeters(l.value);};
     row.append(responseSelect);
    }
    $('Routes').appendChild(row);
   });
   function updateMeters(motion){
    for(const {fill,r,center} of meters){
     const dest=response(r,motion);
     fill.style.transform='scaleX('+(l.on&&r.on?clip(center+(dest-center)*l.depth):0)+')';
    }
   }
   if(macro){
    const bank=$('Bank');variations(list,bank,render);
    let n=0;
    list.forEach((m,i)=>{
     if(m.kind!=='macro')return;
     const card=document.createElement('section'),key=macroKey(m);
     card.className='card'+(i===idx?' current':'');
     card.innerHTML=`<button id="vmCard${i}" title="Editar destinos"></button>
       <output></output><input type="range" min="0" max="100" step="0.1" aria-labelledby="vmCard${i}">
       <div class="mr"><span class="fill hint">${m.on?m.targets.length+' destinos':'OFF'}</span><button title="Aplicar y abrir automatización">${track.automation?.[key]?.length?'● ':''}Carril</button></div>`;
     const [name,automate]=card.querySelectorAll('button'),input=card.querySelector('input'),out=card.querySelector('output');
     n++;name.textContent=m.name||'Macro '+n;
     name.onclick=()=>select(i);
     automate.onclick=()=>apply(key);
     input.value=m.value*100;
     function update(){
      out.textContent=(+(m.value*100).toFixed(1))+' %';
      if(i===idx)updateMeters(m.value);
     }
     input.oninput=()=>{m.value=+input.value/100;update();};
     update();bank.appendChild(card);
    });
    return;
   }
   if(follow){
    const details=document.createElement('details');
    details.innerHTML=`<summary style="cursor:pointer;color:#76d6ff">Imprimir en un carril · instrumentos, pads y efectos</summary>
     <p class="hint">Copia el movimiento del detector como puntos editables. Usa la selección o el loop del arreglo, hasta 120 s. No sobrescribe puntos existentes. Los valores son porcentajes del recorrido del destino. El dibujo impreso es independiente del detector.</p>
     <div class="mr"><select id="vmPrintDest" aria-label="Destino a imprimir"></select>
     <label>De % <input style="width:65px" type="number" min="0" max="100" value="20" id="vmFrom"></label>
     <label>A % <input style="width:65px" type="number" min="0" max="100" value="80" id="vmTo"></label>
     <button id="vmPrint">Imprimir</button></div>`;
    $('Routes').after(details);
    for(const s of physical)option($('PrintDest'),s.id,s.label);
    if(field&&physical.some(s=>s.id===field))$('PrintDest').value=field;
    $('Print').onclick=async()=>{
     const invalid=dlg.querySelector('input:invalid');if(invalid){invalid.reportValidity();return;}
     const key=$('PrintDest').value;
     if(!key)return;
     const ac=new AbortController();
     dlg.addEventListener('close',()=>ac.abort(),{once:true});
     const locked=Array.from(dlg.querySelectorAll('input:enabled,select:enabled,button:enabled')).filter(b=>b!==$('Close')&&b!==$('Cancel'));
     locked.forEach(b=>b.disabled=true);$('Info').textContent='Analizando el arreglo…';
     try{
      await print(track,sanitize([l])[0],key,+$('From').value/100,+$('To').value/100,ac.signal);
      if(dlg.open){

       if(save(sanitize(list.filter(m=>m.targets.length||m.kind)),key)!==false){dlg.close();lane(key);}
      }
     }catch(e){if(dlg.open)$('Info').textContent=e.message;}
     finally{locked.forEach(b=>b.disabled=false);}
    };
    return;
   }
   const cv=$('Plot'),ctx=cv.getContext('2d');
   function stroke(e){
    const b=cv.getBoundingClientRect(),x=Math.round(32*clip((e.clientX-b.left)/b.width)),y=clip(1-(e.clientY-b.top)/b.height);
    if(drag&&drag.x!==x){
     for(let i=drag.x;i!==x;i+=Math.sign(x-drag.x))l.curve[i]=drag.y+(y-drag.y)*(i-drag.x)/(x-drag.x);
    }
    l.curve[x]=y;drag={x,y};
   }
   if(shaper){
    triggerPanel(l,$('Wave').parentElement,project,track,render);
    $('Wave').remove();
    setupShaper(l,cv,$,()=>selected,i=>{selected=i;},history,future,d=>{drag=d;});
   }else{
   cv.onpointerdown=e=>{
    if(e.button!==0)return;
    cv.setPointerCapture(e.pointerId);l.shape=$('Wave').value='draw';stroke(e);
   };
   cv.onpointermove=e=>{if(drag&&cv.hasPointerCapture(e.pointerId))stroke(e);};
   cv.onlostpointercapture=()=>{
    drag=null;
    $('Index').selectedOptions[0].textContent=caption(l,idx);
   };
   }
   const midiValue=l.midi?triggered(l,track,project,time):null;
   if(l.midi)cv.parentElement.querySelector('.mc + .hint').textContent+=' Cada nota válida reinicia el ciclo. Al terminar vuelve a la base salvo que actives Repetir.';
   let last=-Infinity,lastPhase=NaN,dirty=true;
   const refresh=()=>{dirty=true;};
   dlg.oninput=dlg.onchange=dlg.onclick=dlg.onpointerdown=dlg.onpointerup=dlg.oncontextmenu=refresh;
   cv.addEventListener('lostpointercapture',refresh);
   function paint(now){
    if(!dlg.open||!dlg.isConnected)return;
    frame=requestAnimationFrame(paint);
    if(now-last<33)return;last=now;
    const phase=time.phase(l,position()),start=Math.floor(phase);
    if(!dirty&&!drag&&phase===lastPhase)return;
    dirty=false;lastPhase=phase;
    const v=midiValue?midiValue(position()):sample(l,phase);
    if(v===null){for(const {fill,center} of meters)fill.style.transform='scaleX('+center+')';}
    else updateMeters(v);
    ctx.fillStyle='#09101b';ctx.fillRect(0,0,1000,200);
    ctx.fillStyle='#23354b';
    const ticks=shaper?(l.grid||4):16;
    for(let i=1;i<ticks;i++)ctx.fillRect(i*1000/ticks,0,(4*i)%ticks?1:2,200);
    for(let i=1;i<4;i++)ctx.fillRect(0,i*50,1000,1);
    ctx.strokeStyle=l.on?'#55dece':'#8392a7';ctx.lineWidth=3;ctx.beginPath();
    for(let i=0;i<=500;i++){
     const x=i===500 ? .999999 : i/500,v=drag?wave(l,x):sample(l,start+x);
     ctx.lineTo(i*2,100+(0.5-v)*192*(drag?1:l.depth));
    }
    ctx.stroke();
    if(shaper){
     ctx.beginPath();ctx.strokeStyle='#859ebf';ctx.lineWidth=1.5;
     for(let j=0;j<=500;j++)ctx.lineTo(j*2,196-192*segment(l.points,j/500));
     ctx.stroke();
     for(let i=0;i<l.points.length;i++){
      const [x,y]=l.points[i];ctx.beginPath();ctx.fillStyle=i===selected?'#ffbc70':'#f4fcff';
      ctx.arc(5+x*990,195-190*y,5,0,2*Math.PI);ctx.fill();
     }
    }
    if(!l.midi){ctx.fillStyle='#ffbc70';ctx.fillRect((phase-start)*998,0,2,200);}
   }
   frame=requestAnimationFrame(paint);
  }
  dlg.onclose=()=>{cancelAnimationFrame(frame);dlg.remove();};
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  render();dlg.showModal();
 }
 return Object.freeze({response,clock,registerFollower,followerSources,attachFollowers,patchFollower,bindMidi,compile,sanitize,schedule,mapped,open,macroSpecs,valueAtSortedAuto,makeId});
})();
