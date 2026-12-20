// Run with Playwright Chromium, as in test-piano.cjs.
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  await page.evaluate(()=>{
   const d=VigilioDAW;d.loadTemplate('empty_master');d.addVInstTrack('vguitarpro',null,{starter:true});
  });
  await settle(page);
  const stats=await page.evaluate(async()=>{
   const d=VigilioDAW,g=VigilioGuitar,p=g.defaults;
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const peak=a=>a.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
   const rms=a=>Math.sqrt(a.reduce((v,x)=>v+x*x,0)/a.length);
   const render=async(notes,params={},sr=48000,seconds=1)=>{
    const ctx=new OfflineAudioContext(1,Math.ceil(sr*seconds),sr);
    const tr={pluginId:'vguitarpro',id:'g',pluginParams:params};
    for(const [n,t,dur,art,extra] of notes)d.triggerVInstNote(ctx,tr,n,103,t,dur,ctx.destination,{offline:true,bpm:120,art,...extra});
    return (await ctx.startRendering()).getChannelData(0);
   };
   let cases=0;
   for(const sr of [44100,48000,96000])for(const model of Object.keys(g.models)){
    const x=await render([[40,0,.2],[64,.26,.2],[83,.52,.2]],{model},sr);
    for(const start of [0,.26,.52]){
     const a=peak(x.slice(sr*start,sr*(start+.2)));
     check(a>.001&&a<1,model+' peak at '+sr+' '+a);
    }
    cases++;
   }
   const attack=await render(Array.from({length:6},(_,i)=>[69,i*.25,.22]),{},48000,1.6);
   const levels=Array.from({length:6},(_,i)=>rms(attack.slice(i*12000,i*12000+9000)));
   check(Math.min(...levels)>.8*Math.max(...levels),'voice stealing fades previous notes');
   const sustain=await render([[40,0,15]],{sustain:170},44100,15.5);
   for(const sec of [1,4,8,14])check(rms(sustain.slice(sec*44100,(sec+.2)*44100))>.00005,'sustain '+sec);
   check(!peak(sustain.slice(15.32*44100)),'tail stuck');
   const soft=await render([[57,0,4]],{tremolo:16},48000,4);
   const strong=await render([[57,0,4]],{tremolo:100},48000,4);
   check(rms(strong.slice(144000))>rms(soft.slice(144000))*2,'continuous tremolo');
   const fresh=await render([[57,0,2]],{},48000,2);
   const seek=await render([[57,0,.5,'',{elapsed:1.5}]]);
   check(rms(seek.slice(0,4800))<rms(fresh.slice(0,4800))*.65,'restarted attack on seek');
   for(const art of Object.keys(g.arts)){
    const a=peak(await render([[57,0,.6,art]]));
    check(art==='stop'?a===0:a>0&&a<1,'art '+art+' peak '+a);
   }
   const open=g.shape(p,g.rhythm);
   check(open.map(x=>x.fret).join()==='0,2,2,1,0','open Am');
   check(g.positions(p,64).length===5,'E4 positions');
   check(g.strings({...p,model:'Eight String'}).length===8,'8 strings');
   const x=g.pattern(p,{...g.rhythm,steps:'DXU·',bars:2},120,16);
   check(x[5].art==='dead'&&x[6].string===1,'direction and muted hit');
   check(Math.abs(x[1].s*125-p.strumMs)<1e-6,'picking time');
   check(g.parse('E2_s6_palmMute_v2_rr1.flac').part==='palmMute','sample articulation');
   return {cases,techniques:Object.keys(g.arts).length,patterns:Object.keys(g.patterns).length};
  });
  console.log(stats);
  assert.equal(stats.cases,72);
  await page.locator('.gp [data-viopenfloat]').first().click();await settle(page);
  const gp=page.locator('.vd-pwin-body .gp').first();
  const click=async s=>{await gp.locator(s).first().click();await settle(page)};
  const tab=n=>click('[data-gpt="'+n+'"]');
  const button=id=>click('[data-gp="'+id+'"]');
  const state=()=>page.evaluate(()=>VigilioDAW.getProject().tracks[0].pluginParams);
  await button('ref');await gp.locator('[data-visel=model]').selectOption('Dreadnought');
  await settle(page);await button('ab');assert.equal((await state()).model,'Vintage Single Coil');
  await click('[data-gpn="64"][data-string="2"]');
  await tab(2);
  await gp.locator('[data-gpr=style]').selectOption('Chicha');await settle(page);
  await button('play');await page.waitForTimeout(180);await button('stop');
  await button('insert');await tab(5);
  const first=await gp.locator('[data-tabnote]').count();assert.ok(first>=10);
  await click('[data-tabnote="0"]');
  await gp.locator('[data-tab-edit]').selectOption('5');
  await gp.locator('[data-gp-fret]').fill('2');await button('edit');
  const n=await page.evaluate(()=>VigilioDAW.getProject().clips.at(-1).notes[0]);
  assert.equal(n.p,47);assert.equal(n.string,5);
  await tab(4);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('/assets/guitar/')).length),0);
  for(const [bank,count] of [['electric',17],['acoustic',37],['nylon',28]]){
   await click('[data-gp-bank="'+bank+'"]');
   await page.waitForFunction(b=>VigilioDAW.getProject().tracks[0].pluginParams.zones.some(x=>x.library===b),bank,{timeout:15000});
   assert.equal((await state()).zones.length,count);
  }
  const impulse=Buffer.from(await page.evaluate(async()=>{
   const wav=new AudioBuffer({length:2205,numberOfChannels:2,sampleRate:44100});
   for(let i=0;i<2;i++){const x=wav.getChannelData(i);x[0]=.65;x[39]=.2;x[90]=-.12}
   return [...new Uint8Array(await vdAcademyTools.arrWav(wav).arrayBuffer())];
  }));
  await tab(3);
  for(const slot of [1,2]){
   const chooser=page.waitForEvent('filechooser');
   await button(slot===1?'ir':'ir2');
   await (await chooser).setFiles({name:'Cab_'+slot+'.wav',mimeType:'audio/wav',buffer:impulse});
   await page.waitForFunction(slot=>VigilioDAW.getProject().tracks[0].pluginParams.zones.some(z=>z.ir===slot),slot);
   await settle(page);
  }
  await gp.locator('[data-gp-blend]').fill('37');
  await gp.locator('[data-gp-blend]').dispatchEvent('change');
  await settle(page);
  assert.equal((await state()).irBlend,37);
  await button('fx-gate');
  assert.ok(await page.evaluate(()=>VigilioDAW.getProject().tracks[0].devices.some(d=>d.type==='gate')));
  await page.evaluate(()=>{VigilioDAW.getProject().tracks[0].devices.find(d=>d.type==='gate').on=false});
  const result=await page.evaluate(async()=>{
   const d=VigilioDAW,p=d.getProject();p.bars=2;
   const render=async()=>(await d.renderOffline(48000,2)).getChannelData(0);
   const diff=(a,b)=>a.reduce((v,x,i)=>Math.max(v,Math.abs(x-b[i])),0);
   const before=await render();
   p.tracks[0].pluginParams.engine='Physical';
   const dry=await render();
   p.tracks[0].pluginParams.engine='Hybrid';
   const pack=await d.exportProjectPackage({autoDownload:false,useSavePicker:false,quiet:true});
   if(!pack.ok)throw Error(pack.error);
   const r=await d.loadProjectPackage(new File([pack.blob],'Guitar.vdawpack'),{quiet:true});
   if(!r.ok)throw Error(r.error);
   const again=await render();
   return {diff:diff(before,again),hybrid:diff(before,dry),size:pack.blob.size,notes:d.getProject().clips.at(-1).notes.length};
  });
  console.log(result);
  assert.ok(result.diff<.0001&&result.hybrid>.001&&result.size>2000000);
  assert.equal((await state()).irBlend,37);
  assert.equal((await state()).zones.filter(x=>x.ir).length,2);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
