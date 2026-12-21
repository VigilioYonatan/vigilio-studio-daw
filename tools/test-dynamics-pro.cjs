const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
 'window.test={P:()=>P,UI,buildGraph,prepareProductionFx,connectDeviceChain,makeDefaultDevice,describeTrackAutomation,dynamicsFields,renderDeviceChain,setDockMode,releaseMonitorDevices};window.VigilioDAW={');
async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1440,920,false);
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored&&window.test);
  await p.waitForTimeout(450);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));

  console.log(await p.evaluate(async()=>{
   const check=(v,msg)=>{if(!v)throw Error(msg);};
   const types=['dyneq','transient','multidyn','gluebus'];
   async function render(type,params={},hz=1000,amp=.5,sr=48000,keyAmp=null,live=false){
    const ctx=new OfflineAudioContext(2,sr,sr),d=test.makeDefaultDevice(type);
    Object.assign(d.params,params);
    const track={id:'trk',devices:[d],kind:'audio',automation:{}},project={tracks:[track]};
    await test.prepareProductionFx(ctx,project,true);
    const signal=level=>{
     const s=ctx.createBufferSource(),buf=ctx.createBuffer(2,sr,sr);
     const left=buf.getChannelData(0),right=buf.getChannelData(1);
     for(let i=0;i<sr;i++){left[i]=level*Math.sin(2*Math.PI*hz*i/sr);right[i]=left[i]*.5;}
     s.buffer=buf;s.start();return s;
    };
    const source=signal(amp),key=keyAmp===null?null:signal(keyAmp),map=new Map();
    test.connectDeviceChain(ctx,track,source,ctx.destination,{project,devMap:map,offline:!live,registerLive:false,sidechainInput:()=>key});
    check(map.has(d.id),'missing insert '+type);
    const out=await ctx.startRendering(),x=out.getChannelData(0),y=out.getChannelData(1);
    check(x.every((v,i)=>Number.isFinite(v)&&Math.abs(v-2*y[i])<1e-5),'stereo link '+type);
    const db=(a=.7,b=1)=>{
     const z=x.subarray(a*sr,b*sr);
     return 10*Math.log10(z.reduce((sum,v)=>sum+v*v,0)*2/z.length/amp**2);
    };
    return [db(),db(.002,.01)];
   }
   const eq={b1freq:1000,b1q:4,b1range:-8,b1threshold:-30};
   const [center]=await render('dyneq',eq),[outside]=await render('dyneq',eq,90);
   check(center<-7.9&&Math.abs(outside)<.1,'band '+[center,outside]);
   check(Math.abs((await render('dyneq',eq,1000,.001))[0])<.001,'under threshold');
   check((await render('dyneq',{...eq,b1range:5}))[0]>4.9,'boost');
   const [body,hit]=await render('transient',{punch:75,body:-50});
   check(hit>6&&body<-4,'shape '+[hit,body]);
   const mb={b0ratio:1,b1ratio:1,b2ratio:1};
   for(const [sr,hz] of [[44100,160],[48000,3200],[96000,10000]]){
    const [flat]=await render('multidyn',mb,hz,.5,sr);
    check(Math.abs(flat)<.01,'LR sum '+[sr,hz,flat]);
   }
   const low={...mb,b0threshold:-36,b0ratio:8};
   const [bass]=await render('multidyn',low,50),[top]=await render('multidyn',low,6000);
   check(bass<-9&&Math.abs(top)<.1,'band independence '+[bass,top]);
   for(const s of [1,-1])check(s*(await render('multidyn',{...mb,b1lift:100*s,b1below:-30},1000,.01))[0]>6,'below');
   const glue={threshold:-30,ratio:4,range:6};
   const [bus]=await render('gluebus',glue);
   check(Math.abs(bus+6)<.01,'range '+bus);
   check(Math.abs((await render('gluebus',glue,1000,.5,48000,0))[0])<.01,'silent key');
   check((await render('gluebus',glue,1000,.001,48000,.5))[0]<-5,'loud key');
   for(const type of types){
    const [dry]=await render(type,type==='multidyn'?{amount:0}:{mix:0});
    check(Math.abs(dry)<.001,'dry level '+type);
    const [a]=await render(type),[b]=await render(type,{},1000,.5,48000,null,true);
    check(Math.abs(a-b)<1e-6,'graph modes '+type);
   }
   const project=test.P(),t=project.tracks[0];
   test.UI.selTrack=0;t.devices=types.map(test.makeDefaultDevice);
   const ids=new Set(test.describeTrackAutomation(t).map(a=>a.id));
   for(const d of t.devices)for(const [k] of test.dynamicsFields[d.type])check(ids.has('dev:'+d.id+':'+k),'automation '+k);
   test.setDockMode("chain");test.renderDeviceChain();
   return {center,outside,body,hit,bass,top,bus};
  }));
  const panel=p.locator('#vdChainHost [data-dyn]');
  assert.equal(await panel.count(),4);
  await panel.first().evaluate(el=>el.querySelector('[data-dyn-tab="2"]').click());
  assert.equal(await panel.first().locator('[data-dyn-band]:not([hidden])').getAttribute('data-dyn-band'),'2');
  await panel.first().evaluate(el=>{
   const input=el.querySelector('[data-devp$=":b2freq"]');input.value=4321;input.dispatchEvent(new Event('input'));
  });
  if(process.env.VD_CAPTURE){
   await p.evaluate(()=>{
    const wrap=document.createElement('div');
    wrap.style='position:fixed;inset:0;z-index:999999;display:grid;grid-template-columns:repeat(2,356px);gap:8px;padding:12px;background:#11151c;width:752px;height:870px';
    wrap.id='shots';
    for(const el of document.querySelectorAll('#vdChainHost [data-dyn]'))wrap.append(el.cloneNode(true));
    document.body.append(wrap);
   });
   await p.locator('#shots').screenshot({path:process.env.VD_CAPTURE+'.png'});
   await p.locator('#shots').evaluate(el=>el.remove());
  }
  await p.evaluate(async()=>{
   const D=VigilioDAW,t=test.P().tracks[0],pkg=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pkg.blob],'fx.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const devices=test.P().tracks.find(x=>x.id===t.id).devices;
   if(!result.ok||devices.length!==4||devices[0].params.b2freq!==4321)throw Error('roundtrip');
  });
  await p.evaluate(async()=>{
   const ctx=new AudioContext();await ctx.resume();
   const t=test.P().tracks[0],devMap=new Map();
   test.UI.selTrack=0;test.setDockMode('chain');test.renderDeviceChain();
   const osc=ctx.createOscillator(),mute=ctx.createGain();
   mute.gain.value=0;mute.connect(ctx.destination);osc.frequency.value=320;
   await test.prepareProductionFx(ctx,test.P());
   test.connectDeviceChain(ctx,t,osc,mute,{devMap});
   osc.start();window.live={ctx,devMap,osc};
  });
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('#vdChainHost [data-dyn]')).every(e=>e.querySelector('.dyn-tabs output').textContent!=='— dB')&&document.querySelectorAll('#vdChainHost [data-dyn]').length===4,null,{timeout:4000});
  const btn=panel.first().locator('[data-dyn-listen="-1"]');
  await btn.focus();await p.keyboard.down('Enter');
  assert(await btn.evaluate(e=>e.classList.contains('listening')));
  await p.keyboard.up('Enter');
  assert(!await btn.evaluate(e=>e.classList.contains('listening')));
  await p.evaluate(async()=>{live.osc.stop();test.releaseMonitorDevices(live.devMap);await live.ctx.close();});
  assert.deepEqual(errors,[]);
  console.log('Dynamics Pro OK');
 }finally{await browser.close();}
}
run().catch(e=>{console.error(e,errors);process.exitCode=1;});
