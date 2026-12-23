// Reproducible dry instrument comparison. VD_INSTRUMENT_DIR optionally writes
// two mono WAVs. The only level adjustment is a constant gain per four seconds.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const parts=[['vbrass','trumpetBb'],['vwoodwinds','altoSax'],['vwoodwinds','flute'],['vguitarpro','Modern Humbucker']];
function save(name,blocks){
 const data=Buffer.concat(blocks.map(x=>Buffer.from(x,'base64')));
 const h=Buffer.alloc(44);
 h.write('RIFF');h.writeUInt32LE(36+data.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);
 h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(48000,24);h.writeUInt32LE(96000,28);
 h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(data.length,40);
 fs.writeFileSync(path.join(process.env.VD_INSTRUMENT_DIR,name+'.wav'),Buffer.concat([h,data]));
}
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1440,940,false);
  await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(p);
  const old=[],current=[];
  for(const [pid,model] of parts){
   const r=await p.evaluate(async([pid,model])=>{
    const d=VigilioDAW;
    const phrase=[[0,64,68,.24],[.32,64,89,.24],[.64,64,110,.24],[.96,67,94,.39],[1.34,69,99,.31],[1.64,71,103,1.45]];
    async function render(detail,rate=48000){
     const ctx=new OfflineAudioContext(1,4*rate,rate);
     const tr={id:'dry',kind:'vinst',pluginId:pid,pluginParams:{model,natural:true,advanced:true,acousticDetail:true,...(detail===null?{}:{windMotion:detail,stringMotion:detail})}};
     for(const [t,n,v,len] of phrase)d.triggerVInstNote(ctx,tr,n,v,t,len,ctx.destination,{offline:true,position:t});
     const x=(await ctx.startRendering()).getChannelData(0);
     if(!x.every(Number.isFinite)||!x.some(z=>Math.abs(z)>.0001))throw Error('invalid render '+model);
     return x;
    }
    const a=await render(false),old=await render(null),z=await render(true),twice=await render(true);
    function diff(x,y){let s=0;for(let i=0;i<x.length;i++)s=Math.max(s,Math.abs(x[i]-y[i]));return s}
    const rms=(x,start,end)=>Math.sqrt(x.slice(start,end).reduce((s,y)=>s+y*y,0)/(end-start));
    function encode(x){
     const peak=x.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
     const gain=Math.min(.83/peak,.1/rms(x,0,x.length));
     const u=new Uint8Array(Int16Array.from(x,y=>Math.round(32767*y*gain)).buffer);
     let raw='';for(let i=0;i<u.length;i+=8192)raw+=String.fromCharCode(...u.subarray(i,i+8192));
     return btoa(raw);
    }
    const strengths=[0,.32,.64].map(t=>rms(z,t*48000,t*48000+8000));
    return {change:diff(a,z),legacy:diff(a,old),difference:diff(z,twice),strengths,peak:z.reduce((s,v)=>Math.max(s,Math.abs(v)),0),a:encode(a),z:encode(z)};
   },[pid,model]);
   const {a,z,...metrics}=r;
   old.push(a);current.push(z);console.log(model,metrics);
   assert.ok(r.peak<1&&r.change>.0001&&r.legacy<.00001&&r.difference<.00001,model);
   assert.ok(r.strengths[2]>r.strengths[0],model+' velocity');
  }
  assert.deepEqual(errors,[]);
  if(process.env.VD_INSTRUMENT_DIR){save('Antes_221',old);save('Ahora_221',current)}
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
