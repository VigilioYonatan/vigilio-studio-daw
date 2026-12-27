/* Vigilio Runtime v260 */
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
 function register(){
  class Pool extends AudioWorkletProcessor{
   constructor(options){
    super();
    const mod=options.processorOptions.module;
    this.dsp=mod?new WebAssembly.Instance(mod).exports:null;
    this.heap=this.dsp?new Float64Array(this.dsp.memory.buffer):new Float64Array(2048);
    this.clock=globalThis.performance?.now?.bind(globalThis.performance);
    this.blocks=0;this.elapsed=0;
    this.slots=Array.from({length:8},(_,i)=>({offset:1024+i*96,id:0,start:0,end:0,count:0}));
    this.port.onmessage=({data:m})=>{
     if(m.sync){this.port.postMessage('sync');return}
     if(m.close){this.closed=true;return}
     const s=this.slots[m.slot];
     if(!m.parts){if(s.id===m.id)s.end=Math.min(s.end,m.end);return}
     s.start=m.start;s.end=m.end;s.id=m.id;s.count=m.parts.length;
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
    for(let i=0;i<8;i++){
     const s=this.slots[i];if(!s.id)continue;
     const l=outputs[i][0],r=outputs[i][1],size=l.length;
     const from=Math.max(0,s.start-currentFrame),to=Math.min(size,s.end-currentFrame);
     if(to>from){
      if(started===undefined)started=this.clock?this.clock():0;
      if(this.dsp&&size<=512){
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
     if(s.end<=currentFrame+size){this.port.postMessage(s.id);s.id=0}else stillPlaying=true;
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
 }
 const contexts=new WeakMap();
 const stats={started:0,reused:0,banks:0,active:0,fallback:0,blocks:0,measured:0,ms:0};
 let sequence=0;
 function prepare(ctx){
  const old=contexts.get(ctx);
  if(old)return old.ready;
  if(!ctx.audioWorklet)return Promise.resolve(false);
  const state={banks:[],enabled:false};contexts.set(ctx,state);
  const url='data:application/javascript,'+encodeURIComponent('('+register.toString()+')()');
  return state.ready=ctx.audioWorklet.addModule(url).then(()=>{
   try{state.module=VigilioDSP.module()}catch{}
   state.enabled=true;return true;
  },()=>false);
 }
 function lease(c,parts,t,endTime,dest,width=2){
  const state=contexts.get(c);
  if(!state?.enabled||!parts.length||parts.length>16||t-c.currentTime<.012||!Number.isFinite(endTime)||!document.getElementById('vdPolyWorklet')?.checked)return null;
  let bank=state.banks.find(b=>b.width===width&&!b.bad&&b.slots.includes(null));
  if(!bank){
   if(state.banks.length>=32){stats.fallback++;return null}
   let node;
   try{node=new AudioWorkletNode(c,'vigilio-partials',{numberOfInputs:0,numberOfOutputs:8,
    outputChannelCount:Array(8).fill(width),processorOptions:{module:state.module}})}
   catch{state.enabled=false;stats.fallback++;return null}
   bank={width,node,slots:Array(8).fill(null),used:0};state.banks.push(bank);stats.banks++;
   node.port.onmessage=({data})=>{
    if(data.blocks){
     stats.blocks+=data.blocks;
     if(data.ms!=null){stats.ms+=data.ms;stats.measured+=data.blocks}
     return;
    }
    if(data==='sync')bank.sync?.shift()?.();else bank.slots.find(s=>s?.id===data)?.disconnect();
   };
   node.onprocessorerror=()=>{bank.bad=true;state.enabled=false;for(const s of bank.slots)s?.disconnect()};
  }
  clearTimeout(bank.timer);
  const index=bank.slots.indexOf(null),id=++sequence,start=Math.ceil(t*c.sampleRate-1e-7);
  const h={id,stop(at=c.currentTime){
   if(bank.slots[index]===h&&at<endTime)bank.node.port.postMessage({slot:index,id,end:Math.ceil(at*c.sampleRate-1e-7)});
  },disconnect(){
   if(bank.slots[index]!==h)return;
   try{bank.node.disconnect(dest,index,0)}catch{}
   bank.slots[index]=null;stats.active--;
   if(bank.slots.every(x=>!x))bank.timer=setTimeout(()=>{
    if(!bank.slots.every(x=>!x))return;
    bank.node.port.postMessage({close:true});bank.node.port.close();bank.node.disconnect();
    state.banks.splice(state.banks.indexOf(bank),1);stats.banks--;
   },850);
  }};
  bank.slots[index]=h;stats.started++;stats.active++;
  if(bank.used&(1<<index))stats.reused++;
  bank.used|=1<<index;
  bank.node.port.postMessage({slot:index,id,start,fraction:start-t*c.sampleRate,end:Math.ceil(endTime*c.sampleRate-1e-7),parts});
  bank.node.connect(dest,index,0);
  return h;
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
  return Promise.all((contexts.get(ctx)?.banks||[]).map(b=>new Promise(done=>{
   (b.sync??=[]).push(done);b.node.port.postMessage({sync:true});
  })));
 }
 return {prepare,lease,strike,stats,flush};
})();
