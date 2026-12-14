// node tools/test-sound-lab.cjs with Playwright Chromium installed.
// Add --mcp to test the local HTTP gateway (opens two ephemeral loopback ports).
// Deterministic tones, no folders, microphone or live MCP connection required.
const assert=require('node:assert/strict');
const {chromium,errors,openStudio,settle}=require('./studio-test-page.cjs');
const near=(actual,expected,tolerance)=>assert.ok(Number.isFinite(actual)&&Math.abs(actual-expected)<=tolerance,
 'Expected '+expected+' ± '+tolerance+', got '+actual);

async function checkAnalysis(page){
 await page.evaluate(()=>{
  const app=VigilioDAW;
  app.loadTemplate('empty_master');app.addTrack('audio');
  const p=app.getProject(),ui=app.getUIState();
  for(const [id,hz,gain,sr=48000] of [['tone',110,.4],['quiet',110,.2],['other',140,.4],['sub',31,.3],['none',0,0],['high',440,.3,96000]]){
   const left=Float32Array.from({length:sr},(_,i)=>{
    const t=i/sr,x=2*Math.PI*hz*t;
    const adsr=Math.min(t*10,Math.max(1.25-2.5*t,.5),(1-t)*2.5);
    return gain*(Math.sin(x)+.5*Math.sin(2*x)+.33*Math.sin(3*x)+.1*Math.sin(4*x))*adsr;
   });
   // Anti-phase stereo would disappear with naive mono summing.
   app.getMediaPool().set(id,{id,name:id,sr,channels:[left,Float32Array.from(left,v=>-v)],duration:1});
   p.clips.push({id,name:id,kind:'audio',assetId:id,track:0,start:p.clips.length,len:.5,gainDb:0,warp:false,fadeIn:0,fadeOut:0,offset:0});
  }
  ui.selClips=new Set(['tone']);
 });
 const request=async ids=>{
  await page.evaluate(value=>{
   document.getElementById('vdProductionQuery').value='soundlab.analyze '+value;
   document.getElementById('vdProductionInspect').click();
  },ids);
  await page.waitForFunction(()=>!document.getElementById('vdProductionCommands').hasAttribute('aria-busy'));
  return JSON.parse(await page.locator('#vdProductionReport').textContent());
 };
 const visible=await page.evaluate(()=>VigilioProduction.search({query:'soundlab.analyze'}).items);
 assert.equal(visible[0].permission,'analysis');
 assert.equal(await page.evaluate(()=>VigilioProduction.help({id:'soundlab'}).title),'Sound Lab');
 const {a,b,comparison}=await request('tone quiet');
 for(const take of [a,b]){
  near(take.fundamentalHz,110,.15);near(take.dominantHz,110,1);
  [100,50,33,10].forEach((pct,i)=>near(take.harmonics[i].pctH1,pct,1));
  near(take.evenEnergyPct,19,1);
  assert.equal(take.suggestion.values.Apos,67);
  assert.ok(!('channels' in take)&&!('curve' in take));
 }
 near(comparison.trimDb,6.02,.03);
 near(comparison.bands[1].deltaDb,0,.1);
 for(const [id,hz] of [['tone',110],['other',140],['sub',31],['high',440]]){
  const result=await request(id);
  near(result.fundamentalHz,hz,.6);
  const env=result.estimatedEnvelope;
  near(env.attackMs,100,18);near(env.sustainPct,50,4);
  near(env.decayMs,200,40);near(env.releaseMs,200,55);
 }
 const silent=await request('none');
 assert.equal(silent.fundamentalHz,null);assert.equal(silent.estimatedEnvelope,null);assert.equal(silent.suggestion,null);
 assert.equal((await request('tone none')).comparison,null);
 console.log('Agent Studio · harmonic ratios, ADSR, sub, anti-phase, silence and RMS match OK');
}
// Use an ephemeral gateway and origin. No deployment, saved pairing or real project.
async function checkGateway(browser){
 const fs=require('node:fs'),path=require('node:path');
 const studio=require('node:http').createServer((req,res)=>{
  const file=req.url==='/'?'index.html':req.url==='/vigilio-help.js'?'vigilio-help.js':req.url==='/vigilio-synth-lab.js'?'vigilio-synth-lab.js':null;
  if(!file){res.writeHead(404).end();return;}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':'text/html; charset=utf-8');
  fs.createReadStream(path.join(__dirname,'..',file)).pipe(res);
 });
 await new Promise((resolve,reject)=>studio.once('error',reject).listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+studio.address().port;
 const page=await browser.newPage({serviceWorkers:'block'});
 page.on('pageerror',err=>errors.push(err.message));
 const {createVigilioGateway}=await import('../vigilio-personal-mcp.mjs');
 const key=()=>require('node:crypto').randomBytes(36).toString('hex');
 const browserKey=key(),agentKey=key(),hosts=['127.0.0.1:0'];
 const app=createVigilioGateway({allowedOrigin:origin,browserKey,agentKey,hosts});
 await new Promise((resolve,reject)=>app.once('error',reject).listen(0,'127.0.0.1',resolve));
 hosts[0]='127.0.0.1:'+app.address().port;
 const url='http://'+hosts[0];
 try{
  await page.goto(origin);
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW);
  await page.evaluate(()=>{
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());
   const sr=44100;
   for(const [id,level] of [['tone',.4],['quiet',.2]]){
    const samples=Float32Array.from({length:sr},(_,i)=>level*Math.sin(2*Math.PI*110*i/sr));
    VigilioDAW.getMediaPool().set(id,{id,name:id,sr,channels:[samples],duration:1});
   }
  });
  await page.evaluate(({url,browserKey})=>{
   document.getElementById('vdMcpEndpoint').value=url;
   document.getElementById('vdMcpBrowserKey').value=browserKey;
   document.getElementById('vdMcpRemember').checked=false;
   document.querySelectorAll('[data-vigilio-scope]').forEach(el=>el.checked=el.dataset.vigilioScope==='analysis');
   document.getElementById('vdMcpConnect').click();
  },{url,browserKey});
  await page.waitForFunction(()=>document.getElementById('vdMcpStatus').textContent.startsWith('Conectado'),null,{timeout:4200})
   .catch(async err=>{console.error((await page.locator('#vdMcpStatus').textContent()).slice(0,135));throw err;});
  async function call(args){
   const response=await fetch(url+'/mcp',{method:'POST',headers:{Authorization:'Bearer '+agentKey,'Content-Type':'application/json'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'query_production',arguments:{name:'soundlab.analyze',args}}})});
   return JSON.parse((await response.json()).result.content[0].text);
  }
  const result=await call({assetId:'tone',compareWith:{assetId:'quiet'}});
  near(result.a.fundamentalHz,110,.15);
  near(result.comparison.trimDb,6.02,.03);
  assert.match((await call({sampleId:'any'})).error,/workspace/);
  assert.match((await call({assetId:'tone',durationSeconds:90})).error,/8/);
  assert.match((await call({assetId:'tone',compareWith:{unknown:1}})).error,/desconocido/);
  console.log('MCP loopback · analysis, comparisons, invalid arguments and folder permission gate OK');
 }finally{
  await page.evaluate(()=>document.getElementById('vdMcpDisconnect').click()).catch(()=>{});
  app.closeAllConnections();app.close();studio.closeAllConnections();studio.close();await page.close();
 }
}
async function checkInterface(page){
 const click=sel=>page.locator(sel).first().evaluate(el=>el.click());
 const ctl=id=>page.locator('[data-sl="'+id+'"]');
 const tab=id=>page.locator('#sl-tab-'+id);
 const done=()=>page.waitForFunction(()=>/^[AB] · /.test(document.querySelector('#vdSoundLab [role=status]')?.textContent));
 const state=()=>page.evaluate(()=>VigilioDAW.getProject());
 const before=await state();
 await click('#vdAeSoundLab');await done();
 await tab('tone').click();
 assert.match(await page.locator('#vdSoundLab tbody tr').nth(1).innerText(),/50 %/);
 await ctl('root').fill('110');await ctl('detect').click();await done();
 assert.match(await page.locator('#vdSoundLab .sl-stats').innerText(),/Manual/);
 await tab('heat').click();
 await page.locator('#vdSoundLab canvas').click({position:{x:348,y:110}});
 await done();await tab('tone').click();near(Number(await ctl('at').inputValue()),.425,.05);
 await ctl('start').fill('0.1');await ctl('length').fill('0.6');await ctl('trim').click();await done();
 near(Number(await ctl('length').inputValue()),.6,.01);
 await ctl('start').fill('2');await ctl('trim').click();
 await page.waitForSelector('#vdSoundLab .sl-warn');
 assert.ok(await ctl('play0').isEnabled(),'Bad range should retain prior take');
 await ctl('play0').click();await click('#vdStopBtn');assert.equal(await ctl('play0').getAttribute('aria-label'),'Escuchar A');
 await ctl('close').click();
 assert.deepEqual(await state(),before);
 await click('#vdAeSoundLab');await done();
 await tab('synth').click();
 await ctl('create').click();
 await page.waitForSelector('#vdSoundLab.sl-mini');
 const patchProject=await state(),track=patchProject.tracks.at(-1);
 assert.equal(track.kind,'serum');assert.equal(patchProject.tracks.length,before.tracks.length+1);
 assert.equal(patchProject.clips.length,before.clips.length);
 const patch=patchProject.serumStates[track.id].patch;
 near(patch.attack,100,18);assert.equal(patch.Apos,67);
 await page.evaluate(()=>VigilioDAW.undo());
 assert.equal((await state()).tracks.length,before.tracks.length);
 await ctl('close').click();
 console.log('Clip · manual root, map selection, trim, Stop, new Synth and undo OK');
}
async function checkLibrary(page){
 await page.locator('#vdSideTabLib').click();
 const rows=page.locator('#vdLibList [data-libid]');
 await rows.first().click({button:'right'});
 await page.getByText('Analizar en Sound Lab',{exact:true}).first().click();
 const ready=i=>page.waitForFunction(i=>!document.querySelector('[data-sl="play'+i+'"]').disabled,i);
 await ready(0);
 await rows.nth(1).dragTo(page.locator('[data-slot="1"]'));
 await ready(1);
 await page.locator('#sl-tab-compare').click();
 assert.equal(await page.locator('.sl-bands div').count(),6);
 await page.locator('[data-sl=match]').click();
 assert.equal(await page.locator('[data-sl=match]').getAttribute('aria-pressed'),'false');
 await page.locator('[data-sl=close]').click();
 console.log('Library context menu, drag to B and spectral overlay OK');
}

