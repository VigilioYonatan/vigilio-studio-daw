// Run with node tools/test-clip-preview.cjs and Playwright Chromium installed.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.VD_PW||'playwright');

async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
  page.setDefaultTimeout(6000);
  const errors=[];
  page.on('pageerror',error=>{errors.push(error.message);console.error(error);});
  // Instrument only this isolated test page. Production never exposes the live graph.
  const root=path.join(__dirname,'..');
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace('window.VigilioDAW={',`
   window.qa={state:playbackState,drawAll,computePeaks,renderMixer,toggleTrackMute,toggleTrackSolo,cutSelectedNotes,vdLibrarySyncPlayback,
    ids:()=>playbackState.arrangementActivePasses.map(pass=>pass.trackStripNodes.flatMap(sn=>[...(sn?._arrangementClips?.keys()||[])])),
    tap:()=>{
     const a=window.vdGetMasterCtx().createAnalyser();a.fftSize=4096;a.smoothingTimeConstant=0;
     masterIn.connect(a);
     window.qa.levels=()=>{
      const bins=new Float32Array(a.frequencyBinCount);a.getFloatFrequencyData(bins);
      return [440,880,1320].map(hz=>{
       const i=Math.round(hz*a.fftSize/a.context.sampleRate);
       return Math.round(Math.max(...bins.subarray(i-2,i+3)));
      });
     };
    }};
   window.VigilioDAW={`);
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://127.0.0.1')return route.abort();
   if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
   const file=path.resolve(root,'.'+url.pathname);
   return file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()
    ?route.fulfill({path:file}):route.fulfill({status:404});
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW,null,{timeout:15000});
  await page.evaluate(()=>{
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   document.getElementById('vdDlgCancelBtn')?.click();
   const app=window.VigilioDAW;
   app.loadTemplate('dnb');
   const p=app.getProject(),ui=app.getUIState();
   p.clips=[];
   for(const kind of ['audio','audio','bus'])app.addTrack(kind,{skipClip:true,skipHistory:true});
   const t=p.tracks.length-3;
   p.tracks[t].busId=p.tracks[t+2].id;
   p.tracks[t].mute=true;
   p.tracks[t+1].solo=true;
   Object.assign(p,{loopOn:true,loopStart:6,loopEnd:8,bpm:120,bars:16,tempoMap:[]});
   qa.state.posBar=3.25;
   const sr=48000;
   for(const [i,hz] of [440,880,1320].entries()){
    const id='tone'+i;
    const channels=[Float32Array.from({length:sr*2},(_,j)=>.15*Math.sin(2*Math.PI*hz*j/sr))];
    app.getMediaPool().set(id,{id,name:id,sr,channels,duration:2,peaks:qa.computePeaks(channels)});
    p.clips.push({id,name:id,kind:'audio',assetId:id,track:t+(i===2?1:0),start:1,len:.5,gain:1,warp:false});
   }
   const drum=p.tracks.findIndex(tr=>tr.kind==='drum');
   p.clips.push({id:'beat',name:'Beat',kind:'midi',track:drum,start:1,len:.5,notes:[0,2,4,6].map(s=>({p:36,s,d:1,v:120}))});
   qa.select=i=>{const c=p.clips[i];ui.selClips=new Set([c.id]);ui.selTrack=c.track;ui.selNotes.clear();app.openClipInDetailView(c);};
   qa.settings=()=>[p.loopOn,p.loopStart,p.loopEnd,...p.tracks.map(tr=>[tr.solo,tr.mute])];
   qa.t=t;qa.drawAll();qa.select(0);
  });
  const settings=await page.evaluate(()=>qa.settings());
  const state=()=>page.evaluate(()=>VigilioDAW.getPlaybackState());
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id);
  const started=()=>page.waitForFunction(()=>qa.state.playing&&qa.state.arrangementActivePasses?.length);
  const stopped=async()=>{
   const s=await state();
   assert.equal(s.playing,false);assert.equal(s.preparing,false);assert.equal(s.posBar,3.25);
   assert.deepEqual(await page.evaluate(()=>qa.settings()),settings);
  };
  if(process.env.VD_SCREEN)await page.screenshot({path:process.env.VD_SCREEN+'-audio.png',clip:{x:240,y:408,width:1040,height:392}});
  await click('vdAePlayBtn');await started();
  assert.deepEqual(await page.evaluate(()=>qa.settings()),settings);
  await page.evaluate(()=>qa.tap());
  await page.waitForFunction(()=>window.vdGetMasterCtx().currentTime>qa.state.startCtxTime+.25&&qa.levels()[0]>-45,null,{timeout:4000});
  assert.equal(await page.evaluate(()=>qa.state.activeTrackNodes.filter(Boolean).length),2);
  const levels=await page.evaluate(()=>qa.levels());
  assert.ok(levels[1]<-75&&levels[2]<-75,JSON.stringify(levels));
  console.log('Solo through bus, dB at 440 / 880 / 1320 Hz',levels);
  await page.evaluate(async()=>{
   qa.toggleTrackMute(qa.t+1);qa.toggleTrackMute(qa.t+1);
   await qa.vdLibrarySyncPlayback({clips:VigilioDAW.getProject().clips.slice(1)});
  });
  await page.waitForFunction(()=>qa.ids().length===2);
  assert.deepEqual(await page.evaluate(()=>qa.ids()),[['tone0'],['tone0']]);
  await page.evaluate(()=>VigilioDAW.getUIState().selClips.clear());
  await click('vdAePlayBtn');await stopped();
  await page.evaluate(()=>qa.select(3));
  if(process.env.VD_SCREEN)await page.screenshot({path:process.env.VD_SCREEN+'-midi.png',clip:{x:240,y:408,width:1040,height:392}});
  const height=()=>page.locator('#vdBottomDock').evaluate(el=>el.clientHeight);
  const h=await height();
  await click('vdDockExpandBtn');assert.ok(await height()>h);
  await click('vdDockExpandBtn');assert.equal(await height(),h);
  await page.keyboard.press('Alt+p');await started();
  assert.deepEqual(await page.evaluate(()=>qa.ids()),[['beat']]);
  await page.waitForFunction(()=>{
   const a=qa.state.activeTrackNodes.find(sn=>sn?.an)?.an;
   if(!a)return false;
   const x=new Float32Array(a.fftSize);a.getFloatTimeDomainData(x);
   return x.some(sample=>Math.abs(sample)>.001);
  },null,{timeout:4000});
  await page.evaluate(()=>qa.select(0));
  await click('vdAePlayBtn');await stopped();
  await click('vdAePlayBtnLoop');
  await page.evaluate(()=>document.getElementById('vdAePlayBtn').dispatchEvent(new MouseEvent('click',{shiftKey:true})));
  await started();
  assert.ok((await page.evaluate(()=>qa.ids()[0])).includes('tone2'));
  await page.waitForFunction(()=>!qa.state.playing);await stopped();
  await page.evaluate(()=>{VigilioDAW.togglePianoRollClipPlay();VigilioDAW.togglePianoRollClipPlay();});
  await stopped();
  console.log('Loops, context, MIDI, selection changes, cancelled start OK');
  await page.evaluate(()=>VigilioDAW.startPlayback(1));await started();
  assert.ok((await page.evaluate(()=>qa.ids()[0])).includes('tone2'));
  await page.evaluate(()=>qa.renderMixer());
  const menu=label=>page.evaluate(label=>{
   const row=document.querySelector('#vdMixerWrap [data-mxrow="'+(qa.t+1)+'"]');
   row.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));
   const action=[...document.querySelectorAll('#vdCtxMenu [data-ctxi]')].find(el=>el.textContent.startsWith(label));
   if(!action)throw Error('Missing action '+label);
   action.click();
  },label);
  await menu('Mutear Pista');
  await page.waitForFunction(()=>qa.state.activeTrackNodes[qa.t+1].muteSoloG.gain.value<.01,null,{timeout:2000});
  await menu('Desmutear Pista');
  await page.waitForFunction(()=>qa.state.activeTrackNodes[qa.t+1].muteSoloG.gain.value>.99,null,{timeout:2000});
  await menu('Quitar Solo');
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().tracks[qa.t+1].solo),false);
  await menu('Solo Pista');
  await page.evaluate(()=>VigilioDAW.stopPlayback());
  await page.evaluate(()=>{qa.state.posBar=3.25;});
  assert.deepEqual(await page.evaluate(()=>{
   const meter=document.querySelector('#vdMeter_0');
   return [meter.style.width,meter.style.transform];
  }),['','scaleY(0)']);
  console.log('Mixer menu and meter reset OK');
  await page.evaluate(()=>{
   const app=VigilioDAW,p=app.getProject();
   p.clips.push({id:'synth',name:'Lead',kind:'midi',track:p.tracks.findIndex(t=>t.kind==='serum'),start:1,len:1,
    notes:[{p:60,s:0,d:10,v:100}]});
   qa.select(4);
  });
  await click('vdPrPlayBtn');await started();
  assert.deepEqual(await page.evaluate(()=>qa.ids()),[['synth']]);
  await page.waitForFunction(()=>{
   const a=qa.state.activeTrackNodes.find(sn=>sn?.an)?.an;
   const x=new Float32Array(a.fftSize);a.getFloatTimeDomainData(x);
   return x.some(sample=>Math.abs(sample)>.0001);
  },null,{timeout:4000});
  await page.evaluate(()=>{VigilioDAW.getProject().clips.pop();qa.drawAll();});
  await stopped();
  console.log('Synth, inserts and preview cancellation on clip deletion OK');
  for(const [tsNum,tsDen] of [[3,4],[6,8],[4,4]]){
   const result=await page.evaluate(({tsNum,tsDen})=>{
    const app=VigilioDAW,ui=app.getUIState(),clip=app.getProject().clips[3],steps=tsNum*16/tsDen;
    Object.assign(clip,{tsNum,tsDen,len:1,notes:[{p:36,v:100,d:1,s:0}]});
    qa.select(3);
    ui.prInsertClip=clip.id;ui.prInsertStep=steps-1;
    ui.noteClipboard=[{s:0,p:40,d:1,v:100},{s:3,p:43,d:1,v:96}];
    qa.cutSelectedNotes();app.pasteNotesInClip();
    const len=clip.len;
    app.duplicateSelectedNotes();
    return [len,...clip.notes.map(n=>n.s)];
   },{tsNum,tsDen});
   const steps=tsNum*16/tsDen;
   assert.deepEqual(result,[2,0,steps-1,steps+2,steps+3,steps+6]);
  }
  await page.setViewportSize({width:960,height:664});
  await page.evaluate(()=>VigilioDAW.setTheme('light'));
  await page.waitForFunction(()=>{
   const grid=document.getElementById('vdPrScroll').getBoundingClientRect();
   const lane=document.querySelector('.vd-pr-velrow').getBoundingClientRect();
   const strip=document.getElementById('vdDetailStrip').getBoundingClientRect();
   return grid.height>=150&&lane.bottom<=strip.top+1&&strip.bottom<=innerHeight+1;
  },null,{timeout:3000});
  if(process.env.VD_SCREEN)await page.screenshot({path:process.env.VD_SCREEN+'-small.png'});
  const inserted=await page.evaluate(()=>VigilioDAW.getProject().clips[3].notes.length);
  await page.evaluate(()=>VigilioDAW.undo());
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips[3].notes.length),inserted-2);
  await page.evaluate(()=>VigilioDAW.redo());
  assert.equal(await page.evaluate(()=>VigilioDAW.getProject().clips[3].notes.length),inserted);
  const offline=await page.evaluate(async()=>{
   const rendered=await VigilioDAW.renderOffline(48000,1.5);
   return [rendered.numberOfChannels,...[0,1].map(i=>{
    const samples=rendered.getChannelData(i);
    return samples.every(Number.isFinite)&&samples.some(x=>Math.abs(x)>.001);
   })];
  });
  assert.deepEqual(offline,[2,true,true]);
  console.log('Offline stereo render at 48 kHz OK');
  const size=await page.evaluate(async()=>{
   const app=VigilioDAW,p=app.getProject();
   while(p.tracks.length<50){
    const id='extra'+p.tracks.length;
    p.tracks.push({...p.tracks[qa.t+1],id,solo:false,devices:[]});
    p.clips.push({...p.clips[1],id,track:p.tracks.length-1});
   }
   app.getUIState().selClips=new Set(['tone0']);
   await app.togglePianoRollClipPlay();
   const counts=[p.tracks.length,qa.state.activeTrackNodes.filter(Boolean).length,qa.ids()[0]];
   app.stopPlayback();
   return counts;
  });
  assert.deepEqual(size,[50,2,['tone0']]);
  console.log('50-track preview created only source and bus strips');
  assert.deepEqual(errors,[]);
  console.log('Arrangement and MIDI editing in 3/4, 6/8, 4/4 OK');
 }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
