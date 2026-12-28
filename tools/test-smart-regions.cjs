const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
  const p=await openStudio(browser,1340,800,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={addTrack,playbackLoad,smartFreezePlan,smartFreeze,prepareContinuousPrint,drumPrintSafe,currentPrints,freezeArrangementClips,resetPhraseCache};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  await p.waitForTimeout(450);
  const result=await p.evaluate(async()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   const project=d.getProject();
   project.renderSeed=132;project.bpm=120;project.tempoMap=[];
   for(const kind of ['serum','drum'])qa.addTrack(kind,{batch:true,skipHistory:true});
   for(const id of ['vpiano','vguitarpro','vguitar','vwoodwinds','vbrass','vwinds','vstrings','vkeys','vbass','vperc','vsampler'])d.addVInstTrack(id);
   project.clips=[];
   for(const [track,t] of project.tracks.entries()){
    t.arm=false;
    for(const start of [0,3])project.clips.push({start,track,id:'probe'+track+'_'+start,len:1,kind:'midi',notes:Array.from({length:4},(_,i)=>({p:t.kind==='drum'?36:60,s:2*i,d:1,v:84}))});
   }
   const names=project.tracks.map(t=>t.pluginId||t.kind);
   const batch=qa.smartFreezePlan(project,qa.playbackLoad(project));
   if(qa.playbackLoad(project).busiest.count!==52)throw Error('peak count');
   const kit=project.tracks.find(t=>t.kind==='drum');
   const drum=qa.drumPrintSafe(project,kit);
   const pad=project.drumRacks[kit.id][0];pad.sendA=.5;
   if(qa.drumPrintSafe(project,kit))throw Error('unsafe pad');
   pad.sendA=0;
   const stats=[];
   for(const [i,t] of project.tracks.entries()){
    const clips=qa.freezeArrangementClips(project,i);
    const render=smart=>qa.prepareContinuousPrint(project,i,t,clips,false,{smart,remainingBytes:128*1048576,checkCurrent(){}});
    window.__vdPerfStats.phrasesReused=0;
    try{
     const direct=await render(false);
     await render(true);
     const cached=await render(true);
     let diff=0,total=0;
     for(const [ch,a] of direct.asset.channels.entries()){
      const b=cached.asset.channels[ch];
      for(let j=0;j<a.length;j++){total+=a[j]**2;diff+=(a[j]-b[j])**2;}
     }
     const hits=window.__vdPerfStats.phrasesReused;
     if(hits){
      window.__vdPerfStats.phrasesReused=0;
      clips[1].notes[0].v=50;
      await render(true);
      if(window.__vdPerfStats.phrasesReused!==1)throw Error('edit cache miss');
      clips[1].notes[0].v=84;
      window.__vdPerfStats.phrasesReused=0;
      await render(true);
      if(window.__vdPerfStats.phrasesReused!==2)throw Error('undo reuse failed');
      project.bpm=100;
      window.__vdPerfStats.phrasesReused=0;
      await render(true);
      if(window.__vdPerfStats.phrasesReused)throw Error('stale tempo');
      project.bpm=120;
     }
     stats.push([names[i],hits,Math.round(10*Math.log10(diff/total+1e-16))]);
    }catch(e){stats.push([names[i],String(e)])}
   }
   await qa.smartFreeze(project,batch);
   const frozen=qa.currentPrints(project).size;
   project.renderSeed++;
   const stale=qa.currentPrints(project).size;
   return {stats,drum,frozen,expected:batch.rows.length,stale};
  });
  console.log(result,errors);
  assert.equal(result.frozen,result.expected);
  assert.equal(result.stale,0);
  assert.ok(result.stats.every(row=>row.length===3));
  assert.ok(result.drum);
  assert.ok(result.stats.some(row=>row[1]===2));
  for(const [id,hits,db] of result.stats)assert.ok(db < -100,id+' '+db);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
