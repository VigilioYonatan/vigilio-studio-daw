const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

async function checkStrings(){
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1366,840,false);
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
  await page.locator('[data-addvinst=vorchestra]').first().evaluate(el=>el.click());
  await settle(page);
  const panel=page.locator('.vd-orchestra');
  assert.equal(await panel.locator('[data-visel=model] option').count(),10);
  assert.equal(await panel.locator('[data-visel=style] option').count(),12);
  // A real pointer click used to miss when the QWERTY focus tag appeared.
  await panel.locator('[data-visel=style]').selectOption('portamento');
  await settle(page);
  const button=panel.locator('[data-viaud]');
  const x=(await button.boundingBox()).x;
  await button.click();
  assert.ok(Math.abs((await button.boundingBox()).x-x)<1,'button moved on focus');
  await page.waitForFunction(()=>document.querySelector('[data-os-info]').textContent.includes('Portamento'));
  assert.equal(await panel.locator('[data-os-string].active').count(),1);
  await panel.locator('[data-visel=style]').selectOption('harmonics');
  await settle(page);
  await button.click();
  await page.waitForFunction(()=>document.querySelector('[data-os-info]').textContent.includes('Armónico 2'));
  await page.waitForFunction(()=>document.querySelector('[data-br-note]').textContent==='—');
  const report=await page.evaluate(async()=>{
   const api=VigilioOrchestralStrings,d=VigilioDAW,arts=Object.keys(api.arts);
   let peak=0,renders=0;
   for(const advanced of [false,true])for(const sr of [44100,48000,96000])for(const model of Object.keys(api.models)){
    const m=api.get(model),ctx=new OfflineAudioContext(2,9*sr,sr);
    const tr={id:model,pluginId:'vorchestra',pluginParams:{...api.defaults,model,advanced,natural:false,friction:0}};
    const note=(at,p,dur,art)=>d.triggerVInstNote(ctx,tr,p,101,at,dur,ctx.destination,{offline:true,art});
    for(const [i,art] of arts.entries()){
     note(i*.75,m.root+2,.23,'sustain');
     const meta=note(i*.75+.23,m.root+7,.37,art);
     if(meta.art!==art)throw Error('wrong articulation '+art);
    }
    const audio=await ctx.startRendering(),l=audio.getChannelData(0),r=audio.getChannelData(1);
    const shapes=new Set();
    for(const [i,art] of arts.entries()){
     let v=0,side=0,h=17;
     for(let j=Math.ceil((i*.75+.23)*sr);j<(i*.75+.73)*sr;j++){
      v=Math.max(v,Math.abs(l[j]),Math.abs(r[j]));
      side+=Math.abs(l[j]-r[j]);
      h=(Math.imul(31,h)+Math.round(l[j]*10000))|0;
     }
     if(!(v>.001&&v<1)||((side>0)!==(m.count>1)))throw Error([model,art,sr,v,side].join(' '));
     shapes.add(h);peak=Math.max(peak,v);renders++;
    }
    if(shapes.size!==arts.length)throw Error('indistinct gestures '+model);
   }
   if(api.partial(api.get('violin'),67)?.h!==2||api.partial(api.get('orchestra'),55))throw Error('harmonics');
   // Sustain/seek and deterministic Natural variation use the same path as export.
   async function render(model,art,elapsed=0,spread=64){
    const ctx=new OfflineAudioContext(2,24000,48000);
    const tr={id:model,pluginId:'vorchestra',pluginParams:{...api.defaults,model,spread}};
    const meta=d.triggerVInstNote(ctx,tr,69,105,0,.43,ctx.destination,{art,elapsed,offline:true,position:.125});
    const buf=await ctx.startRendering();
    return {l:buf.getChannelData(0),r:buf.getChannelData(1),meta};
   }
   const a=await render('violin','sustain'),b=await render('violin','sustain');
   if(a.l.some((x,i)=>Math.abs(x-b.l[i])>1e-6))throw Error('irreproducible render');
   const mid=await render('cello','sustain',.45);
   if(!mid.l.some(x=>Math.abs(x)>.01))throw Error('seek lost sustained note');
   const end=await render('violas','spiccato',.45);
   if(!end.meta.expired||end.l.some(x=>x!==0))throw Error('seek replayed a short bow');
   const mono=await render('orchestra','legato',0,0);
   if(mono.l.some((x,i)=>Math.abs(x-mono.r[i])>1e-6))throw Error('spread zero');
   // Compare both audio graphs sample by sample. MIDI channels interleave
   // so using just the last note, or a single chord across channels, fails.
   async function chords(liveSources,lanes,advanced){
    const ctx=new OfflineAudioContext(2,62400,48000),links=[];
    const tr={id:'chord',pluginId:'vorchestra',pluginParams:{...api.defaults,model:'orchestra',advanced,players:8}};
    for(const [t,notes] of [[0,[[48,0],[56,1],[67,0]]],[.55,[[50,0],[69,0],[73,1]]]]){
     for(const [pitch,channel] of notes){
      const m=d.triggerVInstNote(ctx,tr,pitch,90,t,.55,ctx.destination,{
       offline:!liveSources,liveSources,position:t,channel,art:'portamento',lanes,
       from:t,index:(events,x)=>events.findLastIndex(([time])=>time<=x),at:x=>x
      });
      if(advanced&&(m.players!==8||m.bow!=='down'))throw Error('portamento changed direction or section size');
      if(t)links.push(m.linkedFrom);
     }
    }
    if(links.join()!=='48,67,56')throw Error('wrong voice leading '+links.join());
    return ctx.startRendering();
   }
   let diff=0;
   for(const advanced of [false,true])for(const lanes of [undefined,{expression:[[0,66],[.3,120],[.77,57]]},
    {breath:[[0,88],[.2,42],[.91,106]],bend:[[0,8192],[.3,13000]]}]){
    const live=await chords([],lanes,advanced),offline=await chords(null,lanes,advanced);
    for(const ch of [0,1]){
     const l=live.getChannelData(ch),r=offline.getChannelData(ch);
     for(let i=0;i<l.length;i++)diff=Math.max(diff,Math.abs(l[i]-r[i]));
    }
   }
   if(!(diff<.00001))throw Error('live and export diverged '+diff);
   // Compare control endpoints on the technique that actually uses them.
   for (const [param,[,min,max]] of Object.entries(api.controls)){
    const model=['spread','players','freedom'].includes(param)?'violins':'violin';
    const art=param==='joinMs'?'legato':param==='glide'?'portamento':param==='tremRate'?'tremolo':'sustain';
    const outs=[];
    for (const value of [min,max]){
     const tr={id:param,pluginId:'vorchestra',pluginParams:{...api.defaults,advanced:true,bowMotion:param==='rebow',acousticDetail:param==='rebow',model,[param]:value}};
     const seconds=param==='rebow'?4:1;
     const ctx=new OfflineAudioContext(2,48000*seconds,48000);
     if(art==='portamento'||art==='legato')d.triggerVInstNote(ctx,tr,62,89,0,.2,ctx.destination,{offline:true});
     d.triggerVInstNote(ctx,tr,69,102,.2,seconds-.4,ctx.destination,{offline:true,position:0,art});
     outs.push((await ctx.startRendering()).getChannelData(0));
    }
    const delta=outs[1].reduce((v,x,i)=>v+(x-outs[0][i])**2,0)/outs[1].length;
    if(!(delta>1e-9))throw Error('inactive control '+param);
   }
   return {renders,peak,diff};
  });
  console.log(report);
  assert.equal(report.renders,720);
  await page.locator('[data-nb=vorchestra]').first().evaluate(b=>b.click());
  await settle(page);
  await page.selectOption('#nbMode','both');
  await page.click('#nbApply');await settle(page);
  await page.evaluate(()=>{
   const d=VigilioDAW,c=d.getProject().clips[0];
   d.openClipInDetailView(c);d.getUIState().selNotes=new Set([0]);d.renderDetailStrip();
  });
  await page.locator('#vdPrNumArt').evaluate(el=>{
   el.value='pizzicato';el.dispatchEvent(new Event('change',{bubbles:true}));
  });
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips[0].notes[0].art),'pizzicato');
  const bank=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject(),b=VigilioNativeBank,entries=b.search({family:'vorchestra'});p.bars=30;p.clips=[];
   let peak=0,minPeak=1,count=0;
   for(const [i,e] of entries.entries()){
    if(i)d.addVInstTrack(e.family,e.model);
    const t=p.tracks[i];t.pluginParams=structuredClone(e.params);t.name=e.title;t.arm=false;
    const {notes}=b.detail(e);p.clips.push({id:'string'+i,track:i,start:i,len:1,kind:'midi',notes,name:e.title});
    const m=VigilioOrchestralStrings.get(e.model);
    const ctx=new OfflineAudioContext(1,48000,48000);
    for(const [j,pitch] of [m.lo,m.hi].entries())d.triggerVInstNote(ctx,t,pitch,127,.5*j,.3,ctx.destination,{offline:true});
    const pcm=(await ctx.startRendering()).getChannelData(0);
    for(const j of [0,24000]){
     const v=pcm.subarray(j,j+24000).reduce((a,x)=>Math.max(a,Math.abs(x)),0);
     if(!(v>0.001&&v<1))throw Error(e.title+' peak '+v);
     peak=Math.max(peak,v);minPeak=Math.min(minPeak,v);count++;
    }
   }
   const pkg=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pkg.ok)throw Error(pkg.error);
   const loaded=await d.loadProjectPackage(new File([pkg.blob],'all.vdawpack'),{quiet:true});if(!loaded.ok)throw Error(loaded.error);
   const q=d.getProject();
   const issues=entries.filter((e,i)=>Object.entries(e.params).some(([k,v])=>q.tracks[i]?.pluginParams[k]!==v)||b.detail(e).notes.some((n,j)=>Object.entries(n).some(([k,v])=>q.clips[i]?.notes[j]?.[k]!==v)));
   return {tracks:q.tracks.length,clips:q.clips.length,changed:issues.map(e=>e.title),count,peak,minPeak}
  });
  assert.equal(bank.tracks,30);
  assert.equal(bank.clips,30);
  assert.deepEqual(bank.changed,[]);
  console.log(bank);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
(async()=>{
 await checkStrings();
 await require('./test-brass-live.cjs')(false,true);
})().catch(err=>{console.error(err);process.exitCode=1});
