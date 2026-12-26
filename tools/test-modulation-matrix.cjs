const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,buildGraph,openTrackModulation,openModulationMatrix,renderMacroBank,undo};window.VigilioDAW={');
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.test);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

  console.log(await p.evaluate(async()=>{
   const M=VigilioMod,base=.37,field='vol',route={field,lo:0,hi:1};
   const check=(x,msg)=>{if(!x)throw Error(msg);};
   const near=(a,b,msg)=>check(Math.abs(a-b)<1e-6,msg+': '+a+' vs '+b);
   const t={kind:'audio',id:'dst',name:'Test',vol:base,devices:[],pan:0,automation:{}};
   const project={...test.P(),tracks:[t],clips:[],tempoMap:[],tsNum:4,tsDen:4,bpm:120,bars:2,master:{}};
   const compile=list=>{
    t.modulators=M.sanitize(list);
    return M.compile(t,project,k=>k===field)?.bind(field,base);
   };
   const random={kind:'random',seed:452,cycle:4,smooth:1,rate:'1/4',targets:[route]};
   const a=compile([random]);
   check(a(0)!==a(.25),'distinct');
   near(a(.125),(a(0)+a(.25))/2,'smooth');
   near(a(.05),a(1.05),'repeat');
   near(a(.27),compile([random])(.27),'seek');
   near(compile([{...random,smooth:0}])(.2),a(0),'sample hold');
   near(compile([{...random,rate:'Hz',hz:1}])(.5),a(.25),'Hz');
   for(const distribution of ['edges','center','uniform']){
    const fn=compile([{...random,distribution,seed:90}]);
    for(let i=0;i<100;i++){const v=fn(i/71);check(v>=0&&v<=1,'random bounds');}
   }
   const m1={kind:'macro',sid:'a',id:'left',value:.6},m2={kind:'macro',sid:'b',id:'right',value:.2};
   const mix={kind:'mixer',inputs:[{ref:'a'},{ref:'b'}],targets:[route]};
   for(const [op,v] of Object.entries({average:.4,add:.8,subtract:.4,multiply:.12,min:.2,max:.6,difference:.4}))
    near(compile([m1,m2,{...mix,op}])(0),v,op);
   near(compile([m1,m2,{...mix,inputs:[{ref:'a',invert:true},{ref:'b',gain:.5}],bias:.1}])(0),.35,'levels');
   near(compile([m1,m2,{...mix,depth:.5}])(0),(.4+base)/2,'depth');
   near(compile([m1,{...m2,on:false},mix])(0),.6,'bypass');
   near(compile([{kind:'steps',values:[.7],targets:[{...route,field:'macro:left'}]},m1,m2,mix])(0),.45,'macro input');
   const seq={kind:'steps',sid:'b',values:[1,0,.5,1],count:4};
   const list=[{...random,sid:'a',targets:[]},seq,{...mix,op:'multiply'}];
   const f=compile(list);
   near(f(0),a(0),'random through mixer');near(f(.07),0,'seq through mixer');
   const liveShaper={...t,modulators:M.sanitize([{kind:'shaper',sid:'a',midi:true,rate:'1/4',points:[[0,0],[1,1]]},mix])};
   const local=M.manual(liveShaper,project).bind('vol',base);
   near(local(.1),base,'waiting for key');
   M.noteOn(liveShaper,'test',60,90,0,.5,'both');
   near(local(.375),.5,'manual shaper in mixer');
   M.noteOff('test',.9);
   near(local(.55),base,'one shot complete');
   const copy=M.sanitize(list);
   M.rekey(copy);check(copy[0].sid!=='a'&&copy[2].inputs[0].ref===copy[0].sid,'rekey');
   near(compile(copy)(.02),f(.02),'import');
   const safe=M.sanitize([{...mix,sid:'a',targets:[{...route,field:'macro:left'}]},m1,{...m2,sid:'a'}]);
   check(!safe[0].targets.length&&!safe[0].sid&&!safe[2].sid&&!safe[0].inputs[1].ref,'no cycles');
   async function render(live){
    compile(list);
    const oc=new OfflineAudioContext(2,48000,48000);
    const graph=test.buildGraph(oc,project,0,.5,0,oc.destination,{offline:!live,skipClips:true,premaster:true,includeReturns:false});
    const tone=oc.createOscillator();tone.connect(graph.trackStripNodes[0].inN);tone.start();
    return (await oc.startRendering()).getChannelData(0);
   }
   const offline=await render(false),live=await render(true);
   const rms=i=>Math.sqrt(offline.slice(i,i+960).reduce((s,v)=>s+v*v,0)/960);
   const peakDiff=live.reduce((d,v,i)=>Math.max(d,Math.abs(v-offline[i])),0);
   check(peakDiff<.0001&&rms(2400)>rms(9000)+.01,'audio '+[peakDiff,rms(2400),rms(9000)]);
   return {peakDiff,active:rms(2400),quiet:rms(9000)};
  }));
  const shot=async k=>{
   await p.waitForTimeout(80);
   if(process.env.VD_CAPTURE)await p.locator('dialog[open]').last().screenshot({path:process.env.VD_CAPTURE+'.'+k+'.png'});
  };
  await p.evaluate(()=>test.openTrackModulation(test.P().tracks[0],null,'random'));
  assert.equal(await p.inputValue('#vm-smooth'),'100');
  await p.fill('#vmLabel','Ripple');await p.fill('#vm-seed','4321');await p.selectOption('#vm-rate','1/8');
  await shot('random');
  await p.click('#vmNewsteps');await p.selectOption('#vmPresetSteps','Subida');
  await p.click('#vmNewmixer');await p.selectOption('#vm-op','multiply');
  await p.selectOption('[aria-label="Entrada A"]','0');await p.selectOption('[aria-label="Entrada B"]','1');
  await p.selectOption('#vmDest','vol');await p.click('#vmMap');
  await shot('mix');
  await p.click('#vmNewmacro');await p.fill('#vmLabel','Air');await p.click('#vmAdd');await p.fill('#vmLabel','Drive');
  const set=async(a,b)=>p.locator('#vmBank input[type=range]').evaluateAll((els,vals)=>els.forEach((el,i)=>{el.value=vals[i];el.dispatchEvent(new Event('input'));}),[a,b]);
  await set(20,35);await p.fill('#vmSceneName','A');await p.click('#vmStore');
  await set(80,90);await p.fill('#vmSceneName','B');await p.click('#vmStore');
  await p.fill('#vmSceneName','Drop');await p.click('#vmRename');
  await p.locator('#vmBank button[aria-pressed]').last().click();
  await p.locator('#vmMorph').evaluate(el=>{el.value=50;el.dispatchEvent(new Event('input'));});
  const vals=()=>p.locator('#vmBank input[type=range]').evaluateAll(els=>els.map(e=>+e.value));
  assert.deepEqual(await vals(),[50,90]);
  assert.equal(await p.locator('.vmScenesAB span').count(),4);
  assert.deepEqual(await p.locator('#vmBank .card').evaluateAll(cards=>cards.map(x=>x.style.getPropertyValue('--amount'))),['50%','90%']);
  await shot('macros');
  await p.click('#vmSave');await settle(p);
  await p.evaluate(async()=>{
   const D=VigilioDAW,project=test.P(),id=project.tracks[0].id;
   const pkg=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pkg.blob],'matrix.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const mods=test.P().tracks.find(t=>t.id===id).modulators;
   if(!result.ok||mods.length!==5||mods[0].seed!==4321||mods[2].inputs[0].ref!==mods[0].sid||!mods[4].lock||mods[3].scenes[0].name!=='Drop')
    throw Error('roundtrip '+JSON.stringify(mods).slice(0,500));
   test.P().tracks[1].modulators=VigilioMod.sanitize([{kind:'random',targets:[{field:'pan'},{field:'gone'}]}]);
  });
  const open=()=>p.evaluate(()=>test.openModulationMatrix(test.P().tracks[0]));
  await open();await shot('matrix');
  assert.equal(await p.locator('.mtSpan').count(),5);
  assert.equal(await p.locator('.mtRow').count(),5);
  await p.selectOption('#mxState','missing');assert.equal(await p.locator('.mtRow').count(),1);
  await p.click('.mtRemove');await p.click('#mxCancel');await open();
  assert.equal(await p.locator('.mtRow').count(),5);
  await p.fill('#mxFind','Ripple');assert.equal(await p.locator('.mtRow').count(),1);
  await p.click('#mxDisable');await p.fill('#mxFind','');await p.selectOption('#mxTrack','1');
  await p.locator('.mtRange button').first().click();
  await p.click('#mxSave');await settle(p);
  assert.deepEqual(await p.evaluate(()=>[test.P().tracks[0].modulators[2].inputs[0].on,test.P().tracks[1].modulators[0].targets[0].lo]),[false,.75]);
  await p.evaluate(()=>test.undo());await settle(p);
  assert.deepEqual(await p.evaluate(()=>[test.P().tracks[0].modulators[2].inputs[0].on,test.P().tracks[1].modulators[0].targets[0].lo]),[true,.25]);
  await p.evaluate(()=>{
   const host=document.createElement('div');host.id='testBank';document.body.append(host);
   test.renderMacroBank(host,test.P().tracks[0]);
   host.querySelector('select').value='A';
   host.querySelector('select').nextElementSibling.click();host.remove();
  });
  await settle(p);
  assert.deepEqual(await p.evaluate(()=>test.P().tracks[0].modulators.slice(-2).map(m=>m.value)),[.2,.9]);
  await p.setViewportSize({width:360,height:760});
  await open();
  await shot('narrow');
  assert(await p.locator('#vdMatrix').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await p.locator('.mtEdit').first().click();
  assert.equal(await p.inputValue('#vm-op'),'multiply');
  for(const k of ['mixer','macro','random']){
   await p.click('#vmNew'+k);
   await shot('narrow-'+k);
   assert(await p.locator('#vdModPanel').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'mobile '+k);
  }
  await p.click('#vmCancel');
  await p.evaluate(()=>{
   test.P().tracks[1].modulators=VigilioMod.sanitize(Array.from({length:24},(_,i)=>({kind:'random',name:'Wave '+i,
    targets:Array.from({length:32},(_,j)=>({field:'test:'+j}))})));
  });
  await open();await p.selectOption('#mxTrack','1');
  assert.equal(await p.locator('.mtRow').count(),24);
  assert.match(await p.textContent('#mxPage'),/1 \/ 32/);
  await p.click('#mxNext');await p.click('#mxDisable');await p.selectOption('#mxState','missing');
  assert.match(await p.textContent('#mxTotal'),/768 resultados/);
  assert(await p.locator('.mtRow [aria-label="Activar vínculo"]').evaluateAll(els=>els.every(e=>!e.checked)));
  await p.click('#mxCancel');
  assert.deepEqual(errors,[]);
  console.log('Modulation Matrix, Random, Mixer, Variations and package OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
