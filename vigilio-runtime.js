/* Vigilio Runtime v318 */
'use strict';
window.VigilioRuntime=(()=>{
 const imports=new Map(),queued=new Map(),costs=new Map();
 let pending=false,running=0;
 const budget=Math.max(1,Math.min(2,Math.floor((navigator.hardwareConcurrency||2)/4)));
 function cost(key,ms){
  const entry=costs.get(key)||{calls:0,ms:0,max:0};
  entry.ms+=ms;entry.calls++;entry.max=Math.max(entry.max,ms);costs.set(key,entry);
 }
 function schedule(){
  if(pending||running>=budget||!queued.size)return;
  pending=true;
  const tick=()=>{
   pending=false;
   let task;
   for(const v of queued.values())if(!task||v.priority>task.priority)task=v;
   if(!task)return;
   if(task.priority<2&&window.__vdPlaying&&task.pause){
    pending=true;setTimeout(()=>{pending=false;schedule()},260);return;
   }
   queued.delete(task.key);running++;
   const at=performance.now();
   Promise.resolve().then(task.run).then(task.resolve,task.reject).finally(()=>{
    running--;cost(task.kind,performance.now()-at);schedule();
   });
   schedule();
  };
  if(window.requestIdleCallback)requestIdleCallback(tick,{timeout:180});else setTimeout(tick,12);
 }
 function enqueue(key,run,{priority=0,pause=true,kind='Preparación'}={}){
  const old=queued.get(key);
  if(old){old.priority=Math.max(old.priority,priority);return old.promise}
  const task={key,run,priority,pause,kind};
  task.promise=new Promise((resolve,reject)=>Object.assign(task,{resolve,reject}));
  queued.set(key,task);schedule();return task.promise;
 }
 function load(name){
  if(!/^(guide|export|record)$/.test(name))return Promise.reject(Error('Módulo desconocido'));
  if(imports.has(name))return imports.get(name);
  const start=performance.now();
  const p=new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src='./vigilio-'+name+'.js';
   el.onload=()=>{cost(name,performance.now()-start);resolve()};
   el.onerror=()=>{imports.delete(name);el.remove();reject(Error('No se pudo abrir '+name+'. Revisa la instalación de Vigilio.'))};
   document.head.append(el);
  });
  imports.set(name,p);return p;
 }
 const hint=event=>{
  const el=event.target.closest?.('button[id],select[id]');
  if(!el||navigator.connection?.saveData)return;
  const name=({vdProductionSkillBtn:'guide',vdProductionSkillOverflow:'guide',vdExportDdBtn:'export',
   vdRecBtn:'record',vdRecCalibBtn:'record',vdRecMonBtn:'record',vdRecIO:'record',
   exportWav:'export',vdExportBtn:'export'})[el.id];
  if(name&&!imports.has(name))enqueue(name,()=>load(name),{priority:1,kind:'Precarga'}).catch(()=>{});
 };
 for(const event of ['focusin','pointerover'])document.addEventListener(event,hint,{passive:true});
 return {enqueue,load,cost,costs,get backlog(){return queued.size+running}};
})();

