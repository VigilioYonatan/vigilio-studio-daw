/* Vigilio Synth Engine v248 */
/* Vigilio Synth • parallel lanes and partial tracking. No audio nodes on load. */
window.VigilioEngine=(()=>{
'use strict';
const osc=['A','B','C'],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const number=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
const effects={
 DISTORTION:{dist:24,distMix:100,distType:0,distStack:1,distFilterMode:0,distFreq:425,distQ:1.9},
 'FILTER FX':{fxFiltType:0,fxFiltCut:1800,fxFiltRes:1.5,fxFiltMix:100},
 EQ:{eqLow:0,eq:0,eqMidOn:1,eqMidFreq:850,eqMidGain:0},
 COMPRESSOR:{comp:35,compGain:0,compMB:0,comp3b:0},
 BODE:{bodeShift:28,bodeMix:50,bodeDelay:12,bodeFeed:18,bodeBlur:15,bodeMono:0},
 DELAY:{delay:33,delayTime:220,delayR:245,delayLink:0,delayMode:1,feedback:25,delayFreq:2400,delayQ:1.2},
 CHORUS:{chorus:45}, CONVOLVE:{convType:0,convAttack:0,convDamp:6800,reverb:35}
};
const flags={DISTORTION:'fxDistOn','FILTER FX':'fxFiltOn',EQ:'fxEqOn',COMPRESSOR:'fxCompOn',BODE:'fxBodeOn',DELAY:'fxDelayOn',CHORUS:'fxChorusOn',CONVOLVE:'fxConvOn'};
const values=(raw,d)=>Object.fromEntries(osc.map(k=>[k,number(raw?.[k],0,100,d)]));
function buses(raw){
 const lanes=[0,1].map(i=>{
  const src=raw?.lanes?.[i],chain=[],params={};
  for(const k of Array.isArray(src?.chain)?src.chain.slice(0,8):[]){
   if(typeof k!=='string'||!Object.hasOwn(effects,k)||chain.includes(k))continue;
   chain.push(k);
   params[flags[k]]=src.params?.[flags[k]]===0?0:1;
   for(const [key,v] of Object.entries(effects[k])){
    const d=window.s3SerumApi?.D?.[key],x=src.params?.[key];
    params[key]=d&&Number.isFinite(x)?clamp(+((Math.round(x/d.step)*d.step).toFixed(5)),d.min,d.max):v;
   }
  }
  return {on:src?.on!==false,poly:!!src?.poly,returnDb:number(src?.returnDb,-60,12,0),pan:number(src?.pan,-100,100,0),send:values(src?.send,0),chain,params};
 });
 return {main:values(raw?.main,100),lanes};
}
function latency(chain,rate,distCount=1){
 return (chain.includes('DISTORTION')?distCount*vdPhase.frames(rate,'4x'):0)
       +(chain.includes('COMPRESSOR')?vdPhase.frames(rate,'compressor'):0);
}
function plan(raw,rate,main){
 const cfg=buses(raw);
 let total=main;
 const lanes=cfg.lanes.map((l,i)=>{
  if(!l.on||!osc.some(o=>l.send[o]>0))return null;
  const chain=l.chain.filter(name=>l.params[flags[name]]);
  const frames=latency(chain,rate);
  total=Math.max(total,frames);
  return {...l,i,chain,frames};
 }).filter(Boolean);
 return {main:cfg.main,lanes,total,extra:total-main};
}
// Sends leave the stereo oscillator sum before the voice filters. A separate
// envelope for each send keeps the same note-off and expressive gain as MAIN.
function parallel(c,p,layout,output,makeGraph,defaults){
 const children=new Set(),nodes=[];
 const init=l=>{
  const ret=c.createGain(),pan=c.createStereoPanner();
  ret.gain.value=10**(l.returnDb/20);pan.pan.value=l.pan/100;
  vdPhase.align(c,ret,layout.total-l.frames,nodes).connect(pan).connect(output);
  nodes.push(ret,pan);
  const patch={...defaults,...l.params,oscQuality:1,phaseAlign:1,outputClean:1,engineSeed:p.engineSeed,
   _tempoBpm:p._tempoBpm,_clipStart:p._clipStart,bodeSingleSide:0,delaySync:0};
  const make=()=>{
   const g=makeGraph(c,patch,l.chain,{transport:true,aux:true,destination:ret});
   children.add(g);return g;
  };
  const shared=l.poly?null:make();
  return {...l,make,shared};
 };
 const lanes=layout.lanes.map(init);
 return {lanes,main:layout.main,
  get tail(){return Math.max(0,...lanes.map(l=>l.shared?.tailSeconds||0))},
  connect(sums,gates){
   const used=[],wires=[];
   let tail=0;
   for(const l of lanes){
    const selected=osc.filter(o=>sums[o]&&l.send[o]);
    if(!selected.length)continue;
    const g=l.shared||l.make();
    if(!l.shared){used.push(g);tail=Math.max(tail,g.tailSeconds)}
    const env=gates[l.i];
    for(const o of selected){
     const gain=c.createGain();gain.gain.value=l.send[o]/100;
     sums[o].connect(gain).connect(env);
     wires.push([sums[o],gain]);
    }
    env.connect(g.input);
    wires.push([env,g.input]);
   }
   return {tail,close(){
    for(const [node,target] of wires)try{node.disconnect(target)}catch{}
    for(const g of used)if(children.delete(g))g.dispose();
   }};
  },
  dispose(){for(const g of children)g.dispose();children.clear();for(const node of nodes)node.disconnect()}
 };
}
// One shared, stereo measurement per visible source. Registered taps are
// disconnected outside MIX. No estimates from knob positions or MIDI flags.
const meters=new Set(),sources=[...osc,'sub','noise'],data=new Float32Array(512);
let monitor;
function analyser(m,k){
 if(!m.channels[k]){
  const c=m.c,split=c.createChannelSplitter(2),l=c.createAnalyser(),r=c.createAnalyser();
  l.fftSize=r.fftSize=data.length;
  split.connect(l,0);split.connect(r,1);
  m.channels[k]=[split,l,r];
 }
 return m.channels[k][0];
}
function meter(c,track){
 const taps={},voices=new Set();
 const entry={track,c,taps,voices},ref=new WeakRef(entry);
 meters.add(ref);
 // Only the selected oscillator has individual analysers, shared by unison
 // index across polyphonic notes. The main paths are never disconnected.
 function listen(banks){
  const links=[];
  const v={detach(){
   for(const [source,target] of links)try{source.disconnect(target)}catch{}
   links.length=0;
  },attach(m){
   if(!m.detail)return;
   const bank=banks.find(b=>b.o===m.detail)?.bank;
   bank?.forEach(({pan},i)=>{
    if(!pan)return;
    const target=analyser(m,'U'+i);
    pan.connect(target);links.push([pan,target]);
   });
  }};
  voices.add(v);
  if(monitor?.attached.has(entry))v.attach(monitor);
  return ()=>{voices.delete(v);v.detach()};
 }
 return {taps,listen,dispose(){
  meters.delete(ref);
  for(const tap of Object.values(taps))tap.disconnect();
  for(const v of voices)v.detach();
  voices.clear();
  monitor?.attached.delete(entry);
 }};
}
function hide(){
 if(!monitor)return;
 for(const entry of monitor.attached){
  for(const node of Object.values(entry.taps))node.disconnect();
  for(const v of entry.voices)v.detach();
 }
 for(const pair of Object.values(monitor.channels))for(const n of pair)n.disconnect();
 monitor=null;
}
function readMeters(c,track,detail=''){
 if(!c||c.state!=='running'){hide();return {}}
 if(monitor&&(monitor.track!==track||monitor.c!==c||monitor.detail!==detail))hide();
 const m=monitor??={c,track,detail,channels:{},attached:new Set()};
 for(const ref of meters){
  const e=ref.deref();if(!e){meters.delete(ref);continue}
  if(e.c!==c||(e.track!=null&&e.track!==track)||m.attached.has(e))continue;
  m.attached.add(e);
  for(const k of sources)if(e.taps[k])e.taps[k].connect(analyser(m,k));
  for(const v of e.voices)v.attach(m);
 }
 const results={};
 for(const [k,pair] of Object.entries(m.channels)){
  let rms=0;
  for(let i=1;i<=2;i++){
   pair[i].getFloatTimeDomainData(data);
   let power=0;for(let j=0;j<data.length;j++)power+=data[j]*data[j];
   rms=Math.max(rms,Math.sqrt(power/data.length));
  }
  results[k]=rms;
 }
 return results;
}

// Per-partial offsets are applied to the actual oscillator frequency. They
// never get interpolated back into the two closest integer harmonics.
function free(x={}){
 return {on:x?.on===true,prism:number(x?.prism,-100,100,0),shape:Math.round(number(x?.shape,0,2,0)),
  cents:Array.from({length:32},(_,i)=>number(x?.cents?.[i],-1200,1200,0)),
  hz:number(x?.hz,-2400,2400,0),endHz:number(x?.endHz,-2400,2400,0),tilt:number(x?.tilt,-12,12,0),
  tonal:number(x?.tonal,0,150,100),residual:number(x?.residual,0,150,100),hit:number(x?.hit,0,150,100)};
}
function position(h,a,measured=h){
 const u=a.free;
 const shape=u.shape===1?(h%2?-1:1):u.shape===2?Math.sin(h*12.9898):1;
 const base=1+(measured-1)*a.stretch/100+a.shift;
 const deviation=u.prism*.01*shape*(h-1)*.075;
 return (base+deviation)*2**((u.cents[h-1]||0)/1200);
}
function additive(c,a,hz,phase,nodes){
 const pitch=c.createConstantSource(),detune=c.createConstantSource(),mix=c.createGain(),sources=[pitch,detune];
 pitch.offset.value=hz;detune.offset.value=0;
 let energy=0;
 for(let j=0;j<32&&j<a.filter;j++){
  const ratio=position(j+1,a);
  if(ratio<=0||ratio*hz>=c.sampleRate*.49)continue;
  let v=0,w=0;
  for(let k=Math.max(0,j-a.blur);k<=Math.min(31,j+a.blur);k++){
   const weight=a.blur+1-Math.abs(k-j);v+=a.gain[k]*weight;w+=weight;
  }
  const amp=v/w*.01;if(!amp)continue;
  const part=c.createOscillator(),scale=c.createGain(),gain=c.createGain();
  scale.gain.value=ratio;pitch.connect(scale).connect(part.frequency);
  part.frequency.value=0;detune.connect(part.detune);
  const rad=(a.phase[j]+phase*ratio)*Math.PI/180;
  if(rad)part.setPeriodicWave(c.createPeriodicWave([0,Math.sin(rad)],[0,Math.cos(rad)],{disableNormalization:true}));
  gain.gain.value=amp;part.connect(gain).connect(mix);energy+=amp*amp;
  sources.push(part);nodes.push(scale,gain);
 }
 mix.gain.value=1/Math.max(1,Math.sqrt(energy)*1.15);
 return {frequency:pitch.offset,detune:detune.offset,connect:to=>mix.connect(to),
  start:at=>sources.forEach(s=>s.start(at)),stop:at=>sources.forEach(s=>s.stop(at)),
  disconnect(){for(const s of sources)s.disconnect();mix.disconnect()}};
}

// Phase-locked spectral tracking. Match peaks one-to-one across frames,
// share the masks + phase deltas between L/R, and split bins by spectral
// flux and local peak contrast. Unedited masks sum to exactly one.
function track(input,sr,root,a,fft){
 const len=input[0].length,ch=input.length,pi2=2*Math.PI;
 const N=clamp(2**Math.round(Math.log2(sr*.046)),1024,8192),H=N/4,K=N/2;
 const w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(pi2*i/N));
 const out=input.map(()=>new Float32Array(len)),zeros=()=>new Float64Array(N),timeline=[];
 const frames=input.map(()=>({x:zeros(),y:zeros(),r:zeros(),i:zeros()}));
 const mag=zeros(),prior=zeros(),idx=new Int32Array(K+1),hzBin=sr/N;
 const u=a.free,limit=a.filter;
 let prev=[],maxTracks=0,matches=0;
 for(let off=-3*H;off<len;off+=H){
  mag.fill(0);
  for(let c=0;c<ch;c++){
   const {x,y}=frames[c],s=input[c];y.fill(0);
   for(let j=0;j<N;j++)x[j]=off+j>=0&&off+j<len?s[off+j]*w[j]:0;
   fft(x,y);
   for(let k=0;k<=K;k++)mag[k]+=x[k]*x[k]+y[k]*y[k];
  }
  let peak=0,sum=0,flux=0;
  for(let k=0;k<=K;k++){
   const v=mag[k]=Math.sqrt(mag[k]);peak=Math.max(v,peak);sum+=v;flux+=Math.max(0,v-prior[k]);
  }
  const hit=clamp((flux/(sum+1e-12)-.24)*2.2,0,1);
  const found=[];
  for(let k=1;k<K;k++)if(mag[k]>Math.max(1e-10,peak*.0001)&&mag[k]>mag[k-1]&&mag[k]>=mag[k+1]){
   let floor=0;
   for(let z=3;z<=5;z++)floor+=mag[Math.max(0,k-z)]+mag[Math.min(K,k+z)];
   const contrast=clamp(1-floor/(3*mag[k]),0,1);
   if(contrast<.12)continue;
   const left=Math.log(mag[k-1]+1e-16),right=Math.log(mag[k+1]+1e-16);
   const bin=k+clamp((left-right)/((left+right-2*Math.log(mag[k]))*2||1),-.5,.5);
   found.push({k,bin,amp:mag[k],contrast});
  }
  found.sort((a,b)=>b.amp-a.amp);
  if(found.length>256)found.length=256;
  maxTracks=Math.max(maxTracks,found.length);
  const progress=clamp((off+N/2)/len,0,1);
  const shiftHz=(u.hz||0)*(1-progress)+(u.endHz||0)*progress;
  idx.fill(-1);
  for(let i=0;i<found.length;i++){
   const p=found[i];let best=null,distance=Math.max(1.6,p.bin*.025);
   for(const q of prev)if(!q.taken){
    const d=Math.abs(q.bin-p.bin);if(d<distance){best=q;distance=d}
   }
   if(best){best.taken=true;matches++}
   const measured=p.bin*hzBin/root;
   p.h=best?.h||Math.max(1,Math.round(measured));
   const ratio=position(p.h,a,measured)+shiftHz/root;
   const delta=(ratio-measured)*root/hzBin;
   p.shift=Math.round(delta);
   // Rotate at frame centre. Integer-bin translation uses the local FFT origin.
   p.phi=best?(best.phi+(best.delta+delta)*Math.PI*H/N)%pi2:0;
   p.delta=delta;
   const rot=p.phi-p.shift*Math.PI;
   p.cos=Math.cos(rot);p.sin=Math.sin(rot);
   const tilt=u.tilt?10**(clamp(Math.log2(p.bin*hzBin/1000)*u.tilt,-48,12)/20):1;
   p.scale=(limit===256||p.h<=limit)&&ratio>0?u.tonal*.01*tilt:0;
   for(let k=Math.max(1,p.k-2);k<=Math.min(K-1,p.k+2);k++)
    if(idx[k]<0||Math.abs(found[idx[k]].bin-k)>Math.abs(p.bin-k))idx[k]=i;
  }
  if(off+N/2>=0&&off+N/2<len)timeline.push([hit,...found.slice(0,10).flatMap(p=>[p.bin*hzBin,p.amp/(peak+1e-12)])]);
  for(let c=0;c<ch;c++){
   const {x,y,r,i}=frames[c];r.fill(0);i.fill(0);
   for(let k=0;k<=K;k++){
    const p=found[idx[k]];
    const tonal=p?clamp(p.contrast*1.12,0,1)*(1-hit):0;
    const base=(hit*u.hit+(1-hit-tonal)*u.residual)*.01;
    r[k]+=x[k]*base;i[k]+=y[k]*base;
    if(!p||!tonal)continue;
    const dest=k+p.shift;
    if(dest<1||dest>=K)continue;
    r[dest]+=(x[k]*p.cos-y[k]*p.sin)*p.scale*tonal;
    i[dest]+=(x[k]*p.sin+y[k]*p.cos)*p.scale*tonal;
   }
   for(let k=1;k<K;k++){r[N-k]=r[k];i[N-k]=-i[k]}
   fft(r,i,true);
   for(let j=Math.max(0,-off);j<Math.min(N,len-off);j++)out[c][off+j]+=r[j]*w[j]/1.5;
  }
  prev=found;prior.set(mag);
 }
 return {out,maxTracks,matches,timeline};
}
const cache=new Map(),ids=new WeakMap();
let seq=0,bytes=0;
function trackingRequest(asset,p,o,a){
 const sr=asset.sr,len=asset.channels[0].length;
 const start=Math.min(len-1,Math.floor(len*clamp((p[o+'smpPos']||0)*.01,0,1)));
 const count=Math.max(0,Math.min(Math.floor(8*sr),Math.floor(a.end*.01*len)-start));
 const root=440*2**(((p[o+'sampleRoot']??60)+a.tune/100-69)/12);
 const ref=asset.channels[0];
 if(!ids.has(ref))ids.set(ref,++seq);
 const key=JSON.stringify([ids.get(ref),asset._rev,sr,start,count,root,a.free,a.stretch,a.shift,a.filter]);
 return {key,sr,root,count,source:()=>asset.channels.slice(0,2).map(x=>x.subarray(start,start+count))};
}
function keep(req,result){
 if(cache.has(req.key))return cache.get(req.key);
 const size=req.count*result.out.length*4;
 while(cache.size&&(bytes+size>32*1024*1024||cache.size>=24)){
  const first=cache.keys().next().value;bytes-=cache.get(first).size;cache.delete(first);
 }
 bytes+=size;
 const value={...result,size};cache.set(req.key,value);return value;
}
function tracked(c,asset,p,o,a){
 const r=trackingRequest(asset,p,o,a);
 if(!r.count)return null;
 const item=cache.get(r.key)||keep(r,track(r.source(),r.sr,r.root,a,window.vdSpectrumFFT));
 if(!item.buffer){
  const b=c.createBuffer(item.out.length,r.count,r.sr);
  item.out.forEach((pcm,i)=>b.copyToChannel(pcm,i));
  item.buffer=b;item.out=null;
 }
 return item.buffer;
}
async function prepare(asset,p,o,a){
 const r=trackingRequest(asset,p,o,a);
 if(!r.count)throw new Error('Región vacía');
 if(cache.has(r.key))return cache.get(r.key);
 const code=[position,track].map(f=>f.toString()).join('\n')+'\nconst clamp='+clamp.toString()+';\nconst fft=('+window.vdSpectrumFFTSource+')();\nonmessage=({data})=>{const x=track(...data,fft);postMessage(x,x.out.map(v=>v.buffer))}';
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 let worker;
 try{
  worker=new Worker(url);
  const result=await new Promise((resolve,reject)=>{
   worker.onmessage=e=>resolve(e.data);worker.onerror=reject;
   const input=r.source().map(x=>x.slice());
   worker.postMessage([input,r.sr,r.root,a],input.map(x=>x.buffer));
  });
  return keep(r,result);
 }finally{worker?.terminate();URL.revokeObjectURL(url)}
}

const enums={distType:['Drive','Tubo','Soft clip','Hard clip','Diodo','Fold','Bits'],distFilterMode:['Off','Pre','Post'],
 delayMode:['Estéreo','Ping pong'],convType:['Placa','Sala','Catedral','Metal']};
function editor(root,patch,selected,D,types,tab,commit){
 const cfg=buses(patch.lab?.bus),l=cfg.lanes[selected];
 const old=root.querySelector('.s2-fxrack')?.scrollTop||0,scroll=root.scrollTop;
 const el=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
 const button=(label,act,on)=>{
  const b=el('button','s2-actbtn',label);b.type='button';b.onclick=act;
  if(on!==undefined)b.setAttribute('aria-pressed',String(on));return b;
 };
 const save=()=>commit(buses(cfg));
 const wrap=el('div','s2-fxwrap vp-fx'),side=el('div','s2-fxleft'),rack=el('div','s2-fxrack'),tabs=el('div','s2-bustabs');
 for(const id of ['MAIN','BUS 1','BUS 2']){
  const b=button(id,()=>tab(id));b.dataset.fxbus=id;if(id==='BUS '+(selected+1))b.classList.add('active');tabs.append(b);
 }
 const controls=(parent,obj,key,label,min,max,step=1,opts)=>{
  const field=el('label','vp-param',label),v=obj[key];
  let input;
  if(opts){
   input=el('select');
   opts.forEach((name,i)=>input.add(new Option(name,i,false,v===i)));
  }else{
   input=el('input');input.type='number';input.min=min;input.max=max;input.step=step;input.value=v;
  }
  input.dataset.vpKey=key;input.setAttribute('aria-label',label);
  input.onchange=()=>{
   if(!input.value||!Number.isFinite(+input.value)){input.value=v;return}
   obj[key]=clamp(+input.value,min,max);save();
  };
  field.append(input);parent.append(field);
 };
 const add=el('div','s2-fxadd'),list=el('select');list.id='s3s_fxAddSel';list.setAttribute('aria-label','Efecto para añadir');
 for(const name of Object.keys(effects))if(!l.chain.includes(name))list.add(new Option(name,name));
 const insert=button('+ FX',()=>{if(list.value){l.chain.push(list.value);save()}});
 insert.disabled=!list.length;insert.id='s3s_fxAddBtn';add.append(list,insert);
 const status=el('div','vp-row');
 status.append(button(l.on?'Activo':'Silencio',()=>{l.on=!l.on;save()},l.on),
  button(l.poly?'Por nota':'Compartido',()=>{l.poly=!l.poly;save()},l.poly));
 side.append(tabs,status,add);
 const row=el('div','vp-row');
 controls(row,l,'returnDb','Retorno dB',-60,12,.1);controls(row,l,'pan','Pan',-100,100);
 side.append(row,el('small','',l.poly?'Cadena independiente por nota. Mayor uso de CPU.':'Una cadena compartida entre las notas.'));
 const sends=el('div','vp-send');
 for(const name of ['OSC','MAIN','BUS 1','BUS 2'])sends.append(el('b','',name));
 for(const o of osc){
  sends.append(el('strong','',o));
  for(const [i,obj] of [cfg.main,...cfg.lanes.map(g=>g.send)].entries()){
   const num=el('input');num.type='number';num.min=0;num.max=100;num.value=obj[o];num.className=i===selected+1?'current':'';
   num.setAttribute('aria-label',o+' → '+(i?'BUS '+i:'MAIN')+' %');
   num.onchange=()=>{if(num.value===''){num.value=obj[o];return}obj[o]=clamp(+num.value,0,100);save()};sends.append(num);
  }
 }
 rack.append(sends,el('small','',osc.some(o=>l.send[o])?'Envíos pre-filtro (%) · ENV 1 · Retorno después de MAIN':'Sube un envío de A, B o C para escuchar este bus.'));
 l.chain.forEach((name,i)=>{
  const card=el('div','vp-card'),head=el('div','vp-row'),fields=el('div','vp-row'),flag=flags[name];
  head.append(button(l.params[flag]?'ON':'OFF',()=>{l.params[flag]=1-l.params[flag];save()},!!l.params[flag]),el('b','',name));
  for(const j of [-1,1]){
   const move=button(j<0?'↑':'↓',()=>{l.chain.splice(i,1);l.chain.splice(i+j,0,name);save()});
   move.disabled=!l.chain[i+j];move.setAttribute('aria-label',(j<0?'Subir ':'Bajar ')+name);head.append(move);
  }
  const del=button('×',()=>{l.chain.splice(i,1);save()});del.setAttribute('aria-label','Quitar '+name);head.append(del);
  for(const k of Object.keys(effects[name])){
   const d=D[k];if(!d)continue;
   const choices=k==='fxFiltType'?types.slice(0,d.max+1):enums[k]||(d.min===0&&d.max===1&&d.step===1?['Off','On']:null);
   controls(fields,l.params,k,d.label,d.min,d.max,d.step,choices);
  }
  card.append(head,fields);rack.append(card);
 });
 if(!l.chain.length)rack.append(el('div','s2-busnote','Bus limpio · Añade un efecto o mezcla la señal directa.'));
 const chain=root.closest('#vdChainHost');
 if(chain)wrap.style.maxWidth=Math.max(300,chain.clientWidth-32)+'px';
 wrap.append(side,rack);root.replaceChildren(wrap);root.scrollTop=scroll;rack.scrollTop=old;
 if(chain&&root.getClientRects().length){
  const rc=chain.getBoundingClientRect(),wr=wrap.getBoundingClientRect();
  if(wr.right>rc.right||wr.left<rc.left)chain.scrollLeft+=wr.left-rc.left-8;
 }
}
return {buses,plan,parallel,meter,hide,readMeters,free,position,additive,track,tracked,prepare,editor};
})();
