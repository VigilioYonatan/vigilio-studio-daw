/* Vigilio Synth DSP v261 */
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
return {usage,module:()=>init()?compiled:null,block,classic,drive,cycle,sample,phaseReader,warpSize,rotate,distributions,spread,poolPreset,lease,simd:()=>!!init()};
})();
