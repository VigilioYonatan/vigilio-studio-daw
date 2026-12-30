/* Vigilio Modulation v324 */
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
 const modes={lfo:'LFO',macro:'Macro',shaper:'Shaper',follow:'Follower',envelope:'Envelope MIDI',expression:'Expression Control',key:'Key Tracker',steps:'Step Sequencer',random:'Random',mixer:'Mod Mixer'};
 const operations={average:'Media',add:'Suma',subtract:'Resta',multiply:'Producto',min:'Mínimo',max:'Máximo',difference:'Diferencia absoluta'};
 const distributions={uniform:'Uniforme',center:'Centro',edges:'Extremos'};
 const validId=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,56}$/.test(id);
 const mixable=l=>!['follow','mixer'].includes(kind(l));
 const ordinal=(list,i)=>list.slice(0,i+1).filter(m=>kind(m)===kind(list[i])).length;
 function usedInputs(list){
  const refs=new Set();
  for(const m of list)if(m.kind==='mixer'&&Array.isArray(m.inputs))for(const x of m.inputs)if(x?.ref)refs.add(x.ref);
  return refs;
 }
 function rekey(list){
  const changes=new Map();
  for(const m of list)if(m.sid){const old=m.sid;m.sid=makeId();changes.set(old,m.sid);}
  for(const m of list)if(m.kind==='mixer')for(const x of m.inputs)x.ref=changes.get(x.ref)||'';
 }

 const kind=l=>typeof l?.kind==='string'&&Object.hasOwn(modes,l.kind)?l.kind:'lfo';
 const gestures=l=>['envelope','expression','key'].includes(l.kind);
 const inputs={velocity:'Velocity',release:'Velocity de salida',pressure:'Aftertouch de canal',poly:'Aftertouch polifónico',wheel:'Mod Wheel · CC 1',bend:'Pitch Bend',breath:'Breath · CC 2',expression:'Expression · CC 11',timbre:'Timbre · CC 74',cc:'CC personalizado'};
 const stepPresets={Pulso:[1,.15,.5,.15],Síncopa:[1,.1,.25,.9,.1,.25,.8,.15],Subida:[0,.14,.28,.42,.57,.71,.85,1],Alterno:[1,0],Centro:[.5]};
 const int=(v,d,a,b)=>Math.round(num(v,d,a,b));
 const hasGesture=l=>gestures(l)||l.kind==='steps';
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
  const ids=new Set(),sources=new Set();
  const out=list.slice(0,LIMIT).filter(l=>l&&typeof l==='object').map(l=>{
   const seen=new Set(),targets=[];
   for(const r of Array.isArray(l.targets)?l.targets.slice(0,ROUTES):[]){
    if(typeof r?.field!=='string'||!r.field||r.field.length>240||seen.has(r.field))continue;
    if(['macro','mixer'].includes(kind(l))&&r.field.startsWith('macro:'))continue;
    const curve=kind(l)==='macro'?num(r.curve,0,-1,1):0;
    targets.push({...(curve?{curve}:{}),field:r.field,lo:num(r.lo,.25),hi:num(r.hi,.75),on:r.on!==false});
    seen.add(r.field);
   }
   const meta={on:l.on!==false,depth:num(l.depth,1),targets};
   if(mixable(l)&&validId(l.sid)&&!sources.has(l.sid)){meta.sid=l.sid;sources.add(l.sid);}
   if(kind(l)==='lfo'&&cleanName(l.name))meta.name=cleanName(l.name);
   if(kind(l)==='mixer'){
    const raw=Array.isArray(l.inputs)?l.inputs:[];
    return {...meta,kind:'mixer',name:cleanName(l.name),bias:num(l.bias,0,-1,1),
     op:typeof l.op==='string'&&Object.hasOwn(operations,l.op)?l.op:'average',
     inputs:Array.from({length:4},(_,i)=>{
      const x=raw[i];return {ref:validId(x?.ref)?x.ref:'',gain:num(x?.gain,1),invert:!!x?.invert,on:x?.on!==false};
     })};
   }
   if(kind(l)==='random')return {...meta,kind:'random',name:cleanName(l.name),
    rate:typeof l.rate==='string'&&(l.rate==='Hz'||Object.hasOwn(divisions,l.rate))?l.rate:'1/4',
    hz:num(l.hz,1,.01,20),phase:num(l.phase,0),restart:!!l.restart&&!(divisions[l.rate]<-1),
    seed:int(l.seed,1,0,2147483647),cycle:int(l.cycle,0,0,128),smooth:num(l.smooth,1),
    spread:num(l.spread,1),center:num(l.center,.5),distribution:typeof l.distribution==='string'&&Object.hasOwn(distributions,l.distribution)?l.distribution:'uniform'};
   const source=typeof l.source==='string'?l.source.slice(0,160):'';
   if(gestures(l)){
    const common={...meta,kind:l.kind,name:cleanName(l.name),midi:true,source,postFx:!!l.postFx,
     channel:int(l.channel,0,0,16),note:int(l.note,-1,-1,127),velocity:int(l.velocity,1,1,127)};
    if(l.kind==='envelope')return {...common,attack:num(l.attack,10,0,5000),decay:num(l.decay,200,0,5000),
     sustain:num(l.sustain,.65),release:num(l.release,300,0,10000),sensitivity:num(l.sensitivity,0),legato:!!l.legato};
    const key=l.kind==='key',low=int(l.low,key?36:0,0,126);
    return {...common,low,high:int(l.high,Math.max(low+1,key?84:127),low+1,127),glide:num(l.glide,0,0,2000),
     ...(key?{priority:['high','low'].includes(l.priority)?l.priority:'last'}:
     {input:typeof l.input==='string'&&Object.hasOwn(inputs,l.input)?l.input:'velocity',cc:int(l.cc,1,0,119)})};
   }
   if(kind(l)==='steps')return {...meta,kind:'steps',name:cleanName(l.name),count:int(l.count,16,1,32),
    values:Array.from({length:32},(_,i)=>num(l.values?.[i],stepPresets.Pulso[i%4])),
    rate:typeof l.rate==='string'&&Object.hasOwn(divisions,l.rate)?l.rate:'1/16',phase:0,restart:!!l.restart&&divisions[l.rate]>0,
    direction:['reverse','pingpong'].includes(l.direction)?l.direction:'forward',
    gate:num(l.gate,1,.01),slide:num(l.slide,0),swing:num(l.swing,0,0,.75)};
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
    return {...meta,kind:'macro',scenes,...(l.lock?{lock:true}:{}),name:cleanName(l.name),id,value:num(l.value,.5)};
   }
   if(kind(l)==='shaper')Object.assign(meta,{kind:'shaper',name:cleanName(l.name),source,midi:!!l.midi,postFx:!!l.postFx,repeat:!!l.repeat,
    note:Math.round(num(l.note,-1,-1,127)),velocity:Math.round(num(l.velocity,1,1,127)),points:points(l.points),grid:[0,4,8,12,16,24,32,64].includes(l.grid)?l.grid:16});
   return {...meta,shape:Object.hasOwn(waves,l.shape)?l.shape:'sine',rate:l.rate==='Hz'||Object.hasOwn(divisions,l.rate)?l.rate:'1/4',
    hz:num(l.hz,1,.01,20),phase:num(l.phase,0),offset:num(l.offset,0,-1),jitter:num(l.jitter,0),smooth:num(l.smooth,0),
    restart:l.restart===true&&!meta.midi,seed:num(l.seed,1,0,2147483647)|0,
    curve:kind(l)==='shaper'?undefined:Array.from({length:33},(_,i)=>num(l.curve?.[i],.5-.5*Math.cos(i*Math.PI/16)))};
  });
  for(const m of out)if(m.kind==='mixer')for(const x of m.inputs)if(!sources.has(x.ref))x.ref='';
  return out;
 }
 function random(seed,i){
  let x=Math.imul((i|0)^seed,0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return ((x^(x>>>16))>>>0)/4294967296;
 }
 // Reconstruct adjacent points from the transport position, also after a seek.
 function noiseAt(l,t){
  const i=Math.floor(t),u=t-i;
  const point=k=>{
   const x=random(l.seed^0x735867ad,l.cycle?(k%l.cycle+l.cycle)%l.cycle:k);
   if(l.distribution==='uniform')return x;
   const a=x*2-1;
   return .5+.5*(l.distribution==='center'?a*Math.abs(a):a*(2-Math.abs(a)));
  };
  const a=point(i),s=l.smooth?clip((u-1+l.smooth)/l.smooth):0;
  const y=s?a+(point(i+1)-a)*s*s*(3-2*s):a;
  return clip(l.center+l.spread*(y-.5));
 }
 function mixSignals(l,readers,bar){
  let acc=0,n=0;
  for(let j=0;j<4;j++){
   const x=l.inputs[j],r=readers[j];
   if(!r||!x.on)continue;
   const v=r.get(bar);
   if(v===null)continue;
   const y=(x.invert?1-v:v)*x.gain*r.depth;
   if(!n++)acc=y;
   else switch(l.op){
    case 'min':acc=Math.min(acc,y);break;
    case 'max':acc=Math.max(acc,y);break;
    case 'multiply':acc*=y;break;
    case 'subtract':acc-=y;break;
    case 'difference':acc=Math.abs(acc-y);break;
    default:acc+=y;
   }
  }
  return n?clip((l.op==='average'?acc/n:acc)+l.bias):null;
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
  return {parts,sec(bar){const p=at('bar',bar);return p.sec+(bar-p.bar)*p.dur;},bar(sec){const p=at('sec',sec);return p.bar+(sec-p.sec)/p.dur;},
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
 // Compile once per lane. Keep project coordinates untouched, including on seeks.
 function lane(t,key,base,project,latency=0){
  const raw=t?.automation?.[key],cfg=t?.autoSettings?.[key];
  if(!raw?.length||cfg?.off)return null;
  const pts=raw.slice().sort((a,b)=>a.bar-b.bar);
  const shift=(clip(+cfg?.ms||0,-2000,2000)+(cfg?.pdc||project?.mixDesk?.precision?latency:0))/1000;
  if(shift){
   const time=clock(project);
   for(let i=0;i<pts.length;i++)pts[i]={...pts[i],bar:time.bar(time.sec(pts[i].bar)+shift)};
  }
  if(cfg?.relative)pts.delta=clip(base)-.5;
  return pts;
 }
 // The admissible slope interval bounds the error at every original knot.
 // Between linear knots the maximum error must also be at a knot.
 function simplify(pts,tolerance=0,protect=()=>false){
  if(pts.length<3)return pts.slice();
  const eps=clip(+tolerance||0,0,1),out=[pts[0]];
  let lo=-Infinity,hi=Infinity,a=pts[0];
  const keep=p=>{if(out.at(-1)!==p)out.push(p);a=p;lo=-Infinity;hi=Infinity;};
  for(let i=1;i<pts.length;i++){
   const prev=pts[i-1],p=pts[i],next=pts[i+1];
   if(prev.curve||prev.shape&&prev.shape!=='linear'||prev.bar>=p.bar){
    keep(prev);keep(p);continue;
   }
   let dt=p.bar-a.bar,dv=p.v-a.v;
   if(dv/dt<lo||dv/dt>hi){keep(prev);dt=p.bar-a.bar;dv=p.v-a.v;}
   if(!next||p.autoGuard||protect(p,i)||p.curve||p.shape&&p.shape!=='linear'||
      (p.v-prev.v)*(next.v-p.v)<0&&Math.min(Math.abs(p.v-prev.v),Math.abs(next.v-p.v))>eps){
    keep(p);continue;
   }
   lo=Math.max(lo,(dv-eps)/dt);hi=Math.min(hi,(dv+eps)/dt);
  }
  return out;
 }
 function valueAtSortedAuto(s,bar,def){
  const v=rawValue(s,bar,def);
  return s?.delta?clip(v+s.delta):v;
 }
 function rawValue(s,bar,def){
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
    else if(previous.shape==='bezier'){
     const a=Number.isFinite(previous.c1)?clip(previous.c1):.15;
     const b=Number.isFinite(previous.c2)?clip(previous.c2):.85;
     u=u*(3*(1-u)*((1-u)*a+u*b)+u*u);
    }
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
    this.port.onmessage=e=>{
     if(e.data==='read')this.port.postMessage(Math.min(1,this.gain*(this.rms?Math.sqrt(this.env):this.env)));
     else this.closed=true;
    };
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
   if(ctx instanceof AudioContext)detector.port.onmessage=e=>{detector.vdMeter=e.data;};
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
 let getMidi,getGestures;
 function bindMidi(fn,read){getMidi=fn;getGestures=read;}
 function stepIndex(l,i){
  const len=l.count,cycle=l.direction==='pingpong'?Math.max(1,2*len-2):len;
  const k=(i%cycle+cycle)%cycle;
  return l.direction==='reverse'?len-1-k:k<len?k:cycle-k;
 }
 function stepAt(l,phase){
  // Swing delays the second step without moving the next pair.
  const pair=2*Math.floor(phase/2),x=phase-pair,first=1+l.swing;
  const odd=x>=first,i=pair+Number(odd),u=odd?(x-first)/(2-first):x/first;
  const index=stepIndex(l,i);
  if(u>=l.gate)return 0;
  const v=l.values[index];
  if(!l.slide||u<l.gate*(1-l.slide))return v;
  return v+(l.values[stepIndex(l,i+1)]-v)*clip(1-(l.gate-u)/(l.gate*l.slide));
 }
 function lookup(events,bar){
  let a=0,b=events.length;
  while(a<b){const m=(a+b)>>>1;if(events[m].s<=bar+1e-10)a=m+1;else b=m;}
  return events[a-1];
 }
 function envelopeAt(l,event,ms){
  if(ms<l.attack)return event.level*ms/l.attack;
  return event.level*(l.sustain+(1-l.sustain)*(l.decay?clip(1-(ms-l.attack)/l.decay):0));
 }
 function expressionValue(l,status,data){
  const cmd=status&240;
  if(l.channel&&l.channel!==1+(status&15))return;
  if(l.input==='pressure'&&cmd===208)return data[0];
  if(l.input==='poly'&&cmd===160&&(l.note<0||l.note===data[0]))return data[1];
  if(l.input==='bend'&&cmd===224){
   const v=data[0]+128*data[1]-8192;
   return 63.5*(1+v/(v<0?8192:8191));
  }
  if(cmd===176&&data[0]===({wheel:1,breath:2,expression:11,timbre:74,cc:l.cc})[l.input])return data[1];
 }
 const matchNote=(l,n)=>(!l.channel||n.ch===l.channel-1)&&(l.note<0||n.p===l.note)&&n.v>=l.velocity;
 const rangeValue=(l,v)=>clip((v-l.low)/(l.high-l.low));
 const levelOf=(l,v)=>1-l.sensitivity*(1-v/127);
 function signal(l,data,time){
  const events=[];
  const notes=l.kind==='expression'&&!['velocity','release'].includes(l.input)?[]:data.notes.filter(n=>matchNote(l,n));
  if(l.kind==='envelope'){
   for(const n of notes){
    const prev=events.at(-1),level=levelOf(l,n.v);
    if(prev&&(prev.s===n.s||l.legato&&prev.end>n.s)){
     if(prev.s===n.s)prev.level=Math.max(level,prev.level);
     prev.end=Math.max(prev.end,n.e);continue;
    }
    events.push({s:n.s,end:n.e,level});
   }
   for(const e of events){e.startMs=time.sec(e.s)*1000;e.endMs=time.sec(e.end)*1000;}
   return bar=>{
    const e=lookup(events,bar);
    if(!e)return null;
    const ms=time.sec(bar)*1000,delta=ms-e.endMs;
    if(delta>=l.release)return null;
    return envelopeAt(l,e,Math.min(ms,e.endMs)-e.startMs)*(delta<=0?1:1-delta/l.release);
   };
  }
  if(l.kind==='key'||l.input==='velocity'){
   // Sweep note boundaries once. Releasing the selected key restores a held key.
   const edges=[];
   for(const n of notes)edges.push({s:n.s,n,on:true},{s:n.e,n,on:false});
   edges.sort((a,b)=>a.s-b.s||Number(a.on)-Number(b.on));
   const held=new Set();
   let current;
   for(let i=0;i<edges.length;i++){
    const {n,on,s}=edges[i];
    if(on)held.add(n);else held.delete(n);
    if(edges[i+1]?.s===s)continue;
    let next;
    for(const x of held)if(!next||(l.priority==='high'?x.p>=next.p:l.priority==='low'?x.p<=next.p:true))next=x;
    if(next===current)continue;
    current=next;
    events.push({s,v:next?(l.kind==='key'?next.p:next.v):null});
   }
  }else if(l.input==='release'){
   for(const n of notes)events.push({s:n.e,v:n.r,until:n.until});
  }else{
   for(const c of data.controls){
    if((c.status&240)===176&&c.data[0]===121){
     if(events.at(-1)?.channel===(c.status&15))events.push({s:c.s,v:null});
     continue;
    }
    const v=expressionValue(l,c.status,c.data);
    if(v!==undefined)events.push({s:c.s,v,until:c.until,channel:c.status&15});
   }
  }
  events.sort((a,b)=>a.s-b.s);
  const read=(e,bar)=>{
   if(!e||e.v===null||bar>=e.until)return null;
   return l.glide?e.from+(e.v-e.from)*clip((time.sec(bar)-e.sec)*1000/l.glide):e.v;
  };
  let last;
  for(const e of events){
   if(e.v!==null)e.v=rangeValue(l,e.v);
   if(l.glide){e.sec=time.sec(e.s);e.from=read(last,e.s)??e.v;}
   last=e;
  }
  return bar=>read(lookup(events,bar),bar);
 }
 // Live keys use the audio clock in seconds. No performance state is serialized.
 const liveTracks=new WeakMap(),liveKeys=new Map();
 const liveClock={sec:x=>x};
 function stateFor(track){
  let data=liveTracks.get(track);
  if(!data){data={notes:[],controls:[],version:0};liveTracks.set(track,data);}
  return data;
 }
 function noteOn(track,key,p,v,ch,sec,stage){
  const state=stateFor(track),n={s:sec,e:Infinity,p,v,ch:ch??0,r:0,stage};
  state.notes=state.notes.filter(e=>e.e>sec-10).slice(-255);
  state.notes.push(n);state.version++;
  liveKeys.set(key,{state,n});
 }
 function noteOff(key,sec,velocity=0){
  const hit=liveKeys.get(key);if(!hit)return;
  liveKeys.delete(key);
  hit.n.e=Math.max(hit.n.s+.001,sec);hit.n.r=velocity;hit.state.version++;
 }
 function control(track,status,data,sec){
  const state=stateFor(track),cmd=status&240;
  if(cmd===176&&data[0]===121){
   state.controls=state.controls.filter(c=>(c.status&15)!==(status&15));
  }else{
   // Retain the most recent values per lane for glide, without an unbounded MIDI log.
   const k=status*128+([160,176].includes(cmd)?data[0]:0);
   if(state.controls.length>=512){
    // A fast aftertouch stream should not evict a stationary wheel.
    const latest=new Map();
    for(const e of state.controls){latest.delete(e.k);latest.set(e.k,e);}
    state.controls=Array.from(latest.values()).slice(-511);
   }
   state.controls.push({status,data,s:sec,k});
  }
  state.version++;
 }
 function manualTrack(track){
  const all=track.modulators;
  if(!all?.some(l=>(hasGesture(l)||l.kind==='random'||l.kind==='mixer')&&l.on!==false&&l.targets?.length))return;
  const taps=usedInputs(all);
  const list=all.filter(l=>(hasGesture(l)||l.kind==='random'||l.kind==='mixer'||taps.has(l.sid))&&(!l.source||l.source===track.id));
  const links=new Set(list.flatMap(l=>l.targets.map(r=>r.field)));
  for(const m of all)if(m.kind==='macro'&&!taps.has(m.sid)&&links.has(macroKey(m)))list.push(m);
  return {...track,automation:{},modulators:list};
 }
 function manual(track,project,accept){
  const tr=manualTrack(track);
  return tr?compile(tr,{tracks:[track],bpm:project.bpm,tsNum:project.tsNum,tsDen:project.tsDen,manual:true},accept):null;
 }
 function gestureReader(l,t,p,time,cache=new Map()){
  if(p.manual){
   const state=stateFor(p.tracks[0]);
   let version=-1,read;
   return bar=>{
    if(version!==state.version){
     const notes=state.notes.filter(n=>n.stage==='both'||n.stage===(l.postFx?'post':'pre'));
     read=signal(l,{notes,controls:state.controls},liveClock);
     version=state.version;
    }
    return read(time.sec(bar));
   };
  }
  const i=sourceIndex(l,t,p);
  if(i<0||!getGestures)return ()=>null;
  const key=i+':'+l.postFx;
  if(!cache.has(key))cache.set(key,getGestures(p,i,l.postFx));
  return signal(l,cache.get(key),time);
 }
 function triggered(l,t,p,time){
  const i=sourceIndex(l,t,p);
  const live=p.manual&&i>=0?stateFor(p.tracks[i]):null;
  let hits=i<0||live?[]:getMidi?.(p,i,l)||[],version=-1;
  // The latest note restarts the shape. Return to the base between one-shots.
  return bar=>{
   if(live&&live.version!==version){
    version=live.version;
    const stage=l.postFx?'post':'pre';
    hits=live.notes.filter(n=>(n.stage==='both'||n.stage===stage)&&matchNote(l,n)).map(n=>time.bar(n.s));
   }
   let a=0,b=hits.length;
   while(a<b){const m=(a+b)>>>1;if(hits[m]<=bar+1e-10)a=m+1;else b=m;}
   if(!a)return null;
   const phase=time.phase(l,bar)-time.phase(l,hits[a-1]);
   if(!l.repeat&&phase>=1-1e-10)return null;
   return sample(l,l.phase+Math.max(0,phase));
  };
 }
 function compile(t,p,accept=()=>true,observeMix){
  if(!t?.modulators?.length)return null;
  if(!Array.isArray(t.modulators)||!t.modulators.some(l=>Array.isArray(l?.targets)&&l.targets.some(r=>typeof r?.field==='string'&&accept(r.field))))return null;
  const fields=new Map(),rates=new Map(),time=clock(p),list=sanitize(t.modulators);
  // Acyclic signal order: generators -> macros -> mixers -> physical controls.
  const routed=l=>l.on&&l.depth&&l.targets.some(r=>r.on&&accept(r.field));
  const mixers=list.filter(l=>l.kind==='mixer'&&routed(l));
  const tapped=new Set(mixers.flatMap(m=>m.inputs.filter(x=>x.on&&x.ref).map(x=>x.ref)));
  const available=new Map();
  const needed=new Set(list.filter(l=>l.kind==='macro'&&l.on&&l.depth&&(tapped.has(l.sid)||routed(l))).map(macroKey));
  const internal=new Map(),inputsByTrack=new Map();
  const followers=[];
  let fastest=0;
  function add(l,read,speed){
   let lastBar=NaN,y;
   const get=bar=>{
    if(bar!==lastBar){lastBar=bar;y=read(bar);}
    return y;
   };
   if(tapped.has(l.sid))available.set(l.sid,{get,speed,depth:l.depth});
   for(const r of l.targets){
    if(!r.on)continue;
    const exposed=accept(r.field);
    if(!exposed&&!needed.has(r.field))continue;
    const dest=exposed?fields:internal;
    if(!dest.has(r.field))dest.set(r.field,[]);
    dest.get(r.field).push({get,r,depth:l.depth,kind:l.kind,name:l.name,sid:l.sid});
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
   if(!l.on||!l.depth||l.kind==='macro'||l.kind==='mixer'||!tapped.has(l.sid)&&!l.targets.some(r=>r.on&&(accept(r.field)||needed.has(r.field))))continue;
   if(l.kind==='follow'){followers.push(l);continue;}
   if(gestures(l)){
    add(l,gestureReader(l,t,p,time,inputsByTrack),l.kind==='envelope'?30:16);continue;
   }
   const div=divisions[l.rate];
   let speed=0;
   for(const s of time.parts)speed=Math.max(speed,l.rate==='Hz'?l.hz:div<0?1/(-div*s.dur):s.bpm/(60*div));
   if(l.kind==='shaper')speed*=Math.max(2,l.points.length-1,l.grid/4);
   if(l.kind==='random'){add(l,bar=>noiseAt(l,time.phase(l,bar)),speed);continue;}
   if(l.kind==='steps'){add(l,bar=>stepAt(l,time.phase(l,bar)),speed);continue;}
   add(l,l.midi?triggered(l,t,p,time):bar=>sample(l,time.phase(l,bar)),speed);
  }
  for(const l of list){
   if(l.kind!=='macro'||!needed.has(macroKey(l)))continue;
   const key=macroKey(l),move=bind(key,l.value),pts=lane(t,key,l.value,p);
   add(l,bar=>{
    const v=valueAtSortedAuto(pts,bar,l.value);
    return move?move(bar,v):v;
   },Math.max(rates.get(key)||0,pts?.length?6:0));
  }
  for(const m of mixers){
   const readers=m.inputs.map(x=>x.on&&available.get(x.ref));
   observeMix?.(readers);
   if(readers.some(Boolean))add(m,bar=>mixSignals(m,readers,bar),Math.max(1,...readers.map(r=>r?.speed||0)));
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
  cv.oncontextmenu=e=>{
   e.preventDefault();
   const {hit}=coords(e),point=l.points[hit];
   window.__vdShowContextMenu?.(e,[
    {label:'Seleccionar punto',disabled:!point,run:()=>sync(hit)},
    {label:'Eliminar punto',disabled:hit<=0||hit>=l.points.length-1,run:()=>remove(hit)}
   ],{valid:()=>cv.isConnected&&point===l.points[hit]});
  };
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
 #vdModPanel .types{grid-template-columns:repeat(5,minmax(0,1fr))}
 #vdModPanel .vmIn{display:grid;grid-template-columns:44px 2fr 1fr 52px 55px 70px;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid #223043}
 #vdModPanel .vmIn select,#vdModPanel .vmIn meter{width:100%}
 #vdModPanel .vmIn output{font:12px monospace}
 @media(max-width:600px){#vdModPanel .vmIn{grid-template-columns:40px 1fr 55px}#vdModPanel .vmIn select{grid-column:2/4}#vdModPanel .vmIn input[type=range]{grid-column:1/3}#vdModPanel .vmIn meter{grid-column:2/4}}
 #vdModPanel .types button{font-weight:650;padding:5px 3px;white-space:normal;min-height:34px;height:auto;letter-spacing:.1px}
 #vdModPanel #vmGesture{display:grid;gap:10px;padding:12px;background:#0a111b;border:1px solid #263d55;border-radius:10px}
 #vdModPanel #vmGesture label{font-size:11px;color:#c7dbed}
 #vdModPanel #vmGesture label :is(select,input:not([type=range],[type=checkbox])){display:block;margin-top:4px;width:100%}
 #vdModPanel #vmGesture .vmFields{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,119px),1fr))}
 #vdModPanel #vmGesture canvas{cursor:default}
 #vdModPanel #vmGesture .vmSteps{cursor:crosshair}
 #vdModPanel #vmGesture .vmSteps:focus-visible{outline:2px solid #58e1c1}
 #vdModPanel #vmGesture .meter{color:#58e1c1;font:12px monospace}
 #vdModPanel input,#vdModPanel button{scroll-margin-block:70px}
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
 @media(max-width:540px){
  #vdModPanel footer{padding:7px 10px;gap:6px}
  #vdModPanel footer .hint{flex:1 0 100%;font-size:10px}
  #vdModPanel footer button{flex:1 1 auto;padding-inline:5px}
  #vdModPanel header{padding:8px 10px}
  #vdModPanel .types{gap:5px}
  #vdModPanel .types button{min-height:30px}
  #vdModPanel{scroll-padding-block:48px 84px}
 }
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
 function sceneNames(list){
  return [...new Set(list.filter(m=>m.kind==='macro').flatMap(m=>m.scenes.map(s=>s.name)))];
 }
 function recallScene(list,a,b=a,amount=0){
  let changed=false;
  for(const m of list){
   if(m.kind!=='macro'||m.lock)continue;
   const x=m.scenes.find(s=>s.name===a),y=m.scenes.find(s=>s.name===b);
   if(!x||!y)continue;
   const next=x.value+(y.value-x.value)*num(amount,0);
   if(next!==m.value){m.value=next;changed=true;}
  }
  return changed;
 }
 function variations(list,bank,render,state){
  const ms=list.filter(l=>l.kind==='macro'),box=document.createElement('section');
  box.className='card';
  box.innerHTML=`<div class="mr"><strong>MACRO VARIATIONS</strong><span class="hint fill"></span>
   <input class="fill" id="vmSceneName" maxlength="32" placeholder="Ej. Drop" aria-label="Nombre de variación"><button id="vmStore">Capturar</button></div>
   <div class="mr" style="margin-top:8px"><select id="vmScenes" aria-label="Variación"></select><button id="vmRecall">Recuperar</button><button id="vmRename">Renombrar</button><button id="vmReplace">Actualizar</button><button id="vmForget">Quitar</button></div>
   <div class="mr" style="margin-top:8px"><label for="vmToScene">Mezclar con</label><select id="vmToScene"></select>
    <input class="fill" id="vmMorph" aria-label="Mezcla A y B" type="range" value="0" min="0" max="100"><span id="vmPct" class="hint">0 %</span></div>`;
  bank.before(box);
  const ui=id=>box.querySelector('#vm'+id),sel=ui('Scenes'),name=ui('SceneName'),other=ui('ToScene'),names=sceneNames(ms);
  box.querySelector('.hint').textContent=names.length+' / 16';
  const choose=title=>{state.a=title;state.amount=0;render();};
  for(const n of names){sel.add(new Option(n,n));other.add(new Option(n,n));}
  if(names.includes(state.a))sel.value=state.a;
  state.a=sel.value;
  if(!names.length)sel.add(new Option('Sin variaciones',''));
  other.value=names.includes(state.b)&&state.b!==state.a?state.b:names.find(n=>n!==state.a)||'';
  state.b=other.value;
  for(const el of sel.parentElement.children)el.disabled=!names.length;
  if(names.length<2)other.parentElement.style.display='none';
  sel.onchange=()=>choose(sel.value);
  other.onchange=()=>{state.b=other.value;state.amount=0;render();};
  ui('Recall').onclick=()=>{recallScene(ms,sel.value);choose(sel.value);};
  ui('Forget').onclick=()=>{
   if(!confirm('¿Quitar esta variación de la pista?'))return;
   for(const m of ms)m.scenes=m.scenes.filter(v=>v.name!==sel.value);
   choose('');
  };
  function save(rename,replace){
   const title=replace?sel.value:cleanName(name.value);
   if(!title||!replace&&names.includes(title)||!replace&&!rename&&names.length>=16){
    name.setCustomValidity(!title?'Escribe un nombre.':names.includes(title)?'Ya existe. Usa Actualizar.':'Máximo 16 variaciones.');
    name.reportValidity();return;
   }
   if(replace&&!confirm('¿Actualizar los valores de esta variación?'))return;
   for(const m of ms){
    if(rename){for(const v of m.scenes)if(v.name===sel.value)v.name=title;}
    else m.scenes=[{name:title,value:m.value},...m.scenes.filter(v=>v.name!==title)];
   }
   choose(title);
  }
  ui('Store').onclick=()=>save(false,false);
  ui('Replace').onclick=()=>save(false,true);
  ui('Rename').onclick=()=>save(true,false);
  name.oninput=()=>name.setCustomValidity('');
  const slider=ui('Morph');
  slider.value=state.amount;ui('Pct').textContent=slider.value+' %';
  slider.disabled=state.a===state.b;
  slider.oninput=()=>{
   state.amount=+slider.value;ui('Pct').textContent=slider.value+' %';
   recallScene(ms,state.a,state.b,state.amount/100);
   bank.querySelectorAll('input[type=range]').forEach((el,i)=>{
    el.value=ms[i].value*100;el.refreshScene();
   });
  };
 }
 function movementPanel(l,$,track,project,list,caption,position,time,updateMeters){
  const mix=l.kind==='mixer',el=$('Gesture');
  const choice=(k,label)=>`<label>${label}<select id="vm-${k}"></select></label>`;
  const number=(k,label,min,max,step=1)=>`<label>${label}<input id="vm-${k}" required type="number" min="${min}" max="${max}" step="${step}" value="${l[k]}"></label>`;
  const knob=(k,label,min=0)=>`<label>${label}<output></output><input type="range" id="vm-${k}" min="${min}" max="100" value="${Math.round(l[k]*100)}"></label>`;
  el.innerHTML=`<div class="vmFields">${mix?choice('op','Operación')+knob('bias','Desplazar',-100)+knob('depth','Depth'):
   choice('rate','Intervalo')+number('hz','Velocidad · Hz',.01,20,.01)+choice('distribution','Distribución')+number('cycle','Repetir cada N',0,128)}</div>
   ${mix?'<div id="vmChannels"></div>':`<div class="mr">${number('seed','Semilla',0,2147483647)}<button id="vmReseed">Nueva semilla</button>
   <label><input id="vmSyncReset" type="checkbox"> Reiniciar por compás</label></div>`}
   <canvas id="vmScope" width="1000" height="190" aria-label="Señal antes de Depth"></canvas>
   <div class="meter" id="vmReading"></div>
   ${mix?'':`<div class="vmFields">${knob('smooth','Suavidad')+knob('center','Centro')+knob('spread','Amplitud')+knob('phase','Fase')+knob('depth','Depth')}</div>`}
   <div class="hint">${mix?'A → D en orden. Las entradas sin señal se omiten. Usa fuentes de esta pista o crea una arriba. Los seguidores de audio y otros mezcladores no son entradas. La salida va a parámetros físicos.':
    'Suavidad a 0 % mantiene cada valor. Al 100 % enlaza todos los puntos. Repetir en 0 genera una secuencia larga. La semilla conserva el patrón al exportar.'}</div>`;
  const get=k=>$('-'+k),cv=$('Scope'),ctx=cv.getContext('2d');
  cv.style.cursor='default';cv.style.touchAction='auto';
  let dirty=true,last=-Infinity,anchor=-1,barSeen,readers=[];
  const meters=[];
  const sync=()=>{
   dirty=true;
   if(mix)return;
   get('hz').disabled=l.rate!=='Hz';
   const reset=$('SyncReset');
   reset.disabled=divisions[l.rate]<-1;
   if(reset.disabled)l.restart=false;
   reset.checked=l.restart;
  };
  for(const el of $('Gesture').querySelectorAll('[id^="vm-"]')){
   const k=el.id.slice(3);
   if(el.tagName==='SELECT'){
    const options=k==='op'?operations:k==='distribution'?distributions:Object.fromEntries([...Object.keys(divisions),'Hz'].map(v=>[v,v]));
    for(const [id,name] of Object.entries(options))el.add(new Option(name,id));
    el.value=l[k];el.onchange=()=>{l[k]=el.value;sync();};
   }else if(el.type==='range'){
    const out=el.previousElementSibling;
    out.textContent=el.value+' %';el.oninput=()=>{l[k]=+el.value/100;out.textContent=el.value+' %';dirty=true;};
   }else el.onchange=()=>{if(el.validity.valid)l[k]=+el.value;else el.value=l[k];dirty=true;};
  }
  if(mix){
   function rebuild(){
    readers=[];
    const draft=list.map(m=>m===l?{...m,on:true,depth:1,targets:[{field:'preview',lo:0,hi:1}]}:m);
    compile({...track,modulators:draft},project,k=>k==='preview',rs=>{readers=rs;});
    dirty=true;
   }
   l.inputs.forEach((x,i)=>{
    const row=document.createElement('div'),id='ABCD'[i];
    row.className='vmIn';
    row.innerHTML=`<label><input type="checkbox" aria-label="Activar ${id}"> ${id}</label>
     <select aria-label="Entrada ${id}"><option value="">Sin fuente</option></select>
     <input aria-label="Nivel ${id}" type="range" value="${Math.round(x.gain*100)}"><output>${Math.round(x.gain*100)} %</output>
     <button aria-label="Invertir ${id}" aria-pressed="${x.invert}">1 − x</button><meter min="0" max="1" aria-label="Señal ${id}"></meter>`;
    const [active,sel,gain,out,inv,meter]=row.children;
    meters.push(meter);
    list.forEach((m,j)=>{if(mixable(m))sel.add(new Option(caption(m,j),j));});
    const ix=list.findIndex(m=>m.sid===x.ref);
    sel.value=ix<0?'':ix;
    sel.onchange=()=>{
     x.ref=sel.value===''?'':(list[+sel.value].sid??=makeId());
     rebuild();
    };
    const toggle=active.firstChild;toggle.checked=x.on;toggle.onchange=()=>{x.on=toggle.checked;rebuild();};
    gain.oninput=()=>{x.gain=+gain.value/100;out.textContent=gain.value+' %';dirty=true;};
    inv.onclick=()=>{x.invert=!x.invert;inv.setAttribute('aria-pressed',x.invert);dirty=true;};
    $('Channels').append(row);
   });
   rebuild();
  }else{
   $('Reseed').onclick=()=>{get('seed').value=l.seed=Math.floor(Math.random()*2147483648);dirty=true;};
   $('SyncReset').onchange=e=>{l.restart=e.target.checked;dirty=true;};
  }
  sync();
  const read=bar=>mix?mixSignals(l,readers,bar):noiseAt(l,time.phase(l,bar));
  const bg=document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;
  return now=>{
   if(now-last<33)return;
   last=now;
   const bar=position(),span=mix?1:l.rate==='Hz'?8/(l.hz*time.parts[0].dur):
    divisions[l.rate]<0?-8*divisions[l.rate]:8*divisions[l.rate]/time.parts[0].q;
   if(!dirty&&bar===barSeen)return;
   barSeen=bar;
   const start=Math.floor(bar/span)*span;
   if(dirty||anchor!==start){
    anchor=start;dirty=false;
    const b=bg.getContext('2d');b.fillStyle='#0c1421';b.fillRect(0,0,1000,190);
    b.fillStyle='#223248';for(let i=1;i<8;i++)b.fillRect(125*i,0,1,190);
    b.fillRect(0,95,1000,1);
    b.strokeStyle='#5ce6ce';b.lineWidth=4;b.beginPath();let gap=true;
    for(let i=0;i<=500;i++){
     const y=read(start+span*i/500);
     if(y===null){gap=true;continue;}
     if(gap)b.moveTo(i*2,184-y*178);else b.lineTo(i*2,184-y*178);
     gap=false;
    }
    b.stroke();
   }
   ctx.drawImage(bg,0,0);ctx.fillStyle='#ffb35f';ctx.fillRect((bar-anchor)*998/span,0,3,190);
   const v=read(bar);
   meters.forEach((meter,i)=>{
    const r=readers[i],y=r?r.get(bar):null,x=l.inputs[i];
    meter.value=y===null?0:(x.invert?1-y:y)*x.gain*r.depth;
   });
   updateMeters(v);
   $('Reading').textContent='Arrangement · '+(v===null?'Sin señal':Math.round(v*100)+' %')+' · Antes de Depth';
  };
 }
 function gesturePanel(l,$,track,project,render,position,time,updateMeters){
  const el=$('Gesture'),seq=l.kind==='steps',env=l.kind==='envelope',key=l.kind==='key';
  const ctrl=!seq&&!key&&!env&&!['velocity','release'].includes(l.input);
  const number=(k,label,a,b)=>`<label>${label}<input required type="number" data-key="${k}" min="${a}" max="${b}" value="${l[k]}" step="1"></label>`;
  const range=(k,label,a=0,b=100)=>`<label>${label}<output>${Math.round(l[k]*100)} %</output><input data-key="${k}" type="range" min="${a}" max="${b}" value="${Math.round(l[k]*100)}"></label>`;
  const select=(k,label)=>`<label>${label}<select data-key="${k}"></select></label>`;
  const check=(k,label)=>`<label><input type="checkbox" data-key="${k}" ${l[k]?'checked':''}> ${label}</label>`;
  const noteFields=ctrl?'':number('velocity','Velocity mínima',1,127);
  const params=seq?
   number('count','Pasos',1,32)+select('rate','Tiempo por paso')+select('direction','Dirección'):
   select('source','Origen MIDI')+select('channel','Canal')+(env||key?'':select('input','Expresión'))+
    (!ctrl||l.input==='poly'?select('note','Nota'):'')+noteFields+(l.input==='cc'?number('cc','Control CC',0,119):'');
  const shape=seq?range('gate','Gate',1)+range('slide','Deslizar')+range('swing','Swing',0,75):
   env?number('attack','Attack · ms',0,5000)+number('decay','Decay · ms',0,5000)+range('sustain','Sustain')+
    number('release','Release · ms',0,10000)+range('sensitivity','Velocity'):
    number('low',key?'Nota inferior':'Entrada mínima',0,126)+number('high',key?'Nota superior':'Entrada máxima',1,127)+
    number('glide','Deslizar · ms',0,2000)+(key?select('priority','Prioridad'):'');
  const hint=seq?'Dibuja los niveles o usa ← → y ↑ ↓ en la gráfica. Gate vuelve a cero al final del paso. Swing retrasa los pasos pares.':
   env?'La gráfica usa una nota de ejemplo. Attack y Decay llevan al nivel Sustain. Release parte del nivel al soltar. Legato une las notas que se solapan.':
   key?'La altura controla el recorrido del destino. Al soltar una nota se recupera la que sigue pulsada. Invierte el rango con ⇄.':
   'Usa las notas o los mensajes de expresión del clip con su reproducción MIDI activa. Pitch Bend conserva sus 14 bits y centra el recorrido en 50 %.';
  el.innerHTML=`<div class="vmFields">${params}</div>
   <div class="mr">${seq?'<select id="vmPresetSteps" aria-label="Patrón de pasos"></select><button id="vmLeft">← Rotar</button><button id="vmRight">Rotar →</button><button id="vmFlipSteps">Invertir</button>':
    (ctrl?'':check('postFx','Después de MIDI FX y capas'))+(env?check('legato','Legato'):'')}
    ${seq?check('restart','Reiniciar por compás'):''}</div>
   <canvas id="vmScope" width="1000" height="190" aria-label="${seq?'Niveles por paso':env?'Envolvente ADSR':'Respuesta de entrada'}" ${seq?'class="vmSteps" tabindex="0"':''}></canvas>
   <div class="mr"><span class="meter fill" id="vmReading"></span>${seq?'<label>Paso <span id="vmStepId">1</span></label><input aria-label="Nivel del paso en porcentaje" id="vmLevel" type="number" min="0" max="100" style="width:68px"> %':''}</div>
   <div class="vmFields">${shape}${range('depth','Depth')}</div><div class="hint">${hint}</div>`;
  const field=k=>el.querySelector('[data-key="'+k+'"]');
  const options=(k,pairs)=>{
   const sel=field(k);if(!sel)return;
   for(const [v,name] of pairs)sel.add(new Option(name,v));
   sel.value=l[k];
   if(sel.selectedIndex<0){sel.add(new Option('Fuente ausente',l[k]));sel.value=l[k];}
  };
  options('rate',Object.keys(divisions).map(k=>[k,k]));
  options('direction',[['forward','Adelante'],['reverse','Atrás'],['pingpong','Ida y vuelta']]);
  options('input',Object.entries(inputs));
  options('priority',[['last','Última'],['high','Más aguda'],['low','Más grave']]);
  if(!seq){
   options('source',[['','Esta pista'],...project.tracks.filter(t=>t!==track&&['drum','midi','serum','vinst'].includes(t.kind)).map(t=>[t.id,t.name])]);
   options('channel',Array.from({length:17},(_,i)=>[i,i||'Todos']));
   if(field('note'))options('note',[[-1,'Todas'],...Array.from({length:128},(_,i)=>[i,i+' · '+['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][i%12]+(Math.floor(i/12)+(window.vdGetOctaveOffset?.()??-1))])]);
  }
  let reader,selected=0,dirty=true,last=-Infinity,lastBar;
  const cv=$('Scope'),ctx=cv.getContext('2d');
  const refresh=()=>{
   if(!seq)reader=gestureReader(l,track,project,time);
   else{
    const reset=field('restart');
    reset.disabled=divisions[l.rate]<0;
    if(reset.disabled)reset.checked=l.restart=false;
    selected=Math.min(selected,l.count-1);
    $('StepId').textContent=selected+1;
    $('Level').value=Math.round(l.values[selected]*100);
   }
   dirty=true;
  };
  for(const node of el.querySelectorAll('[data-key]')){
   const k=node.dataset.key;
   if(node.type==='range')node.oninput=()=>{
    l[k]=+node.value/100;node.previousElementSibling.textContent=node.value+' %';
    if(k==='sensitivity')refresh();else dirty=true;
   };
   else node.onchange=()=>{
    if(node.type==='number'&&!node.validity.valid){node.value=l[k];return;}
    l[k]=node.type==='checkbox'?node.checked:typeof l[k]==='number'?+node.value:node.value;
    if(k==='input'){render();return;}
    if(k==='low'||k==='high'){
     l.high=Math.max(l.low+1,l.high);field('high').value=l.high;
    }
    if(k==='count')$('Index').selectedOptions[0].textContent=$('Index').selectedOptions[0].textContent.replace(/\d+ pasos/,l.count+' pasos');
    refresh();
   };
  }
  if(seq){
   const presets=$('PresetSteps');presets.add(new Option('Patrones…',''));
   for(const name of Object.keys(stepPresets))presets.add(new Option(name,name));
   presets.onchange=()=>{
    const pat=stepPresets[presets.value];if(!pat)return;
    for(let i=0;i<l.count;i++)l.values[i]=pat[i%pat.length];
    presets.value='';refresh();
   };
   const rotate=d=>{
    const a=l.values.slice(0,l.count);
    for(let i=0;i<l.count;i++)l.values[i]=a[(i+d+l.count)%l.count];
    refresh();
   };
   $('Left').onclick=()=>rotate(1);$('Right').onclick=()=>rotate(-1);
   $('FlipSteps').onclick=()=>{for(let i=0;i<l.count;i++)l.values[i]=1-l.values[i];refresh();};
   $('Level').onchange=e=>{l.values[selected]=clip(+e.target.value/100);refresh();};
   cv.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')selected=clip(selected+(e.key==='ArrowLeft'?-1:1),0,l.count-1);
    else l.values[selected]=clip(l.values[selected]+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?.01:.05));
    refresh();
   };
   let previous;
   function draw(e){
    const box=cv.getBoundingClientRect(),x=clip(Math.floor((e.clientX-box.left)*l.count/box.width),0,l.count-1);
    const y=clip(Math.round((1-(e.clientY-box.top)/box.height)*100)/100);
    if(previous&&previous.x!==x)for(let j=previous.x;j!==x;j+=Math.sign(x-previous.x))
     l.values[j]=previous.y+(y-previous.y)*(j-previous.x)/(x-previous.x);
    l.values[x]=y;selected=x;previous={x,y};refresh();
   }
   cv.onpointerdown=e=>{if(!e.button){previous=null;cv.setPointerCapture(e.pointerId);draw(e);}};
   cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))draw(e);};
  }
  refresh();
  function paint(now){
   if(now-last<32)return;
   last=now;
   const bar=position();
   if(!dirty&&lastBar===bar)return;
   dirty=false;lastBar=bar;
   const phase=seq?time.phase(l,bar):0,v=seq?stepAt(l,phase):reader(bar);
   updateMeters(v);
   $('Reading').textContent=(seq?'Paso '+(stepIndex(l,2*Math.floor(phase/2)+Number(phase%2>=1+l.swing))+1):'Arrangement')+'  ·  '+(v===null?'Sin señal':Math.round(v*100)+' %');
   ctx.fillStyle='#0c1421';ctx.fillRect(0,0,1000,190);
   ctx.fillStyle='#223248';for(let j=1;j<4;j++)ctx.fillRect(0,j*47,1000,1);
   if(seq){
    const w=1000/l.count,playing=stepIndex(l,2*Math.floor(phase/2)+Number(phase%2>=1+l.swing));
    for(let i=0;i<l.count;i++){
     const h=l.values[i]*180;
     ctx.fillStyle=i===playing?'#ffaf65':i%4===0?'#79d0ff':'#4acfb9';
     ctx.fillRect(i*w+3,185-h,w-6,Math.max(2,h));
     if(i===selected){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(i*w+1,2,w-2,186);}
    }
   }else{
    const gate=l.attack+l.decay+Math.max(100,(l.attack+l.decay+l.release)*.35);
    ctx.beginPath();ctx.strokeStyle='#65dfc7';ctx.lineWidth=4;
    for(let i=0;i<=500;i++){
     const x=i/500,ms=x*(gate+l.release);
     const y=env?(ms<=gate?envelopeAt(l,{level:1},ms):l.sustain*(1-(ms-gate)/l.release)):rangeValue(l,x*127);
     ctx.lineTo(2*i,184-178*y);
    }
    ctx.stroke();
    if(v!==null){ctx.fillStyle='#ffaf65';ctx.fillRect(0,183-178*v,1000,2);}
   }
  }
  el.closest('dialog').oninput=()=>{dirty=true;};
  return paint;
 }
 // The project matrix edits private drafts. Rendering is paged independently of
 // the number of tracks, with one history entry and playback refresh on save.
 function matrix({project,selected,describe,save,edit}){
  if(document.querySelector('#vdMatrix[open],#vdModPanel[open]'))return;
  // The browser dispatches close asynchronously. Allow immediate reopening.
  document.getElementById('vdMatrix')?.remove();
  const dlg=document.createElement('dialog');
  dlg.id='vdMatrix';dlg.setAttribute('aria-label','Modulation Matrix');
  dlg.innerHTML=`<style>${style.replaceAll('#vdModPanel','#vdMatrix')}
   #vdMatrix{width:min(1020px,97vw)}
   #vdMatrix .mtRow{display:grid;grid-template-columns:1fr 1.3fr 1.35fr 1fr 32px;gap:10px;align-items:center;padding:10px 8px;border-bottom:1px solid #273444}
   #vdMatrix .mtRow:hover{background:#17212e}
   #vdMatrix .mtRow>*,#vdMatrix .mtRow span{overflow-wrap:anywhere}
   #vdMatrix .mtRow label{display:flex;align-items:center;gap:6px}
   #vdMatrix .mtRow input[type=number]{width:100%;padding:4px}
   #vdMatrix .mtRow button{font-weight:600;color:#8dd8ff}
   #vdMatrix .mtRow .mtRoute{border-left:2px solid #46bda7;padding-left:8px}
   #vdMatrix .mtRow .mtMuted{border-color:#597086;color:#95a5b7}
   #vdMatrix .mtRow .mtMissing{border-color:#ff9378;color:#ffb087}
   #vdMatrix .mtRange{display:grid;grid-template-columns:1fr 30px 1fr;gap:3px}
   #vdMatrix small{display:block;font-size:11px;color:#9aafc7}
   #vdMatrix #mxRows{border-top:1px solid #2b3d51}
   #vdMatrix .mtOp{font:11px monospace;color:#86dcca}
   #vdMatrix .mtRow .mtEdit{text-align:left;white-space:normal;height:auto}
   @media(max-width:540px){
    #vdMatrix footer .hint{order:-1}
    #vdMatrix #mxPrev,#vdMatrix #mxNext{flex:0 0 28px}
   }
   @media(max-width:760px){#vdMatrix .mtRow{grid-template-columns:1fr 1fr 32px}
    #vdMatrix .mtRow .mtRoute{grid-column:1/3}#vdMatrix .mtRow .mtRange{grid-column:1/3;grid-row:3}
    #vdMatrix .mtRow .mtRemove{grid-column:3;grid-row:3}}
  </style>
  <header><strong>MODULATION MATRIX</strong><span class="fill" id="mxStats"></span><button id="mxClose" aria-label="Cerrar">✕</button></header>
  <main>
   <div class="mr"><input type="search" class="fill" id="mxFind" placeholder="Pista, fuente, parámetro…" aria-label="Buscar conexiones">
    <select id="mxTrack" aria-label="Pista"><option value="">Todas las pistas</option></select>
    <select id="mxType" aria-label="Modulador"><option value="">Todas las fuentes</option></select>
    <select id="mxState" aria-label="Estado"><option value="">Todos los estados</option><option value="active">Activas</option><option value="off">Desactivadas</option><option value="missing">Revisar</option></select>
   </div>
   <div class="mr"><span class="fill hint">Pulsa la fuente para editarla. Los extremos se expresan en % del recorrido. Las entradas A–D controlan el nivel del mezclador.</span><button id="mxAdd">+ Modulación</button></div>
   <div class="mr"><strong class="fill" id="mxTotal"></strong><button id="mxEnable">Activar rutas</button><button id="mxDisable">Pausar rutas</button></div>
   <div id="mxRows"></div>
  </main>
  <footer><button id="mxPrev" aria-label="Anterior">←</button><span id="mxPage"></span><button id="mxNext" aria-label="Siguiente">→</button>
   <span role="status" id="mxInfo" class="hint fill"></span><button id="mxCancel">Cancelar</button><button class="primary" id="mxSave">Aplicar</button></footer>`;
  const $=k=>dlg.querySelector('#mx'+k);
  const tracks=new Map(),names=new Map(project.tracks.map(t=>[t.id,t.name||'Pista']));
  for(const [k,n] of Object.entries(modes))$('Type').add(new Option(n,k));
  project.tracks.forEach((t,i)=>{
   $('Track').add(new Option((i+1)+' · '+t.name,i));
   if(!t.modulators?.length)return;
   const list=sanitize(t.modulators);
   tracks.set(t,{list,original:JSON.stringify(list),index:i,specs:new Map(describe(t).map(s=>[s.id,s.label]))});
  });
  let rows=[],page=0,filtered=[];
  const size=24,touched=new Set();
  function collect(){
   rows=[];
   for(const [t,{index,list,specs}] of tracks){
    const caption=(m,i)=>modes[kind(m)]+' '+ordinal(list,i)+(m.name?' · '+m.name:'');
    for(const [i,m] of list.entries()){
     const source=m.source&&(m.midi||m.kind==='follow')?names.get(m.source):'';
     const dormant=m.kind==='mixer'&&!m.inputs.some(x=>x.on&&x.ref&&list.some(u=>u.sid===x.ref&&u.on&&u.depth));
     const base={t,index,i,m,source,title:caption(m,i),dormant};
     for(const r of m.targets)rows.push({...base,r,label:specs.get(r.field)||r.field,missing:source===undefined||!specs.has(r.field)});
     if(m.kind==='mixer')m.inputs.forEach((x,j)=>{
      if(!x.ref)return;
      const k=list.findIndex(l=>l.sid===x.ref);
      rows.push({...base,r:x,slot:j,up:list[k],label:'Entrada '+'ABCD'[j]+' ← '+(k<0?'Ausente':caption(list[k],k)),missing:k<0});
     });
    }
   }
   $('Stats').textContent=rows.length+(rows.length===1?' conexión':' conexiones')+' · '+tracks.size+(tracks.size===1?' pista':' pistas')+' con modulación';
  }
  function changes(){
   const diff=[];
   for(const t of touched){
    const data=tracks.get(t);
    if(data.original!==JSON.stringify(data.list))diff.push([t,data.list]);
   }
   return diff;
  }
  function status(){
   const n=changes().length;
   $('Info').textContent=n?(n===1?'1 pista':n+' pistas')+' con cambios pendientes':'Sin cambios pendientes';
   $('Save').disabled=!n;
  }
  function state(a){return a.missing?'missing':!a.dormant&&a.r.on&&a.m.on&&a.m.depth&&(!a.up||a.up.on&&a.up.depth)?'active':'off';}
  function go(t,i){
   if(!t)return;
   const diff=changes();
   if(diff.length&&(!confirm('¿Aplicar los cambios antes de abrir el editor?')||!save(diff)))return;
   dlg.close();edit(t,i);
  }
  function draw(){
   const q=$('Find').value.toLowerCase().trim(),words=q.split(/\s+/),ti=$('Track').value,type=$('Type').value,statusFilter=$('State').value;
   filtered=rows.filter(a=>{
    if(ti!==''&&+ti!==a.index||type&&type!==kind(a.m)||statusFilter&&statusFilter!==state(a))return false;
    if(!q)return true;
    const text=[a.t.name,a.title,a.label,a.source,a.r.field].join(' ').toLowerCase();
    return words.every(w=>text.includes(w));
   });
   const pages=Math.max(1,Math.ceil(filtered.length/size));
   page=clip(page,0,pages-1);
   $('Total').textContent=filtered.length+' resultados · '+filtered.filter(a=>state(a)==='active').length+' activas';
   $('Next').disabled=page===pages-1;$('Prev').disabled=!page;$('Page').textContent=(page+1)+' / '+pages;
   $('Disable').disabled=$('Enable').disabled=!filtered.length;
   const host=$('Rows');host.replaceChildren();
   if(!filtered.length)host.textContent=rows.length?'Sin coincidencias. Prueba otro filtro.':'Elige una pista y pulsa + Modulación para conectar tu primera fuente.';
   for(const a of filtered.slice(page*size,(page+1)*size)){
    const {i,t,m,r,slot}=a,channel=slot!==undefined;
    const el=document.createElement('div');el.className='mtRow';
    el.innerHTML=`<div><span></span><small></small></div>
     <button class="mtEdit"></button>
     <label class="mtRoute"><input aria-label="Activar vínculo" type="checkbox"><span></span></label>
     <div class="mtRange"><input type="number" required step="any" min="0" max="100" aria-label="${channel?'Nivel':'Desde'} %">
      <button aria-label="Invertir" title="Invertir">⇄</button>${channel?'<small>%</small>':'<input type="number" required step="any" min="0" max="100" aria-label="Hasta %">'}</div>
     <button class="mtRemove" aria-label="Quitar conexión" title="Quitar conexión">×</button>`;
    const [track,btn,route,range,remove]=el.children;
    track.firstChild.textContent=(a.index+1)+' · '+t.name;
    track.lastChild.textContent=a.missing?'Revisar origen o destino':a.dormant?'Sin entradas activas':!m.on||!m.depth?'Fuente apagada':a.source?'Desde '+a.source:channel?operations[m.op]:'Depth '+Math.round(m.depth*100)+' %';
    btn.textContent=a.title;btn.onclick=()=>go(t,i);
    route.lastChild.textContent=a.label;
    if(state(a)!=='active')route.classList.add(a.missing?'mtMissing':'mtMuted');
    route.firstChild.checked=r.on;route.firstChild.onchange=e=>{touched.add(t);r.on=e.target.checked;if(channel)collect();draw();};
    const [lo,flip,hi]=range.children;
    const interval=document.createElement('i');
    interval.className='mtSpan';
    range.append(interval);
    function mark(){
     const left=channel?0:r.lo,right=channel?r.gain:r.hi;
     interval.style.setProperty('--start',100*Math.min(left,right)+'%');
     interval.style.setProperty('--end',100*Math.max(left,right)+'%');
     interval.classList.toggle('descending',channel?!!r.invert:left>right);
     interval.title=channel?(r.invert?'Invertida':'Directa'):left>right?'Descendente':left<right?'Ascendente':'Fija';
    }
    mark();
    for(const [input,key] of channel?[[lo,'gain']]:[[lo,'lo'],[hi,'hi']]){
     input.value=+(r[key]*100).toFixed(4);
     input.oninput=()=>{if(input.validity.valid){touched.add(t);r[key]=+input.value/100;mark();status();}};
     input.onchange=()=>{if(!input.validity.valid)input.value=+(r[key]*100).toFixed(4);};
    }
    if(channel)flip.setAttribute('aria-pressed',r.invert);
    flip.onclick=()=>{touched.add(t);if(channel)r.invert=!r.invert;else [r.lo,r.hi]=[r.hi,r.lo];draw();};
    remove.onclick=()=>{touched.add(t);if(channel)r.ref='';else m.targets.splice(m.targets.indexOf(r),1);collect();draw();};
    host.append(el);
   }
   status();
  }
  for(const key of ['Find','Track','Type','State'])$(key).oninput=()=>{page=0;draw();};
  for(const k of ['Enable','Disable'])$(k).onclick=()=>{for(const {t,r} of filtered){touched.add(t);r.on=k==='Enable';}collect();draw();};
  for(const k of ['Prev','Next'])$(k).onclick=()=>{page+=k==='Prev'?-1:1;draw();dlg.scrollTop=0;};
  $('Add').onclick=()=>go($('Track').value===''?selected:project.tracks[+$('Track').value]);
  $('Close').onclick=$('Cancel').onclick=()=>dlg.close();
  $('Save').onclick=()=>{if(save(changes()))dlg.close();};
  dlg.onclose=()=>dlg.remove();
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  document.body.append(dlg);collect();draw();dlg.showModal();
 }
 function open({track,specs,field,save,lane,position,project,base,mode,print,index}){
  if(document.querySelector('#vdModPanel[open],#vdMatrix[open]'))return;
  document.getElementById('vdModPanel')?.remove();
  const dlg=document.createElement('dialog');
  dlg.id='vdModPanel';dlg.setAttribute('aria-label','Modulación y automatización');
  document.body.appendChild(dlg);
  const list=sanitize(track.modulators),physical=specs.filter(s=>!s.id.startsWith('macro:')),time=clock(project);
  const sceneState={amount:0};
  let idx=-1,frame,drag=null,selected=0,history=[],future=[];
  const $=id=>dlg.querySelector('#vm'+id);

  const title=m=>m.name|| (m.kind==='mixer'?operations[m.op]:m.kind==='random'?distributions[m.distribution]:hasGesture(m)?({envelope:'ADSR',expression:inputs[m.input],key:'Registro',steps:m.count+' pasos'})[m.kind]:m.kind==='follow'?'Envolvente':m.midi?'Shaper MIDI':m.kind==='shaper'?'Forma':m.kind==='macro'?'Control':waves[m.shape]);
  function add(type='lfo'){
   if(list.length>=LIMIT)return;
   const m={...defaults(),kind:type,id:makeId(),smooth:type==='random'?1:0,rate:type==='steps'?'1/16':type==='shaper'?'1 compás':'1/4'};
   list.push(sanitize([m])[0]);idx=list.length-1;resetEdit();
  }
  function resetEdit(){selected=0;history=[];future=[];}
  const match=m=>m.targets.some(r=>r.field===field);
  if(field?.startsWith('macro:')&&!mode)idx=list.findIndex(m=>m.kind==='macro'&&macroKey(m)===field);
  if(idx<0)idx=list.findIndex(m=>(!mode||kind(m)===mode)&&(!field||match(m)));
  if(Number.isInteger(index)&&list[index])idx=index;
  if(idx<0&&list.length<LIMIT)add(mode||'lfo');
  if(idx<0)idx=0;
  function map(id){
   const l=list[idx];
   if(!l||!id||l.kind==='follow'&&!audioField(id)||!(physical.some(s=>s.id===id)||!['macro','mixer'].includes(l.kind)&&macroSpecs(list).some(s=>s.id===id))||l.targets.some(r=>r.field===id)||l.targets.length>=ROUTES)return;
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
   const follow=l.kind==='follow',extra=l.kind==='mixer'||l.kind==='random',special=hasGesture(l)||extra;
   const specs=follow?physical.filter(s=>audioField(s.id)):macro||l.kind==='mixer'?physical:[...physical,...macroSpecs(list)];
   const targets=new Map(specs.map(s=>[s.id,s]));
   const meters=[];
   dlg.innerHTML=`<style>${style}</style>
    <header><strong>MODULACIÓN</strong><span class="fill" id="vmName"></span><button id="vmClose" aria-label="Cerrar sin aplicar">✕</button></header>
    <main>
     <div class="types">${Object.entries(modes).map(([k,n])=>`<button id="vmNew${k}" aria-pressed="${kind(l)===k}">${n} <small>${list.filter(m=>kind(m)===k).length}</small></button>`).join('')}</div>
     <div class="mr"><select id="vmIndex"  aria-label="Modulador"></select><button id="vmAdd">+ LFO</button><button id="vmCopy">Duplicar</button><button id="vmDel">Eliminar</button><label><input type="checkbox" id="vmOn"> Activo</label></div>
     <div class="mr"><label for="vmLabel">Nombre</label><input id="vmLabel" maxlength="32" placeholder="Ej. Apertura" class="fill"></div>
     ${special?'<div id="vmGesture"></div>':follow?'<div id="vmFollow"></div>':macro?'<div id="vmBank" ></div><div class="hint">Ajusta varios destinos con un control. Un carril de macro sustituye el valor manual durante la reproducción. Aplica para escuchar.</div>':`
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
   function caption(m,i){
    const taps=m.sid?list.reduce((n,l)=>n+(l.kind==='mixer'?l.inputs.filter(x=>x.ref===m.sid).length:0),0):0;
    return modes[kind(m)]+' '+ordinal(list,i)+' · '+title(m)+' ('+(m.targets.length+taps)+')'+(m.on?'':' · OFF');
   }
   list.forEach((m,i)=>option($('Index'),i,caption(m,i)));
   $('Index').value=idx;
   function select(i){idx=i;resetEdit();render();}
   $('Index').onchange=e=>select(+e.target.value);
   for(const k of Object.keys(modes)){
    const first=list.findIndex(m=>kind(m)===k);
    $('New'+k).disabled=first<0&&list.length>=LIMIT;
    $('New'+k).onclick=()=>{
     if(first<0){
      if(list.length===1&&!l.kind&&!l.name&&!l.sid&&!l.targets.length&&l.shape==='sine'&&k!=='mixer')list.pop();
      add(k);render();
     }else if(kind(l)!==k)select(first);
    };
   }
   $('Add').textContent='+ '+modes[kind(l)];
   $('Add').disabled=$('Copy').disabled=list.length>=LIMIT;
   $('Add').onclick=()=>{add(kind(l));render();};
   $('Copy').onclick=()=>{
    const copy=sanitize(list)[idx];delete copy.sid;
    if(macro)copy.id=makeId();
    if(l.name||macro||shaper||follow||special)copy.name=(title(l).slice(0,26)+' copia');
    list.push(copy);select(list.length-1);
   };
   $('Del').onclick=()=>{
    const linked=l.sid&&usedInputs(list).has(l.sid);
    if(linked&&!confirm('Se desconectarán las entradas del mezclador que usan esta fuente. ¿Continuar?'))return;
    if(macro){
     const key=macroKey(l);
     if((track.automation?.[key]?.length||list.some(m=>m.targets.some(r=>r.field===key)))&&!confirm('Al aplicar se eliminarán también el carril y los vínculos de esta macro. ¿Continuar?'))return;
     for(const m of list)m.targets=m.targets.filter(r=>r.field!==key);
    }
    if(linked)for(const m of list)if(m.kind==='mixer')for(const x of m.inputs)if(x.ref===l.sid)x.ref='';
    list.splice(idx,1);if(!list.length)add();select(Math.min(idx,list.length-1));
   };
   $('Close').onclick=$('Cancel').onclick=()=>dlg.close();
   $('On').checked=l.on;$('On').onchange=e=>{l.on=e.target.checked;render();};
   if($('Label')){
    $('Label').value=l.name||'';
    $('Label').oninput=e=>{
     l.name=cleanName(e.target.value);
     $('Index').selectedOptions[0].textContent=caption(l,idx);
     if(macro)$('Card'+idx).textContent=l.name||'Macro '+ordinal(list,idx);
    };
   }
   if(follow)triggerPanel(l,$('Follow'),project,track,render);
   if(!macro&&!follow&&!special){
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
   const draft=()=>sanitize(list.filter(m=>m.targets.length||m.kind||m.sid||m.name));
   function apply(withLane,keep=false){
    const key=typeof withLane==='string'?withLane:withLane?dest.value:null;
    const invalid=dlg.querySelector('input:invalid');if(invalid){invalid.reportValidity();return;}
    if(save(draft(),key)!==false){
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
    !l.targets.length&&l.sid&&usedInputs(list).has(l.sid)?'Fuente vinculada a Mod Mixer.':
    !l.targets.length&&l.kind?'Sin destinos. Puedes guardar este diseño y vincularlo después.':
    'Aplicar guarda los moduladores y sus destinos.';
   l.targets.forEach((r,i)=>{
    const s=targets.get(r.field),row=document.createElement('div');
    row.className='dest';
    row.innerHTML='<label><input type="checkbox"> </label><label>Desde<input type="number" required step="any"></label><label>Hasta<input type="number" required step="any"></label><button title="Invertir rango">⇄</button><button title="Desvincular">×</button>';
    const [toggle,lo,hi]=row.querySelectorAll('input'),[flip,remove]=row.querySelectorAll('button');
    toggle.parentElement.append(s?s.label+(s.unit?' · '+s.unit:''):'Destino ausente · '+r.field);
    toggle.checked=r.on;toggle.onchange=()=>{r.on=toggle.checked;if(macro)render();};
    if(s){
     const meter=document.createElement('div');
     meter.style.cssText='height:3px;border-radius:3px;margin:5px 0 0 4px;background:var(--vd-border-hi,#313d4e);overflow:hidden';
     const fill=document.createElement('div');
     fill.style.cssText='height:100%;background:var(--vd-hl,#58e1c1);transform-origin:left';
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
     const dest=motion===null?center:response(r,motion);
     fill.style.transform='scaleX('+(l.on&&r.on?clip(center+(dest-center)*l.depth):0)+')';
    }
   }
   if(special){
    const draw=extra?movementPanel(l,$,track,project,list,caption,position,time,updateMeters):gesturePanel(l,$,track,project,render,position,time,updateMeters);
    function run(now){if(dlg.open&&dlg.isConnected){draw(now);frame=requestAnimationFrame(run);}}
    frame=requestAnimationFrame(run);return;
   }
   if(macro){
    const bank=$('Bank');variations(list,bank,render,sceneState);
    let n=0;
    list.forEach((m,i)=>{
     if(m.kind!=='macro')return;
     const card=document.createElement('section'),key=macroKey(m);
     card.className='card'+(i===idx?' current':'');
     card.innerHTML=`<button id="vmCard${i}" title="Editar destinos"></button>
       <output></output><input type="range" min="0" max="100" step="0.1" aria-labelledby="vmCard${i}">
       <div class="mr"><span class="fill hint">${m.on?m.targets.length+(m.targets.length===1?' destino':' destinos'):'OFF'}</span><button title="Aplicar y abrir automatización">${track.automation?.[key]?.length?'● ':''}Carril</button></div>`;
     const [name,automate]=card.querySelectorAll('button'),input=card.querySelector('input'),out=card.querySelector('output');
     n++;name.textContent=m.name||'Macro '+n;
     name.onclick=()=>select(i);
     automate.onclick=()=>apply(key);
     input.value=m.value*100;
     const scene=document.createElement('div');
     scene.className='vmScenesAB';
     for(const [k,name] of [['A',sceneState.a],['B',sceneState.b]]){
      if(!name)continue;
      const point=m.scenes.find(s=>s.name===name);
      const badge=document.createElement('span');
      badge.title=name;
      badge.textContent=k+' '+(point?(+(point.value*100).toFixed(1))+'%':'—');
      scene.append(badge);
     }
     if(scene.childElementCount)input.after(scene);
     function update(){
      card.style.setProperty('--amount',100*m.value+'%');
      out.textContent=(+(m.value*100).toFixed(1))+' %';
      if(i===idx)updateMeters(m.value);
     }
     input.oninput=()=>{m.value=+input.value/100;sceneState.amount=0;$('Morph').value=0;$('Pct').textContent='Manual';update();};
     input.refreshScene=update;
     const lock=document.createElement('button');
     lock.textContent='Fijar al recuperar';lock.setAttribute('aria-pressed',!!m.lock);
     lock.onclick=()=>{m.lock=!m.lock;lock.setAttribute('aria-pressed',m.lock);};
     card.append(lock);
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

       if(save(draft(),key)!==false){dlg.close();lane(key);}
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
 return Object.freeze({lane,simplify,matrix,sceneNames,recallScene,rekey,usedInputs,manual,noteOn,noteOff,control,response,clock,registerFollower,followerSources,attachFollowers,patchFollower,bindMidi,compile,sanitize,schedule,mapped,open,macroSpecs,valueAtSortedAuto,makeId});
})();
