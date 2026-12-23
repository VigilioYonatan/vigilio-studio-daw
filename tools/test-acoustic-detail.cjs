// Reproducible dry instrument comparison. VD_INSTRUMENT_DIR optionally writes
// two mono WAVs. The only level adjustment is a constant gain per four seconds.
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const parts=[['vorchestra','violin'],['vbrass','trumpetBb'],['vwoodwinds','altoSax'],['vwoodwinds','flute'],['vguitarpro','Modern Humbucker'],['vpiano','concert']];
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
     const tr={id:'dry',kind:'vinst',pluginId:pid,pluginParams:{model,natural:true,advanced:true,...(detail===null?{}:{acousticDetail:detail})}};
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
  if(process.env.VD_INSTRUMENT_DIR){save('Classic',old);save('Detail',current)}
  for(const pid of new Set(parts.map(r=>r[0]))){
   await p.evaluate(id=>VigilioDAW.addVInstTrack(id,null,{starter:true}),pid);await settle(p);
   if(pid==='vguitarpro'){
    await p.locator('[data-gpt="1"]').last().evaluate(el=>el.click());await settle(p);
   }
   const button=p.locator('[data-vitog=acousticDetail]').last();
   assert.equal(await button.getAttribute('aria-pressed'),'true',pid);
   if(pid==='vpiano'){
    await p.locator('[data-vp-copy]').last().evaluate(el=>el.click());await settle(p);
   }
   await button.evaluate(el=>el.click());await settle(p);
   assert.equal(await button.getAttribute('aria-pressed'),'false',pid);
   const restore=pid==='vpiano'?p.locator('[data-vp-swap]').last():button;
   await restore.evaluate(el=>el.click());await settle(p);
   assert.equal(await button.getAttribute('aria-pressed'),'true',pid+' restored');
  }
  const count=await p.evaluate(async()=>{
   const d=VigilioDAW;
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const loaded=await d.loadProjectPackage(new File([pack.blob],'detail.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
   return d.getProject().tracks.filter(t=>t.pluginParams?.acousticDetail===true).length;
  });
  assert.equal(count,5);
  const checks=await p.evaluate(async list=>{
   const result=[];
   for(const sr of [44100,48000,96000]){
    for(const [pid,model] of list){
     const ctx=new OfflineAudioContext(1,Math.round(sr*1.65),sr);
     const tr={id:'verify',kind:'vinst',pluginId:pid,pluginParams:{model,natural:true,advanced:true,acousticDetail:true}};
     const play=(n,v,t,d,extra={})=>VigilioDAW.triggerVInstNote(ctx,tr,n,v,t,d,ctx.destination,{offline:true,position:t,...extra});
     play(62,88,0,.15);play(65,100,.15,.18,{art:'legato'});play(76,127,.42,.26);play(64,100,.85,.32,{elapsed:.31});
     const x=(await ctx.startRendering()).getChannelData(0);
     if(!x.every(Number.isFinite)||!x.slice(sr*.89,sr*1.1).some(y=>Math.abs(y)>.0001))throw Error(model+' failed at '+sr);
     const max=x.reduce((m,y)=>Math.max(m,Math.abs(y)),0);
     if(max>=1)throw Error(model+' peak '+max+' @ '+sr);
     result.push(max);
    }
   }
   return result;
  },parts);
  console.log('Five tracks reopened, register, legato and seek checks',checks.length,'peak',Math.max(...checks));
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