// Eight independent, reusable outputs. Fixed-pitch modes only. Dynamic pitch,
// modulation and external excitation continue through the original graph.
window.VigilioVoices=(()=>{
// Same interpolation and summation order as unisonBlock in synth-vector.ts.
// Offsets are doubles in the state, floats in the table. No allocation in process().
function scalarUnison(h,table,slot,count,frames){
 h.fill(0,0,frames*2);
 const base=4096+slot*4096;
 for(let i=0;i<count;i++){
  const p=1024+slot*128+i*4,step=h[p+1],l=h[p+2],r=h[p+3];
  let phase=h[p];
  for(let j=0;j<frames;j++){
   const k=phase|0,t=phase-k;
   const a=table[base+((k-1)&4095)],b=table[base+k],c=table[base+((k+1)&4095)],d=table[base+((k+2)&4095)];
   const y=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
   h[2*j]+=l*y;h[2*j+1]+=r*y;
   phase+=step;if(phase>=4096)phase-=4096;
  }
  h[p]=phase;
 }
}
 function register(){
  class Pool extends AudioWorkletProcessor{
   constructor(options){
    super();
    const mod=options.processorOptions.module;
    try{this.dsp=mod?new WebAssembly.Instance(mod).exports:null;}catch{this.dsp=null;}
    this.heap=this.dsp?new Float64Array(this.dsp.memory.buffer):new Float64Array(18432);
    this.waves=new Float32Array(this.heap.buffer);
    this.clock=globalThis.performance?.now?.bind(globalThis.performance);
    this.mask=0;this.blocks=0;this.elapsed=0;
    this.slots=Array.from({length:8},(_,i)=>({offset:1024+i*96,id:0,start:0,end:0,count:0}));
    this.port.onmessage=({data:m})=>{
     if(m.sync){this.port.postMessage('sync');return}
     if(m.close){this.closed=true;return}
     const s=this.slots[m.slot];
     if(!m.parts){if(s.id===m.id)s.end=Math.min(s.end,m.end);return}
     this.mask|=1<<m.slot;
     s.start=m.start;s.end=m.end;s.id=m.id;s.count=m.parts.length;
     s.tonal=!!m.table;
     if(s.tonal){
      if(m.table!==true)this.waves.set(m.table,4096+m.slot*4096);
      for(let i=0;i<s.count;i++){
       const [freq,phase,l,r]=m.parts[i],k=1024+m.slot*128+i*4,step=freq*4096/sampleRate;
       this.heap[k]=(phase*4096+step*m.fraction)%4096;this.heap[k+1]=step;
       this.heap[k+2]=l;this.heap[k+3]=r;
      }
      return;
     }
     for(let i=0;i<s.count;i++){
      const [f,decay,l,r]=m.parts[i],k=s.offset+i*6,angle=2*Math.PI*f/sampleRate;
      const gain=decay?Math.exp(-Math.log(1000)/(decay*sampleRate)):1;
      const phase=angle*m.fraction;
      this.heap[k]=Math.cos(phase);this.heap[k+1]=Math.sin(phase);
      this.heap[k+2]=Math.cos(angle)*gain;this.heap[k+3]=Math.sin(angle)*gain;
      this.heap[k+4]=l;this.heap[k+5]=r;
     }
    };
   }
   process(inputs,outputs){
    if(this.closed)return false;
    const h=this.heap;
    let started,stillPlaying=false;
    // Retained banks can be idle between loop iterations.
    let active=this.mask;
    if(!active)return true;
    while(active){
     const bit=active&-active,i=31-Math.clz32(bit);
     active^=bit;
     const s=this.slots[i];
     const l=outputs[i][0],r=outputs[i][1];
     if(!l){this.mask^=bit;s.id=0;continue;}
     const size=l.length;
     const from=Math.max(0,s.start-currentFrame),to=Math.min(size,s.end-currentFrame);
     if(to>from){
      if(started===undefined)started=this.clock?this.clock():0;
      if(s.tonal){
       for(let j=from;j<to;j+=512){
        const frames=Math.min(to-j,512);
        if(this.dsp?.unisonBlock)this.dsp.unisonBlock(i,s.count,frames);
        else scalarUnison(h,this.waves,i,s.count,frames);
        for(let k=0;k<frames;k++){l[j+k]=h[2*k];r[j+k]=h[2*k+1];}
       }
      }else if(this.dsp&&size<=512){
       this.dsp.partialBlock(s.offset*8,s.count,to-from);
       for(let j=from,k=0;j<to;j++,k+=2){l[j]=h[k];if(r)r[j]=h[k+1]}
      }else{
       for(let j=from;j<to;j++){
        let left=0,right=0;
        for(let k=s.offset;k<s.offset+s.count*6;k+=6){
         const x=h[k],y=h[k+1];
         left+=y*h[k+4];right+=y*h[k+5];
         h[k]=x*h[k+2]-y*h[k+3];h[k+1]=y*h[k+2]+x*h[k+3];
        }
        l[j]=left;if(r)r[j]=right;
       }
      }
     }
     if(s.end<=currentFrame+size){this.port.postMessage(s.id);this.mask^=bit;s.id=0}else stillPlaying=true;
    }
    if(started!==undefined){
     if(this.clock)this.elapsed+=this.clock()-started;
     if(++this.blocks===64||!stillPlaying){
      this.port.postMessage({blocks:this.blocks,ms:this.clock?this.elapsed:null});
      this.blocks=0;this.elapsed=0;
     }
    }
    return true;
   }
  }
  registerProcessor('vigilio-partials',Pool);
  // Stereo topology-preserving SVF. No lookahead or block delay. The filter
  // state is local to one note; do not share integrators between voices.
  class StateFilter extends AudioWorkletProcessor{
   static get parameterDescriptors(){
    return [{name:'cut',minValue:1,maxValue:96000,defaultValue:1000},{name:'res',minValue:0,maxValue:32,defaultValue:1}];
   }
   constructor(o){
    super();this.kind=o.processorOptions.kind;
    this.a=new Float64Array(2);this.b=new Float64Array(2);
    this.last=-1;this.res=-1;
    this.saturate=o.processorOptions.saturate||0;
   }
   process(inputs,outputs,p){
    const out=outputs[0],src=inputs[0],mode=this.kind;
    for(let j=0;j<out[0].length;j++){
     const cut=p.cut.length===1?p.cut[0]:p.cut[j],res=p.res.length===1?p.res[0]:p.res[j];
     if(cut!==this.last||res!==this.res){
      this.last=cut;
      const g=Math.tan(Math.PI*Math.min(.49,cut/sampleRate));
      if(res!==this.res||this.k===undefined)this.k=mode<2?Math.pow(10,-res/20):1/Math.max(.1,res);
      this.res=res;this.g=g;this.h=1/(1+g*(g+this.k));
     }
     for(let ch=0;ch<2;ch++){
      const input=src[ch]||src[0],x=input?input[j]:0;
      // Bounded drive in the resonant path. Zero retains the linear SVF.
      const state=this.a[ch];
      const damping=this.saturate?this.k+this.saturate*state*state/(1+state*state):this.k;
      const h=this.saturate?1/(1+this.g*(this.g+damping)):this.h;
      const hp=(x-(this.g+damping)*state-this.b[ch])*h;
      const bp=this.g*hp+this.a[ch],lp=this.g*bp+this.b[ch];
      this.a[ch]=2*bp-this.a[ch];this.b[ch]=2*lp-this.b[ch];
      out[ch][j]=mode===0?lp:mode===1?hp:mode===2?bp*this.k:hp+lp;
     }
    }
    return false;
   }
  }
  registerProcessor('vigilio-zdf',StateFilter);
 }
 const contexts=new WeakMap();
 const stats={filters:0,tonal:0,lanes:0,legacy:0,started:0,reused:0,banks:0,active:0,fallback:0,blocks:0,measured:0,ms:0};
 let sequence=0;
 function prepare(ctx){
  const old=contexts.get(ctx);
  if(old)return old.ready;
  if(!ctx.audioWorklet)return Promise.resolve(false);
  const state={banks:[],enabled:false};contexts.set(ctx,state);
  const url='data:application/javascript,'+encodeURIComponent(scalarUnison.toString()+'\n('+register.toString()+')()');
  return state.ready=ctx.audioWorklet.addModule(url).then(()=>{
   try{state.module=VigilioDSP.module()}catch{}
   state.enabled=true;return true;
  },()=>false);
 }
 // A detached coefficient cache avoids retaining native PeriodicWave objects
 // and sample data. The graph's own filters, automation and release remain live.
 const tonalCache=new WeakMap();
 function carrier(c,coefficients,maxHarm){
  let cache=tonalCache.get(c);
  if(!cache){
   cache={sampleRate:c.sampleRate,tables:new Map(),createPeriodicWave:(r,q,options)=>({r,q,absolute:options?.disableNormalization,variants:new Map()})};
   tonalCache.set(c,cache);
  }
  const {r,q,absolute,variants}=coefficients(cache);
  const limit=Math.min(maxHarm,r.length-1,2047);
  const lru=cache.tables;
  if(variants.has(limit)){
   const hit=variants.get(limit),owner=lru.get(hit);
   lru.delete(hit);lru.set(hit,owner);
   return hit;
  }
  const re=cache.re??=new Float64Array(4096),im=cache.im??=new Float64Array(4096);
  re.fill(0);im.fill(0);
  for(let j=1;j<=limit;j++){
   re[j]=re[4096-j]=r[j]*2048;im[j]=-q[j]*2048;im[4096-j]=-im[j];
  }
  window.vdSpectrumFFT(re,im,true);
  let peak=0;
  if(!absolute)for(let i=0;i<4096;i++)peak=Math.max(peak,Math.abs(re[i]));
  const table=new Float32Array(4096);
  for(let i=0;i<4096;i++)table[i]=re[i]/(peak||1);
  // 128 x 4096 x float32 = 2 MiB of rendered tables per context.
  if(lru.size>=128){
   const [first,{map,key}]=lru.entries().next().value;
   lru.delete(first);map.delete(key);
  }
  lru.set(table,{map:variants,key:limit});
  variants.set(limit,table);
  return table;
 }
 function tonal(ctx,parts,t,end,target,coefficients){
  const state=contexts.get(ctx);
  if(!state?.enabled||!parts.length||parts.length>32||!Number.isFinite(end)||end<=t||
     parts.some(a=>!a.every(Number.isFinite)||a[0]<=0||a[0]>=ctx.sampleRate*.46)){
   stats.legacy++;return null;
  }
  let high=0;for(const lane of parts)high=Math.max(high,lane[0]);
  let table;
  try{table=carrier(ctx,coefficients,Math.floor(ctx.sampleRate*.48/high))}
  catch{stats.legacy++;stats.fallback++;return null}
  const handle=lease(ctx,parts,t,end,target,2,table);
  if(handle){stats.tonal++;stats.lanes+=parts.length;}
  else stats.legacy++;
  return handle;
 }
 function lease(c,parts,t,endTime,dest,width=2,table=null){
  const state=contexts.get(c);
  if(!state?.enabled||!Number.isFinite(endTime))return null;
  if(!table&&(!parts.length||parts.length>16||t-c.currentTime<.012||!document.getElementById('vdPolyWorklet')?.checked))return null;
  let bank,index=-1;
  for(const candidate of state.banks){
   if(candidate.width!==width||candidate.tonal!==!!table||candidate.bad)continue;
   const empty=candidate.slots.indexOf(null);
   if(empty===-1)continue;
   if(!bank){bank=candidate;index=empty;}
   if(!table)break;
   const hit=candidate.tables.indexOf(table);
   if(hit>=0&&!candidate.slots[hit]){bank=candidate;index=hit;break;}
  }
  if(!bank){
   if(state.banks.length>=(table&&c.startRendering?256:32)){
    stats.fallback++;
    if(table&&c.startRendering)throw Error('Límite de memoria de 2048 grupos de unison simultáneos. Exporta por secciones o elige Auto.');
    return null;
   }
   let node;
   try{node=new AudioWorkletNode(c,'vigilio-partials',{numberOfInputs:0,numberOfOutputs:8,
    outputChannelCount:Array(8).fill(width),processorOptions:{module:state.module}})}
   catch{state.enabled=false;stats.fallback++;return null}
   bank={width,node,tonal:!!table,tables:Array(8).fill(null),slots:Array(8).fill(null),used:0};state.banks.push(bank);stats.banks++;
   node.port.onmessage=({data})=>{
    if(data.blocks){
     stats.blocks+=data.blocks;
     if(data.ms!=null){stats.ms+=data.ms;stats.measured+=data.blocks}
     return;
    }
    if(data==='sync')bank.sync?.shift()?.();else bank.slots.find(s=>s?.id===data)?.disconnect();
   };
   node.onprocessorerror=()=>{bank.bad=true;state.enabled=false;stats.fallback++;for(const done of bank.sync||[])done();for(const s of bank.slots)s?.disconnect()};
  }
  clearTimeout(bank.timer);bank.warm=false;
  if(index<0)index=0;
  const id=++sequence,start=Math.ceil(t*c.sampleRate-1e-7);
  const h={id,stop(at=c.currentTime){
   if(bank.slots[index]===h&&at<endTime)bank.node.port.postMessage({slot:index,id,end:Math.ceil(at*c.sampleRate-1e-7)});
  },disconnect(){
   if(bank.slots[index]!==h)return;
   if(c.currentTime<endTime)bank.node.port.postMessage({slot:index,id,end:0});
   try{bank.node.disconnect(dest,index,0)}catch{}
   bank.slots[index]=null;stats.active--;
   if(bank.slots.some(Boolean))return;
   // Two empty banks can bridge a four-second loop if other voices are
   // still playing. Bound idle memory and never extend offline contexts.
   const warm=bank.tonal&&!c.startRendering&&!bank.bad&&
    state.banks.some(b=>b!==bank&&b.slots.some(Boolean))&&
    state.banks.filter(b=>b!==bank&&b.warm).length<2;
   bank.warm=warm;
   bank.timer=setTimeout(()=>{
    if(!bank.slots.every(x=>!x))return;
    bank.node.port.postMessage({close:true});bank.node.port.close();bank.node.disconnect();
    state.banks.splice(state.banks.indexOf(bank),1);stats.banks--;
   },warm?5000:850);
  }};
  bank.slots[index]=h;stats.started++;stats.active++;
  if(bank.used&(1<<index))stats.reused++;
  bank.used|=1<<index;
  // Worklet memory is retained per output until the bank closes. Only
  // omit a table when the very same immutable buffer is still in that slot.
  const reuse=table&&bank.tables[index]===table;
  bank.node.port.postMessage({slot:index,id,start,fraction:start-t*c.sampleRate,end:Math.ceil(endTime*c.sampleRate-1e-7),parts,table:reuse?true:table});
  bank.tables[index]=table;
  bank.node.connect(dest,index,0);
  return h;
 }
 function stateFilter(ctx,kind,nodes,saturate=0){
  if(!contexts.get(ctx)?.enabled||!Number.isInteger(kind)||kind<0||kind>3)return null;
  try{
   const node=new AudioWorkletNode(ctx,'vigilio-zdf',{outputChannelCount:[2],processorOptions:{kind,saturate}});
   nodes.push(node);stats.filters++;
   const cut=node.parameters.get('cut'),res=node.parameters.get('res');
   return {input:node,output:node,parameters:(hz,q)=>[[cut,hz,'cut'],[res,q,'q']]};
  }catch{stats.fallback++;return null;}
 }
 function strike(c,v,n,t,end,bend,target){
  const modes=VigilioDesign.modes(v,n,c.sampleRate);
  const norm=v.level*.01/Math.max(1,Math.sqrt(modes.reduce((sum,m)=>sum+m.strength**2,0)));
  const parts=modes.map(m=>{
   const a=(m.pan+1)*Math.PI/4,gain=m.strength*norm;
   return [m.f*2**(bend/1200),m.decay,gain*Math.cos(a),gain*Math.sin(a)];
  });
  if(parts.some(([f])=>!Number.isFinite(f)||f>=c.sampleRate*.5))return null;
  return lease(c,parts,t,end,target);
 }
 function flush(ctx){
  return Promise.all((contexts.get(ctx)?.banks||[]).filter(b=>!b.bad&&b.slots.some(Boolean)).map(b=>new Promise(done=>{
   (b.sync??=[]).push(done);b.node.port.postMessage({sync:true});
  })));
 }
 return {prepare,lease,strike,tonal,stateFilter,stats,flush,pending:c=>!!contexts.get(c)?.banks.length};
})();
