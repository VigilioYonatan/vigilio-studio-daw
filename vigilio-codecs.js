/* Vigilio codecs v274 */
'use strict';
// One isolated worker per file. Only a single PCM block is outstanding.
let encoder,flac,meta,frames=0,total,bits,format;
const chunks=[];
function append(bytes){if(bytes.length)chunks.push(new Uint8Array(bytes))}
async function setup(cfg){
 ({bits,format,total}=cfg);
 if(format==='mp3'){
  importScripts('./assets/codecs/lame-1.2.7.js');
  encoder=new lamejs.Mp3Encoder(2,cfg.sr,cfg.kbps);
 }else{
  self.FLAC_SCRIPT_LOCATION=new URL('./assets/codecs/',self.location.href).href;
  importScripts('./assets/codecs/libflac.min.wasm.js');
  flac=self.Flac;
  if(!flac.isReady())await new Promise(resolve=>flac.on('ready',resolve));
  encoder=flac.create_libflac_encoder(cfg.sr,2,bits,5,total,true);
  if(!encoder||flac.init_encoder_stream(encoder,append,m=>{meta=m})!==0)throw Error('No se pudo iniciar FLAC.');
 }
}
function encode(data){
 const n=data.byteLength*4/bits;
 if(!Number.isInteger(n)||frames+n>total)throw Error('Bloque PCM incompleto.');
 const pcm=new DataView(data);
 if(format==='mp3'){
  const l=new Int16Array(n),r=new Int16Array(n);
  for(let i=0;i<n;i++){l[i]=pcm.getInt16(i*4,true);r[i]=pcm.getInt16(i*4+2,true)}
  append(encoder.encodeBuffer(l,r));
 }else{
  const samples=new Int32Array(n*2);
  for(let i=0;i<n*2;i++){
   const j=i*3;
   samples[i]=bits===16?pcm.getInt16(i*2,true):(pcm.getInt8(j+2)<<16)|pcm.getUint16(j,true);
  }
  if(!flac.FLAC__stream_encoder_process_interleaved(encoder,samples,n))throw Error('Falló la verificación de FLAC.');
 }
 frames+=n;
}
function finish(){
 if(format==='mp3')append(encoder.flush());
 else{
  const ok=flac.FLAC__stream_encoder_finish(encoder);
  flac.FLAC__stream_encoder_delete(encoder);
  if(!ok||meta?.total_samples!==total)throw Error('Número de muestras FLAC incorrecto.');
  // The streaming API has no seek callback. Complete STREAMINFO after the final frame.
  const header=chunks[0].length===4?chunks[1]:chunks[0].subarray(4);
  if(header.length<38)throw Error('Cabecera FLAC incompleta.');
  for(const [offset,value] of [[8,meta.min_framesize],[11,meta.max_framesize]]){
   header[offset]=value>>16;header[offset+1]=value>>8;header[offset+2]=value;
  }
  if(/^[a-f0-9]{32}$/i.test(meta.md5sum))
   for(let i=0;i<16;i++)header[22+i]=parseInt(meta.md5sum.slice(i*2,i*2+2),16);
 }
 return new Blob(chunks,{type:format==='mp3'?'audio/mpeg':'audio/flac'});
}
self.onmessage=async({data})=>{
 try{
  if(data instanceof ArrayBuffer)encode(data);
  else await setup(data);
  self.postMessage(frames===total?{blob:finish()}:{frames});
 }catch(e){self.postMessage({error:String(e.message||e)})}
};
