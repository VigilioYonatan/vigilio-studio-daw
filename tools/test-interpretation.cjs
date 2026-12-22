const assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1400,900,false);
  page.on('dialog',d=>d.accept());
  const info=await page.evaluate(async()=>{
   const d=VigilioDAW,MR=VigilioMidiRacks;
   const check=(ok,why)=>{if(!ok)throw Error(why)};
   const c=MR.normalize({chains:[{target:'',gate:75,lag:20,art:'legato',curve:42,feel:12,expression:'noBend'}]},true);
   const n={s:0,d:4,v:60,p:56},x=MR.zone(c,c.chains[0],[n])[0];
   check(x.s>=.2&&x.d===3&&x.art==='legato'&&x.v>60&&n.d===4,'layer gesture');
   check(JSON.stringify(x)===JSON.stringify(MR.zone(c,c.chains[0],[n])[0]),'repeatability');
   check(MR.normalize(c,true).chains[0].expression==='noBend','expression policy');
   const invalid=MR.normalize({chains:[{target:'',gate:500,lag:-50,art:'__proto__',feel:200}]},true).chains[0];
   check(invalid.gate===200&&invalid.lag===0&&!invalid.art&&invalid.feel===100,'bounds');
   const g=VigilioGuitar;
   const render=async(advanced,patch,art)=>{
    const ctx=new OfflineAudioContext(1,32000,48000);
    const t={id:'probe',pluginId:'vguitarpro',pluginParams:{...g.defaults,advanced,model:'Modern Humbucker',...patch}};
    d.triggerVInstNote(ctx,t,52,106,0,.52,ctx.destination,{art,offline:true,position:3});
    return (await ctx.startRendering()).getChannelData(0);
   };
   const diff=(a,b)=>Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/a.length);
   let max=0;
   for(const key of ['hardness','angle','bendTime','feedback','vibDelay','variation','damping']){
    const [,min,hi]=g.controls[key];
    const art=key==='bendTime'?'bend':key==='damping'?'palmMute':'down';
    const a=await render(true,{[key]:min},art),b=await render(true,{[key]:hi},art);
    check(diff(a,b)>1e-6,'silent control '+key);
    for(const samples of [a,b])for(const value of samples)max=Math.max(max,Math.abs(value));
   }
   check(max<1,'nonfinite or clipped');
   // A held key reserves a long voice lifetime. It must not stretch bend onset.
   async function pitchAt(held,duration){
    const ctx=new OfflineAudioContext(1,24000,48000),liveSources=[];
    const track={id:'pitch',pluginId:'vguitarpro',pluginParams:{...g.defaults,advanced:true,bend:2,bendTime:200}};
    d.triggerVInstNote(ctx,track,55,90,0,duration,ctx.createGain(),{held,liveSources,offline:true,art:'bend'});
    const pitch=liveSources.find(src=>src instanceof ConstantSourceNode);
    pitch.connect(ctx.destination);
    const signal=(await ctx.startRendering()).getChannelData(0);
    return [signal[4800],signal[16800]];
   }
   for(const [held,duration] of [[true,1],[false,6],[false,.6]]){
    const [early,late]=await pitchAt(held,duration);
    check(early>0&&early<200&&Math.abs(late-200)<1,'bend timing '+held+' '+duration+'s '+[early,late]);
   }
   const legacy=await render(false,{},'down');
   check(diff(legacy,await render(false,{angle:85,feedback:100},'down'))<1e-5,'legacy patch changed');
   d.loadTemplate('empty_master');
   d.addVInstTrack('vguitarpro',null,{starter:false});
   const q=d.getProject();q.clips=[];
   q.tracks[0].pluginParams={...g.defaults,advanced:true,model:'Modern Humbucker'};
   q.clips.push({id:'overlap',track:0,kind:'midi',name:'Prueba',start:0,len:1,notes:[
    {s:0,d:3,string:6,p:44,v:91},{s:2,d:2,string:6,p:45,v:98}]});
   q.clips.push({...structuredClone(q.clips[0]),start:1,id:'overlap-2',name:'Dos'});
   const analyze=project=>{
    const gen=VigilioInspector.inspect(project,()=>16);
    let step;do{step=gen.next()}while(!step.done);
    return step.value.issues.find(r=>r.type==='Solape');
   };
   const draft=structuredClone(q);
   const proposal=analyze(draft);
   draft.clips[1].notes[0].p++;
   let refused=false;
   try{VigilioInspector.apply(draft,proposal)}catch{refused=true}
   check(refused&&draft.clips[0].notes[0].d===3,'partial edit with stale proposal');
   draft.tracks[0].pluginParams.picking='legato';
   check(!analyze(draft)?.edits.length,'legato must not be trimmed');
   draft.tracks[0].pluginParams.picking='down';
   draft.tracks[0].devices=[{type:'midifx',on:true,params:{chord:'triad'}}];
   check(!analyze(draft)?.edits.length,'active midi effect');
   document.getElementById('vdInspectMidi').click();
   return {max};
  });
  const issue=page.locator('#vdInspector [data-issue=Solape]');
  await issue.locator('select').selectOption('1');
  await issue.locator('[data-act=apply]').click();
  const durations=()=>page.evaluate(()=>VigilioDAW.getProject().clips.map(c=>c.notes[0].d));
  assert.deepEqual(await durations(),[3,2]);
  await page.evaluate(()=>VigilioDAW.undo());
  assert.deepEqual(await durations(),[3,3]);
  await page.evaluate(()=>document.getElementById('vdInspectMidi').click());
  await issue.locator('[data-act=all]').click();
  assert.deepEqual(await durations(),[2,2]);
  await page.evaluate(()=>VigilioDAW.undo());
  assert.deepEqual(await durations(),[3,3]);
  await page.evaluate(()=>{
   const d=VigilioDAW;
   d.loadTemplate('empty_master');
   d.addVInstTrack('vorchestra',null,{starter:false});
   const q=d.getProject();
   const source=q.tracks[0];
   q.tracks.push({...structuredClone(source),kind:'serum',id:'copy',name:'Capa',devices:[],pluginId:undefined});
   source.devices=[{type:'midifx',on:true,params:{scale:'off',chord:'off',arp:'off'}}];
   q.clips=[0,1].map(track=>({track,id:'clip'+track,start:0,len:1,name:'Llamada',kind:'midi',notes:
    [60,61,62,63].map((p,i)=>({p,s:4*i,d:2-track*.25,v:90-track*12}))}));
   const pair=()=>VigilioInspector.pairing(q,{i:1,peer:0},()=>16);
   q.clips[0].notes[3].d=6;
   if(pair())throw Error('truncated note accepted');
   q.clips[0].notes[3].d=2;
   q.tracks[1].kind='vinst';
   if(!pair())throw Error('simple native pair refused');
   q.clips[1].notes[0].string=1;
   if(pair())throw Error('would lose fingering');
   delete q.clips[1].notes[0].string;
   q.tracks[1].kind='serum';
   document.getElementById('vdInspectMidi').click();
  });
  await page.locator('[data-act=link]').click();
  await settle(page);
  const after=await page.evaluate(()=>{
   const q=VigilioDAW.getProject(),r=q.tracks[0].instrumentRack;
   return [q.clips.length,VigilioMidiRacks.zone(r,r.chains[1],q.clips[0].notes).map(n=>[n.d,n.v])];
  });
  assert.deepEqual(after,[1,Array(4).fill([1.75,78])]);
  await page.evaluate(()=>VigilioDAW.undo());
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips.length),2);
  assert.deepEqual(errors,[]);
  console.log('Controls, compatibility, rack timing, gesture transfer and inspector undo OK',info);
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
