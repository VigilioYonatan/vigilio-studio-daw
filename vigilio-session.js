/* Vigilio Session v326 */
'use strict';
window.VigilioSession=(()=>{
 // JSON-compatible immutable pages. Never trust identity: legacy tools mutate notes in place.
 function equal(a,b){
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
  if(Array.isArray(a)){
   if(!Array.isArray(b)||a.length!==b.length)return false;
   for(let i=0;i<a.length;i++)if(!equal(a[i],b[i]))return false;
   return true;
  }
  if(Array.isArray(b)||a.toJSON)return false;
  // Four scalar fields dominate dense MIDI. Check both key sets before skipping recursion.
  if(typeof a.p==='number'&&typeof a.s==='number'&&typeof a.d==='number'&&typeof a.v==='number'&&
    a.p===b.p&&a.s===b.s&&a.d===b.d&&a.v===b.v&&Object.keys(a).length===4&&Object.keys(b).length===4&&
    Object.hasOwn(a,'p')&&Object.hasOwn(a,'s')&&Object.hasOwn(a,'d')&&Object.hasOwn(a,'v'))return true;
  let n=0;
  for(const k in a)if(Object.hasOwn(a,k)){
   if(!Object.hasOwn(b,k)||!equal(a[k],b[k]))return false;
   n++;
  }
  for(const k in b)if(Object.hasOwn(b,k))n--;
  return n===0;
 }
 function page(value,prev){
  if(prev&&equal(value,prev.data))return prev;
  const json=JSON.stringify(value);
  if(prev?.json===json)return prev;
  return {json,data:JSON.parse(json)};
 }
 function snapshot(project,prev){
  const root={...project,tracks:[],clips:[]},parts=[page(root,prev?.parts[0])];
  let size=parts[0].json.length;
  for(const [items,width] of [[project.tracks,1],[project.clips,32]]){
   for(let i=0;i<items.length;i+=width){
    const p=page(items.slice(i,i+width),prev?.parts[parts.length]);
    parts.push(p);size+=p.json.length;
   }
  }
  const tracks=project.tracks.length;
  if(prev?.tracks===tracks&&parts.length===prev.parts.length&&parts.every((p,i)=>p===prev.parts[i]))return prev;
  return {parts,tracks,length:size};
 }
 function delta(s,base){
  const changes=[];
  for(let i=0;i<s.parts.length;i++)if(s.parts[i]!==base?.parts[i])changes.push([i,s.parts[i].json]);
  return {changes,count:s.parts.length,tracks:s.tracks};
 }
 // Also executed in the persistence worker. Records are bounded by a full checkpoint.
 function codec(){
  function unpack(parts,tracks){
   const p=JSON.parse(parts[0]);
   p.tracks=[];p.clips=[];
   for(let i=1;i<parts.length;i++)(i<=tracks?p.tracks:p.clips).push(...JSON.parse(parts[i]));
   return p;
  }
  function split(p){
   const a=[JSON.stringify({...p,tracks:[],clips:[]})];
   for(const t of p.tracks)a.push(JSON.stringify([t]));
   for(let i=0;i<p.clips.length;i+=32)a.push(JSON.stringify(p.clips.slice(i,i+32)));
   return a;
  }
  function apply(base,d){
   if(!Number.isInteger(d.count)||d.count<1||d.count>base.length+d.changes.length||
     !Number.isInteger(d.tracks)||d.tracks<0||d.tracks>=d.count)throw Error('Páginas incompletas');
   const a=base.slice(0,d.count);
   for(const [i,s] of d.changes){
    if(!Number.isInteger(i)||i<0||i>=d.count||typeof s!=='string')throw Error('Página inválida');
    a[i]=s;
   }
   if(a.length!==d.count)throw Error('Revisión incompleta');
   return a;
  }
  function replay(rec,hist,journal){
   const history=Array.isArray(hist)?hist.slice():[];
   if(!rec?.project||journal?.base!==rec.epoch)return {rec,history};
   let parts=split(rec.project);
   for(const d of journal.list){
    if(d.epoch!==rec.epoch+1)throw Error('Secuencia de guardado incompleta');
    parts=apply(parts,d);
    const project=unpack(parts,d.tracks);
    rec={...rec,project,epoch:d.epoch,ts:d.ts,tabId:d.tabId,missing:d.missing};
    history.unshift({label:project.name||'Sesión',json:JSON.stringify(project),mediaRefs:rec.mediaRefs,
     missing:d.missing,ts:d.ts,tabId:d.tabId,epoch:d.epoch});
   }
   return {rec,history:history.slice(0,6)};
  }
  return {apply,unpack,replay,split};
 }
 const api=codec();
 function project(s){return typeof s==='string'?JSON.parse(s):api.unpack(s.parts.map(p=>p.json),s.tracks)}
 // Reuse live pages only after snapshot() verified them against this exact state.
 // The history owns detached page data. Editing restored clips cannot mutate past revisions.
 function restore(frame,current,live){
  if(typeof frame==='string'||frame.tracks!==current.tracks)return project(frame);
  const out=JSON.parse(frame.parts[0].json);
  for(let i=1;i<frame.parts.length;i++){
   const track=i<=frame.tracks,items=track?out.tracks:out.clips;
   if(frame.parts[i]===current.parts[i]){
    const offset=items.length;
    if(track)items.push(live.tracks[offset]);
    else items.push(...live.clips.slice(offset,offset+32));
   }else items.push(...JSON.parse(frame.parts[i].json));
  }
  return out;
 }
 function json(s){return typeof s==='string'?s:JSON.stringify(project(s))}
 function trim(stack){
  const seen=new Set();let bytes=0;
  for(let i=stack.length-1;i>=0;i--){
   const v=stack[i];
   if(typeof v==='string')bytes+=v.length*2;
   else for(const p of v.parts)if(!seen.has(p)){seen.add(p);bytes+=p.json.length*2+64;}
   if(i<stack.length-1&&(bytes>33554432||stack.length-i>80)){stack.splice(0,i+1);break}
  }
 }
 function workerMain(codec){
  const api=codec();
  const request=r=>new Promise((ok,fail)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
  let mirror=null,revision=-1;
  self.onmessage=async({data:m})=>{
   let db,tx;
   try{
    if(m.fresh)mirror=null;
    if(!m.fresh&&revision!==m.expected)throw Error('Revisión de trabajo desactualizada');
    const next=api.apply(mirror||[],m.patch);
    const opening=indexedDB.open('vigilio_daw_db',2);
    opening.onupgradeneeded=()=>{for(const store of ['autosave','snapshots','media_blobs'])
     if(!opening.result.objectStoreNames.contains(store))opening.result.createObjectStore(store)};
    db=await request(opening);
    tx=db.transaction(['snapshots','media_blobs'],'readwrite');
    const done=new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=()=>fail(tx.error||Error('Transacción cancelada'))});
    done.catch(()=>{});
    const st=tx.objectStore('snapshots'),media=tx.objectStore('media_blobs');
    const prefix=m.prefix||'';
    const [log,head,keys]=await Promise.all([request(st.get(prefix+'pages-v4')),request(st.get(prefix+'head-v4')),
     Promise.all(Object.values(m.refs).map(r=>request(media.getKey(r.key))))]);
    if(keys.some(k=>k===undefined))throw Error('Medio pendiente');
    const refs=JSON.stringify(m.refs),ts=Date.now(),epoch=m.expected+1;
    let history,seq=epoch,incremental=false;
    if(head&&head.epoch>m.expected&&head.tabId!==m.tabId)throw Error('Otra pestaña guardó una revisión más reciente');
    if(!m.fresh&&head?.epoch===m.expected&&head.tabId===m.tabId&&head.refs===refs&&
       (!log||log.list.at(-1)?.epoch===head.epoch)&&(!log||log.list.length<5)&&m.patch.changes.length<next.length){
     const journal=log||{base:m.expected,list:[]};
     if(!m.patch.changes.length)seq=m.expected;
     else{
      journal.list.push({...m.patch,ts,epoch,tabId:m.tabId,missing:m.missing});
      st.put(journal,prefix+'pages-v4');
     }
     incremental=true;
    }else{
     const [stored,prev,legacy]=await Promise.all([prefix+'latest-v3',prefix+'history-v3',prefix+'latest'].map(k=>request(st.get(k))));
     const old=api.replay(stored,prev,log);
     if(old.rec?.epoch>m.expected&&old.rec.tabId!==m.tabId)throw Error('Conflicto de revisión');
     seq=Math.max(m.expected,old.rec?.epoch||0,legacy?.epoch||0)+1;
     const project=api.unpack(next,m.patch.tracks),json=JSON.stringify(project);
     history=old.history;
     if(history[0]?.json!==json||JSON.stringify(history[0]?.mediaRefs)!==refs)
      history.unshift({ts,epoch:seq,tabId:m.tabId,label:project.name||'Sesión',json,mediaRefs:m.refs,missing:m.missing});
     history=history.slice(0,6);
     st.put({project,mediaRefs:m.refs,missing:m.missing,ts,epoch:seq,tabId:m.tabId,commitState:'committed',atomic:true,version:2},prefix+'latest-v3');
     st.put(history,prefix+'history-v3');
     st.put([m,...history].flatMap(h=>Object.values(h.mediaRefs||h.refs||{}).map(r=>r.key)),'protected-media/'+prefix);st.delete(prefix+'pages-v4');
    }
    st.put({epoch:seq,tabId:m.tabId,refs},prefix+'head-v4');
    await done;
    mirror=next;revision=seq;
    postMessage({seq,incremental,ts,history:history?.map(({json,...meta})=>meta)});
   }catch(e){
    try{tx?.abort()}catch{}
    mirror=null;revision=-1;postMessage({error:e.message,name:e.name});
   }finally{db?.close()}
  };
 }
 let worker,base,epoch=-1;
 function reset(){worker?.terminate();worker=null;base=null;epoch=-1}
 function persist(s,info){
  if(!worker){
   const url=URL.createObjectURL(new Blob(['('+workerMain.toString()+')('+codec.toString()+')'],{type:'text/javascript'}));
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  }
  const fresh=!base||epoch!==info.expected,patch=delta(s,fresh?null:base);
  return new Promise((resolve,reject)=>{
   const fail=e=>{reset();reject(e)};
   worker.onerror=e=>fail(Error(e.message||'Worker no disponible'));
   worker.onmessageerror=()=>fail(Error('Respuesta de guardado inválida'));
   worker.onmessage=({data})=>{
    if(data.error)return fail(Object.assign(Error(data.error),{name:data.name}));
    base=s;epoch=data.seq;
    resolve({...data,pages:patch.changes.length,bytes:patch.changes.reduce((n,a)=>n+a[1].length,0)});
   };
   try{worker.postMessage({...info,patch,fresh})}catch(e){fail(e)}
  });
 }
 return {snapshot,project,restore,json,trim,persist,reset,replay:api.replay};
})();

