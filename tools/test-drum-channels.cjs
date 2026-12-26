const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1460,940,false);
  const i=await page.evaluate(()=>{
   const a=VigilioDAW;
   a.addTrack('drum');
   const q=a.getProject(),idx=q.tracks.length-1;
   Object.assign(q,{loopStart:0,loopEnd:1,tsNum:4,tsDen:4,bpm:120,tempoMap:[]});
   q.tracks.forEach(t=>{t.solo=false;t.mute=false;});
   Object.assign(q.tracks[idx],{sendA:0,sendB:0,devices:[]});
   q.clips=[{id:'kit-check',start:0,track:idx,len:1,name:'Test',kind:'midi',notes:[{s:0,d:1,p:36,v:108},{s:8,d:1,p:38,v:108}]}];
   a.selectTrack(idx);
   return idx;
  });
  const channels=()=>page.evaluate(()=>VigilioDAW.getProject().tracks.filter(t=>t.padSlot!=null).map(t=>t.padSlot));
  const peaks=async opts=>page.evaluate(async opts=>{
   const {chans}=await VigilioDAW.renderMasterAudioBuffer(24,48000,{mode:'premaster',includeReturns:false,range:'loop',...opts});
   const peak=[0,0];
   for(const c of chans)for(let n=0;n<96000;n++){
    const k=n<48000?0:1;
    peak[k]=Math.max(peak[k],Math.abs(c[n]));
   }
   return peak;
  },opts);
  const original=await peaks();
  assert(original.every(x=>x>.001),JSON.stringify(original));
  await page.evaluate(i=>{const a=VigilioDAW;a.createPadChannels(a.getProject().tracks[i],0);a.toggleTrackSolo(i+1);},i);
  const single=await peaks();
  assert(single[0]>.001&&single[1]<.0001,JSON.stringify(single));
  await page.evaluate(i=>{const a=VigilioDAW;a.toggleTrackSolo(i+1);a.selectTrack(i);},i);
  await settle(page);
  await page.locator('#vdDrumChannels').click();
  await page.locator('#vdCtxMenu').getByText('Crear canales de pads con notas',{exact:true}).click();
  assert.deepEqual(await channels(),[0,1]);
  const joined=await peaks();
  assert(original.every((v,k)=>Math.abs(v-joined[k])<1e-5),JSON.stringify({original,joined}));
  await page.evaluate(i=>VigilioDAW.toggleTrackMute(i+1),i);
  const muted=await peaks();
  assert(muted[0]<.0001&&muted[1]>.001,JSON.stringify(muted));
  await page.evaluate(i=>VigilioDAW.toggleTrackMute(i+1),i);
  const check=await page.evaluate(i=>{
   const a=VigilioDAW,q=a.getProject(),r=structuredClone(q);
   r.tracks[i+2].padSlot=0;
   return [a.validateProjectSchema(q).ok,a.validateProjectSchema(r).code,q.tracks[i+1].id];
  },i);
  assert.deepEqual(check.slice(0,2),[true,'pad-channel']);
  const stem=await peaks({mode:'bus',onlyBusId:check[2]});
  assert(stem[0]>.001&&stem[1]<.0001,JSON.stringify(stem));
  const fold=page.locator('[data-tbusfold="'+i+'"]');
  await fold.click();
  assert.equal(await fold.getAttribute('aria-expanded'),'false');
  await page.locator('#vdViewMixBtn').click();
  await settle(page);
  const child=page.locator('[data-mxrow="'+(i+1)+'"]');
  assert.equal(await child.count(),0);
  await page.locator('[data-mxfold="'+i+'"]').click();
  await settle(page);
  assert.equal(await child.count(),1);
  await page.evaluate(i=>{const a=VigilioDAW;a.createPadChannels(a.getProject().tracks[i],'all');},i);
  assert.equal((await channels()).length,16);
  await page.evaluate(()=>VigilioDAW.undo());
  assert.deepEqual(await channels(),[0,1]);
  await page.evaluate(()=>VigilioDAW.redo());
  assert.equal((await channels()).length,16);
  const leak=await page.evaluate(async i=>{
   const a=VigilioDAW;
   a.addTrack('drum');
   const q=a.getProject(),j=q.tracks.length-1,ui=a.getUIState();
   q.clips.push({id:'other-kit',start:0,track:j,len:1,name:'Preview',kind:'midi',notes:[{s:0,d:1,p:36,v:100}]});
   ui.selClips=new Set(['other-kit']);
   a.selectTrack(j);
   document.getElementById('vdPrPlayBtn').click();
   for(let k=0;k<50&&!a.getPlaybackState().playing;k++)await new Promise(r=>setTimeout(r,50));
   const playing=a.getPlaybackState().playing;
   a.stopPlayback(false);
   return playing;
  },i);
  assert(leak,'Isolated preview of a separate track must start');
  await page.evaluate(i=>{
   const a=VigilioDAW,project=a.getProject();
   a.selectTrack(i);a.getUIState().selClips=new Set(['kit-check']);
   project.tracks.at(-1).mute=true;
  },i);
  // Isolated clip preview leaves the dock in clip mode.
  await page.locator('#vdTabDockChain').click();
  await page.locator('#vdDrumModeSteps').click();
  await settle(page);
  const stepRow=page.locator('#vdDrumSteps .vd-step-row').first();
  assert.equal(await stepRow.locator('.vd-step-cell').count(),16);
  const last=await stepRow.locator('.vd-step-cell').last().boundingBox();
  assert(last&&last.x+last.width<=1460);
  await stepRow.locator('.vd-step-cell').nth(3).click();
  const noteCount=await page.evaluate(()=>VigilioDAW.getProject().clips.find(c=>c.id==='kit-check').notes.length);
  assert.equal(noteCount,3);
  // A neutral group can use legacy pad outputs. Shared processing must stay native.
  const portable=await page.evaluate(async i=>{
   const a=VigilioDAW,q=a.getProject(),owner=q.tracks[i];
   Object.assign(owner,{rackSum:true,vol:1,pan:0,cutoff:20000,sendA:0,sendB:0,devices:[],automation:{}});
   const inspect=async()=>{
    const saved=await a.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
    if(!saved.ok)throw Error(saved.reason);
    const {manifest,project}=await a.inspectProjectPackage(new File([saved.blob],'drums.vdawpack'));
    return [manifest.drumPadChannels?.length||0,project.tracks.filter(c=>c.busId===owner.id&&c.padSlot!=null).length,
     project.drumRacks[owner.id][0].outTarget,q.drumRacks[owner.id][0].outTarget];
   };
   const regular=await inspect();
   owner.vol=.5;
   return [regular,await inspect()];
  },i);
  assert.deepEqual(portable,[[16,16,undefined,undefined],[0,16,undefined,undefined]]);
  assert.deepEqual(errors,[]);
  console.log('Drum channels OK',{original,joined,single,muted,stem});
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
