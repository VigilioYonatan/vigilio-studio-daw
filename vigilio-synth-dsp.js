/* Vigilio Synth DSP v304 */
window.VigilioDSP=(()=>{
'use strict';
const vector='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';

// Three fixed pages for scratch memory and the classic spectrum basis. Fall back to identical equations without SIMD.
let wasm,heap,compiled;
function init(){
 if(wasm===undefined){
  wasm=null;
  try{
   const bytes=Uint8Array.from(atob(vector),s=>s.charCodeAt(0));
   const mod=compiled=new WebAssembly.Module(bytes);
   wasm=new WebAssembly.Instance(mod).exports;
   heap=new Float64Array(wasm.memory.buffer);
  }catch{}
 }
 return wasm;
}
const tau=2*Math.PI;
function coefficients(mode,ratio,pos,amount){
 const fm=mode===6;
 const depth=amount*.01*(fm?16/ratio:10)/tau;
 const color=pos*.0075;
 return [depth*(1-color),depth*color*(fm?.5:1)];
}
function dualArgs(mode,ratio,pos,amount,d){
 const mix=pos*.01,depth=(mode===6?16:10)*amount*.01/tau;
 const r2=Math.max(1,Math.min(32,Math.round(d.second)||1));
 // Integrating each FM component divides its index by its own ratio.
 return [r2,depth*(1-mix)/(mode===6?ratio:1),depth*mix/(mode===6?r2:1),
  (d.phase||0)/360,mode===7?(d.nest||0)*.01:0];
}
function dualPoint(t,r,r2,a,b,phase,nest){
 const y=Math.sin(tau*(t*r2+phase)),x=Math.sin(tau*(t*r+nest*y));
 return Math.sin(tau*(t+a*x+b*y));
}
function sample(t,mode,ratio,pos,amount,d){
 if(d?.dual)return dualPoint(t,ratio,...dualArgs(mode,ratio,pos,amount,d));
 const [a,b]=coefficients(mode,ratio,pos,amount),phi=t*ratio*tau;
 return Math.sin(tau*(t+a*Math.sin(phi)+b*Math.sin(2*phi)));
}
// Warped carrier tables are sampled off the regular SIMD grid.
// Hoist FM/PM coefficients and keep the same scalar equations.
function phaseReader(mode,ratio,pos,amount,d){
 if(d?.dual){
  const [r2,a,b,phase,nest]=dualArgs(mode,ratio,pos,amount,d);
  return t=>dualPoint(t,ratio,r2,a,b,phase,nest);
 }
 const [a,b]=coefficients(mode,ratio,pos,amount);
 return t=>{
  const phi=t*ratio*tau;
  return Math.sin(tau*(t+a*Math.sin(phi)+b*Math.sin(2*phi)));
 };
}
// Bound local phase velocity before the anti-alias FFT. Only opt-in
// precision mode pays for denser cycles on nested PM and hard sync.
function warpSize(mode,ratio,pos,amount,d,warp,secondary){
 let slope=1;
 if(d?.dual){
  const [r2,a,b,,nest]=dualArgs(mode,ratio,pos,amount,d);
  slope+=tau*(Math.abs(a)*(ratio+tau*nest*r2)+Math.abs(b)*r2);
 }else{
  const [a,b]=coefficients(mode,ratio,pos,amount);
  slope+=tau*ratio*(Math.abs(a)+2*Math.abs(b));
 }
 const rate=warp===5?1+7*amount/100:warp===1?1+.15*tau*amount/100:1;
 const edge=slope*rate*(secondary?2:1);
 return edge>12000?65536:edge>5200?32768:16384;
}
// Increase temporal resolution before the FFT as the modulation index grows.
// Band limiting itself takes place in bins, before native mipmapped playback.
function cycle(mode,ratio,pos,amount,scalar=false,d,precision=false){
 ratio=Math.min(16,Math.max(1,Math.round(ratio)||1));
 if(d?.dual){
  const [r2,a,b,phase,nest]=dualArgs(mode,ratio,pos,amount,d);
  const edge=4*(ratio+r2)+tau*(a*(ratio+tau*nest*r2)+b*r2);
  const n=precision?16384:edge>900?8192:edge>400?4096:edge>160?2048:1024;
  if(!scalar&&init()){
   wasm.dual(n,ratio,r2,a,b,phase,nest);
   return heap.slice(0,n);
  }
  const out=new Float64Array(n);
  for(let i=0;i<n;i++)out[i]=dualPoint(i/n,ratio,r2,a,b,phase,nest);
  return out;
 }
 const [a,b]=coefficients(mode,ratio,pos,amount);
 const edge=ratio*(4+tau*(a+2*b));
 const n=precision?16384:edge>160?4096:edge>60?2048:1024;
 if(!scalar&&init()){
  wasm.cycle(n,ratio,a,b);
  return heap.slice(0,n);
 }
 const out=new Float64Array(n);
 for(let i=0;i<n;i++){
  const t=i/n,phi=t*ratio*tau;
  out[i]=Math.sin(tau*(t+a*Math.sin(phi)+b*Math.sin(2*phi)));
 }
 return out;
}
function rotate(base,phases){
 const n=base.R.length-1;
 if(n>256||phases.length>16||phases.length<2||!init())return null;
 const count=(phases.length+1)&~1;
 for(let v=0;v<phases.length;v++)heap[128+v]=phases[v]/360;
 for(let k=1;k<=n;k++){
  heap[512+2*k]=base.R[k];
  heap[513+2*k]=base.I[k];
 }
 wasm.rotate(n,count);
 return phases.map((_,v)=>{
  const real=new Float32Array(n+1),imag=new Float32Array(n+1);
  for(let k=1;k<=n;k++){
   const at=2048+2*(k*count+(v&~1))+(v&1);
   real[k]=heap[at];imag[k]=heap[at+2];
  }
  return [real,imag];
 });
}
const distributions=['Lineal','Centro','Extremos','Curva S'];
function spread(i,count,shape){
 if(count===1)return 0;
 const x=i/(count-1)*2-1;
 if(shape===1)return x*Math.abs(x);
 if(shape===2)return Math.sign(x)*Math.sqrt(Math.abs(x));
 if(shape===3)return Math.sin(x*Math.PI/2);
 return x;
}
// Live arrangement only. Share identical deterministic pre-FX notes. Each
// consumer has an independent cancellation envelope, sends and FX chain.
const pools=new WeakMap(),freeGates=new WeakMap();
const usage={created:0,shared:0,gates:0,recycled:0,active:0};
function poolPreset(p,routes,plan){
 if(plan.external||plan.pitchBend||p.noiseOn||p.subDirect||p.modPatch?.on||p.lab?.ops?.on||
    p._tempoBeats||p._forceFm||p.bModAMode||p.matrixDetail===2)return null;
 for(const o of ['A','B','C']){
  if(!p[o+'on'])continue;
  if((p[o+'mode']>0&&p[o+'mode']<6)||p[o+'wave']===5||p[o+'rand']&&!p.engineSeed)return null;
 }
 if(routes.some(r=>!r||!(/^(LFO[1-6]?|ENV[234]|VEL|NOTE|M[1-8])$/.test(r[0]))))return null;
 return JSON.stringify([p,routes]);
}
function lease(ctx,input,key,create){
 let pool=pools.get(ctx);
 if(!pool)pools.set(ctx,pool=new Map());
 let entry=pool.get(key);
 if(!entry){
  const sum=ctx.createGain(),voice=create(sum);
  if(!voice)return null;
  entry={sum,voice,users:0};
  if(pool.size<512)pool.set(key,entry);
  usage.created++;
 }else usage.shared++;
 let gates=freeGates.get(ctx);
 if(!gates)freeGates.set(ctx,gates=[]);
 const tap=gates.pop()||ctx.createGain();
 if(tap._vdIdle){
  tap._vdIdle=false;tap.gain.cancelScheduledValues(0);tap.gain.value=1;
  usage.recycled++;
 }else usage.gates++;
 usage.active++;
 let live=true;
 entry.users++;
 entry.sum.connect(tap).connect(input);
 const release=()=>{
  if(pool.get(key)===entry)pool.delete(key);
 };
 // A mute before a scheduled attack must suppress that track only.
 return {t:entry.voice.t,endTime:entry.voice.endTime,voiceEnvelope:[tap.gain],
  os:[{stop(at){if(!live)return;tap.gain.setValueAtTime(0,at);release()}}],
  dispose(){
   if(this.off)return;
   this.off=true;live=false;this.voiceEnvelope.length=0;
   entry.sum.disconnect(tap);tap.disconnect();
   usage.active--;
   // Recycle only detached gates with no owners. Subscribers keep independent automation.
   if(gates.length<128&&ctx.state!=='closed'){
    tap.gain.cancelScheduledValues(0);tap._vdIdle=true;gates.push(tap);
   }
   if(--entry.users===0){
    release();
    if(entry.voice.endTime>ctx.currentTime){
     entry.voice.cancelAt=ctx.currentTime;
     for(const src of entry.voice.os)try{src.stop()}catch{}
    }
    entry.voice.dispose();
   }
  }
 };
}
function drive(p,sr){
 if(p.driveOversampling===3)return sr>=176400?'none':sr>=88200?'2x':'4x';
 return ['none','2x','4x'][p.driveOversampling]||'none';
}
let basisReady=false;
function classic(samples,basis,maxHarm,R,I){
 if(!init()||maxHarm>32)return false;
 if(!basisReady){
  for(let k=1;k<=32;k++){
   const b=basis[k];
   for(let j=0;j<128;j++){
    const ptr=16384+2*((k-1)*128+j);
    heap[ptr]=b.cos[j]/64;heap[ptr+1]=b.sin[j]/64;
   }
  }
  basisReady=true;
 }
 heap.set(samples,512);
 wasm.classic(maxHarm);
 for(let k=1;k<=maxHarm;k++){
  R[k]=heap[1024+2*(k-1)];I[k]=heap[1025+2*(k-1)];
 }
 return true;
}
// The shared scratch never escapes. The caller owns both windowed blocks.
function block(l,r,w,scalar=false){
 if(l.length!==1024||r.length!==1024||w.length!==1024)throw RangeError('1024 frames');
 if(!scalar&&init()){
  heap.set(l,512);heap.set(r,1536);heap.set(w,2560);
  const energy=wasm.analyze();
  l.set(heap.subarray(512,1536));r.set(heap.subarray(1536,2560));
  return energy;
 }
 let energy=0;
 for(let i=0;i<1024;i++){
  energy+=l[i]*l[i]+r[i]*r[i];l[i]*=w[i];r[i]*=w[i];
 }
 return energy;
}
// Can also be serialized into an AudioWorklet. Instances are private to a
// render thread and plan, never shared with the spectrum basis or a voice.
function fftPlan(mod,n,cs,sn,rev){
 if(!mod||n<2||n>4096||(n&(n-1)))return null;
 try{
  const core=new WebAssembly.Instance(mod).exports;
  if(!core.transform)return null;
  const heap=new Float64Array(core.memory.buffer),indices=new Uint16Array(heap.buffer,131072,n);
  for(let i=0;i<n;i++){
   indices[i]=rev?rev[i]:(indices[i>>1]>>1)|((i&1)*(n>>1));
   if(i<n/2){
    heap[8192+2*i]=cs?cs[i]:Math.cos(2*Math.PI*i/n);
    heap[8193+2*i]=sn?sn[i]:Math.sin(2*Math.PI*i/n);
   }
  }
  return (r,q,inverse=false,scale=false)=>{
   const single=r instanceof Float32Array;
   if(r.length!==n||q.length!==n||!(single&&q instanceof Float32Array||r instanceof Float64Array&&q instanceof Float64Array))return false;
   for(let i=0;i<n;i++){heap[i*2]=r[i];heap[i*2+1]=q[i];}
   core.transform(n,inverse,single);
   const factor=scale&&inverse?1/n:1;
   for(let i=0;i<n;i++){r[i]=heap[2*i]*factor;q[i]=heap[2*i+1]*factor;}
   return true;
  };
 }catch{return null;}
}
const plans=new Map();
function transform(r,q,inverse){
 const n=r.length;
 if(n<256||n>4096||(n&(n-1))||q.length!==n||!init())return false;
 if(!plans.has(n))plans.set(n,fftPlan(compiled,n));
 return plans.get(n)?.(r,q,inverse,true)||false;
}
let fir;
function peakReader(l,r,kernels,width){
 if(width>64||kernels.length>8||l.length!==r.length||!init())return null;
 if(fir===undefined){
  try{fir=new WebAssembly.Instance(compiled).exports;}catch{fir=null;}
 }
 if(!fir?.peakBlock)return null;
 const heap=new Float64Array(fir.memory.buffer),idx=new Int32Array(heap.buffer,16384,1);
 for(let k=0;k<kernels.length;k++)heap.set(kernels[k],1024+k*width);
 return (first,end,radius,peak,history)=>{
  const start=first-radius+1;
  for(let j=0;j<end-first+width-1;j++){
   const i=start+j;
   heap[j*2]=i<0||i>=l.length?0:l[i];heap[j*2+1]=i<0||i>=l.length?0:r[i];
  }
  const value=fir.peakBlock(end-first,kernels.length,width,peak);
  if(history&&idx[0]>=0)history.tpFrame=Math.max(0,first+idx[0]);
  return value;
 };
}
return {usage,fftPlan,transform,peakReader,module:()=>init()?compiled:null,block,classic,drive,cycle,sample,phaseReader,warpSize,rotate,distributions,spread,poolPreset,lease,simd:()=>!!init()};
})();