window.VigilioMeters=(()=>{
 function register(){
  class Bank extends AudioWorkletProcessor{
   constructor(options){
    super();
    this.count=options.numberOfInputs;
    this.data=new Float32Array(this.count*3);
    this.elapsed=0;this.finished=false;
    this.port.onmessage=()=>{this.finished=true};
   }
   process(inputs){
    if(this.finished)return false;
    let frames=0;
    for(let i=0;i<inputs.length;i++){
     const x=inputs[i],l=x[0],r=x[1]||l;
     if(!l)continue;
     const off=3*i;
     frames=l.length;
     let a=this.data[off],b=this.data[off+1],energy=0;
     for(let k=0;k<frames;k++){
      a=Math.max(a,Math.abs(l[k]));b=Math.max(b,Math.abs(r[k]));
      energy+=l[k]*l[k]+r[k]*r[k];
     }
     this.data[off]=a;this.data[off+1]=b;this.data[off+2]+=energy*.5;
    }
    this.elapsed+=frames||128;
    if(this.elapsed>=sampleRate/25){
     for(let i=2;i<this.data.length;i+=3)this.data[i]/=this.elapsed;
     this.port.postMessage(this.data);
     this.data.fill(0);this.elapsed=0;
    }
    return true;
   }
  }
  registerProcessor('vd-stereo-bank',Bank);
 }
 const status=new WeakMap();
 function prepare(ctx){
  if(!ctx.audioWorklet||status.has(ctx))return;
  status.set(ctx,'pending');
  const url=URL.createObjectURL(new Blob(['('+register.toString()+')()'],{type:'text/javascript'}));
  ctx.audioWorklet.addModule(url).then(()=>status.set(ctx,'ready'),()=>status.set(ctx,'failed')).finally(()=>URL.revokeObjectURL(url));
 }
 function create(){
  const banks=new Map(),readings=new Map();
  function drop(index,bank){
   bank.sources.forEach((src,i)=>{
    try{src.disconnect(bank.node,0,i)}catch{}
    readings.delete(src);
   });
   bank.node.port.onmessage=null;bank.node.port.postMessage('stop');bank.node.disconnect();bank.node.port.close();banks.delete(index);
  }
  function clear(){for(const [i,b] of banks)drop(i,b)}
  function sync(list){
   for(const [i,b] of banks)if(b.sources.length!==Math.min(16,list.length-i)||b.sources.some((src,j)=>list[i+j]!==src))drop(i,b);
   if(!list.length)return;
   const ctx=list[0].context;
   prepare(ctx);
   if(status.get(ctx)!=='ready')return;
   for(let i=0;i<list.length;i+=16){
    if(banks.has(i))continue;
    const sources=list.slice(i,i+16);
    const node=new AudioWorkletNode(ctx,'vd-stereo-bank',{numberOfInputs:sources.length,numberOfOutputs:0,channelCount:2,channelCountMode:'clamped-max'});
    banks.set(i,{node,sources});
    sources.forEach((src,j)=>{readings.set(src,{l:0,r:0,rms:0});src.connect(node,0,j)});
    node.port.onmessage=({data})=>{
     for(let j=0;j<sources.length;j++){
      const x=readings.get(sources[j]);if(!x)continue;
      x.l=Math.max(x.l,data[3*j]);x.r=Math.max(x.r,data[3*j+1]);x.rms=data[3*j+2];
     }
    };
   }
  }
  return {sync,clear,readings};
 }
 return {create};
})();

