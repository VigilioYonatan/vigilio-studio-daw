/* Vigilio Synth Lab v324 */
(() => {
'use strict';
const max=(x,min,top,def=0)=>Number.isFinite(x)?Math.min(top,Math.max(min,x)):def;
const int=(x,min,top,def=0)=>Math.round(max(x,min,top,def));
const arr=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
const osc=['A','B','C'],shapes=['Plano','Sube','Baja','Arco','Pulso','Dibujo'];
const rhythmic=id=>id==='STEP'||id==='PERF';
const defaults=i=>[95,28,62,25,90,38,70,52][i%8];
const series=(n,x,lo,hi,def)=>arr(n,i=>max(x?.[i],lo,hi,def(i)));
function lane(x={}){
 return {count:int(x.count,1,32,8),rate:int(x.rate,0,5,2),smooth:int(x.smooth,0,100,4),free:!!x.free,
  flip:!!x.flip,alt:int(x.alt,0,2),seed:int(x.seed,1,99999,47),
  steps:arr(2,k=>arr(32,i=>{
   const s=x.steps?.[k]?.[i]||{};
   return {value:int(s.value,-100,100,defaults(k?7-i%8:i)),shape:int(s.shape,0,5,(i+k)%5),
    length:int(s.length,1,8,1),chance:int(s.chance,0,100,100),reverse:!!s.reverse,
    points:series(9,s.points,0,100,j=>Math.round(100*Math.sin(Math.PI*j/8)))};
  }))};
}
const opWaves=['sine','triangle','sawtooth','square'];
// Each point stores [time in ms, normalized level, curvature into this point].
// Hold the last point until note-off. Release uses the existing tail budget.
function readMseg(raw){
 if(!Array.isArray(raw?.points)||raw.points.length<2||raw.points.length>32)return null;
 const points=[];
 for(const point of raw.points){
  if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))return null;
  const [t,y,k]=point;
  if(!Number.isInteger(t)||t>16000||(points.length?t<=points.at(-1)[0]:t!==0||y!==0)||y<0||y>1||Math.abs(k)>1)return null;
  points.push([t,y,k]);
 }
 return {on:!!raw.on,points,tail:max(raw.tail,-1,1)};
}
function bend(u,k){
 return k===0?u:k>0?u**(1+4*k):1-(1-u)**(1-4*k);
}
function msegAt(env,seconds){
 const x=Math.max(0,seconds*1000),pts=env.points;
 for(let i=1;i<pts.length;i++){
  const [end,y,k]=pts[i];
  if(x>end)continue;
  const [start,v]=pts[i-1];
  return v+(y-v)*bend((x-start)/(end-start),k);
 }
 return pts.at(-1)[1];
}
// Piecewise ramps allow a note-off inside any segment without a discontinuity.
function segment(param,t,a,end,b,k){
 const steps=k?Math.min(48,Math.ceil((end-t)*8000),12+Math.ceil(36*Math.abs(k))):1;
 for(let j=1;j<steps;j++)param.linearRampToValueAtTime(a+(b-a)*bend(j/steps,k),t+(end-t)*j/steps);
 param.linearRampToValueAtTime(b,end);
}
function scheduleMseg(param,env,start,scale=1){
 param.setValueAtTime(0,start);
 let time=start,value=0;
 for(let i=1;i<env.points.length;i++){
  const [ms,y,k]=env.points[i],next=start+ms*.001;
  segment(param,time,value,next,y*scale,k);time=next;value=y*scale;
 }
}
function releaseMseg(param,env,start,at,scale,seconds){
 const value=msegAt(env,at-start)*scale;
 param.cancelScheduledValues(at);
 param.linearRampToValueAtTime(value,at);
 segment(param,at,value,at+seconds,0,env.tail);
}
function operators(x={}){
 return {on:!!x.on,gain:int(x.gain,0,100,55),route:int(x.route,0,2),
  voices:arr(6,i=>{
   const v=x.voices?.[i]||{};
   return {wave:int(v.wave,0,3),ratio:max(v.ratio,.0625,32,i+1),fine:int(v.fine,-100,100),
    phase:int(v.phase,0,360),level:int(v.level,0,100,75),out:int(v.out,0,100,i===0?85:0),
    attack:int(v.attack,0,3000,3),decay:int(v.decay,1,5000,260),sustain:int(v.sustain,0,100,i?40:85),release:int(v.release,5,5000,160)};
  }),links:arr(36,i=>{const r=x.links?.[i];return {mode:int(r?.mode,0,2),depth:int(r?.depth,-100,100,i===6?30:0)}})};
}
// Normalized autocorrelation on the stronger channel, outside the voice path.
function estimateRoot(asset,pos=50){
 const sr=asset?.sr,channels=asset?.channels;
 if(!channels?.[0]?.length||!Number.isFinite(sr)||sr<8000||sr>384000)return null;
 const size=Math.min(channels[0].length,Math.round(.14*sr));
 if(size<Math.max(96,sr*.006))return null;
 const begin=int(channels[0].length*max(pos,0,100)*.01-size/2,0,channels[0].length-size);
 let power=0,signal,mean;
 for(const ch of channels.slice(0,2)){
  let dc=0,sum=0;
  for(let i=begin;i<begin+size;i++){dc+=ch[i];sum+=ch[i]*ch[i];}
  const energy=sum-dc*dc/size;
  if(energy>power){power=energy;signal=ch;mean=dc/size;}
 }
 if(power<size*1e-8)return null;
 // Linear autocorrelation at source rate. Decimating without a steep low-pass
 // folds bright partials into the pitch range. Only run on an explicit request.
 const limit=Math.min(Math.floor(size/3),Math.ceil(sr/32));
 const n=2**Math.ceil(Math.log2(size+limit+2));
 const real=new Float64Array(n),imag=new Float64Array(n),energy=new Float64Array(size+1);
 for(let i=0;i<size;i++){
  const x=real[i]=signal[begin+i]-mean;
  energy[i+1]=energy[i]+x*x;
 }
 window.vdSpectrumFFT(real,imag);
 for(let i=0;i<n;i++){real[i]=real[i]**2+imag[i]**2;imag[i]=0;}
 window.vdSpectrumFFT(real,imag,true);
 let best=0;
 for(let i=0;i<=limit+1;i++){
  const norm=Math.sqrt(energy[size-i]*(energy[size]-energy[i]));
  real[i]=norm>power*.05?max(real[i]/norm,-1,1):0;
  if(i>=3&&real[i-1]>real[i-2]&&real[i-1]>=real[i])best=Math.max(best,real[i-1]);
 }
 // Find the first convincing period even if it lies above the supported
 // pitch range. Skipping it would misreport its multiples as lower notes.
 for(let i=2;i<=limit;i++){
  const l=real[i-1],v=real[i],r=real[i+1];
  if(v<.58||v<best*.94||v<=l||v<r)continue;
  const hz=sr/(i+.5*(r-l)/(2*v-l-r));
  if(hz<31.99||hz>1400.5)return null;
  const midi=69+12*Math.log2(hz/440),root=Math.round(midi);
  return {hz,root,cents:Math.round((midi-root)*100),periodicity:v};
 }
 return null;
}
function tone(x={}){
 const m=x.motion;
 return {...(x.free?{free:VigilioEngine.free(x.free)}:{}),...(m?{motion:{on:m.on===true,morph:int(m.morph,0,100,80),noise:int(m.noise,-100,100,-30),
  stretch:int(m.stretch,25,300,130),shift:int(m.shift,-16,16),points:series(9,m.points,0,100,i=>i*12.5)}}:{}),
  gain:series(32,x.gain,0,100,i=>Math.round(90/(i+1))),phase:series(32,x.phase,-180,180,()=>0),
  shift:int(x.shift,-16,16),blur:int(x.blur,0,10),stretch:int(x.stretch,25,300,100),
  filter:int(x.filter,1,256,128),morph:int(x.morph,0,100),noise:int(x.noise,-100,100),attack:int(x.attack,0,160),
  tune:int(x.tune,-50,50),sourcePhase:x.sourcePhase===true,sweep:int(x.sweep,0,8000),end:int(x.end,0,100,100),warp:int(x.warp,0,5),amount:int(x.amount,0,100,50)};
}
function zones(list){
 return Array.isArray(list)?list.slice(0,48).filter(z=>typeof z?.assetId==='string'&&z.assetId.length&&z.assetId.length<=128).map(z=>{
  const low=int(z.low,0,127),vmin=int(z.vmin,1,127,1);
  return {assetId:z.assetId,root:int(z.root,0,127,60),low,high:int(z.high,low,127,127),vmin,vmax:int(z.vmax,vmin,127,127)};
 }):[];
}
// Optional timbre design. Keep absent on legacy patches and out of the per-sample path.
const vowels={A:[800,1150,2900],E:[480,1850,2500],I:[280,2250,3100],O:[480,800,2600],U:[350,650,2400],Metal:[690,2710,5350]};
// Local starting points. No oscillator audio, external samples or MIDI data.
const starts=[
 {name:'Growl vocal',engine:6,r:1,s:3,pos:32,amt:49,vowels:['U','A'],src:'LFO1',depth:38,mode:1,
  text:'Abre la vocal con LFO 1 y ajusta la mezcla de los dos moduladores con WT Pos.'},
 {name:'Neuro · barrido',engine:6,r:2,s:7,pos:24,amt:41,vowels:['O','E'],src:'ENV2',depth:59,mode:2,
  text:'ENV 2 abre el banco de formantes. El cruce separa la textura aguda de la zona grave.'},
 {name:'Metal · impacto',engine:7,r:3,s:11,pos:28,amt:35,nest:34,src:'ENV2',depth:32,mode:0,
  text:'Cascada PM con ataque de ENV 2 sobre Amount. Ajusta el decaimiento en la envolvente.'},
 {name:'Cristal · estéreo',engine:7,r:2,s:5,pos:37,amt:19,nest:12,src:'M1',depth:50,mode:3,
  text:'Tres voces con centro estable. Mueve Macro 1 para variar WT Pos y compara en mono.'},
 {name:'Reese · ancho',wide:true,engine:6,r:1,s:2,pos:18,amt:26,src:'LFO1',depth:12,mode:2,
  text:'Tres voces desafinadas. LFO 1 mueve Amount. Revisa el balance del grave en mono.'},
 {name:'Motor · pulsos',engine:7,r:1,s:4,pos:21,amt:22,nest:20,src:'STEP',depth:45,mode:1,
  text:'Stepper controla Amount. Edita su curva en Stepper y el balance en Distorsión.'}
];
function startingPoint(t,d){
 const stereo=t.mode===3||t.wide;
 d.A={...d.A,dual:true,second:t.s,phase:0,nest:t.nest||0};
 const fields={Aon:1,Amode:t.engine,AratioHD:t.r,Apos:t.pos,Aamount:t.amt,Awarp:0,
  AmorphMode:0,Auni:stereo?3:1,Adet:stereo?17:0,Awidth:stereo?80:0,Alevel:65,Aroute:t.vowels?1:0,
  fxDistOn:1,dist:15,distType:0,distStack:1,distFilterMode:0,distMix:55,oscQuality:1,phaseAlign:1};
 if(t.vowels){
  d.F1=design({F1:{on:true,bands:arr(3,i=>({from:vowels[t.vowels[0]][i],to:vowels[t.vowels[1]][i]}))}}).F1;
  Object.assign(fields,{F1on:1,F1type:4,F1mix:78,F1res:36,F1cut:t.src==='ENV2'?15:48,F1level:100});
 }
 d.drive=design({drive:{on:true,mode:t.mode,split:200,stages:[
  {type:0,amount:t.mode===2?4:16,trim:-5},{type:5,amount:21,trim:-7,filter:1,freq:135}
 ]}}).drive;
 return [fields,[t.src,t.vowels?'F1cut':t.src==='M1'?'Apos':'Aamount',t.depth]];
}
function extended(x){
 return {on:!!x?.on,shift:max(x?.shift,-24,24),stretch:int(x?.stretch,50,180,100),slope:int(x?.slope,-12,12),
  steep:!!x?.steep,upper:arr(2,i=>{
   const b=x?.upper?.[i];
   return {from:int(b?.from,40,18000,i?4850:3700),to:int(b?.to,40,18000,i?5300:3900),
    q:max(b?.q,.3,30,10),level:int(b?.level,0,100,i?16:24)};
  })};
}
function bands(v){
 const e=v.ext;if(!e?.on)return v.bands;
 const shift=f=>max(1000*(f/1000)**(e.stretch/100)*2**(e.shift/12),40,18000,1000);
 return [...v.bands,...e.upper].map((b,i)=>({...b,from:shift(b.from),to:shift(b.to),level:b.level*10**(e.slope*(i-2)/40)}));
}
function design(x={}){
 const out={};
 for(const f of ['F1','F2']){
  const v=x[f]||{};
  out[f]={...(v.ext?{ext:extended(v.ext)}:{}),on:v.on===true,track:int(v.track,0,100),bands:arr(3,i=>{
   const b=v.bands?.[i]||{};
   return {from:int(b.from,40,18000,vowels.A[i]),to:int(b.to,40,18000,vowels.I[i]),
    q:max(b.q,.3,30,[5,7,9][i]),level:int(b.level,0,100,[100,75,48][i])};
  })};
 }
 for(const o of osc){
  const a=x[o]||{};
  out[o]={mode:int(a.mode,0,2),ratio:max(a.ratio,.125,16,2),hz:max(a.hz,1,16000,220),
   dual:a.dual===true,second:int(a.second,1,32,5),phase:int(a.phase,-180,180),nest:int(a.nest,0,100)};
 }
 const d=x.drive||{};
 const split=int(d.split,40,12000,210),triple=d.mode===4||d.stages?.length===3;
 out.drive={on:d.on===true,mode:d.mode===4?4:int(d.mode,0,3),split,
  ...(triple?{upper:int(d.upper,split+20,19000,Math.max(split+20,2900)),solo:int(d.solo,0,3)}:{}),
  mix:int(d.mix,0,100,50),stages:arr(triple?3:2,i=>{
   const b=d.stages?.[i]||{};
   return {...(triple?{wet:int(b.wet,0,100,100)}:{}),type:int(b.type,0,6,i?5:0),amount:max(b.amount,0,100,i?18:24),
    trim:max(b.trim,-36,6,-6),filter:int(b.filter,0,4),freq:int(b.freq,30,18000,i?3500:160),
    q:max(b.q,.3,12,.707)};
  })};
 return out;
}
function centres(v,x,key=1,ceiling=20000){
 return bands(v).map(b=>max(b.from*(b.to/b.from)**x*key,20,ceiling,20));
}
function formants(ctx,nodes,v,n){
 const input=ctx.createGain(),output=ctx.createGain();
 nodes.push(input,output);
 const key=2**((n-60)*v.track/1200),limit=ctx.sampleRate*.475;
 const active=bands(v),sum=Math.max(1,active.reduce((s,b)=>s+b.level,0));
 const targets=[];
 for(const b of active){
  if(!b.level)continue;
  const weight=ctx.createGain();weight.gain.value=b.level/sum;
  const slope=Math.log(b.to/b.from)/Math.log(1000),base=b.from*key;
  let src=input;
  const count=v.ext?.on&&v.ext.steep?2:1;
  for(let j=0;j<count;j++){
   const filter=ctx.createBiquadFilter();filter.type='bandpass';
   src=src.connect(filter);nodes.push(filter);
   targets.push([filter.frequency,'cut',cut=>max(base*(cut/20)**slope,20,limit,20)],
    [filter.Q,'q',q=>max(b.q*q/4,.2,40,1)]);
  }
  src.connect(weight).connect(output);nodes.push(weight);
 }
 return {input,output,signature:JSON.stringify([active,targets.length,key,limit]),
  map:(i,cut,q)=>targets[i][2](targets[i][1]==='cut'?cut:q),
  parameters:(cut,q)=>targets.map(([p,axis,fn])=>[p,fn(axis==='cut'?cut:q),axis])};
}
function driveCount(d){return d?.on?(d.mode===0?2:1):0}
function drivePair(ctx,nodes,d,out,curve){
 const keep=n=>(nodes.push(n),n);
 const gain=value=>{const g=keep(ctx.createGain());g.gain.value=value;return g};
 function stage(src,i){
  const s=d.stages[i];
  const dry=d.mode===4&&s.wet<100?vdPhase.align(ctx,src,vdPhase.frames(ctx.sampleRate,'4x'),nodes):null;
  if(s.filter){
   const filter=keep(ctx.createBiquadFilter());
   filter.type=['','highpass','lowpass','bandpass','notch'][s.filter];
   filter.frequency.value=Math.min(ctx.sampleRate*.475,s.freq);
   filter.Q.value=s.filter<3?20*Math.log10(s.q):s.q;
   src=src.connect(filter);
  }
  const shaper=keep(ctx.createWaveShaper());
  shaper.oversample='4x';
  const shape=curve(s.amount/100,s.type,1);
  // The classic rectifier has fixed strength. Blend its transfer curve
  // with identity here so the new stage has continuously adjustable drive.
  shaper.curve=s.type===4&&s.amount<100?shape.map((v,j)=>{
   const x=2*j/(shape.length-1)-1;
   return x+(v-x)*s.amount*.01;
  }):shape;
  const level=gain(10**(s.trim/20));
  src.connect(shaper);
  if(dry){
   dry.connect(gain(1-s.wet*.01)).connect(level);
   shaper.connect(gain(s.wet*.01)).connect(level);
  }else shaper.connect(level);
  return level;
 }
 // At Q=1/2 the low-pass is L² and the band-pass is 2LH, where
 // L+H=1. Their sum with half band gain gives the original first-order
 // low-pass L. Avoid synchronous IIR tail estimation on the audio path.
 function split(src,hz){
  const frequency=Math.min(ctx.sampleRate*.45,hz);
  const lp=keep(ctx.createBiquadFilter()),bp=keep(ctx.createBiquadFilter());
  lp.type='lowpass';lp.frequency.value=frequency;lp.Q.value=20*Math.log10(.5);
  bp.type='bandpass';bp.frequency.value=frequency;bp.Q.value=.5;
  const low=gain(1),high=gain(1);
  src.connect(lp).connect(low);
  src.connect(bp).connect(gain(.5)).connect(low);
  src.connect(high);low.connect(gain(-1)).connect(high);
  return [low,high];
 }
 const input=gain(1);
 if(d.mode===0)stage(stage(input,0),1).connect(out);
 else if(d.mode===1){
  stage(input,0).connect(gain(1-d.mix*.01)).connect(out);
  stage(input,1).connect(gain(d.mix*.01)).connect(out);
 }else if(d.mode===2){
  split(input,d.split).forEach((src,i)=>stage(src,i).connect(out));
 }else if(d.mode===4){
  // Two cascaded complementary splits. L1 + H1*(L2+H2) = 1.
  const [low,rest]=split(input,d.split);
  [low,...split(rest,d.upper)].forEach((src,i)=>{
   if(!d.solo||d.solo===i+1)stage(src,i).connect(out);
  });
 }else{
  input.channelCountMode='explicit';input.channelCount=2;
  const split=keep(ctx.createChannelSplitter(2)),merge=keep(ctx.createChannelMerger(2));
  input.connect(split);
  const mid=gain(.5),side=gain(.5),neg=gain(-1);
  split.connect(mid,0);split.connect(mid,1);split.connect(side,0);split.connect(neg,1);neg.connect(side);
  const m=stage(mid,0),s=stage(side,1);
  m.connect(merge,0,0);m.connect(merge,0,1);s.connect(merge,0,0);
  s.connect(gain(-1)).connect(merge,0,1);merge.connect(out);
 }
 return input;
}
// Progress follows source position, including reverse sweeps and Freeze.
function evolve(z,pos){
 if(!z?.motion?.on)return z;
 const m=z.motion,u=max(pos,0,100)*.08,i=Math.min(7,Math.floor(u)),t=u-i;
 const x=(m.points[i]+(m.points[i+1]-m.points[i])*t*t*(3-2*t))*.01;
 return {...z,morph:z.morph+(m.morph-z.morph)*x,noise:z.noise+(m.noise-z.noise)*x,
  stretch:z.stretch+(m.stretch-z.stretch)*x,shift:z.shift+(m.shift-z.shift)*x};
}
function clean(x){
 if(!x||typeof x!=='object')return null;
 const y={};
 for(const k of ['STEP','PERF'])if(x[k])y[k]=lane(x[k]);
 if(x.bus)y.bus=VigilioEngine.buses(x.bus);
 if(x.studio)y.studio=VigilioDesign.clean(x.studio);
 if(x.design)y.design=design(x.design);
 if(x.ops)y.ops=operators(x.ops);
 if(x.mseg)for(const key of ['ENV1','ENV2','ENV3','ENV4','OP1','OP2','OP3','OP4','OP5','OP6']){
  const env=readMseg(x.mseg[key]);
  if(env)(y.mseg??={})[key]=env;
 }
 for(const o of osc){
  if(x[o])y[o]=tone(x[o]);
  if(x[o+'zones'])y[o+'zones']=zones(x[o+'zones']);
 }
 return Object.keys(y).length?y:null;
}
function zone(p,o,n,v){
 return zones(p.lab?.[o+'zones']).find(z=>n>=z.low&&n<=z.high&&v>=z.vmin&&v<=z.vmax);
}
function refs(p){return osc.flatMap(o=>zones(p?.lab?.[o+'zones']).map(z=>z.assetId))}
const stepsPerBeat=[.5,1,2,4,8,3];
const memo=new WeakMap(),empty={};
function pattern(p,id){
 const raw=p.lab?.[id]||empty;
 if(typeof raw!=='object')return pattern({},id);
 if(memo.has(raw))return memo.get(raw);
 const data=lane(raw),steps=[],ends=[];let length=0;
 const banks=data.alt===2?[0,1]:[data.alt];
 let h=data.seed;
 for(const b of banks)for(const point of data.steps[b].slice(0,data.count)){
  h=(Math.imul(h,1664525)+1013904223)>>>0;
  steps.push({...point,hit:h/4294967296*100<point.chance});
  length+=point.length;ends.push(length);
 }
 const result={data,steps,ends,length,speed:stepsPerBeat[data.rate]};
 memo.set(raw,result);return result;
}
function stepAt(id,step,u){
 if(!step.hit)return 0;
 if(step.reverse)u=1-u;
 const s=id==='STEP'?0:step.shape;
 const j=Math.min(7,Math.floor(u*8)),m=u*8-j;
 const curve=s===0?1:s===1?u:s===2?1-u:s===3?Math.sin(Math.PI*u):s===4?(u<.5?1:0):
  ((1-m)*step.points[j]+m*step.points[j+1])/100;
 return step.value*.01*curve;
}
function motion(id,p,beats){
 const {data,steps,ends,length,speed}=pattern(p,id);
 const pos=((beats*speed)%length+length)%length;
 let i=0;while(i<ends.length-1&&ends[i]<=pos)i++;
 const step=steps[i],u=Math.max(0,1-(ends[i]-pos)/step.length);
 let val=stepAt(id,step,u);
 const fade=data.smooth*.005;
 if(u<fade)val+=(stepAt(id,steps[(i+steps.length-1)%steps.length],1-1e-5)-val)*(1-u/fade);
 return data.flip?-val:val;
}
function mRate(id,p,bpm){return pattern(p,id).speed*bpm/60}
const cycles=new WeakMap();
function control(c,id,p,t,bpm){
 const a=pattern(p,id);
 let cache=cycles.get(c);if(!cache)cycles.set(c,cache=new Map());
 const key=id+JSON.stringify([a.data.flip,a.data.smooth,a.steps]);
 let buffer=cache.get(key);
 if(!buffer){
  buffer=c.createBuffer(1,Math.min(32768,a.length*256),c.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=motion(id,p,i/samples.length*a.length/a.speed);
  if(cache.size>=24)cache.delete(cache.keys().next().value);
  cache.set(key,buffer);
 }
 const node=c.createBufferSource();node.buffer=buffer;node.loop=true;
 const hz=mRate(id,p,bpm)/a.length;
 node.playbackRate.value=hz*buffer.duration;
 node.start(t,a.data.free?((p._labBeat??t*bpm/60)*a.speed/a.length%1)*buffer.duration:0);
 return node;
}
// Carrier wave tables are built only when a non-zero phase is requested.
const phaseCache=new WeakMap();
function carrier(c,v,f,os,t){
 const src=c.createOscillator();src.frequency.value=f;
 if(!v.phase)src.type=opWaves[v.wave];
 else{
  let waves=phaseCache.get(c);if(!waves)phaseCache.set(c,waves=new Map());
  const harmonics=Math.min(128,Math.max(1,Math.floor(c.sampleRate*.45/f))),key=[v.phase,v.wave,harmonics].join('.');
  let wave=waves.get(key);
  if(!wave){
   const r=new Float32Array(harmonics+1),im=new Float32Array(harmonics+1);
   for(let j=1;j<=harmonics;j++){
    const gain=[j===1?1:0,j%2?Math.sin(j*Math.PI/2)/(j*j):0,(j%2?1:-1)/j,j%2?1/j:0][v.wave];
    r[j]=Math.sin(j*v.phase*Math.PI/180)*gain;im[j]=Math.cos(j*v.phase*Math.PI/180)*gain;
   }
   wave=c.createPeriodicWave(r,im);if(waves.size>=80)waves.delete(waves.keys().next().value);waves.set(key,wave);
  }
  src.setPeriodicWave(wave);
 }
 return src;
}
function runOps(c,p,n,t,bend,dest,os,nodes,phasePair,taps=[]){
 const cfg=operators(p.lab.ops),used=new Set();
 const active=[],incoming=arr(6,()=>[]),pmCount=new Uint8Array(6),ringCount=new Uint8Array(6);
 cfg.links.forEach((link,j)=>{
  if(!link.depth)return;
  active.push(j);incoming[j%6].push(Math.floor(j/6));
  if(link.mode===1)pmCount[j%6]++;
  if(link.mode===2)ringCount[j%6]++;
 });
 const visit=i=>{
  if(used.has(i))return;
  used.add(i);
  for(const j of incoming[i])visit(j);
 };
 cfg.voices.forEach((v,i)=>{if(v.out||taps.includes(i))visit(i)});
 const add=x=>(nodes.push(x),x);
 const gain=value=>{const g=add(c.createGain());g.gain.value=value;return g};
 const out=gain(cfg.gain*.006),ops=[];
 out.connect(dest(cfg.route));
 const input=arr(6,()=>[]);
 for(const i of used){
  const v=cfg.voices[i],f=440*2**((n-69+v.fine/100)/12)*v.ratio;
  const amp=gain(0),ring=ringCount[i]?gain(1):null,pm=pmCount[i]?gain(1):null;
  let src=carrier(c,v,f,os,t);
  if(pm)src=phasePair(c,src,v.phase,pm,t,os,nodes);
  src.frequency.value=f;src.detune.value=bend;if(ring)src.connect(ring).connect(amp);else src.connect(amp);
  const peak=t+Math.max(.0005,v.attack*.001),end=peak+v.decay*.001;
  const env=p.lab.mseg?.['OP'+(i+1)];
  if(env?.on)scheduleMseg(amp.gain,env,t,v.level*.01);
  else{
  amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(v.level*.01,peak);
  amp.gain.linearRampToValueAtTime(v.level*v.sustain*.0001,end);
  }
  if(v.out)amp.connect(gain(v.out*.01)).connect(out);
  ops[i]={v,f,amp,ring,pm,src,peak,end,env};src.start(t);os.push(src);
 }
 // Route only true cycles through a damped, bounded delay. Forward paths stay direct.
 function path(start,to,seen=new Set()){
  if(start===to)return true;
  if(seen.has(start))return false;
  seen.add(start);return input[start].some(prev=>path(prev,to,seen));
 }
 for(const j of active){
  const m=cfg.links[j];
  const i=Math.floor(j/6),k=j%6,a=ops[i],b=ops[k];
  if(!m.depth||!a||!b)continue;
  let from=a.amp;
  if(path(i,k)){
   const d=add(c.createDelay(.02)),lp=add(c.createBiquadFilter());
   d.delayTime.value=(c.renderQuantumSize||128)/c.sampleRate;
   lp.frequency.value=Math.min(7500,c.sampleRate*.4);lp.Q.value=-6;
   from=from.connect(d).connect(lp).connect(gain(.62));
  }else input[k].push(i);
  const depth=m.depth*.01;
  if(m.mode===0)from.connect(gain(depth*b.f*2)).connect(b.src.frequency);
  else if(m.mode===1)from.connect(gain(depth)).connect(b.pm);
  else{
   const amount=Math.abs(depth);
   b.ring.gain.value*=1-amount;
   from.connect(gain(depth/ringCount[k])).connect(b.ring.gain);
  }
 }
 return {ops,release(at){
  ops.forEach(({v,amp,peak,end,env})=>{
   if(env?.on)return releaseMseg(amp.gain,env,t,at,v.level*.01,v.release*.001);
   const a=v.level*.01,s=v.sustain*.01;
   const level=at<=peak?a*max((at-t)/(peak-t),0,1):a*(1-(1-s)*max((at-peak)/(end-peak),0,1));
   amp.gain.cancelScheduledValues(at);amp.gain.linearRampToValueAtTime(level,at);
   amp.gain.linearRampToValueAtTime(0,at+v.release*.001);
  });
 }};
}
function secondary(type,amount,phase,x){
 const a=amount*.01,w=phase-Math.floor(phase);
 if(!a)return x;
 if(type===1)return x*(1-a)+a*Math.sin(x*Math.PI);
 if(type===2)return x*(1-a)+a*(2*Math.abs(x)-1);
 if(type===3)return 2/Math.PI*Math.asin(Math.sin(x*Math.PI*.5*(1+a*4)));
 if(type===4)return x*(1-a)+Math.tanh((x+.3)*3)*a;
 if(type===5)return x*(1-a+a*Math.sin(4*Math.PI*w));
 return x;
}
function partials(R,I,limit,raw,levels,phases,pos=0){
 const z=evolve(tone(raw),pos);
 // Drawn amplitudes are the additive source. Spectral mode morphs from the analysed frame.
 const size=Math.max(32,levels?.length-1||0);
 const src=new Float32Array(size+1);
 for(let j=1;j<=size;j++){
  const manual=(z.gain[j-1]||0)*.01;
  if(!levels)src[j]=manual;
  else{
   const x=levels[j]||0,bed=Math.min(x,((levels[j-1]||0)+(levels[j+1]||0))*.5);
   const sel=z.noise>0?x-(x-bed)*z.noise*.01:x+bed*z.noise*.01;
   src[j]=sel+(manual-sel)*z.morph*.01;
  }
 }
 let energy=0;
 R.fill(0);I.fill(0);
 for(let j=1;j<=size;j++){
  const pos=1+(j-1)*z.stretch*.01+z.shift;
  if(pos<1||pos>limit||pos>z.filter)continue;
  let a=0,weight=0;
  for(let l=Math.max(1,j-z.blur);l<=Math.min(size,j+z.blur);l++){
   const w=z.blur+1-Math.abs(j-l);a+=w*src[l];weight+=w;
  }
  a/=weight;
  const phase=(z.phase[j-1]||0)*Math.PI/180+(levels?Math.PI/2-(phases?.[j]??j*2.399963229728653):0);
  for(let k=Math.floor(pos);k<=Math.min(limit,z.filter,Math.ceil(pos));k++){
   const y=a*(1-Math.abs(k-pos));
   R[k]+=y*Math.sin(phase);I[k]+=y*Math.cos(phase);energy+=y*y;
  }
 }
 const trim=1/Math.max(1,Math.sqrt(energy)*1.15);
 for(let j=1;j<=limit;j++){R[j]*=trim;I[j]*=trim;}
}

let active;
function close(){active?.dispose();active=null}
function open(bridge,tab='STEP',o='A',pane=0,envId){
 close();
 const el=(tag,text,cls)=>{const d=document.createElement(tag);if(cls)d.className=cls;if(text!=null)d.textContent=text;return d};
 const box=el('section',null,'vlab'),header=el('div',null,'vl-top'),body=el('div',null,'vl-body'),status=el('div','Los cambios se aplican a la siguiente nota.','vl-status');
 box.setAttribute('role','dialog');box.setAttribute('aria-label','Synth Lab');
 box.setAttribute('popover','manual');
 const style=el('style',`
 .vlab{color:var(--vd-text,#e2e8f0);background:var(--vd-bg,#10151e);border:1px solid var(--vd-border,#354658);font:12px/1.4 system-ui;padding:0;border-radius:12px;position:fixed;inset:10vh auto auto max(6px,calc(50vw - 310px));margin:0;width:min(620px,96vw);max-height:84dvh;overflow:auto;box-shadow:0 18px 64px #0009;z-index:99999}
 .vlab *{box-sizing:border-box}.vlab .vl-top,.vlab .vl-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
 .vlab .vl-top{position:sticky;top:0;background:var(--vd-panel,#171d26);padding:9px 10px;z-index:2;border-bottom:1px solid #79889944}
 .vlab .vl-top strong{flex:1;min-width:76px;cursor:move;touch-action:none;color:var(--vd-hl,#24c8ff)}
 .vlab .vl-row{margin:8px 0}.vlab .vl-body{padding:4px 12px 12px}
 .vlab .vl-status{padding:7px 12px;background:#6492b81c;font-size:11px}
 .vlab :is(button,input,select){font:inherit;color:inherit;min-height:29px;border-radius:5px;border:1px solid #748ba266;background:#7c94b216;padding:4px 7px;max-width:100%;margin:0}
 .vlab button{cursor:pointer}.vlab button:is([aria-pressed=true],:hover){color:#061521;background:#60d6ff}
 .vlab option{background:var(--vd-bg,#10151e)}.vlab label{display:grid;font-size:11px;gap:3px;flex:1;min-width:71px}
 .vlab input{width:100%;min-width:0}.vlab label select{width:100%}
 .vlab .vl-grid{display:grid;gap:3px}.vlab .vl-grid button{font-size:11px;padding:2px 0}
 .vlab button.vl-hit{border-color:#32c7ae;background-color:#18a28d30}.vlab p{margin:8px 0;font-size:12px}
 .vlab canvas{display:block;width:100%;height:136px;border-radius:6px;background:#0b1621;touch-action:none;cursor:crosshair}
 .vlab button:focus-visible{outline:2px solid #eca447}.vlab .vl-zone{max-width:200px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .vlab .vl-bases{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
 .vlab .vl-bases button{min-height:44px}
 .vlab .vl-stage,.vlab .vl-tools{padding:4px 10px;border:1px solid #7aafda44;background:#508ecc0c;border-radius:8px;margin:7px 0}
 .vlab .vl-stage strong{color:var(--vd-hl,#ffb649);min-width:60px}
 .vlab .vl-formants{background:repeating-linear-gradient(90deg,#8695ac30 0 1px,transparent 1px 10%),#0c1722;padding:5px 9px;border-radius:6px}
 .vlab .vl-formants div{position:relative;height:14px;color:#5ad3ff}
 .vlab .vl-formants div:nth-child(2){color:#ffb45b}.vlab .vl-formants div:last-child{color:#76e2b8}
 .vlab .vl-formants span,.vlab .vl-formants b{position:absolute;background:currentColor;top:5px;height:4px;opacity:.44}
 .vlab .vl-formants b{height:10px;width:10px;border-radius:50%;margin-left:-5px;top:2px;opacity:1}
 @media(max-width:460px){.vlab .vl-grid button{font-size:10px}.vlab .vl-body{padding:4px 7px}.vlab .vl-row{gap:4px}}
 `);
 let step=0,bank=0,link=6,op=0,h=0,zi=0,phase=false,dst='F1cut',depth=43,drag=null;
 const button=(name,fn,on,tip)=>{
  const b=el('button',name);b.type='button';b.onclick=fn;
  if(on!=null)b.setAttribute('aria-pressed',String(on));if(tip)b.title=tip;return b;
 };
 const field=(row,name,val,lo,hi,apply,inc=1)=>{
  const l=el('label',name),i=el('input');i.type='number';i.step=inc;i.min=lo;i.max=hi;i.value=val;
  i.onchange=()=>{apply(max(i.valueAsNumber,lo,hi,val));i.value=max(i.valueAsNumber,lo,hi,val)};
  l.append(i);row.append(l);return i;
 };
 const select=(row,name,val,items,fn)=>{
  const l=el('label',name),s=el('select');s.setAttribute('aria-label',name);
  items.forEach((a,i)=>s.add(new Option(a,i,false,i===val)));
  s.onchange=()=>fn(s.selectedIndex);l.append(s);row.append(l);return s;
 };
 const row=(...items)=>{const r=el('div',null,'vl-row');r.append(...items);body.append(r);return r};
 const info=t=>body.append(el('p',t));
 const title=el('strong','⠿ Synth Lab');
 title.onpointerdown=e=>{const r=box.getBoundingClientRect();drag=[e.clientX-r.x,e.clientY-r.y];title.setPointerCapture(e.pointerId)};
 title.onpointermove=e=>{if(drag){box.style.left=max(e.clientX-drag[0],0,innerWidth-box.offsetWidth)+'px';box.style.top=max(e.clientY-drag[1],0,innerHeight-box.offsetHeight)+'px'}};
 title.onlostpointercapture=()=>drag=null;
 const play=button('▷ Probar',async()=>{
  try{await bridge.play();status.textContent='C3 · Escucha aislada del preset, antes del mixer.'}
  catch(e){status.textContent=e.message}
 });
 header.append(title,play,button('Detener',bridge.stop),button('Deshacer',()=>{bridge.undo();draw()}),button('Cerrar',close));
 status.setAttribute('role','status');box.append(style,header,body,status);
 box.onkeydown=e=>{if(e.key==='Escape')close();e.stopPropagation()};
 document.body.append(box);box.showPopover?.();
 active={dispose(){bridge.stop();box.remove()}};
 function graph(n,paint,change){
  const cv=el('canvas');cv.width=1200;cv.height=272;const ctx=cv.getContext('2d');
  const plot=()=>{ctx.clearRect(0,0,1200,272);paint(ctx,1200/n)};
  const move=e=>{
   const r=cv.getBoundingClientRect(),i=max(Math.floor((e.clientX-r.left)*n/r.width),0,n-1);
   change(i,max((e.clientY-r.top)/r.height,0,1));plot();
  };
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);move(e)};
  cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))move(e)};
  cv.onpointerup=()=>save();cv.onpointercancel=draw;
  body.append(cv);plot();
 }
 const local={page:0,env:envId};
 let state,filter="F1",example=0;
 function save(fields={},route){
  bridge.commit(state,fields,route);draw();
  status.textContent=route?'Ruta activa · '+route.join(' → '):'Aplicado · toca otra nota o pulsa Probar.';
 }
 function draw(){
  const p=bridge.get();state=clean(p.lab)||{};
  const focused=box.querySelector('label:focus-within')?.firstChild?.textContent;
  body.replaceChildren();
  const tabs={STEP:'Stepper',PERF:'Performer',ops:'Operadores',mseg:'MSEG',tone:'Parciales',multi:'Multi',design:'Timbre',studio:'Diseño'};
  row(...Object.entries(tabs).map(([id,t])=>button(t,()=>{tab=id;draw()},tab===id)));
  const fields=(r,x,defs)=>{for(const [k,name,lo,hi,inc] of defs)field(r,name,x[k],lo,hi,v=>{x[k]=v;save()},inc)};
  const choose=(r,x,k,name,items)=>select(r,name,x[k],items,i=>{x[k]=i;save()});
  const toggle=(x,k,t)=>button(t,()=>{x[k]=!x[k];save()},x[k]);
  if(tab==='studio')VigilioDesign.panel({o,state,p,save,draw,bridge,body,row,button,el,info,field,fields,choose,toggle,select,graph,local,status,setOsc:k=>{o=k;draw()}});
  if(tab==='design'){
   const d=state.design??=design();
   const bar=row(...['Formantes','FM','Distorsión','Bases'].map((name,i)=>button(name,()=>{pane=i;draw()},pane===i)));
   bar.classList.add('vl-tools');
   if(pane<2)bar.append(...osc.map(id=>button('OSC '+id,()=>{o=id;draw()},o===id)));
   if(pane===3){
    const t=starts[example];
    const cards=row();cards.classList.add('vl-bases');
    starts.forEach((s,i)=>cards.append(button(s.name,()=>{example=i;draw()},i===example)));
    const preview=el('section',null,'vl-stage');body.append(preview);
    preview.append(el('strong',(t.engine===6?'FM':'PM')+' HD   ·   ×'+t.r+' / ×'+t.s+'   ·   '+t.src+'   ·   '+['Serie','Paralelo','Graves / Agudos','Centro / Lados'][t.mode]));
    preview.append(el('p',t.text));
    info('Aplicar cambia OSC A, Distortion, la ruta indicada y la calidad HD.'+(t.vowels?' También configura F1.':'')+' Conserva los demás osciladores y las otras rutas. Deshacer recupera el estado anterior.');
    row(button('Aplicar en A',()=>{
     if(t.src==='STEP')state.STEP??=lane();
     o='A';filter='F1';
     save(...startingPoint(t,d));
    }));
   }else if(pane===0){
    const v=d[filter],key=filter+'cut',id=Number(filter[1]),active=v.on&&p[filter+'on']&&p[filter+'type']===4;
    const r=row(...['F1','F2'].map(f=>button(f,()=>{filter=f;draw()},filter===f)));
    r.append(button('Ruta '+o+' → '+filter,()=>{
     v.on=true;save({[o+'on']:1,[o+'route']:id,[filter+'on']:1,[filter+'type']:4,[filter+'mix']:100});
    },!!active&&p[o+'route']===id&&!!p[o+'on']),toggle(v,'on','Banco editable'));
    field(r,'Recorrido %',p[key],0,100,x=>save({[key]:x}));
    fields(r,v,[['track','Teclado %',0,100]]);
    const ext=v.ext??=extended();
    const advanced=row(toggle(ext,'on','5 bandas'));
    if(ext.on){
     advanced.append(toggle(ext,'steep','Doble pendiente'));
     fields(advanced,ext,[['shift','Desplazar st',-24,24,.1],['stretch','Escala %',50,180],['slope','Inclinación dB',-12,12]]);
    }
    const chart=el('div',null,'vl-formants');body.append(chart);
    const hz=centres(v,p[key]*.01);
    const left=f=>100*Math.log(f/40)/Math.log(18000/40);
    for(const [i,b] of bands(v).entries()){
     const line=el('div'),track=el('span'),dot=el('b');
     track.style.left=left(Math.min(b.from,b.to))+'%';track.style.width=Math.abs(left(b.to)-left(b.from))+'%';
     dot.style.left=left(hz[i])+'%';dot.title='Banda '+(i+1)+' · '+Math.round(hz[i])+' Hz';
     line.append(track,dot);chart.append(line);
    }
    for(const [k,name] of [['from','Inicio'],['to','Final']]){
     row(el('strong',name),...Object.entries(vowels).map(([name,set])=>button(name,()=>{
      v.bands.forEach((b,i)=>b[k]=set[i]);save();
     },set.every((hz,i)=>v.bands[i][k]===hz))));
    }
    (ext.on?[...v.bands,...ext.upper]:v.bands).forEach((b,i)=>fields(row(el('strong','B'+(i+1))),b,[
     ['from','Inicio '+(i+1)+' · Hz',40,18000],['to','Final '+(i+1)+' · Hz',40,18000],
     ['q','Q '+(i+1),.3,30,.1],['level','Peso '+(i+1)+' %',0,100]]));
    const routes=row(el('strong','Modular '+filter+' Cut'));
    for(const src of ['LFO','ENV2','M1','STEP']){
     const found=bridge.routes().find(r=>(r[0]===src||src==='LFO'&&r[0]==='LFO1')&&r[1]===key);
     routes.append(button(src,()=>{
      if(src==='STEP')state.STEP??=lane();
      save({},[found?.[0]||src,key,found?.[2]??40]);
     },!!found&&!found[4],'Activa esta ruta. Ajusta la profundidad en la matriz.'));
    }
    info((active?'Centros en C4 · '+hz.map(Math.round).join(' / ')+' Hz. ':'Activa la ruta para escuchar el banco. ')+
     'Cut mueve las bandas y Res ajusta su Q. Los pesos se normalizan juntos. Apaga Banco editable para usar el formante clásico.');
    if(!bands(v).some(b=>b.level))info('Sin salida del banco. Sube el peso de una banda.');
   }else if(pane===1){
    const a=d[o],r=row(),amount=o+'amount';
    choose(r,a,'mode','Modulador',['Clásico ×2','Relación de frecuencias','Frecuencia fija']);
    if(a.mode===1)fields(r,a,[['ratio','Relación ×',.125,16,.001]]);
    if(a.mode===2)fields(r,a,[['hz','Frecuencia Hz',1,16000,.1]]);
    field(r,'Cantidad %',p[amount],0,100,v=>save({[amount]:v}));
    if(a.mode===1)row(...[.25,.5,1,1.414,1.5,2,3,4,8].map(x=>button('×'+x,()=>{a.ratio=x;save()},a.ratio===x)));
    row(button('Activar FM en '+o,()=>save({[o+'on']:1,[o+'mode']:0,[o+'warp']:2,[amount]:p[amount]||30}),
     !!p[o+'on']&&p[o+'mode']===0&&p[o+'warp']===2));
    info('Activa Wavetable con Warp FM. Relación sigue la afinación central, el deslizamiento y la rueda de tono. Fija mantiene los Hz al cambiar de tecla. Modula Amount en la matriz para variar la profundidad.');
    const hd=row(toggle(a,'dual','Doble HD'));
    for(const i of [6,7])hd.append(button(i===6?'Activar FM HD':'Activar PM HD',()=>{
     a.dual=true;save({[o+'mode']:i,[o+'on']:1,[o+'warp']:0,[amount]:p[amount]||38,[o+'pos']:p[o+'pos']||25,oscQuality:1});
    },p[o+'mode']===i&&!!p[o+'on']));
    field(hd,'Relación 1',p[o+'ratioHD']||2,1,16,x=>save({[o+'ratioHD']:Math.round(x)}));
    fields(hd,a,[['second','Relación 2',1,32]]);
    const color=row();fields(color,a,[['phase','Fase 2 °',-180,180],['nest','Cascada PM %',0,100]]);
    field(color,'WT Pos %',p[o+'pos']||0,0,100,x=>save({[o+'pos']:x}));
    info('Doble HD usa dos moduladores armónicos. WT Pos mezcla sus aportes. En PM, Cascada hace que el segundo module la fase del primero. En FM se integran por separado. Desactiva Doble HD para recuperar la relación clásica.');
    info('Los modos HD limitan los armónicos antes de reproducir. La FM en vivo puede producir aliasing en registros agudos.');
   }else{
    const a=d.drive,enabled=bridge.hasDist?.()&&p.fxDistOn&&p.dist>.1&&p.distMix>0;
    const r=row(toggle(a,'on','Etapas extra'));
    choose(r,a,'mode','Conexión',['Serie','Paralelo','Graves / Agudos','Centro / Lados','Tres bandas']);
    if(a.mode===1)fields(r,a,[['mix','Balance B %',0,100]]);
    if(a.mode===2)fields(r,a,[['split','Cruce Hz',40,12000]]);
    if(a.mode===4){
     fields(r,a,[['split','Cruce bajo Hz',40,12000],['upper','Cruce alto Hz',a.split+20,19000]]);
     choose(row(),a,'solo','Escuchar',['Todas','Graves','Medios','Agudos']);
    }
    for(const [i,s] of a.stages.slice(0,a.mode===4?3:2).entries()){
     const section=el('section',null,'vl-stage');body.append(section);
     const r=row(el('strong',[['A','B'],['A','B'],['Graves','Agudos'],['Centro','Lados'],['Graves','Medios','Agudos']][a.mode][i]));
     if(a.mode===4)fields(r,s,[['wet','Mezcla '+('ABC'[i])+' %',0,100]]);
     choose(r,s,'type','Curva '+'ABC'[i],['Suave','Asimétrica','Compresión','Recorte','Rectificar','Seno','Escalones']);
     fields(r,s,[['amount','Drive '+'ABC'[i]+' %',0,100,.5],['trim','Salida '+'ABC'[i]+' dB',-36,6,.5]]);
     const f=row();choose(f,s,'filter','Prefiltro '+'ABC'[i],['Libre','Pasaaltos','Pasabajos','Pasabanda','Rechazo']);
     if(s.filter)fields(f,s,[['freq','Corte '+'ABC'[i]+' Hz',30,18000],['q','Q '+'ABC'[i],.3,12,.01]]);
     section.append(r,f);
    }
    row(button('Activar cadena · 4× + compensación',()=>{
     a.on=true;save({fxDistOn:1,oscQuality:1,phaseAlign:1,dist:p.dist>.1?p.dist:12,distMix:p.distMix||100});
    },!!(enabled&&a.on&&p.phaseAlign&&p.oscQuality)));
    info((enabled&&a.on?'En uso. ':'Inactiva. ')+
     'Etapas 4× después de Distortion. El Mix del efecto controla toda la rama. En Graves / Agudos el cruce es complementario. Baja la salida antes de subir Drive.');
   }
  }
  if(rhythmic(tab)){
   const a=state[tab]??=lane(),steps=a.steps[bank];
   step=Math.min(step,a.count-1);
   info(tab==='STEP'?'Dibuja niveles por paso. Asigna una perilla para escuchar el patrón.':'Dibuja la intensidad y elige la curva de cada paso. El largo se mide en divisiones.');
   const settings=row();fields(settings,a,[['count','Pasos',1,32],['smooth','Suavizar %',0,100],['seed','Semilla',1,99999]]);
   choose(settings,a,'rate','División',['1/2','1/4','1/8','1/16','1/32','1/8 T']);
   choose(settings,a,'alt','Tocar',['A','B','A + B']);
   row('Editar',...['A','B'].map((t,i)=>button(t,()=>{bank=i;draw()},i===bank)),
    button('Copiar a '+(bank?'A':'B'),()=>{a.steps[1-bank]=structuredClone(steps);save()}),
    toggle(a,'free',a.free?'Sync global':'Reiniciar por nota'),toggle(a,'flip','Invertir'),
    button('Variar',()=>{a.seed=a.seed%99999+1;let seed=a.seed;for(const s of steps){seed=(Math.imul(seed,1664525)+1013904223)>>>0;s.value=seed%181-90;s.shape=(seed>>>10)%5}save()}));
   graph(a.count,(c,w)=>{
    c.fillStyle='#657080';c.fillRect(0,135,1200,2);
    for(let i=0;i<a.count;i++){
     c.fillStyle=i===step?'#ffb457':'#45d1bb';
     const s=steps[i];
     for(let j=0;j<32;j++)c.fillRect(w*(i+j/32),136,(w-3)/32+1,-124*stepAt(tab,{...s,hit:true},j/32));
     c.fillStyle='#a9ccdc';c.font='18px system-ui';c.fillText(i+1,w*i+4,263);
    }
   },(i,y)=>{step=i;steps[i].value=int((.5-y)*220,-100,100)});
   const s=steps[step],r=row();field(r,'Paso',step+1,1,a.count,i=>{step=Math.round(i)-1;draw()});
   fields(r,s,[['value','Nivel',-100,100],['length','Largo',1,8],['chance','Prob. %',0,100]]);
   if(tab==='PERF'){
    choose(r,s,'shape','Forma',shapes);r.append(toggle(s,'reverse','Reversa'));
    if(s.shape===5)graph(9,(c,w)=>s.points.forEach((v,i)=>{c.fillStyle='#bf9aff';c.fillRect(i*w,272,w-4,-v*2.72)}),(i,y)=>s.points[i]=Math.round(100*(1-y)));
   }
   const r2=row();select(r2,'Destino',bridge.dest.indexOf(dst),bridge.dest,i=>dst=bridge.dest[i]);
   field(r2,'Cantidad %',depth,-100,100,v=>depth=v);
   r2.append(button('Asignar → Matrix',()=>save({},[tab,dst,depth])));
   info('La semilla fija los pasos que suenan en cada vuelta. Cambia la semilla para probar otra combinación.');
   const routes=bridge.routes().filter(r=>r[0]===tab);
   if(routes.length)info(routes.map(r=>r[1]+' '+r[2]+'%'+(r[4]?' (bypass)':'')).join('  ·  '));
  }
  if(tab==='mseg'){
   const id=local.env||'ENV1',operator=id.startsWith('OP');
   const groups=state.mseg??={};
   const env=groups[id]??={on:false,points:[[0,0,0],[45,1,-.25],[240,.5,.25],[460,.75,0]],tail:0};
   const pts=env.points;
   row(...[...arr(4,i=>'ENV'+(i+1)),...arr(6,i=>'OP'+(i+1))].map(name=>button(name,()=>{local.env=name;local.pt=1;draw()},name===id)));
   const selected=local.pt= Math.min(local.pt??1,pts.length-1);
   const end=pts.at(-1)[0],span=Math.min(16000,Math.max(100,Math.ceil(end*1.18)));
   const setPreset=points=>{groups[id]={on:true,points,tail:-.25};local.pt=1;save()};
   row(toggle(env,'on',env.on?'MSEG activo':'Usar MSEG'),
    button('Pulso',()=>setPreset([[0,0,0],[5,1,-.35],[150,.12,-.5],[230,.74,.6],[440,.2,-.5]])),
    button('Arco',()=>setPreset([[0,0,0],[480,.8,.4],[900,.45,-.3],[1600,1,.35]])),
    button('Escalones',()=>setPreset([[0,0,0],[5,1,0],[120,1,0],[125,.35,0],[240,.35,0],[245,.7,0]])));
   info(id+' · '+(operator?'Sustituye el ADS del operador activo. ENV 1 limita la cola.':id==='ENV1'?'Controla la amplitud de la voz. Release conserva su duración.':'Asigna esta fuente en MATRIX. Se sostiene el último valor.')+' El primer punto parte de cero. Arrastra para editar. Toca un espacio libre para añadir.');
   const cv=el('canvas');cv.width=1200;cv.height=340;cv.style.height='170px';cv.setAttribute('aria-label','Envolvente multipunto de '+id);body.append(cv);
   const ctx=cv.getContext('2d'),X=t=>24+t*1152/span,Y=v=>299-270*v;
   function paint(){
    ctx.clearRect(0,0,1200,340);
    ctx.fillStyle='#27394a';
    for(let i=0;i<=8;i++)ctx.fillRect(X(i*span/8),22,2,280);
    for(let i=0;i<=4;i++)ctx.fillRect(24,Y(i/4),1152,2);
    ctx.beginPath();ctx.moveTo(X(0),Y(0));
    for(let i=1;i<pts.length;i++){
     const [a,v]=pts[i-1],[b,y,k]=pts[i];
     for(let j=1;j<=48;j++)ctx.lineTo(X(a+(b-a)*j/48),Y(v+(y-v)*bend(j/48,k)));
    }
    ctx.lineTo(X(span),Y(pts.at(-1)[1]));ctx.strokeStyle=env.on?'#47e2bd':'#91a5bd';ctx.lineWidth=5;ctx.stroke();
    pts.forEach(([ms,v],i)=>{ctx.fillStyle=local.pt===i?'#ffb454':'#def0fa';ctx.beginPath();ctx.arc(X(ms),Y(v),i===local.pt?12:8,0,Math.PI*2);ctx.fill()});
    ctx.font='22px monospace';ctx.fillStyle='#c9e5fe';ctx.fillText('0',20,331);ctx.fillText(span+' ms',1040,331);
   }
   paint();
   let dirty=false;
   function pointer(e,down){
    const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1200,y=(e.clientY-r.top)/r.height*340;
    const t=int((x-24)/1152*span,1,16000),level=int((299-y)/2.7,0,100)/100;
    if(down){
     cv.setPointerCapture(e.pointerId);
     let best=16,hit=-1;
     pts.forEach(([s,v],i)=>{const d=Math.hypot((X(s)-x)*r.width/1200,(Y(v)-y)*r.height/340);if(d<best){best=d;hit=i}});
     if(hit>=0){local.pt=hit;paint();return}
     if(pts.length===32||pts.some(p=>p[0]===t)){local.pt=0;return}
     pts.push([t,level,0]);pts.sort((a,b)=>a[0]-b[0]);local.pt=pts.findIndex(p=>p[0]===t);
    }
    const i=local.pt;if(!i)return;
    pts[i][0]=max(t,pts[i-1][0]+1,(pts[i+1]?.[0]??16001)-1);pts[i][1]=level;
    dirty=true;env.on=true;paint()
   }
   cv.onpointerdown=e=>pointer(e,true);
   cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))pointer(e,false)};
   cv.onpointercancel=draw;cv.onpointerup=()=>dirty?save():draw();
   const point=pts[selected],r=row();
   select(r,'Punto',selected,pts.map(([t])=>t+' ms'),i=>{local.pt=i;draw()});
   const adjust=(i,v)=>{point[i]=v;env.on=true;save()};
   if(selected){
    field(r,'Tiempo ms',point[0],pts[selected-1][0]+1,(pts[selected+1]?.[0]??16001)-1,v=>adjust(0,Math.round(v)));
    field(r,'Nivel %',point[1]*100,0,100,v=>adjust(1,v/100));
    field(r,'Curva ±',point[2],-1,1,v=>adjust(2,v),.05)
   }
   const gap=pts.findIndex(([t],i)=>i&&t-pts[i-1][0]>1);
   const plus=button('Añadir punto',()=>{
    const i=end<16000?pts.length:gap;
    const t=i===pts.length?Math.min(16000,end+100):Math.floor((pts[i-1][0]+pts[i][0])/2);
    pts.splice(i,0,[t,msegAt(env,t/1000),0]);local.pt=i;env.on=true;save()
   });plus.disabled=pts.length>=32||end===16000&&gap<0;
   const remove=button('Eliminar punto',()=>{pts.splice(selected,1);local.pt--;save()});remove.disabled=!selected||pts.length===2;
   const edit=row(plus,remove);
   if(operator||id==='ENV1')field(edit,'Curva Release',env.tail,-1,1,v=>{env.tail=v;save()},.05);
   info('Curva negativa acelera el inicio del tramo. Cero da una recta. Positiva retrasa el cambio. El interruptor recupera el ADSR conservando el dibujo.');
  }
  if(tab==='ops'){
   const x=state.ops??=operators(),v=x.voices[op],m=x.links[link];
   const top=row(toggle(x,'on',x.on?'Motor ON':'Motor OFF'));
   fields(top,x,[['gain','Mezcla %',0,100]]);choose(top,x,'route','Salida',['Directa','Filtro 1','Filtro 2']);
   info('Fila = origen · columna = destino. FM mueve frecuencia, PM mueve fase de una senoide y RM multiplica amplitud. Los ciclos llevan retardo y filtro.');
   const modes=['FM','PM','RM'],grid=el('div',null,'vl-grid');grid.style.gridTemplateColumns='repeat(7,minmax(0,1fr))';body.append(grid);
   grid.append(el('span','↓ →'),...arr(6,i=>el('b','Op '+(i+1))));
   for(let i=0;i<6;i++){
    grid.append(button('Op '+(i+1),()=>{op=i;draw()},op===i));
    for(let j=0;j<6;j++){
     const k=6*i+j,a=x.links[k],b=button(a.depth?modes[a.mode]+' '+a.depth:i===j?'↻':'·',()=>{link=k;op=i;draw()},k===link,'Op '+(i+1)+' → '+(j+1));
     b.setAttribute('aria-label',b.title+' · '+modes[a.mode]+' '+a.depth+' %');
     if(a.depth&&k!==link)b.className='vl-hit';
     if(a.depth)b.style.boxShadow='inset 0 -'+(2+Math.abs(a.depth)*.05)+'px '+['#32c7ae','#a490ff','#ffa34a'][a.mode];
     grid.append(b);
    }
   }
   const r=row(el('b','Op '+(1+Math.floor(link/6))+' → '+(link%6+1)));
   choose(r,m,'mode','Modo',modes);fields(r,m,[['depth','Cantidad ±%',-100,100]]);
   r.append(button('Quitar ruta',()=>{m.depth=0;save()}),button('Envolvente Op '+(op+1),()=>{local.env='OP'+(op+1);local.pt=1;tab='mseg';draw()}));
   const connected=new Set(x.voices.flatMap((v,i)=>v.out?[i]:[]));
   connected.forEach(i=>x.links.forEach((a,k)=>{if(k%6===i&&a.depth)connected.add(Math.floor(k/6))}));
   info(!x.on?'Activa el motor para escuchar los operadores.':!connected.has(link%6)?'El destino no llega a la salida directa. Revisa su nivel de salida o la conexión en Modular.':'Rutas activas · '+x.links.filter(a=>a.depth).length+' · Operadores hacia la salida directa · '+[...connected].map(i=>i+1).join(', '));
   const voice=row(el('b','Op '+(op+1)));
   if(x.links.some((l,i)=>i%6===op&&l.mode===1&&l.depth))voice.append('Seno PM');
   else choose(voice,v,'wave','Forma',['Seno','Triángulo','Sierra','Pulso']);
   fields(voice,v,[['ratio','Ratio',.0625,32,.0625],['fine','Cents',-100,100],['phase','Fase °',0,360],['level','Nivel %',0,100],['out','Salida %',0,100]]);
   fields(row(),v,[['attack','Ataque ms',0,3000],['decay','Caída ms',1,5000],['sustain','Sostén %',0,100],['release','Cola ms',5,5000]]);
   info('La salida de cada operador se suma a los OSC. Con salida 0 todavía puede modular. ENV 1 limita la duración final.');
   row('Plantillas',...['Neuro FM','Campana PM','Metal RM'].map((name,i)=>button(name,()=>{
    const y=state.ops=operators({on:true});y.links[6]={mode:i,depth:[55,75,85][i]};y.voices[1].ratio=[1.5,3.5,2.125][i];
    y.voices[1].decay=[440,860,90][i];y.voices[1].sustain=[20,5,70][i];
    link=6;op=1;save();
   })));
  }
  if(tab==='tone'||tab==='multi'){
   row(...osc.map(s=>button('OSC '+s,()=>{o=s;zi=0;draw()},s===o)),bridge.modes[p[o+'mode']]+(p[o+'on']?' · ON':' · OFF'));
  }
  if(tab==='tone'){
   const mode=p[o+'mode'];
   const fresh=!state[o];
   const a=state[o]??=tone(mode===3?{filter:256,sourcePhase:true}:{});
   row(...[4,3,0].map(i=>button(bridge.modes[i],()=>{
    // Don't carry the untouched WT editor's 128-partial default into HQ.
    if(fresh&&i===3)state[o]=tone({filter:256,sourcePhase:true});
    save({[o+'mode']:i,[o+'on']:1,...(i===3?{[o+'spectralSource']:1}:{})});
   },mode===i&&!!p[o+'on'])));
   if(mode===0){
    info('Warp 2 procesa la forma resultante de Warp 1 antes de construir la tabla de armónicos.');
    const r=row();choose(r,a,'warp','Warp 2',['Off','Seno','Rectificar','Fold','Asimetría','Anillo ×2']);fields(r,a,[['amount','Cantidad %',0,100]]);
   }else if(mode===4||mode===3){
    const u=a.free??=VigilioEngine.free();
    const model=row(button(mode===3?'Seguimiento temporal':'Frecuencia libre',()=>{
     u.on=!u.on;
     if(u.on&&mode===3){a.filter=256;save({[o+'spectralSource']:1,[o+'spectralFreeze']:0})}else save();
    },u.on));
    if(u.on){
     choose(model,u,'shape','Prism',['Progresivo','Par / impar','Disperso']);
     field(model,'Prism ±',u.prism,-100,100,v=>{u.prism=v;save()},.1);
     model.append(button('Restablecer afinación',()=>{u.cents.fill(0);u.prism=0;u.hz=u.endHz=0;a.shift=0;a.stretch=100;save()}));
     const r=row();
     if(mode===3)field(r,'Parcial',h+1,1,32,v=>{h=Math.round(v)-1;draw()});
     field(r,'Desvío ct',u.cents[h],-1200,1200,v=>{u.cents[h]=v;save()},.1);
     r.append(el('strong','× '+VigilioEngine.position(h+1,a).toFixed(4)));
     info('Prism desplaza las frecuencias. Los desvíos en cents se aplican sobre el resultado. Cambia la selección para afinar cada parcial.');
    }
    if(u.on&&mode===3){
     const origin=p[o+'smpId'],asset=window.__vdSerumWtBridge?.getSpectralMedia?.(origin);
     info((asset?p[o+'smpName']||'Audio cargado':'Carga un WAV en el oscilador')+' · Análisis por picos, hasta 256 trayectorias simultáneas. Ruido y ataques son estimaciones. El seguimiento sustituye al barrido clásico.');
     const config=row();
     field(config,'Raíz MIDI',p[o+'sampleRoot']??60,0,127,v=>save({[o+'sampleRoot']:Math.round(v)}));
     field(config,'Inicio %',p[o+'smpPos']||0,0,99.5,v=>save({[o+'smpPos']:v}),.5);
     fields(config,a,[['end','Final %',1,100],['tune','Ajuste ct',-50,50]]);
     fields(row(),a,[['stretch','Estirar %',25,300],['shift','Desplazar',-16,16],['filter','Hasta H',1,256]]);
     fields(row(),u,[['tonal','Armónicos %',0,150],['residual','Ruido %',0,150],['hit','Ataques %',0,150]]);
     fields(row(),u,[['hz','Shift inicial Hz',-2400,2400,.1],['endHz','Shift final Hz',-2400,2400,.1],['tilt','Pendiente dB/oct',-12,12,.1]]);
     info('Shift desplaza los picos en Hz a lo largo de la región. La pendiente pivota en 1 kHz. Vigila el nivel de salida al realzar.');
     const graphBox=el('div',''),file=el('input','');
     file.type='file';file.hidden=true;file.accept='audio/*';
     file.onchange=async()=>{
      if(!file.files.length)return;
      try{await window.s3SerumApi.importOscSample(file.files[0],o);draw();status.textContent='Fuente lista · prepara el análisis.'}
      catch(err){status.textContent=err.message}
     };
     const prep=button('Preparar análisis',async()=>{
      prep.disabled=true;
      status.textContent='Analizando en segundo plano…';
      try{
       const result=await VigilioEngine.prepare(asset,p,o,a);
       if(!prep.isConnected)return;
       status.textContent='Picos simultáneos · '+result.maxTracks+'    Enlaces temporales · '+result.matches;
       const points=result.timeline,cv=el('canvas','');
       cv.width=1120;cv.height=212;cv.setAttribute('aria-label','Picos por frecuencia y tiempo. Ataques en ámbar.');
       const ctx=cv.getContext('2d'),w=cv.width/Math.max(1,points.length);
       ctx.fillStyle='#0d1520';ctx.fillRect(0,0,cv.width,cv.height);
       for(let i=0;i<points.length;i++){
        const [hit,...peaks]=points[i];
        ctx.fillStyle='#ffbf5e';ctx.globalAlpha=hit;ctx.fillRect(i*w,0,w+.1,212);
        for(let j=0;j<peaks.length;j+=2){
         ctx.fillStyle='#76efdc';ctx.globalAlpha=Math.sqrt(peaks[j+1]);
         ctx.fillRect(i*w,206-19*Math.log2(Math.max(20,peaks[j])/20),w+1,3);
        }
       }
       graphBox.replaceChildren(cv,el('small','Picos dominantes · frecuencia ↑   tiempo →   ataques en ámbar'));
      }catch{if(prep.isConnected)status.textContent='No se pudo preparar. Se calculará al tocar.'}
      finally{prep.disabled=false}
     });
     const emptyRegion=a.end<=(p[o+'smpPos']||0);
     prep.disabled=!asset||emptyRegion;
     if(emptyRegion)info('Región vacía. Aumenta Final o reduce Inicio para escucharla.');
     row(file,button('Cargar audio',()=>file.click()),prep,button(p[o+'samplePlay']?'Una toma':'Loop',()=>save({[o+'samplePlay']:+!p[o+'samplePlay']}),!p[o+'samplePlay']));
     body.append(graphBox);
     info('Selecciona una región de hasta 8 s. Se conserva el estéreo. Preparar antes de tocar evita analizar en el primer ataque. Al transponer cambian tono y duración.');
    }else{
    info('Dibuja 32 parciales. H1 es la fundamental. Desplazar suma posiciones y Estirar redistribuye la distancia entre armónicos.');
    const r=row(button('Nivel',()=>{phase=false;draw()},!phase),button('Fase',()=>{phase=true;draw()},phase));
    const values=phase?a.phase:a.gain;
    const region=local.region??={first:1,last:32};
    const editRange=fn=>{
     const l=Math.min(region.first,region.last)-1,r=Math.max(region.first,region.last)-1;
     const source=values.slice();
     for(let i=l;i<=r;i++)values[i]=Math.round(fn(source,i,l,r));
     save();
    };
    const range=row();
    field(range,'Primer H',region.first,1,32,x=>region.first=Math.round(x));
    field(range,'Último H',region.last,1,32,x=>region.last=Math.round(x));
    range.append(button('Interpolar',()=>editRange((v,i,l,r)=>v[l]+(v[r]-v[l])*(i-l)/Math.max(1,r-l))),
     button('Invertir orden',()=>editRange((v,i,l,r)=>v[r+l-i])),
     button('Borrar tramo',()=>editRange(()=>0)));
    field(r,'Parcial',h+1,1,32,i=>{h=Math.round(i)-1;draw()});
    field(r,phase?'Fase °':'Nivel %',values[h],phase?-180:0,phase?180:100,i=>{values[h]=i;save()});
    graph(32,(c,w)=>{
     const zero=phase?136:243;c.fillStyle='#586577';c.fillRect(0,zero,1200,2);
     values.forEach((v,i)=>{
      c.fillStyle=i===h?'#ffc15c':i%2?'#55bfff':'#53d6ae';c.fillRect(i*w+2,zero,w-5,-v*(phase?.59:2.3));
      c.font='19px system-ui';c.fillText(i+1,i*w+3,265);
     });
    },(i,y)=>{h=i;values[i]=phase?int((.5-y)*460,-180,180):int((243-272*y)/2.3,0,100)});
    row(...['Seno','Sierra','Impares','Vaciar'].map((name,k)=>button(name,()=>{
     a.gain=arr(32,i=>k===0?(i?0:100):k===3||k===2&&i%2?0:100/(i+1));
     a.phase=arr(32,i=>k===1&&i%2?180:0);save();
    })));
    fields(row(),a,[['shift','Desplazar',-16,16],['stretch','Estirar %',25,300],['blur','Difusión',0,10],['filter','Hasta H',1,256]]);
    if(mode===3){
     info('Origen · '+(p[o+'spectralSource']&&p[o+'smpId']?p[o+'smpName']:'Activa SPECTRAL arriba y carga audio en el OSC')+'. Morph 100% usa el dibujo. Textura estima el fondo entre picos. Ataque mezcla el inicio original.');
     const tuning=row();
     field(tuning,'Raíz MIDI',p[o+'sampleRoot']??60,0,127,v=>save({[o+'sampleRoot']:Math.round(v)}));
     field(tuning,'Ajuste HQ · ct',a.tune,-50,50,v=>{a.tune=v;save()});
     const report=el('span','');report.setAttribute('role','status');
     let estimate;
     const use=button('Aplicar raíz HQ',()=>{
      if(!estimate)return;
      a.tune=estimate.cents;
      save({[o+'sampleRoot']:estimate.root,spectralEngine:p.spectralEngine||1});
     });
     use.disabled=true;
     tuning.append(button('Detectar raíz',()=>{
      const asset=window.__vdSerumWtBridge?.getSpectralMedia?.(p[o+'smpId']);
      estimate=estimateRoot(asset,p[o+'smpPos']||0);
      use.disabled=!estimate;
      if(!estimate){report.textContent=asset?'Sin período claro. Prueba otra posición.':'Carga audio en el oscilador.';return}
      const {hz,root,cents,periodicity}=estimate;
      const name=['Do','Do♯','Re','Mi♭','Mi','Fa','Fa♯','Sol','Sol♯','La','Si♭','Si'][root%12];
      report.textContent=name+' · MIDI '+root+' · '+hz.toFixed(1)+' Hz · '+(cents>0?'+':'')+cents+' ct · periodicidad '+Math.round(periodicity*100)+' %';
     }),use);
     row(report);
     const hq=row();
     select(hq,'Análisis global',p.spectralEngine||0,['Classic','HQ · L+R','HQ · estéreo','HQ · estéreo con fase'],v=>save({spectralEngine:v}));
     if(p.spectralEngine===3)hq.append(button('Conservar fase L/R',()=>{a.sourcePhase=!a.sourcePhase;save()},a.sourcePhase));
     info('Usa una nota aislada de 32 a 1400 Hz. Verifica la octava. Aplicar activa HQ si estaba en Classic. El ajuste en cents afina el análisis, sin transponer el teclado.');
     fields(row(),a,[['morph','Morph %',0,100],['noise','Textura ±',-100,100],['attack','Ataque ms',0,160]]);
     const t=row(button('Freeze',()=>save({[o+'spectralFreeze']:+!p[o+'spectralFreeze']}),!!p[o+'spectralFreeze']));
     field(t,'Inicio %',p[o+'smpPos']||0,0,100,v=>save({[o+'smpPos']:v}),.5);
     fields(t,a,[['sweep','Recorrer ms',0,8000],['end','Final %',0,100]]);
     const m=a.motion??={on:false,morph:80,stretch:130,noise:-30,shift:0,points:arr(9,i=>i*12.5)};
     row(toggle(m,'on','Evolución espectral'),button('Subida',()=>{m.points=arr(9,i=>i*12.5);save()}),
      button('Ida y vuelta',()=>{m.points=arr(9,i=>100-25*Math.abs(4-i));save()}));
     if(m.on){
      info('Eje horizontal · posición en el audio. Abajo conserva los valores base. Arriba alcanza estos destinos. Dibuja la curva o edita los nueve puntos.');
      fields(row(),m,[['morph','Morph final %',0,100],['noise','Textura final',-100,100],['stretch','Estirar final %',25,300],['shift','Desplazar final',-16,16]]);
      graph(9,(c,w)=>{
       c.strokeStyle='#5cd7ff';c.lineWidth=4;c.beginPath();
       m.points.forEach((v,i)=>{const x=w*(i+.5),y=240-v*2.14;c.lineTo(x,y);c.fillStyle='#ffd16b';c.fillRect(x-5,y-5,10,10)});
       c.stroke();
      },(i,y)=>{m.points[i]=int((240-y*272)/2.14,0,100)});
      const r=row();m.points.forEach((v,i)=>field(r,i*12.5+'%',v,0,100,x=>{m.points[i]=x;save()},.5));
     }
     info('Recorrer 0 deja libre la posición. Desactiva Freeze para avanzar en el tiempo.');
    }
    }
   }else info('Elige un modo para activar su editor en este oscilador.');
  }
  if(tab==='multi'){
   const list=state[o+'zones']??=[],pool=window.VigilioDAW.getMediaPool();
   const setMode=()=>save({[o+'on']:1,[o+'mode']:5});
   info('La primera zona compatible con nota y velocidad gana. Fuera de zona este OSC queda en silencio. Guarda como .vdawpack para incluir el audio.');
   const add=id=>{
    if(list.length>=48){status.textContent='Máximo 48 zonas por OSC.';return}
    list.push({assetId:id});zi=list.length-1;setMode();
   };
   const options=[...pool.values()].filter(a=>a?.channels?.length&&!a.missing);
   const bar=row(button('Activar Multi',setMode,p[o+'mode']===5&&!!p[o+'on']));
   if(options.length){
    const s=select(bar,'Media Pool',0,options.map(x=>x.name||x.id),()=>{});
    bar.append(button('+ Zona',()=>add(options[s.selectedIndex].id)));
   }
   const file=el('input');file.type='file';file.accept='audio/*';file.hidden=true;
   file.onchange=async()=>{
    if(!file.files[0])return;
    const current=state;
    try{
     const result=await bridge.upload(file.files[0]);
     if(box.isConnected&&p===bridge.get()&&current===state)add(result.assetId);
     else status.textContent='Audio en Media Pool. Vuelve a elegir la zona.';
    }catch(e){status.textContent=e.message}
   };
   bar.append(file,button('+ Audio',()=>file.click()));
   if(list.length){
    zi=Math.min(zi,list.length-1);
    const z=list[zi],r=row();
    select(r,'Prioridad · '+list.length+'/48',zi,list.map((a,i)=>(i+1)+' · '+(pool.get(a.assetId)?.name||'Sin medio')+' · '+a.low+'–'+a.high+' / v'+a.vmin+'–'+a.vmax),i=>{zi=i;draw()});
    r.append(button('Primera',()=>{list.unshift(list.splice(zi,1)[0]);zi=0;save()}),button('Quitar',()=>{list.splice(zi,1);save()}));
    fields(row(),z,[['root','Raíz MIDI',0,127],['low','Desde',0,127],['high','Hasta',z.low,127],['vmin','Vel. mín.',1,127],['vmax','Vel. máx.',z.vmin,127]]);
    const cv=el('canvas');cv.width=1024;cv.height=254;cv.setAttribute('aria-label','Mapa de zonas MIDI por nota y velocidad');
    const c=cv.getContext('2d');
    for(let i=list.length-1;i>=0;i--){
     const a=list[i];c.fillStyle=i===zi?'#ffbc4eaa':'#2f92bc99';c.strokeStyle='#c5f4ff';
     const args=[a.low*8,(127-a.vmax)*2,(a.high+1-a.low)*8,2*(a.vmax+1-a.vmin)];c.fillRect(...args);c.strokeRect(...args);
    }
    c.fillStyle='#fff';c.fillRect(z.root*8,0,3,254);body.append(cv);
    info('Nota 0 → 127 · velocidad 1 ↑ 127 · blanco = raíz. Escucha con el teclado del Synth.');
   }
  }
  if(focused)[...body.querySelectorAll('label')].find(l=>l.firstChild.textContent===focused)?.lastChild.focus({preventScroll:true});
 }
 draw();play.focus({preventScroll:true});
}
window.VigilioSynthLab={readMseg,msegAt,scheduleMseg,releaseMseg,design,formants,driveCount,drivePair,evolve,open,close,estimateRoot,clean,refs,rhythmic,control,motion,mRate,zone,tone,secondary,partials,runOps,operators,lane,zones};
})();
