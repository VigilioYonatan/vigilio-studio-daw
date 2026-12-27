const path=require('node:path'),fs=require('node:fs'),{chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{const b=await chromium.launch();try{
const p=await openStudio(b,1366,768,false);
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.qa={get P(){return P},UI,makeDefaultDevice,MediaPool,exportProjectPackageInternal,inspectProjectPackage,irInsert,irBuffer,collectUsedMediaAssetIds,collectProjectMediaInventory,DEVICE_AUTOMATION,renderDeviceChain,setDockMode,openFloatingPlugin,startPlayback,stopPlayback,_liveDevNodes};window.VigilioDAW={');
await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);await settle(p);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
await p.evaluate(()=>{const a=qa;a.UI.selTrack=0;const t=a.P.tracks[0];t.instFolded=true;t.devices=[a.makeDefaultDevice('convolver')];a.setDockMode('chain');a.renderDeviceChain();a.openFloatingPlugin(0,t.devices[0].id)});await settle(p);
const el=p.locator('[data-ds-type=convolver] .vd-ir');
const assert=require('node:assert/strict');
const buffer=Buffer.alloc(44+4800*4);
buffer.write('RIFF');buffer.writeUInt32LE(buffer.length-8,4);buffer.write('WAVEfmt ',8);buffer.writeUInt32LE(16,16);
buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(2,22);buffer.writeUInt32LE(48000,24);buffer.writeUInt32LE(192000,28);
buffer.writeUInt16LE(4,32);buffer.writeUInt16LE(16,34);buffer.write('data',36);buffer.writeUInt32LE(buffer.length-44,40);
buffer.writeInt16LE(16384,44+4*60);buffer.writeInt16LE(-8192,46+4*100);
await el.first().locator('input[type=file]').setInputFiles({name:'impulse.wav',mimeType:'audio/wav',buffer});
await p.waitForFunction(()=>qa.P.tracks[0].devices[0].params.assetId,null,{timeout:5000});
const results=await p.evaluate(async()=>{
 const x=qa.P.tracks[0].devices[0].params,id=x.assetId,a=qa.MediaPool.get(id);
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 check(qa.collectProjectMediaInventory().referencedIds.has(id)&&qa.collectUsedMediaAssetIds().has(id),'IR media');
 const sr=a.sr,ctx=new OfflineAudioContext(2,sr,sr);
 const params={...x,wet:100,pre:10,normalize:false,low:0,high:24000};
 const src=ctx.createBufferSource();src.buffer=ctx.createBuffer(2,128,sr);
 for(let i=0;i<2;i++)src.buffer.getChannelData(i)[0]=1;
 const node=qa.irInsert(ctx,src,params);
 node.outG.connect(ctx.destination);src.start();
 const out=await ctx.startRendering();
 const delay=Math.round(.01*sr);
 let max=0;
 for(let ch=0;ch<2;ch++){
  const y=out.getChannelData(ch),ref=a.channels[ch];
  for(let i=0;i<y.length;i++)max=Math.max(max,Math.abs(y[i]-(ref[i-delay]||0)));
 }
 const buf=qa.irBuffer(ctx,params,qa.MediaPool);
 check(buf===qa.irBuffer(ctx,params,qa.MediaPool),'cache');
 const rev=qa.irBuffer(ctx,{...params,end:50,reverse:true},qa.MediaPool);
 check(rev.length===Math.ceil(buf.length/2)&&rev.getChannelData(0).every((v,i)=>v===a.channels[0][rev.length-1-i]),'trim reverse');
 check(!qa.irInsert(ctx,src,{...params,assetId:'missing'}),'missing');
 const other=qa.irBuffer(new OfflineAudioContext(2,128,96000),params,qa.MediaPool);
 check(other.length===9600&&other.getChannelData(0).every(Number.isFinite),'resample');
 return {sr,max};
});
console.log(results);assert.ok(results.max<.0001);
await p.evaluate(async()=>{
 const pack=await qa.exportProjectPackageInternal({forceBlobDownload:true,autoDownload:false,quiet:true,incompletePolicy:'abort'});
 if(!pack.ok)throw Error(JSON.stringify(pack));
 const info=await qa.inspectProjectPackage(new File([pack.blob],'ir.vdawpack'));
 const id=qa.P.tracks[0].devices[0].params.assetId;
 if(info.project.tracks[0].devices[0].params.assetId!==id||!JSON.stringify(info.manifest).includes(id))throw Error('IR package');
});
await p.evaluate(()=>qa.startPlayback(0));
await p.waitForFunction(()=>qa._liveDevNodes.get(qa.P.tracks[0].devices[0].id)?.conv?.buffer,null,{timeout:5000});
await p.evaluate(()=>qa.stopPlayback());
// Four isolated impulse positions expose swaps or dropped crossfeeds.
const quad=Buffer.alloc(44+4800*8);
buffer.copy(quad,0,0,44);
quad.writeUInt32LE(quad.length-8,4);quad.writeUInt16LE(4,22);quad.writeUInt32LE(384000,28);
quad.writeUInt16LE(8,32);quad.writeUInt32LE(quad.length-44,40);
for(let ch=0;ch<4;ch++)quad.writeInt16LE(8192,44+8*(16+ch*100)+2*ch);
await el.first().locator('input[type=file]').setInputFiles({name:'quad.wav',mimeType:'audio/wav',buffer:quad});
await p.waitForFunction(()=>qa.P.tracks[0].devices[0].params.irRightId,null,{timeout:5000});
await p.evaluate(async()=>{
 const params=qa.P.tracks[0].devices[0].params;
 const check=async()=>{
  const par=qa.P.tracks[0].devices[0].params;
  for(const input of [0,1]){
   const ctx=new OfflineAudioContext(2,2048,48000);
   const src=ctx.createBufferSource();src.buffer=ctx.createBuffer(2,128,48000);
   src.buffer.getChannelData(input)[0]=1;
   const node=qa.irInsert(ctx,src,{...par,normalize:false,wet:100,pre:0,low:0,high:24000});
   if(node.conv.buffer.numberOfChannels!==4)throw Error('Quad downmix');
   node.conv.connect(ctx.destination);src.start();
   const rendered=await ctx.startRendering();
   for(const ch of [0,1]){
    const pcm=rendered.getChannelData(ch);
    if(pcm.findIndex(v=>Math.abs(v)>.1)!==16+100*(2*input+ch))throw Error('IR matrix '+[input,ch,pcm.findIndex(v=>Math.abs(v)>.1)]);
   }
  }
 };
 await check();
 if(!qa.collectUsedMediaAssetIds().has(params.irRightId))throw Error('Missing right IR');
 const pack=await qa.exportProjectPackageInternal({forceBlobDownload:true,autoDownload:false,quiet:true,incompletePolicy:'abort'});
 if(!pack.ok)throw Error(JSON.stringify(pack));
 const loaded=await VigilioDAW.loadProjectPackage(new File([pack.blob],'ir.vdawpack'),{quiet:true});
 if(!loaded.ok)throw Error(loaded.error);
 await check();
});
assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
