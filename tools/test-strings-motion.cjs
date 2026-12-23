const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const fs=require('node:fs'),path=require('node:path');
function wave(pcm,rate){
 const h=Buffer.alloc(44);
 h.write('RIFF');h.writeUInt32LE(pcm.length+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);
 h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(rate,24);h.writeUInt32LE(rate*2,28);
 h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
 return Buffer.concat([h,pcm]);
}
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,940,false);
  await page.evaluate(()=>{VigilioDAW.loadTemplate('empty_master');VigilioDAW.addVInstTrack('vorchestra',null,{starter:true})});
  await settle(page);
  const panel=page.locator('.vd-orchestra').last();
  await panel.locator('.br-help summary').click();
  await settle(page);
  const motion=panel.locator('[data-vitog=bowMotion]');
  assert.equal(await motion.getAttribute('aria-pressed'),'true');
  await motion.click();await settle(page);
  assert.equal(await motion.getAttribute('aria-pressed'),'false');
  await motion.click();await settle(page);
  if(process.env.VD_INSTRUMENT_DIR){
   await page.locator('.vd-viewinst-btn[data-devfloat^=inst_]').click();await settle(page);
   await panel.locator('[data-os-import]').scrollIntoViewIfNeeded();
   await page.locator('.vd-pwin').last().screenshot({path:path.join(process.env.VD_INSTRUMENT_DIR,'strings220.png')});
  }
  const report=await page.evaluate(async demo=>{
   const d=VigilioDAW,api=VigilioOrchestralStrings;
   const base=d.getProject().tracks.find(t=>t.pluginId==='vorchestra').pluginParams;
   if(!base.bowMotion||!base.divisi||base.takeMix!==0)throw Error('initial settings');
   const shrink=new OfflineAudioContext(2,24000,48000);
   const reduced=d.triggerVInstNote(shrink,{id:'small',pluginId:'vorchestra',pluginParams:{...base,model:'violins',players:2}},64,90,0,.31,shrink.destination,{offline:true,desks:[0,2,4,6]});
   if(reduced.players!==1||reduced.desks[0]!==0)throw Error('player automation');
   await shrink.startRendering();
   const triad=[60,64,67].map(p=>({p,s:0,d:6}));
   const notes=[...triad,{p:76,s:1,d:1,muted:true},{p:76,s:1,d:2,channel:2}];
   const map=api.divide({players:6},notes);
   if(new Set(triad.flatMap(n=>map.get(n))).size!==6||triad.some(n=>map.get(n).length!==2)||map.has(notes[3])||map.get(notes[4]).length!==6)throw Error('divisi');
   const moving=[{p:48,s:0,d:12},{p:62,s:2,d:3},{p:67,s:2,d:3},{p:64,s:6,d:5}];
   const seats=api.divide({players:5},moving);
   if(new Set(moving.slice(0,3).flatMap(n=>seats.get(n))).size!==5||moving.some(n=>!seats.get(n).length))throw Error('held desk');
   if([...api.divide({players:2},triad).values()].some(s=>!s.length))throw Error('lost pitch');
   async function render(params={},rate=48000,live=false,seconds=6){
    const ctx=new OfflineAudioContext(1,Math.round(rate*seconds),rate);
    const tr={id:'section',pluginId:'vorchestra',pluginParams:{...base,...params}};
    function play(n,t,d,art='sustain',extra={}){
     return window.VigilioDAW.triggerVInstNote(ctx,tr,n,98,t,d,ctx.destination,{offline:!live,position:t,art,...extra});
    }
    if(live){
     const sources=[],keys=triad.map((n,i)=>play(n.p,i*.018,3,'sustain',{held:true,liveSources:sources}));
     keys.forEach((k,i)=>k.release(.4+i*.19,.093));
    }else if(params.model==='violins'){
     for(const n of triad)play(n.p,0,seconds-.3,'sustain',{desks:map.get(n)});
    }else{
     play(64,0,seconds-1.72);
     const small=play(65,seconds-1.72,.49,'legato');
     const large=play(76,seconds-1.23,.91,'legato');
     if(tr.pluginParams.bowMotion&&!(small.joinMs<large.joinMs))throw Error('join interval');
    }
    const x=(await ctx.startRendering()).getChannelData(0);
    if(!x.every(Number.isFinite)||x.some(y=>Math.abs(y)>=1))throw Error('invalid PCM');
    return x;
   }
   const rms=x=>Math.sqrt(x.reduce((s,y)=>s+y*y,0)/x.length);
   const delta=(x,y)=>rms(x.map((v,i)=>v-y[i]));
   const a=await render({bowMotion:false}),b=await render(),c=await render({model:'violins',players:6});
   if(delta(a,b)<.001||delta(b,await render())>.00001||rms(await render({pressure:0}))>.00001)throw Error('A/B, repeatability or pressure');
   for(const sr of [44100,48000,96000]){
    const x=await render({model:'violins',players:6},sr,true,1.5);
    if(rms(x)<.001||rms(x.slice(sr))>1e-6)throw Error('live release');
   }
   const encode=x=>{
    const amp=Math.min(.135/rms(x),.92/x.reduce((m,y)=>Math.max(m,Math.abs(y)),0));
    const data=new Uint8Array(Int16Array.from(x,y=>Math.round(32767*amp*y)).buffer);
    let s='';for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
    return btoa(s);
   };
   return {rms:[a,b,c].map(rms),delta:delta(a,b),clips:demo?[a,b,c].map(encode):[]};
  },!!process.env.VD_INSTRUMENT_DIR);
  if(report.clips.length)fs.writeFileSync(path.join(process.env.VD_INSTRUMENT_DIR,'Vigilio_220_Strings_AB.wav'),wave(Buffer.concat(report.clips.map(s=>Buffer.from(s,'base64'))),48000));
  console.log(report.rms,report.delta);
  // Analytic fixtures, not part of the native bank.
  const fixture=(name,hz)=>({name,mimeType:'audio/wav',buffer:wave(Buffer.from(Int16Array.from({length:16000},(_,i)=>Math.round(9000*Math.sin(i*2*Math.PI*hz/32000))).buffer),32000)});
  await panel.locator('[data-os-files]').setInputFiles([fixture('C4_v1_rr1.wav',261.63),fixture('C4_v1_rr2.wav',523.25)]);
  await page.waitForFunction(()=>VigilioDAW.getProject().tracks.find(t=>t.pluginId==='vorchestra').pluginParams.zones?.length===2,null,{timeout:5000});
  await settle(page);
  await panel.locator('[data-os-mix]').fill('100');
  const res=await page.evaluate(async()=>{
   const d=VigilioDAW;
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const loaded=await d.loadProjectPackage(new File([pack.blob],'strings.vdawpack'),{quiet:true});
   if(!loaded.ok)throw Error(loaded.error);
   const track=d.getProject().tracks.find(t=>t.pluginId==='vorchestra');
   if(track.pluginParams.takeMix!==100||track.pluginParams.zones.length!==2)throw Error('lost take');
   const ctx=new OfflineAudioContext(1,48000*4,48000);
   const play=(p,t,art='sustain',extra={})=>d.triggerVInstNote(ctx,track,p,94,t,.84,ctx.destination,{offline:true,position:t,take:{index:t},art,...extra});
   const ids=[play(60,0),play(60,1),play(60,2,'legato'),play(67,3),play(60,3.1,'sustain',{elapsed:.62})].map(m=>m.recording??null);
   const x=(await ctx.startRendering()).getChannelData(0);
   if(!x.every(Number.isFinite)||!x.slice(29000,39000).some(y=>Math.abs(y)>.01))throw Error('missing fallback');
   return ids;
  });
  assert.deepEqual(res,['C4_v1_rr1.wav','C4_v1_rr2.wav',null,null,null]);
  assert.deepEqual(errors,[]);
  console.log('Strings motion, divisi, live release, legato, recording round trip OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
