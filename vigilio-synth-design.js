/* Vigilio Synth Design v297 */
window.VigilioDesign=(()=>{
'use strict';
const osc=['A','B','C'],clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const num=(x,a,b,d)=>Number.isFinite(x)?clamp(x,a,b):d;
const int=(...args)=>Math.round(num(...args));
const points=(v,n,lo,hi,fn)=>Array.from({length:n},(_,i)=>num(v?.[i],lo,hi,fn(i)));
function warp(raw){
 return {on:raw?.on===true,follow:!!raw?.follow,stages:[0,1].map(i=>{
  const s=raw?.stages?.[i];
  return {type:int(s?.type,0,7,i?0:1),amount:num(s?.amount,-100,100,45),pivot:num(s?.pivot,1,128,8)};
 })};
}
function unison(x){
 return {on:x?.on===true,voices:int(x?.voices,1,16,4),spread:int(x?.spread,0,3,0),
  det:num(x?.det,0,100,16),width:num(x?.width,0,100,76),blend:num(x?.blend,0,100,75),
  links:osc.map((_,i)=>x?.links?.[i]!==false)};
}
function effective(p){
 const u=p?.lab?.studio?.unison;
 if(!u?.on)return p;
 const patch={...p};
 for(let i=0;i<osc.length;i++)if(u.links[i]){
  const o=osc[i];
  if(p[o+'mode']===2)continue;
  patch[o+'uni']=u.voices;patch[o+'spreadMode']=u.spread;
  patch[o+'width']=u.width;patch[o+'det']=u.det;patch[o+'blend']=u.blend;
 }
 return patch;
}
function stereo(x){
 return {on:x?.on===true,sync:!!x?.sync,sides:[0,1].map(i=>{
  const v=x?.sides?.[i];
  return {target:int(v?.target,0,2,1),rate:num(v?.rate,.02,40,1),depth:num(v?.depth,0,100,48),
   phase:num(v?.phase,0,360,i*180),cut:num(v?.cut,40,18000,1400),wave:int(v?.wave,0,2,0)};
 })};
}
const paths=['position','density','size','tune','pan'];
function grains(x){
 const y={on:x?.on===true,loop:x?.loop!==false,sync:!!x?.sync,length:num(x?.length,.05,32,2),
  win:int(x?.win,0,2,1),jitter:num(x?.jitter,0,100,0),reverse:num(x?.reverse,0,100,0)};
 for(const k of paths)y[k]=points(x?.[k],9,-100,100,i=>k==='position'?i*8:0);
 return y;
}
const models=[
 [1,2.756,5.404,8.933,13.35,18.64,24.8,31.86,39.6,48.4,58,68.5],
 [1,1.505,2,2.514,3.011,4.166,5.433,6.797,8.215,9.62,11.4,13.6],
 [1,1.593,2.136,2.296,2.653,2.918,3.156,3.5,3.6,4.06,4.23,4.61],
 [1,2,3,4,5,6,7,8,9,10,11,12]
];
function modal(x){
 return {on:x?.on===true,material:int(x?.material,0,4,0),input:int(x?.input,0,3,0),
  count:int(x?.count,1,12,7),decay:num(x?.decay,30,8000,1450),damping:num(x?.damping,0,100,52),
  strike:num(x?.strike,1,99,23),stiffness:num(x?.stiffness,-70,100,3),width:num(x?.width,0,100,28),
  level:num(x?.level,0,100,55),tune:num(x?.tune,-36,36,0),route:int(x?.route,0,2,0),
  ratios:points(x?.ratios,12,.125,64,i=>i+1),levels:points(x?.levels,12,0,100,()=>100)};
}
function clean(raw){
 const d={};if(raw?.precision===true)d.precision=true;
 if(raw?.fineMotion===true)d.fineMotion=true;
 if(raw?.softZdf===true)d.softZdf=true;
 if(raw?.unison)d.unison=unison(raw.unison);
 if(raw?.modal)d.modal=modal(raw.modal);
 for(const o of osc){
  const s=raw?.[o];if(!s)continue;
  const cfg={};
  if(s.warp)cfg.warp=warp(s.warp);
  if(s.stereo)cfg.stereo=stereo(s.stereo);
  if(s.grains)cfg.grains=grains(s.grains);
  if(Object.keys(cfg).length)d[o]=cfg;
 }
 return d;
}
// Process complex coefficients before per-voice phase rotation. Scatter
// off-grid harmonics proportionally, with no wrap at DC or Nyquist.
function spectral(R,I,w,macro=100){
 if(!w?.on)return;
 const n=R.length-1;
 for(const s of w.stages){
  const a=s.amount*.01*(w.follow?macro*.01:1),p=s.pivot;
  if(!s.type||!a)continue;
  const out=s.type>=4&&s.type<=6?[new Float32Array(n+1),new Float32Array(n+1)]:null;
  for(let k=1;k<=n;k++){
   const r=R[k],i=I[k];if(!r&&!i)continue;
   let gain=1;
   if(s.type===1)gain=2**clamp(Math.log2(k/p)*a,-4,2);
   if(s.type===2)gain=1-Math.abs(a)*(1-Math.cos(2*Math.PI*(k-1)/p)*Math.sign(a))*.5;
   if(s.type===3)gain=1-Math.abs(a)*((k%2===0)===(a>0)?1:0);
   if(s.type===7){
    const phi=a*Math.PI*(k-1)**2/p,c=Math.cos(phi),j=Math.sin(phi);
    R[k]=r*c-i*j;I[k]=i*c+r*j;continue;
   }
   if(!out){R[k]=r*gain;I[k]=i*gain;continue}
   const put=(j,g)=>{if(j>=1&&j<=n){out[0][j]+=g*r;out[1][j]+=g*i}};
   if(s.type===6){
    const dir=Math.sign(a),blur=Math.abs(a),range=Math.min(16,Math.ceil(p));
    put(k,1-blur);
    for(let j=1;j<=range;j++)put(k+dir*j,blur*2*(range+1-j)/(range*(range+1)));
   }else{
    const bin=s.type===4?1+(k-1)*2**(a*Math.log2(1+p*.125)):k+a*p;
    const j=Math.floor(bin);put(j,1-(bin-j));put(j+1,bin-j);
   }
  }
  if(out){R.set(out[0]);I.set(out[1])}
 }
}
// Edit a copy of the selected cycles in the frequency domain, preserving
// Hermitian symmetry. The original media asset is never modified.
function editFrame(frame,opt){
 const n=frame.length,half=n/2,x=Float64Array.from(frame),y=new Float64Array(n);
 vdSpectrumFFT(x,y);
 const l=clamp(opt.first,1,half-1),h=clamp(opt.last,l,half-1);
 for(let k=1;k<half;k++){
  const inside=k>=l&&k<=h;
  if(opt.op===1?!inside:inside){
   if(opt.op===0||opt.op===1)x[k]=y[k]=0;
   else if(opt.op===2){const g=10**(opt.db/20);x[k]*=g;y[k]*=g}
   else if(opt.op===3){x[k]=Math.hypot(x[k],y[k]);y[k]=0}
   else if(opt.op===4){
    const phi=opt.angle*Math.PI/180,r=x[k],s=y[k];
    x[k]=r*Math.cos(phi)-s*Math.sin(phi);y[k]=s*Math.cos(phi)+r*Math.sin(phi);
   }else if(opt.op===5){
    const r=n*.5*opt.level/100,phi=opt.angle*Math.PI/180;
    x[k]=r*Math.cos(phi);y[k]=r*Math.sin(phi);
   }
  }
  x[n-k]=x[k];y[n-k]=-y[k];
 }
 x[0]=y[0]=0;
 if(opt.op===1)x[half]=y[half]=0;
 vdSpectrumFFT(x,y,true);
 let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));
 const scale=1/Math.max(pk,1);
 return Float32Array.from(x,v=>v*scale);
}
function grainAt(cfg,elapsed,bpm){
 const u=elapsed*(cfg.sync?bpm/60:1)/cfg.length;
 const pos=(cfg.loop?u%1:clamp(u,0,1))*8,i=Math.min(7,Math.floor(pos));
 const f=pos-i,t=f*f*(3-2*f);
 const read=k=>cfg[k][i]+(cfg[k][i+1]-cfg[k][i])*t;
 return {pos:read('position')*.01,rate:2**(read('density')*.02),size:2**(read('size')*.02),
  tune:read('tune')*.24,pan:read('pan')*.01};
}
const windows=[0,1,2].map(i=>Float32Array.from({length:129},(_,j)=>{
 const x=j/128;
 return .65*(i===1?.5-.5*Math.cos(2*Math.PI*x):i===2?Math.sin(Math.PI*x)**4:x<.45?x/.45:(1-x)/.55);
}));
// Copy only the requested grain. Even a long sample never needs a second
// full-length buffer for reverse playback.
function reverse(c,b,offset,seconds){
 const start=clamp(Math.floor(offset*b.sampleRate),0,b.length-1);
 const count=Math.min(b.length-start,Math.max(1,Math.ceil(seconds*b.sampleRate)));
 const r=c.createBuffer(b.numberOfChannels,count,b.sampleRate);
 for(let i=0;i<b.numberOfChannels;i++){
  const x=b.getChannelData(i),y=r.getChannelData(i);
  for(let j=0;j<count;j++)y[j]=x[start+count-1-j];
 }
 return r;
}
// Only share read-only shapes. Phase clocks, delays and gains remain per voice.
const lfoShapes=new WeakMap(),returnCurves=new Map();
function motion(c,cfg,destination,t,bpm,os,nodes){
 let cache=lfoShapes.get(c);
 if(!cache)lfoShapes.set(c,cache=new Map());
 const input=c.createGain(),split=c.createChannelSplitter(2),merge=c.createChannelMerger(2);
 input.channelCountMode='explicit';input.channelCount=2;
 input.connect(split);merge.connect(destination);nodes.push(input,split,merge);
 for(const [i,s] of cfg.sides.entries()){
  if(!s.target){split.connect(merge,i,i);continue}
  const level=s.target===1,processor=level?c.createGain():c.createBiquadFilter();
  const cv=c.createGain(),lfo=c.createOscillator();
  lfo.frequency.value=s.rate*(cfg.sync?bpm/60:1);
  const key=s.wave+'|'+s.phase;
  if(!cache.has(key)){
   const phase=s.phase*Math.PI/180;
   const re=new Float32Array(17),im=new Float32Array(17);
   for(let j=1;j<17;j+=2){
    const v=s.wave===1?8*Math.sin(j*Math.PI/2)/(Math.PI*j)**2:s.wave===2?4/(Math.PI*j):+(j===1);
    re[j]=v*Math.sin(phase*j);im[j]=v*Math.cos(phase*j);
   }
   if(cache.size>=64)cache.delete(cache.keys().next().value);
   cache.set(key,c.createPeriodicWave(re,im));
  }
  lfo.setPeriodicWave(cache.get(key));
  if(level){cv.gain.value=s.depth*.005;processor.gain.value=1-cv.gain.value;cv.connect(processor.gain)}
  else{
   processor.type='lowpass';processor.frequency.value=Math.min(s.cut,c.sampleRate*.46);
   processor.Q.value=-3.01;cv.gain.value=s.depth*36;cv.connect(processor.detune);
  }
  lfo.connect(cv);lfo.start(t);os.push(lfo);nodes.push(processor,cv);
  split.connect(processor,i);processor.connect(merge,0,i);
 }
 return input;
}
function modes(v,n,rate){
 const ratios=v.material===4?v.ratios:models[v.material];
 const hz=440*2**((n+v.tune-69)/12);
 const modes=[];
 for(let j=0;j<v.count;j++){
  const r=ratios[j]*(1+v.stiffness*.00005*j*j),f=hz*r;
  if(f>=rate*.46||!v.levels[j])continue;
  const strength=Math.sin(Math.PI*v.strike*.01*(j+1))*v.levels[j]*.01/(1+j*.28);
  const decay=v.decay*.001/(1+v.damping*.0025*j*j);
  modes.push({f,decay,strength,pan:(j%2?1:-1)*v.width*.01*j/Math.max(1,v.count-1)});
 }
 return modes;
}
// A strike uses the impulse response of a damped mode directly. Continuous
// excitation uses the corresponding resonant bandpass on the selected source.
function resonate(c,v,n,t,bend,src,dest,os,nodes){
 const tuned=[];
 if(v.input&&!src)return tuned;
 const partials=modes(v,n,c.sampleRate);
 const norm=v.level*.01/Math.max(1,Math.sqrt(partials.reduce((s,m)=>s+m.strength**2,0)));
 for(const m of partials){
  const pan=c.createStereoPanner(),g=c.createGain();pan.pan.value=m.pan;
  g.connect(pan).connect(dest);nodes.push(pan,g);
  const level=norm*m.strength;
  if(v.input){
   const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=m.f;
   bp.detune.value=bend;
   const w=2*Math.PI*m.f/c.sampleRate;
   bp.Q.value=clamp(Math.sin(w)*c.sampleRate*m.decay/(2*Math.log(1000)),.25,8000);
   src.connect(bp).connect(g);g.gain.value=level;
   nodes.push(bp);tuned.push(bp);
  }else{
   const sine=c.createOscillator();sine.frequency.value=m.f;sine.detune.value=bend;
   g.gain.setValueAtTime(level,t);g.gain.setTargetAtTime(0,t,m.decay/Math.log(1000));
   sine.connect(g);sine.start(t);os.push(sine);tuned.push(sine);
  }
 }
 return tuned;
}
// A finite, unmodulated strike has no dependence on the track or its input.
// Share only its excitation. Each consumer keeps a private gate and filter.
function leaseStrike(c,v,n,t,endTime,bend,dest){
 const key='modal:'+JSON.stringify([v,n,t,endTime,bend]);
 const part=VigilioDSP.lease(c,dest,key,sum=>{
  const os=[],nodes=[];
  resonate(c,v,n,t,bend,null,sum,os,nodes);
  for(const src of os)src.stop(endTime);
  return {t,endTime,os,dispose(){
   for(const node of os)node.disconnect();
   for(const node of nodes)node.disconnect();
  }};
 });
 return {
  stop(at=c.currentTime){if(at<endTime)part.os[0].stop(at)},
  disconnect(){part.dispose()}
 };
}
// One source of truth for the actual shapers and their parallel delay lines.
function shaperRate(type,precision){
 if(type==='drive')return precision?'4x':'2x';
 return type==='fold'||type==='rectify'?'4x':null;
}
// Keep the original dry path for legacy patches without phase alignment.
// Intentional echo times remain musical offsets.
function shiftPlan(rack,rate=48000,precision=false,phaseAlign=false){
 if(!rack?.on||!rack.mix||!Array.isArray(rack.slots)||!rack.slots.some(s=>s?.type==='shift'||(precision||phaseAlign)&&shaperRate(s?.type,precision)))return null;
 const latency=Object.create(null),steps=[];
 for(const [i,s] of rack.slots.entries()){
  const carrier=['sine','square','triangle','sawtooth','fm','pm'].includes(s.type);
  const dual=['mix','ring'].includes(s.type);
  const a=carrier?0:latency[s.a]||0,b=dual?latency[s.b]||0:0;
  const max=Math.max(a,b);
  steps.push({a:max-a,b:dual?max-b:0});
  const mode=shaperRate(s.type,precision);
  latency[i+1]=max+(s.type==='shift'?255:mode?window.vdPhase.frames(rate,mode):0);
 }
 return {steps,frames:latency[rack.slots.length]};
}
// Fixed path latency must agree in clip playback, preview, freeze and export.
// BODE can align its dry branch independently from the general phase switch.
function bodeFrames(p,chain){
 return p.fxBodeOn&&p.bodeSingleSide&&p.bodeAlignSsb&&chain?.includes('BODE')?255:0;
}
function mainFrames(p,chain,rate){
 const rack=shiftPlan(p.modPatch,rate,p.lab?.studio?.precision,p.phaseAlign);
 const fixed=(rack?.frames||0)+bodeFrames(p,chain);
 if(!p.phaseAlign)return fixed;
 const count=(p.oscQuality?1:0)+VigilioSynthLab.driveCount(p.lab?.design?.drive);
 const filters=p.F1on||p.F2on?2*vdPhase.frames(rate,VigilioDSP.drive(p,rate)):0;
 return fixed+filters+
  ((chain?.includes('DISTORTION')??true)?count*vdPhase.frames(rate,'4x'):0)+
  ((chain?.includes('COMPRESSOR')??true)?vdPhase.frames(rate,'compressor'):0);
}
function feedback(x){
 return {time:num(x?.time,4,900,90),cut:num(x?.cut,80,18000,4400),high:num(x?.high,10,900,35),
  drive:num(x?.drive,0,100,28),wet:num(x?.wet,0,100,35)};
}
function loop(c,source,amount,s,nodes){
 const echo=c.createDelay(1),hp=c.createBiquadFilter(),lp=c.createBiquadFilter(),sat=c.createWaveShaper();
 const gain=c.createGain(),dry=c.createGain(),wet=c.createGain(),out=c.createGain();
 nodes.push(echo,hp,lp,sat,gain,dry,wet,out);
 echo.delayTime.value=Math.max(s.time*.001,128/c.sampleRate);
 hp.type='highpass';hp.frequency.value=Math.min(s.high,s.cut*.8);hp.Q.value=-3.02;
 lp.type='lowpass';lp.frequency.value=Math.min(c.sampleRate*.45,s.cut);lp.Q.value=-3.02;
 // Inside the loop the transfer is bounded, odd and has slope <= 1.
 // Regeneration is capped independently of any external audio-rate CV.
 const a=.01+s.drive*.035;
 if(!returnCurves.has(a)){
  if(returnCurves.size>=32)returnCurves.delete(returnCurves.keys().next().value);
  returnCurves.set(a,Float32Array.from({length:4097},(_,i)=>Math.tanh(a*(i/2048-1))/a));
 }
 sat.curve=returnCurves.get(a);
 gain.gain.value=clamp(amount,-94,94)*.01;
 dry.gain.value=1-s.wet*.01;wet.gain.value=s.wet*.01;
 source.connect(dry).connect(out);
 source.connect(echo).connect(hp).connect(lp).connect(sat);
 sat.connect(gain).connect(echo);sat.connect(wet).connect(out);
 return out;
}
// Spectra share only immutable numeric coefficients of built-in waves.
// Analyzer buffers are private to each offline probe, never the live voice.
const spectra=new Map(),shots=[];
const hann=Float64Array.from({length:1024},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/1024));
function analyze(buffer){
 const n=1024,L=buffer.getChannelData(0),R=buffer.getChannelData(buffer.numberOfChannels-1);
 const a=new Float64Array(n),b=a.slice(),mean=new Float64Array(n/2),frames=[];
 // Only the held note is comparable. The maps and peak guard include the release.
 const gate=Math.min(L.length,buffer.sampleRate);
 let sum=0,peak=0,windows=0;
 for(let pos=0;pos<L.length;pos+=n){
  a.fill(0);b.fill(0);a.set(L.subarray(pos,pos+n));b.set(R.subarray(pos,pos+n));
  for(let j=0;j<n;j++)peak=Math.max(peak,Math.abs(a[j]),Math.abs(b[j]));
  const energy=VigilioDSP.block(a,b,hann);
  if(!Number.isFinite(energy))throw Error('Captura con muestras no válidas');
  if(pos+n<=gate)sum+=energy;
  else if(pos<gate)for(let j=pos;j<gate;j++)sum+=L[j]*L[j]+R[j]*R[j];
  const held=pos+n<=gate||!pos;
  if(held)windows++;
  const x=vdSpectrumFFT(a),y=vdSpectrumFFT(b),bins=new Float32Array(n/2);
  for(let j=0;j<n/2;j++){
   bins[j]=(x.real[j]**2+x.imag[j]**2+y.real[j]**2+y.imag[j]**2)*8/n**2;
   if(held)mean[j]+=bins[j];
  }
  frames.push(bins);
 }
 for(let j=0;j<mean.length;j++)mean[j]/=windows;
 return {buffer,mean,frames,peak,rms:Math.sqrt(sum/(2*gate))};
}
function imageBank(pixels){
 const data=new Float32Array(64*512);
 for(let i=0;i<64;i++){
  const re=new Float64Array(512),im=re.slice();
  for(let k=1;k<=128;k++){
   const j=4*((128-k)*64+i);
   const v=(pixels[j]*.213+pixels[j+1]*.715+pixels[j+2]*.072)*pixels[j+3]/65025;
   im[k]=-v;im[512-k]=v;
  }
  vdSpectrumFFT(re,im,true);
  data.set(re,i*512);
 }
 let peak=0;for(const x of data)peak=Math.max(peak,Math.abs(x));
 if(peak<1e-7)throw Error('Imagen sin brillo utilizable');
 return data.map(x=>x*.9/peak);
}
function explore(ui){
 const {row,button,field,el,body,info,bridge,draw,save,p,state,o,local,status}=ui;
 const page=local.page;
 const error=e=>status.textContent=e.message;
 function snapshot(){
  const st=structuredClone(s3SerumApi.exportState());
  // Keep random phases and grain placement repeatable between probes only.
  for(const k of ['engineSeed','grainSeed','noiseSeed'])st.patch[k]||=733;
  return st;
 }
 if(page===6){
  const active=state.studio.precision;
  for(const [key,name] of [['fineMotion','Espectro · detalle fino'],['softZdf','ZDF · resonancia suave']]){
   row(button(name,()=>{state.studio[key]=!state.studio[key];save()},!!state.studio[key]));
  }
  info('Detalle fino mejora la resolución de FM HD, PM HD y posición espectral, y suaviza el límite de armónicos. ZDF ajusta la resonancia según la señal al usar Accelerated + ZDF.');
  row(button('FM / PM · precisión extra',()=>{state.studio.precision=!active;save()},!!active));
  info('HD · 16 384 muestras por ciclo antes del límite armónico. Mayor coste al construir tablas. Saturación modular 4× con compensación.');
  if(p.modPatch?.on&&p.modPatch.mix){
   const readout=el('div'),actions=row();
   readout.setAttribute('aria-live','polite');
   const run=button('Medir módulos',()=>measure(true));
   const chain=button('Medir cadena',()=>measure(false));
   const cancel=button('Cancelar',()=>{cancel.disabled=true});
   cancel.disabled=true;
   actions.append(run,chain,cancel);body.append(readout);
   info('Módulos · mediana de 3 renders aislados de 1 s, 4 voces, 48 kHz. Entrada estéreo fija en cada puerto. Base mide la señal directa. Cadena · 3 renders por salida con sus entradas y FX en el preset. Tiempos de render, sin porcentaje de CPU.');
   async function measure(isolated){
    if(run.disabled)return;
    run.disabled=chain.disabled=true;cancel.disabled=false;
    const active=()=>run.isConnected&&!cancel.disabled;
    readout.replaceChildren();
    try{
     const state=snapshot(),net=state.patch.modPatch;
     for(let i=0;i<=net.slots.length&&active();i++){
      const slot=net.slots[i-1];
      const name=i?'#'+i+' '+slot.type:'Base';
      const line=el('p',name+' · midiendo…');readout.append(line);
      const cfg=isolated?null:{...state.patch,modPatch:i?{...net,slots:net.slots.slice(0,i)}:null};
      const samples=[];
      for(let j=0;j<3&&active();j++){
       if(isolated)samples.push(await bridge.probeSlot(slot,state.patch.lab?.studio?.precision));
       else{
        const start=performance.now();
        await s3SerumApi.render(cfg,state.routes,[[0,8,60,100]],120,1,state.fxChain);
        samples.push(performance.now()-start);
       }
      }
      if(!active()){line.textContent=name+' · cancelado';return}
      line.textContent=name+' · '+samples.sort((a,b)=>a-b)[1].toFixed(2)+' ms · '+(isolated?'aislado':'cadena');
     }
    }catch(e){if(active())error(e)}finally{run.disabled=chain.disabled=false;cancel.disabled=true}
   }
  }
  const cap=async i=>{
   const id=local.pending=(local.pending||0)+1;
   const probe=snapshot(),times=[];
   const start=performance.now();
   status.textContent='Analizando…';
   try{
    const buffer=await s3SerumApi.render(probe.patch,probe.routes,[[0,8,60,100]],120,1,probe.fxChain,c=>c.vdProbe=times);
    if(local.pending!==id||!body.isConnected)return;
    const elapsed=performance.now()-start;
    shots[i]={...analyze(buffer),times,elapsed};draw();status.textContent='Captura '+(i?'B':'A')+' lista';
   }catch(e){error(e)}
  };
  row(button('Capturar A',()=>cap(0)),button('Capturar B',()=>cap(1)),button('Limpiar A/B',()=>{local.pending=(local.pending||0)+1;bridge.stop();shots.length=0;draw()}));
  info('C4 · 44,1 kHz. Cambia de preset y captura B. RMS y espectro del primer segundo. El mapa y el margen de pico incluyen la cola.');
  const target=Math.min(...shots.filter(Boolean).map(x=>x.rms||Infinity));
  const pad=Math.max(1,...shots.filter(Boolean).map(x=>x.rms?x.peak*target/x.rms:0));
  const db=x=>10*Math.log10(Math.max(1e-10,x));
  const cv=el('canvas');cv.width=768;cv.height=190;
  const g=cv.getContext('2d');
  shots.forEach((s,i)=>{
   const tag=i?'B':'A',gain=s.rms?target/s.rms/pad:0;
   const play=button('Oír '+tag,()=>bridge.listen(s.buffer,gain).catch(error));
   play.disabled=!s.peak;
   if(!gain&&s.peak){
    play.textContent+=' · solo cola';
    play.onclick=()=>bridge.listen(s.buffer,1/Math.max(1,s.peak)).catch(error);
   }
   row(play,button('Mapa '+tag,()=>{local.map=i;draw()}),el('strong','RMS '+db(s.rms**2).toFixed(1)+' dBFS · '+s.elapsed.toFixed(1)+' ms de render'));
   if(s.times.length)info('Construcción JS por módulo en ms · '+s.times.map(([k,v])=>k+' '+v.toFixed(2)).join(' / '));
   g.strokeStyle=i?'#ffb35c':'#60ebd3';g.beginPath();
   for(let k=1;k<512;k++)g.lineTo(Math.log(k)/Math.log(512)*768,-db(s.mean[k]*gain**2)*1.92);
   g.stroke();
  });
  const s=shots[local.map]||shots[0]||shots[1];
  if(!s)return;
  body.append(cv);info('A verde · B ámbar · 43 Hz a 22 kHz en escala logarítmica. Tiempo total y construcción, sin atribuir CPU de audio por nodo.');
  const map=el('canvas'),read=el('p','Desliza para medir tiempo, frecuencia y nivel. Pulsa para oír desde ese instante.');
  map.width=s.frames.length;map.height=256;
  const ctx=map.getContext('2d');
  s.frames.forEach((f,x)=>{
   for(let y=0;y<256;y++){
    const k=Math.floor(512**(y/256)),v=clamp(1+db(f[k])/90,0,1);
    ctx.fillStyle='hsl('+(211-v*185)+' 84% '+(6+v*65)+'%)';ctx.fillRect(x,255-y,1,1);
   }
  });
  const locate=e=>{
   const rect=map.getBoundingClientRect(),x=clamp(Math.floor((e.clientX-rect.left)*map.width/rect.width),0,map.width-1);
   const k=Math.floor(512**((255-clamp(Math.floor((e.clientY-rect.top)*256/rect.height),0,255))/256));
   read.textContent=(x*1024/44100).toFixed(3)+' s · '+Math.round(k*44100/1024)+' Hz · '+db(s.frames[x][k]).toFixed(1)+' dB';
   return x*1024/44100;
  };
  map.style.cursor='crosshair';map.onpointermove=locate;
  map.onclick=e=>bridge.listen(s.buffer,s.rms?target/s.rms/pad:1/Math.max(1,s.peak),locate(e)).catch(error);
  body.append(map,read);
 }else if(page===7){
  const file=el('input');file.type='file';file.accept='image/png,image/jpeg,image/webp';
  const canvas=el('canvas');canvas.width=64;canvas.height=128;
  const c=canvas.getContext('2d');
  const apply=button('Crear tabla desde imagen',()=>{
   try{bridge.write(o,imageBank(c.getImageData(0,0,64,128).data),512,1,64);local.page=1;draw()}catch(e){error(e)}
  });
  apply.disabled=true;
  file.onchange=async()=>{
   const f=file.files[0];apply.disabled=true;if(!f)return;
   try{
    const img=await createImageBitmap(f,{resizeWidth:64,resizeHeight:128});
    if(file.files[0]===f){c.clearRect(0,0,64,128);c.drawImage(img,0,0,64,128);apply.disabled=false}
    img.close();
   }catch(e){error(e)}
  };
  row(file,apply);body.append(canvas);
  info('Izquierda a derecha · 64 ciclos. De abajo hacia arriba · 128 armónicos. El brillo define la amplitud. Recorre WT Pos con una envolvente.');
 }else if(page===8){
  const key='vd.networks.v1',lib=()=>{
   try{const a=JSON.parse(localStorage.getItem(key));return Array.isArray(a)?a.filter(z=>typeof z?.name==='string'&&s3SerumApi.readModPatch(z.net)).slice(0,32):[]}catch{return []}
  };
  const list=lib(),net=p.modPatch||{on:true,mix:100,slots:[]};
  const input=el('input');input.placeholder='Nombre de cadena';input.maxLength=48;
  const store=arr=>{try{localStorage.setItem(key,JSON.stringify(arr));draw()}catch(e){error(e)}};
  row(input,button('Guardar cadena',()=>{
   if(!net.slots.length||!input.value.trim()||list.length>=32){status.textContent='Necesitas una red, nombre y espacio libre.';return}
   store([...list,{name:input.value.trim(),net}]);
  }));
  list.forEach(({name,net},i)=>row(el('strong',name),button('Recuperar',()=>{bridge.applyNetwork(net);draw()}),button('Eliminar',()=>store(list.filter((_,j)=>j!==i)))));
  info('Biblioteca local · '+list.length+'/32 redes. Añade al final de la red actual. Edita las conexiones en MATRIX → Modular.');
  const fxKey='vd.synthFx.v1';
  const loadFx=()=>{
   try{
    const raw=JSON.parse(localStorage.getItem(fxKey));
    return Array.isArray(raw)?raw.slice(0,32).filter(x=>typeof x?.name==='string'&&x.fx&&bridge.fxSnapshot(x.fx)):[];
   }catch{return []}
  };
  const fxList=loadFx(),fxName=el('input');
  fxName.placeholder='Nombre de cadena FX';fxName.maxLength=48;
  const storeFx=arr=>{try{localStorage.setItem(fxKey,JSON.stringify(arr));draw()}catch(e){error(e)}};
  row(fxName,button('Guardar FX',()=>{
   const name=fxName.value.trim(),fx=bridge.fxSnapshot();
   if(!name||!fx||fxList.length>=32){status.textContent='Revisa el nombre, los efectos y el espacio disponible.';return}
   if(fxList.some(x=>x.name===name)){status.textContent='Elige otro nombre para esta cadena FX.';return}
   storeFx([...fxList,{name,fx}]);
  }));
  info('FX · '+fxList.length+'/32 · MAIN, distorsión y ambos buses. Recuperar reemplaza estos efectos. Deshacer restaura el ajuste anterior.');
  for(const [i,{name,fx}] of fxList.entries()){
   const item=el('strong',name);item.style.overflowWrap='anywhere';
   row(item,button('Recuperar FX',()=>{try{bridge.restoreFx(fx);draw()}catch(e){error(e)}}),
    button('Eliminar FX',()=>storeFx(fxList.filter((_,j)=>j!==i))));
  }
  const q=el('input'),grid=row();q.placeholder='Buscar módulo';grid.before(q);
  q.oninput=()=>{
   grid.replaceChildren();
   for(const [type,[label,,,value]] of Object.entries(bridge.modules)){
    if(!(type+' '+label).toLowerCase().includes(q.value.toLowerCase()))continue;
    const b=button('+ '+label,()=>{
     const a=String(net.slots.length||'IN');
     bridge.applyNetwork({...net,slots:[...net.slots,{type,value,a,b:'IN'}]});draw();
    });
    b.disabled=net.slots.length>=bridge.max;grid.append(b);
   }
  };q.oninput();
 }else{
  const ep=effective(p),warnings=[],net=p.modPatch;
  for(const k of osc)if(p[k+'on']){
   const r=p[k+'route'];
   const motion=state.studio[k]?.stereo?.on?' → L/R':'';
   info('OSC '+k+' · '+bridge.modes[p[k+'mode']]+' × '+(p[k+'mode']===2?1:ep[k+'uni'])+motion+' → '+(r&&p['F'+r+'on']?'F'+r:'Directa')+' · nivel '+p[k+'level']+' %');
   if([1,2].includes(p[k+'mode'])&&!p[k+'smpId'])warnings.push(k+' sin muestra');
   if(!p[k+'level'])warnings.push(k+' a nivel cero');
   if(r&&!p['F'+r+'on'])warnings.push('F'+r+' apagado · paso directo');
  }
  if(net?.on&&!net.mix)warnings.push('Red sin mezcla');
  if(net?.on&&net.mix){
   info('Red por voz · '+net.mix+' %');
   const used=new Set(),walk=id=>{
    const s=net.slots[id-1];if(!s||used.has(id))return;
    used.add(id);for(const k of bridge.keys(s))if(k!=='cv'||s.depth)walk(+s[k]);
   };walk(net.slots.length);
   net.slots.forEach((s,i)=>{
    info('#'+(i+1)+' '+s.type+' ← '+bridge.keys(s).map(k=>k+' '+s[k]).join(' · '));
    if(!used.has(i+1))warnings.push('#'+(i+1)+' sin salida');
    if(s.type==='loop'&&Math.abs(s.value)>85)warnings.push('Retorno alto en #'+(i+1));
   });
  }
  if(state.studio.modal?.on&&state.studio.modal.input&&!p[osc[state.studio.modal.input-1]+'on'])warnings.push('Excitador modal apagado');
  const m=state.studio.modal;
  if(m?.on)info((m.input?'OSC '+osc[m.input-1]:'Golpe')+' → Modal · '+m.count+' modos → '+(m.route&&p['F'+m.route+'on']?'F'+m.route:'Directa'));
  const chain=s3SerumApi.exportState().fxChain;
  info(['ENV 1','MAIN',...chain.map(name=>name+(p[bridge.fxFlag(name)]===0?' (off)':'')),'OUT'].join(' → '));
  const rate=44100,main=mainFrames(p,chain,rate);
  if(main)info('Retardo compensado en MAIN antes de retornos · '+main+' muestras a 44,1 kHz');
  if(p.subOn||p.noiseOn)info([p.subOn?'SUB → '+(p.subDirect?'OUT':'voz'):'',p.noiseOn?'NOISE → '+(p.noiseDirect?'OUT':'voz'):''].filter(Boolean).join(' · '));
  if(state.bus){
   const bus=VigilioEngine.plan(state.bus,rate,main);
   info('MAIN · '+osc.map(k=>k+' '+bus.main[k]+' %').join(' / '));
   for(const l of bus.lanes)info('BUS '+(l.i+1)+' · '+osc.filter(k=>l.send[k]).map(k=>k+' '+l.send[k]+' %').join(' / ')+' → '+l.chain.join(' → ')+' → '+l.returnDb+' dB → OUT · +'+(bus.total-l.frames)+' muestras de ajuste');
  }
  if(!osc.some(k=>p[k+'on'])&&!p.subOn&&!p.noiseOn&&!m?.on&&!state.ops?.on&&!net?.on)warnings.push('Sin generadores activos');
  if(!p.master)warnings.push('Nivel general a cero');
  info(warnings.length?'Revisar · '+warnings.join(' / '):'Sin avisos en las reglas comprobadas.');
  const v=local.variation??={amount:10,seed:42,base:{},tone:true,space:true};
  const r=row();for(const k of ['amount','seed'])field(r,k==='seed'?'Semilla':'Variación %',v[k],1,k==='seed'?65535:50,x=>v[k]=Math.round(x));
  row(...[['tone','Timbre'],['space','Espacio']].map(([k,label])=>button(label,()=>{v[k]=!v[k];draw()},v[k])));
  const keys=['pos','amount','pan','width'].map(k=>o+k);
  const original=v.base[o]??=Object.fromEntries(keys.map(k=>[k,p[k]]));
  row(button('Variar OSC '+o,()=>{
   let seed=v.seed;
   const result={};
   keys.forEach((k,i)=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    if(i<2?v.tone:v.space)result[k]=clamp(Math.round(original[k]+(seed/2147483648-1)*v.amount),i===2?-100:0,100);
   });
   save(result);
  }),button('Volver a base',()=>save(original)),button('Fijar base',()=>{delete v.base[o];draw()}));
  info('Se conservan tono de nota, volumen y rutas. Usa Parciales → ADDITIVE para dibujar niveles y fases de 32 parciales.');
 }
}
// This panel shares Synth Lab's transaction, undo and project boundaries.
function panel(ui){
 const {o,state,p,save,draw,bridge,body,row,button,el,info,field,fields,choose,toggle,select,graph,local,status}=ui;
 const nav=['Spectral Warp','Tabla FFT','Modal','Granos','Unison','Estéreo','Análisis A/B','Imagen','Biblioteca','Inspector'];
 const page=local.page;
 row(...nav.map((name,i)=>button(name,()=>{local.page=i;draw()},page===i))).classList.add('vl-tools');
 const d=state.studio??={},s=d[o]??={};
 if(![2,4,6,8].includes(page))row(...osc.map(k=>button('OSC '+k,()=>ui.setOsc(k),o===k)),el('strong',bridge.modes[p[o+'mode']]+' · '+(p[o+'on']?'ON':'OFF')));
 if(page>=6)return explore(ui);
 const plot=(label,paint)=>{
  const cv=el('canvas');cv.width=1080;cv.height=208;cv.setAttribute('aria-label',label);
  const g=cv.getContext('2d');
  g.fillStyle='#0b141e';g.fillRect(0,0,1080,208);
  g.fillStyle='#ffffff12';
  for(let i=1;i<8;i++)g.fillRect(135*i,0,1,208);
  for(let i=1;i<4;i++)g.fillRect(0,52*i,1080,1);
  paint(g);body.append(cv);
 };
 const curve=(g,fn,color)=>{g.strokeStyle=color;g.lineWidth=3;g.beginPath();
  for(let x=0;x<1080;x++)g.lineTo(x,104-91*fn(x/1080));g.stroke()};
 const bars=(g,a,b)=>{
  const count=Math.min(a.length-1,64),w=1080/count;
  const peak=Math.max(1e-8,...a,...b);
  for(let k=1;k<=count;k++){
   const h=v=>Math.sqrt(v/peak)*191;
   g.fillStyle='#506380';g.fillRect((k-1)*w+1,202,w-2,-h(a[k]));
   g.fillStyle='#61e8cb';g.fillRect((k-1)*w+2,202,Math.max(2,w*.54),-h(b[k]));
  }
 };
 if(page===0){
  const w=s.warp??=warp(),value=p[o+'morphAmt'];
  const r=row(toggle(w,'on','Activar Warp'),toggle(w,'follow','Seguir Morph Amt'));
  if(w.follow)field(r,'Morph Amt %',value,0,100,v=>save({[o+'morphAmt']:v}));
  w.stages.forEach((st,i)=>{
   const r=row(el('strong','0'+(i+1)));
   choose(r,st,'type','Operación '+(i+1),['Off','Inclinación','Peine','Par / impar','Estirar','Trasladar','Difuminar','Dispersar fase']);
   fields(r,st,[['amount','Intensidad '+(i+1)+' %',-100,100,.5],['pivot','Escala '+(i+1)+' · H',1,128,.25]]);
  });
  const a=Float32Array.from({length:65},(_,i)=>i?1/i:0),b=a.slice(),ph=new Float32Array(65);
  spectral(b,ph,w,value);
  plot('Respuesta sobre una sierra de prueba',g=>bars(g,a,b.map((v,i)=>Math.hypot(v,ph[i]))));
  info('Sierra de prueba · gris original y verde procesada. La dispersión modifica solo fase. Usa Morph Amt en la matriz para modular ambas etapas.');
  if(![0,3,4,6,7].includes(p[o+'mode'])||([3,4].includes(p[o+'mode'])&&p.lab?.[o]?.free?.on))
   info('Este motor omite la tabla periódica. Usa WT, FM HD, PM HD o parciales clásicos.');
 }else if(page===1){
  const frames=bridge.frames(o);
  if(!frames?.length){info('Falta la tabla. Vuelve a enlazar el WAV desde OSC.');return}
  const opt=local.edit??={frame:1,first:2,last:8,op:0,angle:90,level:30,db:-6,all:false};
  const maxH=frames[0].length/2-1;
  opt.frame=Math.min(frames.length,opt.frame);opt.first=Math.min(maxH,opt.first);opt.last=clamp(opt.last,opt.first,maxH);
  const input=(r,k,l,a,b,step)=>field(r,l,opt[k],a,b,v=>{opt[k]=Math.round(v);draw()},step);
  const r=row();input(r,'frame','Ciclo',1,frames.length);
  input(r,'first','Desde H',1,maxH);input(r,'last','Hasta H',opt.first,maxH);
  r.append(button('Todos los ciclos',()=>{opt.all=!opt.all;draw()},opt.all));
  const controls=row();
  select(controls,'Operación FFT',opt.op,['Borrar rango','Aislar rango','Ganancia','Fase cero','Rotar fase','Escribir parciales'],v=>{opt.op=v;draw()});
  if(opt.op===2)input(controls,'db','Ganancia dB',-60,18);
  if(opt.op>=4)input(controls,'angle','Fase °',-180,180);
  if(opt.op===5)input(controls,'level','Nivel %',0,100);
  const before=frames[opt.frame-1],after=editFrame(before,opt);
  const spectrum=x=>{const {real,imag}=vdSpectrumFFT(Float64Array.from(x));return real.slice(0,x.length/2).map((v,i)=>Math.hypot(v,imag[i]))};
  plot('Armónicos antes y después',g=>bars(g,spectrum(before),spectrum(after)));
  plot('Ciclo antes y después',g=>{
   curve(g,t=>before[Math.floor(t*before.length)],'#526983');
   curve(g,t=>after[Math.floor(t*after.length)],'#61e8cb');
  });
  row(button('Aplicar a copia',()=>{
   try{
    const flat=new Float32Array(frames.length*before.length);
    frames.forEach((fr,i)=>flat.set(opt.all||i===opt.frame-1?editFrame(fr,opt):fr,i*fr.length));
    bridge.write(o,flat,before.length,opt.frame,frames.length);
    draw();status.textContent='Tabla nueva · '+frames.length+' ciclos · pulsa Probar o Deshacer.';
   }catch(e){status.textContent=e.message}
  }),el('strong',frames.length+' × '+before.length+' muestras'));
  info('Vista previa del ciclo y sus primeros 64 armónicos. Se conserva el original. Si el pico supera 1, se normaliza el ciclo editado. Las formas internas se convierten en una tabla de 16 ciclos.');
 }else if(page===2){
  const m=d.modal??=modal(),r=row(toggle(m,'on','Resonador modal'));
  choose(r,m,'material','Cuerpo',['Barra','Campana','Membrana','Cuerda','Personalizado']);
  choose(r,m,'input','Excitación',['Golpe','OSC A','OSC B','OSC C']);
  choose(r,m,'route','Salida',['Directa','F1','F2']);
  fields(row(),m,[['count','Modos',1,12],['level','Nivel %',0,100],['tune','Afinar st',-36,36,.01],['width','Ancho %',0,100]]);
  fields(row(),m,[['decay','Caída ms',30,8000],['damping','Amortiguar %',0,100],['strike','Golpe %',1,99],['stiffness','Rigidez %',-70,100]]);
  const parts=modes(m,60,48000);
  plot('Modos resonantes en C4',g=>parts.forEach(({f,decay,strength})=>{
   const x=clamp(Math.log2(f/30)/10,0,1)*1060;
   const h=180*Math.sqrt(Math.abs(strength));
   g.fillStyle='#ffbb66';g.fillRect(x,200,6,-h);
   g.fillStyle='#74d7ff55';g.fillRect(x+6,200,Math.min(130,decay*70),-h);
  }));
  info('C4 · '+parts.map(x=>Math.round(x.f)).join(' / ')+' Hz. Ámbar indica excitación y azul duración. ENV 1 gobierna también la cola.');
  if(m.input)info('La fuente debe sonar. Baja MAIN en FX si solo quieres oír los resonadores de esa fuente.');
  if(m.material===4){
   for(let i=0;i<m.count;i++){
    const r=row(el('strong','M'+(i+1)));
    field(r,'Razón '+(i+1),m.ratios[i],.125,64,v=>{m.ratios[i]=v;save()},.001);
    field(r,'Peso '+(i+1)+' %',m.levels[i],0,100,v=>{m.levels[i]=v;save()});
   }
  }
 }else if(page===3){
  const v=s.grains??=grains();
  const file=el('input');file.hidden=true;file.type='file';file.accept='audio/*';
  file.onchange=async()=>{
   if(!file.files.length)return;
   try{await s3SerumApi.importOscSample(file.files[0],o);draw();status.textContent='Audio listo. Activa granular para usarlo.'}
   catch(e){status.textContent=e.message}
  };
  const src=el('small',p[o+'smpName']||'Sin muestra');
  src.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:58%';
  row(file,button('Cargar audio',()=>file.click()),src);
  const base=row();
  for(const [suffix,label,lo,hi] of [['smpPos','Inicio %',0,100],['grnDens','Granos/s',1,40],['grnLen','Grano ms',15,350],['grnStereo','Estéreo %',0,100],['grnSnap','Ataques %',0,100]]){
   const k=o+suffix;field(base,label,p[k],lo,hi,v=>save({[k]:v}),suffix==='smpPos'?.5:1);
  }
  const r=row(toggle(v,'on','Evolución'),toggle(v,'loop','Loop'),toggle(v,'sync','Sync'));
  choose(r,v,'win','Ventana',['Triangular','Hann','Hann²']);
  fields(row(),v,[['length',v.sync?'Duración · pulsos':'Duración s',.05,32,.05],['jitter','Jitter %',0,100],['reverse','Reversa %',0,100]]);
  const k=paths[local.lane||0];
  row(...['Posición','Densidad','Tamaño','Afinación','Pan'].map((x,i)=>button(x,()=>{local.lane=i;draw()},paths[i]===k)));
  graph(9,(g,w)=>{
   g.fillStyle='#0c1722';g.fillRect(0,0,1200,272);
   for(let i=0;i<9;i++){g.fillStyle=v[k][i]>=0?'#54dcba':'#ffa95e';g.fillRect(i*w+4,136,w-8,-v[k][i]*1.28)}
   g.fillStyle='#95aaca';g.fillRect(0,135,1200,2);
  },(i,t)=>v[k][i]=Math.round(100-200*t));
  const line=row();
  for(let i=0;i<9;i++){
   const inp=field(line,'P'+(i+1),v[k][i],-100,100,x=>{v[k][i]=x;save()});
   inp.parentElement.style.minWidth='56px';
  }
  const bottom=row(button('Centrar curva',()=>{v[k].fill(0);save()}),button('Activar granular',()=>{
   v.on=true;save({[o+'mode']:2,[o+'on']:1});
  }));
  field(bottom,'Grain Seed',p.grainSeed,0,65535,v=>save({grainSeed:Math.round(v)}));
  info('Curvas relativas de 9 puntos. Posición ±100 %, densidad y tamaño ×¼ a ×4, tono ±24 st. Carga audio en OSC y usa Grain Seed para repetir la misma toma.');
  if(!p[o+'smpId'])info('Falta audio en OSC '+o+'. Elige una muestra antes de probar.');
 }else if(page===4){
  const u=d.unison??=unison();
  row(toggle(u,'on','Unison global'),...osc.map((k,i)=>button('Vincular '+k,()=>{u.links[i]=!u.links[i];save()},u.links[i])));
  const r=row();fields(r,u,[['voices','Copias',1,16],['det','Detune',0,100],['width','Ancho %',0,100],['blend','Blend %',0,100]]);
  choose(row(),u,'spread','Distribución',bridge.spreads);
  const ep=effective({...p,lab:state});
  for(const k of osc){
   const key=k+'uni',r=row(el('strong','OSC '+k));
   field(r,'Copias locales '+k,p[key],1,16,value=>save({[key]:Math.round(value)}));
   r.append(el('strong',p[k+'mode']===2?'Nube granular':ep[key]+' × · '+ep[k+'det']+' det · '+ep[k+'width']+' %'));
  }
  info('El vínculo conserva los ajustes locales. Al desvincular se recuperan en la siguiente nota. En MIX puedes medir la suma y cada copia. Granular usa densidad y dispersión propias.');
 }else{
  const v=s.stereo??=stereo();
  row(toggle(v,'on','Movimiento L/R'),toggle(v,'sync','Sync'),button('Copiar L → R',()=>{v.sides[1]={...v.sides[0]};save()}));
  for(const [i,side] of v.sides.entries()){
   const name=i?'R':'L',r=row(el('strong',name));
   choose(r,side,'target','Destino '+name,['Off','Amplitud','Filtro LP']);
   choose(r,side,'wave','Onda '+name,['Seno','Triángulo','Cuadrada']);
   fields(r,side,[['rate',(v.sync?'Ciclos/pulso ':'Hz ')+name,.02,40,.01],['depth','Prof. '+name+' %',0,100],['phase','Fase '+name+' °',0,360]]);
   if(side.target===2)fields(row(),side,[['cut','Corte '+name+' Hz',40,18000]]);
  }
  plot('Moduladores de izquierda y derecha',g=>v.sides.forEach((s,i)=>{
   curve(g,u=>{const y=Math.sin(2*Math.PI*(u*s.rate+s.phase/360));
    return s.target?s.depth*.01*(s.wave===0?y:s.wave===1?Math.asin(y)*2/Math.PI:Math.sign(y)):0;
   },i?'#ffb765':'#66e3c9');
  }));
  info('L verde · R ámbar. Una ventana representa un segundo o un pulso. Los ciclos empiezan con cada nota antes de los envíos y filtros.');
 }
}
return {spectra,analyze,imageBank,bodeFrames,mainFrames,clean,shaperRate,shiftPlan,warp,unison,effective,stereo,grains,modal,feedback,loop,spectral,editFrame,grainAt,windows,reverse,motion,modes,resonate,leaseStrike,panel};
})();
