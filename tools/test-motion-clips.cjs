// Isolated browser fixtures. The optional JSON input contains only lane point arrays.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,openStudio,settle}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false),issues=[];
  p.on('pageerror',e=>{issues.push(e.message);console.error(e.stack)});
  const body=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.q={buildGraph,makeDefaultDevice,UI,playbackState,autoWindow,openMotionLab,motionRepeat,syncLinkedAuto,autoAt,openRoutes,motionCommands,writeArms,beginWrite,advanceLatch,manualLanes,resetAutoWrites,recordTouchAuto,releaseTouch,previewMotion,adaptiveLaneRamp,noteAutomation,startPlayback,stopPlayback};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.q,null,{timeout:10000});
  await p.waitForTimeout(450);await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  console.log(await p.evaluate(lanes=>{
   const M=VigilioMod,near=(x,y)=>{if(Math.abs(x-y)>1e-8||!Number.isFinite(x))throw Error([x,y])};
   const curve=[{bar:0,v:0,shape:'bezier',c1:.1,c2:.3},{bar:1,v:1}];
   near(M.valueAtSortedAuto(curve,.5,0),.275);
   const ev=[0];q.adaptiveLaneRamp(0,1,x=>M.valueAtSortedAuto(curve,x,0),x=>x,x=>ev.push(x));ev.push(1);
   const approx=ev.map(bar=>({bar,v:M.valueAtSortedAuto(curve,bar,0)}));
   for(let i=0;i<10000;i++)if(Math.abs(M.valueAtSortedAuto(curve,i/10000)-M.valueAtSortedAuto(approx,i/10000))>.00014)throw Error('Bezier subdivision');
   const pr={bpm:120,tsNum:4,tsDen:4,tempoMap:[{bar:0,bpm:120},{bar:1,bpm:60}]};
   const t={autoSettings:{pan:{relative:true,ms:100,pdc:true}},automation:{pan:curve}};
   const pts=M.lane(t,'pan',.6,pr,100);
   near(pts[0].bar,.1);near(pts[1].bar,1.05);near(M.valueAtSortedAuto(pts,.1),.1);near(curve[0].bar,0);
   t.autoSettings.pan.off=true;if(M.lane(t,'pan',.6,pr))throw Error('bypass');
   const tests=lanes||[Array.from({length:12001},(_,i)=>({bar:i/100,v:.5+.46*Math.sin(i*.02)}))];
   let before=0,after=0,max=0;
   for(const lane of tests){
    const src=lane.slice().sort((a,b)=>a.bar-b.bar),out=M.simplify(src,.002);
    before+=src.length;after+=out.length;
    for(let i=0;i<src.length;i++){
     for(const f of [0,.25,.5,.75]){
      const bar=src[i].bar+f*((src[i+1]?.bar??src[i].bar)-src[i].bar);
      max=Math.max(max,Math.abs(M.valueAtSortedAuto(src,bar,0)-M.valueAtSortedAuto(out,bar,0)));
     }
    }
   }
   if(!(max<=.00200001)||!lanes&&after>=1000)throw Error(JSON.stringify({max,before,after}));
   const special=[{bar:0,v:0},{bar:1,v:.5,shape:'step'},{bar:2,v:.6},{bar:3,v:.8,autoGuard:true},{bar:4,v:1}];
   if(M.simplify(special,1).length!==5)throw Error('guards');
   return {before,after,max,segments:ev.length-1};
  },process.env.VD_LANES?JSON.parse(fs.readFileSync(process.env.VD_LANES,'utf8')):null));
  console.log('PDC edge sample at 48 kHz',await p.evaluate(async()=>{
   async function edge(pdc,offline){
    const ctx=new OfflineAudioContext(2,48000,48000),comp=q.makeDefaultDevice('comp');
    const t={id:'test',kind:'audio',vol:.7,pan:0,devices:[comp],automation:{vol:[{bar:0,v:0,shape:'step'},{bar:.25,v:1}]},autoSettings:{vol:{pdc}}};
    const project={...VigilioDAW.getProject(),master:{},bpm:120,tempoMap:[],tsNum:4,tsDen:4,tracks:[t],clips:[],bars:4};
    const strip=q.buildGraph(ctx,project,0,.5,0,ctx.destination,{offline,premaster:true,includeReturns:false,skipClips:true}).trackStripNodes[0];
    const src=ctx.createConstantSource();src.offset.value=.1;src.connect(strip.fader);src.start();
    return (await ctx.startRendering()).getChannelData(0).findIndex(x=>Math.abs(x)>.001);
   }
   const a=await edge(false,true),b=await edge(true,true),c=await edge(true,false);
   if(a<0||b-a!==288||b!==c)throw Error(JSON.stringify({a,b,c}));
   return {a,b,c};
  }));
  await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[0];
   t.automation={pan:Array.from({length:100},(_,i)=>({bar:i/100,v:i/100}))};t.autoRegions=[];
   q.openMotionLab(t,'pan',q.autoWindow(t,'pan',0));
  });
  const lab=p.locator('.vd-motion'),click=act=>lab.locator('[data-act='+act+']').click(),tab=name=>lab.locator('[data-page='+name+']').click();
  const field=name=>lab.locator('[name='+name+']');
  await field('tol').fill('0.2');
  assert.match(await lab.locator('[role=status]').innerText(),/100 → 2 /);
  if(process.env.VD_MOTION_IMG)await lab.screenshot({path:process.env.VD_MOTION_IMG});
  await click('edit');
  const open=()=>p.evaluate(()=>{const t=VigilioDAW.getProject().tracks[0];q.openMotionLab(t,'pan',q.autoWindow(t,'pan',0))});
  await open();await tab('bank');await field('title').fill('rise');await click('save');assert.equal(await field('preset').locator('option').count(),1);
  await tab('loop');await field('period').fill('0.75');await field('count').fill('4');await click('loop');
  assert(await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[0],b=q.autoAt(t,'pan',0);
   if(!b.link||t.autoRegions.length!==4)return false;
   t.automation.pan[0].v=.24;q.syncLinkedAuto(t,b);
   const snapshot=JSON.stringify(t);
   try{q.motionRepeat(t,'pan',[{bar:0,v:0}],.5,1,1,true);return false;}catch{}
   return t.automation.pan.find(x=>x.bar===2.25)?.v===.24&&snapshot===JSON.stringify(t);
  }));
  await open();await tab('read');await field('mode').selectOption('relative');await field('ms').fill('7');await click('read');
  assert(await p.evaluate(async()=>{
   const api=VigilioDAW,t=api.getProject().tracks[0];
   const pkg=await api.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const {project}=await api.inspectProjectPackage(new File([pkg.blob],'motion.vdawpack'));
   return t.autoSettings.pan.relative&&project.tracks[0].autoSettings.pan.ms===7;
  }));
  await p.evaluate(()=>q.openRoutes(VigilioDAW.getProject().tracks[0],'pan'));
  assert.match(await p.locator('dialog[open] output').first().textContent(),/Curva/);
  await p.evaluate(()=>document.querySelector('dialog[open]').close());
  assert(await p.evaluate(async()=>{
   const t=VigilioDAW.getProject().tracks[0],old=JSON.stringify(t);q.previewMotion(t,'vol');
   const d=document.querySelector('dialog[open]');d.querySelector('input').value=.21;d.querySelector('input').oninput();
   d.close();await new Promise(r=>setTimeout(r,60));return !q.manualLanes.size&&JSON.stringify(t)===old;
  }));
  await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[0];q.motionCommands(t,'sendA',q.autoWindow(t,'sendA',0)).find(x=>x.label.startsWith('Armar')).run();
  });
  await p.click('#vdAutoTouchBtn');await p.locator('#vdCtxMenu button').filter({hasText:'Write ·'}).first().click();
  assert(await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[0];q.playbackState.playing=true;
   try{
    q.beginWrite(.5);q.advanceLatch(.75);
    return t.automation.sendA.some(x=>x.bar===.75)&&!q.writeArms.size;
   }finally{q.playbackState.playing=false;q.resetAutoWrites()}
  }));
  await p.click('#vdAutoTouchBtn');await p.locator('#vdCtxMenu button').filter({hasText:'Read ·'}).first().click();
  console.log('Editor, library, independent linked clip period, collision, save, inspector, Preview and Write OK');
  await p.evaluate(()=>{
   const t=VigilioDAW.getProject().tracks[0],q0=q.playbackState;
   t.automation.vol=[{bar:0,v:.8},{bar:2,v:.3}];t.autoSettings.vol={pdc:true};
   t.automation.sendB=[{bar:0,v:.3},{bar:2,v:.1}];
   q0.posBar=.2;
  });
  await p.click('#vdAutoTouchBtn');await p.locator('#vdCtxMenu button').filter({hasText:'Touch ·'}).first().click();
  await p.evaluate(async()=>{
   const t=VigilioDAW.getProject().tracks[0];
   await q.startPlayback(.2);
   const pb=q.playbackState;
   if(!pb.playing)throw Error('transport');
   const sn=pb.activeTrackNodes[0];
   if(!sn?.stageDelays?.has('post'))throw Error('missing PDC');
   q.recordTouchAuto(t,'vol',.67,.2);
   pb.posBar=.26;q.releaseTouch();
   if(t.automation.vol.length!==5||t.automation.vol[2].v!==.67)throw Error('Touch return '+JSON.stringify(t.automation.vol));
  });
  await p.waitForTimeout(160);await p.evaluate(()=>q.stopPlayback(false));
  await p.click('#vdAutoTouchBtn');await p.locator('#vdCtxMenu button').filter({hasText:'Read ·'}).first().click();
  await p.evaluate(async()=>{
   const t=VigilioDAW.getProject().tracks[0];
   await q.startPlayback(.2);
   q.recordTouchAuto(t,'vol',.75);q.recordTouchAuto(t,'sendB',.8);
   if(q.manualLanes.size!==2)throw Error('manual override');
   q.motionCommands(t,'vol',q.autoWindow(t,'vol',.2)).find(x=>x.label.startsWith('Reactivar solo')).run();
  });
  await p.waitForFunction(()=>q.playbackState.playing,null,{timeout:5000});
  assert.equal(await p.evaluate(()=>{
   const keys=[...q.manualLanes.values()].map(x=>x.k);q.stopPlayback(false);return keys.join();
  }),'sendB');
  console.log('Live Touch return, mixer PDC and selective recovery OK');
  for(const plugin of ['vorchestra','vbrass','vwoodwinds']){
   console.log(plugin,await p.evaluate(async plugin=>{
    const a=VigilioDAW;a.loadTemplate('empty_master');a.addVInstTrack(plugin,null,{starter:true});
    const proj=a.getProject(),i=proj.tracks.findIndex(t=>t.pluginId===plugin),t=proj.tracks[i],k='inst:'+plugin+':pressure';
    Object.assign(proj,{loopStart:0,loopEnd:1,tsNum:4,tsDen:4,bpm:120,tempoMap:[]});
    proj.clips=[{id:'test',track:i,start:0,len:1,kind:'midi',name:'Test',notes:[{s:0,p:64,v:98,d:15}]}];
    Object.assign(t,{devices:[],sendA:0,sendB:0,automation:{[k]:[{bar:0,v:.8,shape:'step'},{bar:.5,v:0}]}});
    const measure=async continuous=>{
     t.autoSettings={[k]:{continuous}};
     const {chans}=await a.renderMasterAudioBuffer(24,48000,{mode:'premaster',range:'loop',includeReturns:false});
     const levels=[0,0];
     for(const ch of chans)for(let j=0;j<2;j++)for(let n=16000;n<38000;n++)levels[j]+=ch[j*48000+n]**2;
     return levels.map(Math.sqrt);
    };
    const legacy=await measure(false),moving=await measure(true);
    if(!(legacy[1]>.01&&moving[0]>.01&&moving[1]<legacy[1]*.05))throw Error(JSON.stringify({plugin,legacy,moving}));
    return {legacy,moving};
   },plugin));
  }
  assert.deepEqual(issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
