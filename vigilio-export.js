/* Vigilio export v286 */
window.vdWavExport=async function(chans,sr,bits,opts,progress,{_detRand,encodeWavChannels,_vdBuildWavHeader,vdYieldSlice}){
 // A single PRNG for the whole file, never restart a noise pattern at block boundaries.
 if(bits!==32&&opts.dither!==false&&opts.renderSeed)opts={...opts,random:_detRand(opts.renderSeed)};
 const length=chans[0].length, block=65536;
 if(length<=block)return encodeWavChannels(chans,sr,bits,opts);
 const chunks=[_vdBuildWavHeader(length,sr,bits)];
 let workStart=performance.now(), lastPercent=0;
 for(let i=0;i<length;i+=block){
  opts.checkCurrent?.();
  const pcm=chans.map(ch=>ch.subarray(i,Math.min(i+block,length)));
  chunks.push(encodeWavChannels(pcm,sr,bits,opts).slice(44));
  if(progress){
   const percent=Math.min(100,Math.floor((i+block)*100/length));
   if(percent-lastPercent>=10){progress(percent);lastPercent=percent;}
  }
  if(performance.now()-workStart>=8){await vdYieldSlice();workStart=performance.now();}
 }
 return new Blob(chunks,{type:'audio/wav'});
};

// Use exactly the WAV quantizer, including its continuous seeded dither sequence.
window.vdEncodeDelivery=function(chans,sr,bits,opts,{_detRand,encodeWavChannels}){
 const {format,signal,kbps=320}=opts,total=chans[0].length;
 if(!total||!['mp3','flac'].includes(format)||![16,24].includes(bits))throw Error('Selecciona PCM de 16 o 24 bits.');
 if(format==='mp3'&&(bits!==16||![44100,48000].includes(sr)||![128,192,256,320].includes(kbps)))
  throw Error('MP3 requiere 44,1 o 48 kHz y entrada de 16 bits.');
 signal?.throwIfAborted();
 const worker=new Worker(new URL('vigilio-codecs.js',document.baseURI));
 const random=opts.renderSeed?_detRand(opts.renderSeed):Math.random;
 return new Promise((resolve,reject)=>{
  let timer;
  const cancel=()=>reject(signal.reason);
  const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>reject(Error('El codificador no responde.')),60000)};
  signal?.addEventListener('abort',cancel,{once:true});
  worker.onerror=e=>reject(Error(e.message||'No se pudo iniciar el codificador local.'));
  worker.onmessage=async({data})=>{
   try{
    if(data.error)throw Error(data.error);
    signal?.throwIfAborted();opts.checkCurrent?.();
    if(data.blob){resolve(data.blob);return}
    const i=data.frames;
    opts.onStage?.('encode',Math.floor(i*100/total));
    const block=chans.map(x=>x.subarray(i,i+32768));
    const pcm=await encodeWavChannels(block,sr,bits,{dither:opts.dither,random}).slice(44).arrayBuffer();
    signal?.throwIfAborted();arm();worker.postMessage(pcm,[pcm]);
   }catch(e){reject(e)}
  };
  arm();worker.postMessage({format,sr,bits,kbps,total});
  worker.cleanup=()=>{clearTimeout(timer);signal?.removeEventListener('abort',cancel)};
 }).finally(()=>{worker.cleanup?.();worker.terminate()});
};

window.vdCheckDelivery=async function(blob,sr,signal){
 signal?.throwIfAborted();
 const ctx=new OfflineAudioContext(2,1,sr);
 const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
 signal?.throwIfAborted();
 const ch=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
 const code=window.__vdPcmAnalyzerSource()+'\nself.onmessage=e=>postMessage(analyzePcm(e.data.ch,e.data.sr));';
 const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
 let worker,stop;
 try{
  worker=new Worker(url);
  const metrics=await new Promise((resolve,reject)=>{
   stop=()=>reject(signal.reason);
   signal?.addEventListener('abort',stop,{once:true});
   worker.onmessage=e=>resolve(e.data);
   worker.onerror=e=>reject(Error(e.message||'Falló el análisis.'));
   worker.postMessage({ch,sr},ch.map(x=>x.buffer));
  });
  return {...metrics,durationSec:decoded.duration,frames:decoded.length};
 }finally{
  signal?.removeEventListener('abort',stop);
  worker?.terminate();URL.revokeObjectURL(url);
 }
};