// Each placeholder keeps its native CSS width, scroll position and original track index.
// The observer mounts only the control trees near the viewport, including filtered views.
window.vdWindowMixer=function(host,make,bind){
 host._vdRows?.disconnect();
 if(!window.IntersectionObserver||!host.querySelector('[data-mxempty]'))return;
 function mount(el){
  if(!el.hasAttribute('data-mxempty'))return;
  const template=document.createElement('template');
  template.innerHTML=make(+el.dataset.mxrow).trim();
  const strip=template.content.firstElementChild;
  if(!strip)return;
  el.replaceChildren(...strip.childNodes);el.removeAttribute('data-mxempty');
  el.removeAttribute('tabindex');bind(el);
 }
 const ob=new IntersectionObserver(entries=>{
  for(const entry of entries){
   const el=entry.target;
   if(!host.contains(el))continue;
   if(entry.isIntersecting)mount(el);
   else if(!el.contains(document.activeElement)&&!el.querySelector('.dragging,:active')){
    el.replaceChildren();el.setAttribute('data-mxempty','');el.tabIndex=0;
   }
  }
 },{root:host,rootMargin:'0px 360px'});
 host._vdRows=ob;
 for(const row of host.querySelectorAll('[data-mxrow]')){
  ob.observe(row);
  row.addEventListener('focus',()=>{
   if(!row.hasAttribute('data-mxempty'))return;
   mount(row);row.querySelector('button,input,[tabindex]')?.focus();
  });
 }
};
