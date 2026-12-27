/* Vigilio Stream v291 */
'use strict';
window.VigilioStream=(()=>{
 const folder='vigilio-pcm-temp-v1';
 function ioThread(){
  // Raw planar Float32. No conversion, interleaving or resampling.
  let directory;
  self.onmessage=async({data:m})=>{
   const {id,op,channels,start,end,name,total}=m;
   try{
    if(op==='read'){
     const reader=new FileReaderSync();
     const parts=channels.map(file=>reader.readAsArrayBuffer(file.slice(start,end)));
     postMessage({id,value:parts},parts);return;
    }
    if(!directory)directory=await (await navigator.storage.getDirectory()).getDirectoryHandle(m.folder,{create:true});
    const file=await directory.getFileHandle(name,{create:true});
    const handle=await file.createSyncAccessHandle();
    try{
     if(!start)handle.truncate(0);
     for(let i=0;i<channels.length;i++){
      const data=channels[i];
      if(handle.write(data,{at:i*total+start})!==data.byteLength)throw Error('Escritura PCM incompleta');
     }
     if(end<total){postMessage({id,value:true});return}
     handle.flush();
     if(total*2!==handle.getSize())throw Error('Tamaño de PCM incorrecto');
    }finally{handle.close()}
    const blob=await file.getFile();
    postMessage({id,value:[blob.slice(0,total),blob.slice(total)]});
   }catch(error){postMessage({id,error:error.message})}
  };
 }
 function session(){
  let worker,seq=0,available=!!navigator.storage?.getDirectory,closed=false;
  const prefix=Date.now()+'-'+crypto.getRandomValues(new Uint32Array(2)).join('-')+'-';
  const pending=new Map(),created=new Set();
  function fail(){
   worker?.terminate();worker=null;available=false;
   for(const req of pending.values())req.reject(Error('Lectura local interrumpida'));
   pending.clear();
  }
  try{
   const url=URL.createObjectURL(new Blob(['('+ioThread.toString()+')()'],{type:'text/javascript'}));
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
   worker.onerror=worker.onmessageerror=fail;
   worker.onmessage=({data})=>{
    const req=pending.get(data.id);if(!req)return;
    pending.delete(data.id);
    if(data.error)req.reject(Error(data.error));else req.resolve(data.value);
   };
  }catch{fail()}
  function job(msg,transfer=[]){
   return new Promise((resolve,reject)=>{
    if(closed||!worker)return reject(Error('Motor de almacenamiento inactivo'));
    const id=++seq;
    pending.set(id,{resolve,reject});
    try{worker.postMessage({...msg,id,folder},transfer)}catch(e){pending.delete(id);reject(e)}
   });
  }
  async function store(channels,transfer=false){
   if(!available||!worker||closed)return null;
   const name=prefix+created.size+'.pcm';created.add(name);
   try{
    const total=channels[0].byteLength,block=1048576;
    if(!total||channels[1].byteLength!==total)return null;
    let result;
    for(let start=0;start<total;start+=block){
     const end=Math.min(total,start+block);
     const chunk=transfer&&total<=block?channels:channels.map(ch=>ch.slice(start/4,end/4));
     result=await job({op:'store',channels:chunk,name,total,start,end},chunk.map(x=>x.buffer));
    }
    return result;
   }
   catch{available=false;return null}
  }
  async function read(channels,start,end){
   if(worker)try{return await job({op:'read',channels,start,end})}catch{}
   return Promise.all(channels.map(ch=>ch.slice(start,end).arrayBuffer()));
  }
  async function close(){
   closed=true;fail();
   if(!created.size)return;
   try{
    const dir=await (await navigator.storage.getDirectory()).getDirectoryHandle(folder);
    for(const name of created)await dir.removeEntry(name).catch(()=>{});
   }catch{}
  }
  return {store,read,close};
 }
 // Slots contain promises so a seek and a scheduled read share the same I/O.
 // Eviction drops only the ring reference. A reader already using the slot owns its data.
 function ring(io,limit=16*1024*1024){
  const slots=new Array(64);
  let cursor=0,used=0;
  function remove(i){const old=slots[i];if(old){used-=old.bytes;slots[i]=null}}
  function get(source,index,size,optional=false){
   const start=index*size,end=Math.min(source.frames*4,start+size);
   if(start>=end)return null;
   const found=slots.find(s=>s&&s.source===source&&s.index===index);
   if(found)return found.read;
   const bytes=(end-start)*2;
   if(optional&&used+bytes>limit)return null;
   while(used+bytes>limit&&used>0){remove(cursor);cursor=(cursor+1)%slots.length}
   const i=cursor;
   remove(i);cursor=(i+1)%slots.length;
   const slot={index,source,bytes};
   slots[i]=slot;used+=bytes;
   slot.read=io.read(source.channels,start,end).then(parts=>{
    if(parts.length!==2||parts.some(x=>x.byteLength!==end-start))throw Error('Lectura PCM incompleta');
    return parts;
   }).catch(err=>{if(slots[i]===slot)remove(i);throw err});
   return slot.read;
  }
  function consume(source,index){
   const i=slots.findIndex(s=>s&&s.source===source&&s.index===index);
   if(i>=0)remove(i);
  }
  return {get,consume,get bytes(){return used},clear(){slots.fill(null);used=0}};
 }
 // Keep each batch until storage acknowledges it. A quota error only affects later batches.
 function recorder(){
  const io=session(),batches=[];
  let frames=0,queue=Promise.resolve(),left=[],right=[],count=0,ended=false;
  function flush(){
   if(!count)return;
   const item={left,right,count,start:frames-count};
   batches.push(item);left=[];right=[];count=0;
   queue=queue.then(async()=>{
    const channels=[item.left,item.right].map(ch=>{
     const pcm=new Float32Array(item.count);let offset=0;
     for(const part of ch){pcm.set(part,offset);offset+=part.length}
     return pcm;
    });
    const saved=await io.store(channels,true);
    if(saved?.length===2&&saved.every(f=>f.size===item.count*4)){
     item.saved=saved;delete item.left;delete item.right;
    }
   });
  }
  function push(l,r){
   if(ended||l.length!==r.length)throw Error('Bloque PCM inválido');
   left.push(l);right.push(r);count+=l.length;frames+=l.length;
   if(count>=65536)flush();
  }
  async function finish(){
   if(ended)throw Error('Toma cerrada');
   ended=true;flush();
   try{
    await queue;
    const out=[new Float32Array(frames),new Float32Array(frames)];
    for(const item of batches){
     if(item.saved){
      const parts=await io.read(item.saved,0,item.count*4);
      parts.forEach((x,i)=>{
       if(x.byteLength!==item.count*4)throw Error('Toma PCM incompleta');
       out[i].set(new Float32Array(x),item.start);
      });
     }else{
      let at=item.start;
      item.left.forEach((l,i)=>{out[0].set(l,at);out[1].set(item.right[i],at);at+=l.length});
     }
    }
    return out;
   }finally{await io.close()}
  }
  return {push,finish,async abort(){ended=true;await queue.catch(()=>{});await io.close()},
   get stored(){return batches.filter(b=>b.saved).length}};
 }
 return {session,recorder,ring};
})();
