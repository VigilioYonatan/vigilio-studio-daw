const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,buildGraph,prepareProductionFx,connectDeviceChain,makeDefaultDevice,limitMasterPcm,setDockMode,renderMasterAudioBuffer,renderDeviceChain};window.VigilioDAW={');
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.test);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

  console.log(await p.evaluate(async()=>{
   const {phase,balance}=VigilioReferenceLab;
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const sr=48000,n=sr,device=test.makeDefaultDevice;
   let seed=314;
   const x=Float32Array.from({length:n},()=>((seed=seed*16807%2147483647)/2147483647-.5)*.6);
   const late=x.map((_,i)=>i<96?0:-x[i-96]);
   const a=phase([x],[late],sr),b=phase([late],[x],sr);
   check(a.reliable&&a.invert&&Math.abs(a.lag-96)<.01&&Math.abs(a.lag+b.lag)<.01,'phase '+JSON.stringify(a));
   const wave=(hz,amp)=>x.map((_,i)=>amp*Math.sin(2*Math.PI*hz*i/sr));
   const tone=wave(1500,.5);
   check(!phase([tone],[tone],sr).reliable,'ambiguous correlation');
   let silent=false;try{phase([tone],[new Float32Array(n)],sr);}catch{silent=true;}check(silent,'silent track');
   const energy=balance([tone,tone.map(v=>-v)],sr,1);
   check(Math.abs(energy[5]+9.0309)<.02&&energy[0]<-90,'power '+energy);
   const render=async(d,l,r)=>{
    const ctx=new OfflineAudioContext(2,n,sr),src=ctx.createBufferSource();
    const buf=ctx.createBuffer(2,n,sr);buf.copyToChannel(l,0);buf.copyToChannel(r,1);src.buffer=buf;
    const tr={kind:'audio',id:'test',devices:[d]},project={tracks:[tr]};
    await test.prepareProductionFx(ctx,project,true);
    test.connectDeviceChain(ctx,tr,src,ctx.destination,{offline:true,project,devMap:new Map()});
    src.start();const out=await ctx.startRendering();return [out.getChannelData(0),out.getChannelData(1)];
   };
   const diff=(a,b)=>a.reduce((max,v,i)=>Math.max(max,Math.abs(v-b[i])),0);
   const ms=device('msrack');
   const [l,r]=await render(ms,x,late);
   check(diff(l,x)<1e-6&&diff(r,late)<1e-6,'MS null '+[diff(l,x),diff(r,late)]);
   ms.params.chains[0].solo=true;
   const [mid,mr]=await render(ms,x,late);
   check(diff(mid,x.map((v,i)=>(v+late[i])/2))<1e-6&&diff(mid,mr)<1e-6,'mid solo');
   ms.params.chains[0].solo=false;ms.params.chains[1].solo=true;
   const [side,srgt]=await render(ms,x,late);
   check(diff(side,x.map((v,i)=>(v-late[i])/2))<1e-6&&diff(side,srgt.map(v=>-v))<1e-6,'side solo');
   ms.params.chains[1].devices=[device('gluebus')];
   const [compressed]=await render(ms,x,late);
   check(diff(side,compressed)>.001,'MS dynamics worklet');
   const ph=device('phasealign');Object.assign(ph.params,{delayMs:2,invert:true});
   const [corrected]=await render(ph,x,x);check(diff(corrected,late)<.0001,'delay '+diff(corrected,late));
   Object.assign(ph.params,{delayMs:0,invert:false,rotate:true,freq:1500});
   const [rotated]=await render(ph,tone,tone);
   check(diff(rotated.slice(5000),tone.map(v=>-v).slice(5000))<.0001,'allpass');
   const testPeak=x.map((_,i)=>1.8*Math.sin(Math.PI/4+i*Math.PI/2)*(i<sr*.6?1:.1));
   let released=[];
   for(const autoRelease of [0,100])for(const lookaheadMs of [1,10]){
    const settings={ceilDb:-1,autoRelease,lookaheadMs,releaseMs:55,marginDb:.35};
    const lim=test.limitMasterPcm([testPeak,testPeak],sr,settings);
    const tp=20*Math.log10(window.__vdMeasureTruePeak(...lim.chans));
    check(tp<=-1.349&&tp>-1.41&&lim.maxGrDb>6,'ceiling '+tp);
    if(lookaheadMs===1)released.push(Math.abs(lim.chans[0][33000]));
   }
   check(released[0]>released[1]+.005,'auto release '+released);
   const project=test.P(),tr=project.tracks[0];test.UI.selTrack=0;
   tr.devices=[ms,ph];test.setDockMode('chain');test.renderDeviceChain();
   for(const [id,value] of [['Look',8],['Auto',45],['Guard',.48]]){
    const el=document.getElementById('s3uLimiter'+id);el.value=value;el.dispatchEvent(new Event('change'));
    check(project.master['lim'+id]===value,'master save '+id);
   }
   const D=VigilioDAW,pkg=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pkg.blob],'mix.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const saved=test.P(),[rack,align]=saved.tracks[0].devices;
   check(result.ok&&rack.params.ms&&align.params.rotate&&saved.master.limLook===8&&rack.params.chains[1].devices[0].type==='gluebus','roundtrip');
   saved.master.devices=['dyneq','multidyn','gluebus','transient'].map(device);
   saved.master.ceilDb=-6;
   saved.master.limiterOn=true;
   saved.loopStart=0;saved.loopEnd=1;
   const {report}=await test.renderMasterAudioBuffer(24,sr,{range:'loop',normalize:true});
   check(report.truePeakDb<=-6.47&&report.truePeakDb>-8,'Master export '+report.truePeakDb);
   VigilioReferenceLab.open({reference:{name:'tone',sr,channels:[tone,tone]},offset:0,start:0,length:1,
    mix:async()=>({chans:[wave(80,.25),wave(80,.25)],report:{clippedSamples:0}})});
   document.querySelector('#vdMatchLab [data-render]').click();
   return {msNull:diff(l,x),lag:a.lag,release:released,band:energy[5],masterTP:report.truePeakDb};
  }));
  await p.waitForSelector('#vdMatchLab .match-row');
  assert.equal(await p.locator('#vdMatchLab .match-row').count(),11);
  await p.locator('#vdMatchLab [data-segments] button').last().click();
  assert.equal(await p.locator('#vdMatchLab [data-window]').inputValue(),'1');
  const graph=p.locator('#vdMatchLab canvas');
  await graph.press('End');
  assert.equal(await graph.getAttribute('aria-valuenow'),'319');
  assert.match(await p.locator('#vdMatchLab [data-probe]').textContent(),/dBFS/);
  await p.locator('#vdMatchLab [data-close]').click();
  assert.deepEqual(errors,[]);
  console.log('Mix precision OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