async function checkLive(page){
 const click=async id=>{await page.evaluate(id=>document.getElementById(id).click(),id);await settle(page);};
 await page.evaluate(async()=>{VigilioDAW.loadTemplate('empty_master');await s3SerumApi.ensureAudio();});
 await click('vdAddSerumBtn');await click('vdTabDevSerum');
 for(const [btn,hz] of [['vdSoundLabSynth',220],['vdSoundLabMaster',330]]){
  await click(btn);
  await page.locator('#sl-tab-heat').click();
  await page.evaluate(hz=>{
   const c=vdGetMasterCtx();
   if(hz===220){
    vdConnectSerumGraph(s3SerumApi.getGraph(),c);
    s3SerumApi.playLiveNote(57,105,'lab-key');
    return;
   }
   const src=c.createOscillator(),vol=c.createGain();
   src.frequency.value=hz;vol.gain.value=.04;
   src.connect(vol).connect(__vdUtilApi.getChain().inBus);
   src.start();src.stop(c.currentTime+1.3);
  },hz);
  const measured=()=>page.waitForFunction(hz=>Math.abs(parseFloat(document.querySelector('.sl-stats strong')?.textContent)-hz)<2,hz);
  await measured();await page.waitForTimeout(300);
  if(hz===220)await page.evaluate(()=>s3SerumApi.stopLiveNote('lab-key'));
  await page.locator('[data-sl=capture]').click();
  await page.waitForFunction(()=>!document.querySelector('[data-sl=play0]').disabled);
  await measured();
  await page.locator('[data-sl=close]').click();
  await page.waitForTimeout(1100);
 }
 assert.equal(await page.evaluate(()=>window.qaWorkers.size),0);
 console.log('Live track and master capture, worker teardown OK');
}
async function checkMobile(page){
 await page.locator('#vdTopOverflowBtn').evaluate(el=>el.click());
 await page.locator('#vdSoundLabBtn').click();
 for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024]]){
  await page.setViewportSize({width,height});await settle(page);
  const fits=await page.locator('#vdSoundLab').evaluate(el=>{
   const rect=el.getBoundingClientRect(),body=el.querySelector('.sl-body');
   return rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight&&body.scrollWidth<=body.clientWidth+1;
  });
  assert.ok(fits,'Sound Lab escaped '+width+' × '+height);
 }
 console.log('Small screen and rotation OK');
}
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await openStudio(browser,1540,940,false,()=>{
   window.qaWorkers=new Set();
   window.Worker=class extends Worker{
    constructor(...args){super(...args);window.qaWorkers.add(this);}
    terminate(){window.qaWorkers.delete(this);super.terminate();}
   };
  });
  await checkAnalysis(page);
  if(process.argv.includes('--mcp'))await checkGateway(browser);
  await checkInterface(page);await checkLibrary(page);
  await checkLive(page);await page.close();
  const mobile=await openStudio(browser,390,844,true);await checkMobile(mobile);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
