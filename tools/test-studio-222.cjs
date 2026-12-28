const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.qa={selectTrack,estimateRehearsal,observeAudioClock,automationControl,get:()=>P,UI,openRoutes,routeCopyPlan,applyRouteList,openPrPhrase,trackYOffsets,setArrView,drawAll,describeTrackAutomation,makeDefaultDevice,openFxQuality,fxAuditList,auditInsert,renderDeviceChain,playbackState};window.VigilioDAW={');
(async()=>{
 const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1366,768,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.qa);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const count=()=>p.evaluate(()=>[...document.querySelectorAll('button,select')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&r.x<innerWidth&&r.right>0&&r.y<innerHeight&&r.bottom>0&&getComputedStyle(e).visibility!=='hidden'}).length);
  console.log('Controls',await count());
  console.log(await p.evaluate(async ({live,rate})=>{
   const rows=[];
   for(const item of qa.fxAuditList()){
    try{
     const a=await qa.auditInsert(item.type,rate,false,live);
     if(!Number.isFinite(a.nullDb)||a.nullDb>-90)throw Error('path deviation '+a.nullDb);
     if(['eq8','phasealign'].includes(item.type)&&Math.abs(a.bands[2].gain)>.01)throw Error('unexpected gain');
     if(item.type==='limiter'&&a.peakDb>-.99)throw Error('ceiling');
     if(!(a.peakDb<80&&a.bands.every(r=>Number.isFinite(r.gain))))throw Error('invalid output');
     rows.push([item.type,...[a.bands[2].gain,a.firstMs,a.nullDb].map(x=>x?.toFixed(2))].join(' '));
    }catch(e){rows.push('FAIL '+item.type+' '+e.stack);}
   }
   if(!rows.length)throw Error('empty effect audit');
   if(rows.some(s=>s.startsWith('FAIL')))throw Error(rows.join('\n'));
   return rows;
  },{live:process.env.VD_REALTIME==='1',rate:Number(process.env.VD_RATE||48000)}));
  p.setDefaultTimeout(4000);
  await p.click('#vdResourceBtn');
  await p.click('#vdEstimateCache');
  assert.ok(await p.isVisible('#vdCacheAdvice'));
  assert.ok((await p.textContent('#vdCacheAdvice')).includes('MiB'));
  await p.click('#vdResourceBtn');
  const basic=await count();
  await p.click('#vdQuickView');await p.click('[data-mode="produce"]');
  assert.ok(await count()<basic);
  assert.ok(await p.locator('#vdTopBar').evaluate(el=>el.clientHeight<100),'wrapped header at 1366');
  await p.click('#vdMorePiano');
  assert.ok(await p.isVisible('#vdPrOctUp'));
  await p.click('#vdQuickView');await p.click('[data-mode="sound"]');
  await p.waitForTimeout(320);
  const controls=await p.evaluate(()=>{
   const view=document.getElementById('vdDevSerum').getBoundingClientRect();
   const rows=[...document.querySelectorAll('#vdSerumHost #s3s_oscPage .knobs')].map(el=>el.getBoundingClientRect()).filter(b=>b.height);
   return {count:rows.length,overflow:Math.max(...rows.map(b=>b.bottom-view.bottom))};
  });
  assert.ok(controls.count>=7&&controls.overflow<=1,JSON.stringify(controls));
  for(const mode of ['record','mix','produce']){
   await p.click('#vdQuickView');await p.click('[data-mode="'+mode+'"]');
   await p.waitForFunction(()=>!document.querySelector('dialog.vd-lab-panel[open]'));
  }
  await p.click('#vdQuickView');await p.selectOption('dialog[open] select[data-size]','compact');
  await p.locator('dialog[open] input[type=range]').fill('110');
  await p.click('dialog[open] [data-use]');
  assert.ok(await p.evaluate(()=>document.body.hasAttribute('data-vd-basic')));
  await p.click('#vdQuickView');await p.click('[data-mode="sound"]');
  await p.waitForTimeout(250);
  assert.equal(await p.isVisible('#vdMainInstrument'),true);
  assert.equal(await p.isVisible('#vdModMatrix'),false);
  for(const tab of ['MIX','FX','MATRIX','GLOBAL','OSC']){
   await p.locator('#vdSerumHost .synthtop').getByText(tab,{exact:true}).first().click({timeout:3000});
   assert.ok(await p.isVisible('#s3s_'+tab.toLowerCase()+'Page'),tab+' workspace');
  }
  const knobs=await p.evaluate(()=>[...document.querySelectorAll('#vdSerumHost .knob[data-knob]')].filter(k=>{
   const b=k.getBoundingClientRect();return b.width&&b.x>0&&b.right<innerWidth-380&&b.y>0&&b.bottom<innerHeight&&qa.automationControl(k);
  }).map(k=>k.dataset.knob));
  assert.ok(knobs.length>1,'no eligible knobs');
  const knob=i=>p.locator('#vdSerumHost .knob[data-knob="'+knobs[i]+'"]:visible').first();
  await knob(0).click({modifiers:['Alt']});
  await p.waitForSelector('#vdRoutes[open]');
  assert.equal(await p.inputValue('#vdRoutes [data-field]'),'serum:'+knobs[0]);
  await p.locator('#vdRoutes [data-chips] button').filter({hasText:'+ LFO'}).dragTo(knob(1));
  await p.waitForFunction(target=>document.querySelector('#vdRoutes [data-field]')?.value===target, 'serum:'+knobs[1]);
  assert.ok(await p.locator('#vdRoutes [data-links] input').count());
  await p.click('#vdRoutes header button');
  await p.click('#vdMainInstrument');
  assert.ok(await p.isVisible('#vdModMatrix'));
  console.log('Layouts OK');
  const signal=await p.evaluate(async()=>{
   const check=(v,m)=>{if(!v)throw Error(m)};
   const ac={state:'running',currentTime:5,baseLatency:.08};
   let probe=qa.observeAudioClock(null,ac,1,0);
   ac.currentTime=10.97;
   probe=qa.observeAudioClock(probe,ac,1,6000);
   check(!probe.pressure&&probe.delta===-30,'false clock alert');
   ac.currentTime=16;
   probe=qa.observeAudioClock(probe,ac,1,12000);
   check(probe.pressure&&probe.delta===-1000,'clock alert');
   ac.currentTime=22;
   check(!qa.observeAudioClock(probe,ac,1,18000).pressure,'clock recovery');
   check(qa.observeAudioClock(probe,ac,2,18000).delta===0,'transport reset');
   let trend=qa.observeAudioClock(null,ac,3,0);
   for(let i=1;i<=6;i++){
    ac.currentTime+=4.965;
    trend=qa.observeAudioClock(trend,ac,3,i*5000);
    check(trend.pressure===(i===6),'persistent clock loss '+i);
   }
   ac.currentTime+=5;
   check(!qa.observeAudioClock(trend,ac,3,35000).pressure,'slow clock recovery');
   ac.state='suspended';
   check(!qa.observeAudioClock(probe,ac,2,24000),'suspended clock');
   const P=qa.get(),s=P.tracks.findIndex(t=>t.kind==='serum'),tr=P.tracks[s];
   const cc=P.clips.find(c=>c.track===s&&c.kind==='midi');
   qa.UI.selTrack=s;qa.UI.selClips=new Set([cc.id]);qa.UI.selNotes=new Set([0,1]);
   qa.drawAll();qa.openPrPhrase();
   const panel=document.querySelector('.vd-lab-panel[open]');
   panel.querySelector('[data-vel]').checked=panel.querySelector('[data-cc]').checked=true;
   panel.querySelector('[data-apply]').click();
   check(cc.playMidiExpression&&cc.midiExpression.length>=2&&cc.notes[0].v!==cc.notes[1].v,'phrase did not apply');
   const from=qa.makeDefaultDevice('eq8'),dest=qa.makeDefaultDevice('eq8');
   const other=P.tracks.find(t=>t.kind==='serum'&&t!==tr);
   tr.devices=[from];other.devices=[dest];
   const key=qa.describeTrackAutomation(tr).find(a=>a.id.startsWith('dev:')).id;
   tr.modulators=VigilioMod.sanitize([{kind:'macro',id:'tone',scenes:[{name:'test',value:.5}],targets:[{field:key}]},{kind:'lfo',targets:[{field:'macro:tone'}]}]);
   tr.automation['macro:tone']=[{bar:0,v:.33}];
   const draft=qa.routeCopyPlan(tr,other);
   check(draft.list[0].targets[0].field===key.replace(from.id,dest.id),'device remap');
   qa.applyRouteList(other,draft.list,draft);
   check(other.automation['macro:tone'][0].v===.33&&other.modulators[0].scenes[0].value===.5,'macro copy');
   let blocked=false;
   try{qa.routeCopyPlan(tr,{devices:[]});}catch{blocked=true;}
   check(blocked,'missing device accepted');
   qa.openRoutes(tr,'vol');
   const d=document.getElementById('vdRoutes');
   [...d.querySelectorAll('[data-chips] button')].find(b=>b.textContent==='+ LFO').click();
   check(tr.modulators.length===3,'add route');
   const meter=d.querySelectorAll('meter')[1];
   const low=meter.value;qa.playbackState.posBar=.08;
   await new Promise(r=>setTimeout(r,160));
   const high=meter.value;
   check(high!==low,'stuck modulation');
   d.querySelector('[data-links] input').click();
   check(!tr.modulators[2].targets[0].on,'route mute');d.close();
   tr.name='Vocal FX';
   const snapshot=JSON.stringify(P);
   for(const v of ['compose','vox','design','mix','perf','all']){
    qa.setArrView(v);
    const y=qa.trackYOffsets().ys;
    check(y.every(({hidden},i)=>!!hidden===document.querySelector('[data-th="'+i+'"]').classList.contains('bus-child-hidden')),'heads '+v);
    if(v==='vox')check(!y[s].hidden&&y.some(z=>z.hidden),'vocal filter');
   }
   check(JSON.stringify(P)===snapshot,'view changed project');
   const role=document.querySelector('#vdArrRole');
   role.value='vox';role.dispatchEvent(new Event('change'));
   qa.selectTrack(P.tracks.indexOf(other));
   check(role.value==='','role leaked to next track');
   qa.selectTrack(s);
   check(role.value==='vox','role missing on reselection');
   const originalBus=tr.busId;
   const group=(id,busId)=>({id,busId,name:id,kind:'bus',devices:[],automation:{},busFolded:false,vol:.8,pan:0});
   const outer=P.tracks.push(group('outer',null))-1;
   P.tracks.push(group('inner','outer'));tr.busId='inner';
   const fold=()=>document.querySelector('[data-tbusfold="'+outer+'"]').click();
   for(const view of ['vox','mix','design','perf','all']){
    qa.setArrView(view);qa.selectTrack(s);
    check(!qa.trackYOffsets().ys[s].hidden,'missing child '+view);
    fold();
    const y=qa.trackYOffsets().ys[s];
    check(y.hidden&&y.h===0&&document.querySelector('[data-th="'+s+'"]').classList.contains('bus-child-hidden'),'fold '+view);
    check(qa.UI.selTrack===outer,'hidden selection '+view);
    qa.setArrView('compose');check(qa.trackYOffsets().ys[s].hidden,'fold lost on view switch');
    qa.setArrView(view);fold();
    check(!qa.trackYOffsets().ys[s].hidden,'expand '+view);
   }
   qa.selectTrack(s);tr.busId=originalBus;P.tracks.splice(outer,2);qa.drawAll();
   const notes=[{p:60,s:0,d:6,v:90},{p:67,s:0,d:3,v:90},{p:62,s:3,d:2,v:90},{p:69,s:3,d:2,v:90},{p:60,s:4,d:2,v:90}];
   const example={tracks:[{kind:'midi'},{kind:'midi'}],clips:[0,1].map(track=>({kind:'midi',start:0,len:1,track,notes}))};
   check(VigilioInspector.natural({pluginId:'vbass'}).lo===28,'bass range');
   check(VigilioInspector.natural({pluginId:'vsampler',pluginParams:{zones:[{loKey:12,hiKey:44},{loKey:43,hiKey:55}]}}).hi===55,'zone range');
   const iter=VigilioInspector.inspect(example,()=>16);let r;do{r=iter.next()}while(!r.done);
   const kinds=r.value.issues.map(i=>i.type);
   for(const kind of ['Notas solapadas','Conducción','Posible duplicado'])check(kinds.includes(kind),kind);
   example.clips[1].notes=notes.slice(0,4);
   example.clips[1].len=1.5;
   const partial=VigilioInspector.inspect(example,()=>16);
   do{r=partial.next()}while(!r.done);
   check(r.value.issues.some(i=>i.type==='Coincidencia parcial'&&i.count===4&&!i.edits.length),'partial matches');
   return {low,high,kinds};
  });
  console.log(signal);
  await p.evaluate(()=>qa.openFxQuality());
  await p.selectOption('.vd-lab-panel[open] select:first-of-type','eq8');
  await p.click('[data-run]');
  await p.waitForSelector('.vd-lab-panel tbody button');
  await p.click('[data-snapshot]');
  const [file]=await Promise.all([p.waitForEvent('download'),p.click('[data-report]')]);
  const report=JSON.parse(fs.readFileSync(await file.path(),'utf8'));
  assert.equal(report.measurements.eq8.sr,48000);
  assert.deepEqual(Object.keys(report.measurements),['eq8']);
  assert.equal(report.measurements.eq8.output,undefined);
  for(const action of ['a','b','stop'])await p.click('.vd-lab-panel[open] [data-'+action+']');
  await p.locator('.vd-lab-panel header button').click();
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1});
