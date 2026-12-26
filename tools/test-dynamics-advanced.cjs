// Integration checks on the application's actual Web Audio graph.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const expose=html=>html.replace('window.VigilioDAW={',
 'window.fxTest={P:()=>P,UI,makeDefaultDevice,connectDeviceChain,getDeviceLatencyMs,getMasterRackLatencyFrames,releaseMonitorDevices,prepareProductionFx,describeTrackAutomation,renderDeviceChain,setDockMode,DEVICE_AUTOMATION};window.VigilioDAW={');

async function audioCases(legacyOnly){
 const T=window.fxTest;
 function check(ok,label,data=''){if(!ok)throw Error(label+' '+JSON.stringify(data));}
 const power=(x,i=0,n=x.length-i)=>10*Math.log10(x.subarray(i,i+n).reduce((s,v)=>s+v*v,0)/n+1e-15);
 async function render(type,params={},opts={}){
  const {sr=48000,hz=1000,amp=.5,ratio=.5,input,live=false,sc,control}=opts;
  const len=sr/2,ctx=new OfflineAudioContext(2,len,sr);
  const d=T.makeDefaultDevice(type);
  Object.assign(d.params,params);
  const track={id:'a',devices:[d],kind:'audio',automation:{}},project={tracks:[track]};
  await T.prepareProductionFx(ctx,project,true);
  function src(fn){
   const s=ctx.createBufferSource(),buf=ctx.createBuffer(2,len,sr),x=buf.getChannelData(0),y=buf.getChannelData(1);
   for(let i=0;i<len;i++){
    x[i]=fn?fn(i):amp*Math.cos(i*2*Math.PI*hz/sr);y[i]=x[i]*ratio;
   }
   s.buffer=buf;s.start();return s;
  }
  const map=new Map(),s=src(input),key=sc?src(sc):null;
  T.connectDeviceChain(ctx,track,s,ctx.destination,{project,devMap:map,offline:!live,registerLive:false,sidechainInput:()=>key});
  const nd=map.get(d.id);check(nd,'Missing node '+type);
  let failure;
  const proc=nd.spectralCore||nd.comp;
  if(proc)proc.onprocessorerror=e=>{failure=[e.message,e.lineno,e.colno];};
  if(control)control(nd);
  const out=await ctx.startRendering(),x=out.getChannelData(0),y=out.getChannelData(1);
  check(!failure,'Worklet '+type,failure);
  check(x.every(Number.isFinite)&&y.every(Number.isFinite),'Nonfinite '+type);
  const db=power(x,sr*.4)-power(s.buffer.getChannelData(0),sr*.4);
  return {x,y,db,d};
 }
 const ref=[];
 for(const [type,params] of [
  ...['clean','classic','t90','optical','vca','mu','fet'].map(model=>['comp',{model}]),
  ['transient',{punch:65,body:-30}],['trans',{}],['gluebus',{warmth:32}],['multidyn',{}],['multidyn',{directSum:1}]
 ]){
  const {x}=await render(type,params,{input:i=>Math.sin(i*.06)*(.34+.24*Math.sin(i*.004))+.09*Math.cos(i*.4)});
  if(legacyOnly||window.compareLegacy)ref.push(Array.from(x));
 }
 if(legacyOnly)return ref;
 const delta=(a,b)=>a.reduce((m,v,i)=>Math.max(m,Math.abs(v-b[i])),0);
 for(const sr of [44100,48000,96000])for(const ms of [0,1,3,6,10,20]){
  const {x,d}=await render('comp',{lookahead:ms,threshold:0,mix:50},{sr,input:i=>i===0 ? .2 : 0});
  const pos=x.findIndex(v=>Math.abs(v)>.01),frames=Math.round(sr*ms/1000);
  check(pos===frames&&Math.abs(x[pos]-.2)<.0001,'Latency/dry alignment',[sr,ms,pos,x[pos]]);
  check(Math.round(T.getDeviceLatencyMs(d,null,null,sr)*sr/1000)===frames&&T.getMasterRackLatencyFrames({devices:[d]},sr)===frames,'PDC');
 }
 const comp=(params,o)=>render('comp',params,o),base=await comp({});
 const auto=await comp({autoGain:100});
 check(auto.db>base.db+5&&auto.db<1,'auto gain',[base.db,auto.db]);
 const quiet=await comp({stereoLink:0},{ratio:.02});
 check(power(quiet.y,20000)-power(quiet.x,20000)>-30,'unlinked');
 for(const [mode,ratio] of [[2,-1],[3,1]]){
  const dry=await comp({stereoMode:mode,autoGain:100},{ratio});
  check(Math.abs(dry.db)<.01,'M/S isolation',dry.db);
  check((await comp({stereoMode:mode},{ratio:-ratio})).db<-5,'M/S active');
 }
 const key=i=>i<4800 ? .8*Math.sin(i*.14):0;
 const hold=await comp({holdMs:200,release:30},{sc:key}),free=await comp({release:30},{sc:key});
 check(power(hold.x,9500,500)<power(free.x,9500,500)-5,'hold');
 for(let j=0;j<6;j++){
  const {db}=await comp({['sc'+j+'Hz']:1000,['sc'+j+'Db']:-18});
  check(db>base.db+5,'sidechain bell '+j,db);
 }
 const analog=await render('gluebus',{ratio:1,analog:100,drive:16,bias:75});
 check(analog.db<-2,'circuit',analog.db);
 const burst={input:i=>Math.cos(i*.12)*(i<4800 ? .9:.02)};
 const a=await render('gluebus',{fastReturn:100,recovery:800},burst),b=await render('gluebus',{fastReturn:0},burst);
 check(power(a.x,8300,3000)>power(b.x,8300,3000)+.3,'adaptive recovery');
 const neutral=Object.fromEntries(Array.from({length:6},(_,i)=>['b'+i+'ratio',1]));
 for(const n of [2,3,4,5,6])for(const directSum of [0,1]){
  const opts={...neutral,bandsCount:n,directSum};
  for(const hz of [160,800,3200]){
   const {db}=await render('multidyn',opts,{hz});
   check(Math.abs(db)<.01,'unity crossover',[n,hz,directSum,db]);
  }
 }
 for(const sr of [44100,48000,96000]){
  const branch=lookahead=>({vol:.5,devices:[{...T.makeDefaultDevice('comp'),params:{model:'clean',threshold:0,lookahead}}]});
  const ref=await render('rack',{chains:[branch(20),branch(20)]},{sr});
  const mixed=await render('rack',{chains:[branch(0),branch(20)]},{sr});
  check(delta(ref.x,mixed.x)<1e-5,'parallel PDC',[sr,delta(ref.x,mixed.x)]);
 }
 const m={...neutral,bandsCount:6,b5curve3:6,b5curve4:6,b5curve2:6};
 const hi=await render('multidyn',m,{hz:11000}),lo=await render('multidyn',m,{hz:60});
 check(hi.db>5.8&&Math.abs(lo.db)<.01,'curve',[hi.db,lo.db]);
 for(const sign of [-1,1]){
  const env=await render('multidyn',{...neutral,bandsCount:6,b5below:-30,b5lift:sign*100},{hz:11000,amp:.005});
  check(env.db*sign>8,'expansion and upward',env.db);
 }
 const punch={bandsCount:6,punch:0,body:0,b5ring:-70,guard:50,rms:40};
 const click={input:i=>i%2400<200 ? .65*Math.cos(i*.45):.001};
 const shaped=await render('transient',{punch:95,body:0,guard:150},click);
 const retrig=await render('transient',{punch:95,body:0,guard:0},click);
 check(delta(shaped.x,retrig.x)>.05,'retrigger guard');
 const high=await render('transient',punch,{hz:11000}),low=await render('transient',punch,{hz:60});
 check(high.db<-7&&Math.abs(low.db)<.1,'transient isolation',[high.db,low.db]);
 check(Math.abs((await render('transient',punch,{hz:11000,sc:()=>0})).db)<.01,'silent external');
 for(const [type,params] of [['comp',{lookahead:10,holdMs:45,autoGain:75,stereoLink:25,sc2Db:8}],['gluebus',{analog:90}],['multidyn',m],['transient',punch]]){
  const x=await render(type,params),y=await render(type,params,{live:true});
  check(delta(x.x,y.x)<1e-6,'render graph parity '+type);
 }
 const automated=await render('multidyn',{...neutral,bandsCount:6},{hz:11000,control:nd=>{
  for(const k of ['b5curve2','b5curve3','b5curve4'])T.DEVICE_AUTOMATION.multidyn[k].bind(nd)[0][0].setValueAtTime(7,.1);
 }});
 check(automated.db>6.8,'band automation',automated.db);
 return {ref,report:{base:base.db,auto:auto.db,analog:analog.db,high:hi.db,low:lo.db,shape:high.db}};
}

async function run(){
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(browser,1366,768,false);
  const load=async html=>{
   await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:expose(html)}));
   await p.reload();await p.waitForFunction(()=>window.fxTest&&window.__vdIdbRestored);
   await p.waitForTimeout(350);
   await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  };
  const baseline=process.env.VD_COMPARE_INDEX;
  let old;
  if(baseline){
   await load(fs.readFileSync(baseline,'utf8'));
   old=await p.evaluate(audioCases,true);
  }
  await load(fs.readFileSync(__dirname+'/../index.html','utf8'));
  if(old)await p.evaluate(()=>{window.compareLegacy=true;});
  const {ref,report}=await p.evaluate(audioCases,false);
  console.log('Chromium DSP',report);
  if(old){
   const differences=ref.map((row,j)=>Math.max(...row.map((v,i)=>Math.abs(v-old[j][i]))));
   console.log('Legacy max absolute difference',differences);
   assert(differences.every(v=>v<1e-6));
  }
  await p.evaluate(()=>{
   const t=fxTest.P().tracks[0];fxTest.UI.selTrack=0;
   t.devices=['comp','gluebus','multidyn','transient'].map(fxTest.makeDefaultDevice);
   fxTest.setDockMode('chain');fxTest.renderDeviceChain();
  });
  await settle(p);
  const root=p.locator('#vdChainHost');
  await root.locator('[data-dyn-option$=":lookahead"]').selectOption('10');
  await root.locator('[data-dyn-option$=":stereoMode"]').selectOption('2');
  for(let j=0;j<2;j++)await root.locator('[data-dyn-option$=":bandsCount"]').nth(j).selectOption('6');
  const card=root.locator('[data-dyn]').nth(1);
  await card.locator('[data-dyn-tab="5"]').click();
  await card.locator('[data-dyn-band="5"] summary').click();
  const svg=card.locator('svg[data-curve="5"]');
  const circle=svg.locator('circle').nth(2);
  await circle.scrollIntoViewIfNeeded();
  const rect=await circle.boundingBox();
  await p.mouse.move(rect.x+3,rect.y+3);await p.mouse.down();
  await p.mouse.move(rect.x+3,rect.y-6,{steps:4});await p.mouse.up();
  await settle(p);
  await p.evaluate(async()=>{
   const ctx=new AudioContext({sampleRate:48000});
   await ctx.resume();
   const t=fxTest.P().tracks[0],s=ctx.createOscillator(),out=ctx.createGain(),map=new Map();
   out.gain.value=0;out.connect(ctx.destination);
   await fxTest.prepareProductionFx(ctx,fxTest.P());
   fxTest.connectDeviceChain(ctx,t,s,out,{project:fxTest.P(),devMap:map});
   s.frequency.value=4300;s.start();window.live245={ctx,s,map};
  });
  await p.waitForFunction(()=>[...document.querySelectorAll('#vdChainHost [data-dyn] .dyn-tabs output')].filter(el=>el.textContent!=='— dB').length===13);
  const audition=root.locator('[data-gluepanel] [data-dyn-listen]');
  await audition.focus();
  await p.keyboard.down('Enter');assert(await audition.evaluate(e=>e.classList.contains('listening')));
  await p.keyboard.up('Enter');assert(!await audition.evaluate(e=>e.classList.contains('listening')));
  await p.evaluate(async()=>{live245.s.stop();fxTest.releaseMonitorDevices(live245.map);await live245.ctx.close();});
  const v=await p.evaluate(()=>fxTest.P().tracks[0].devices[2].params.b5curve2);
  assert(v>0,'drag curve');
  if(process.env.VD_CAPTURE){
   await root.locator('[data-gluepanel] summary').evaluate(x=>x.click());
   await root.evaluate(el=>{
    const shot=document.createElement('div');shot.id='proof';
    shot.style='position:absolute;z-index:9999999;top:0;left:0;display:grid;grid-template-columns:repeat(2,340px);gap:12px;background:#10141d;width:720px;padding:8px';
    for(const node of el.querySelectorAll('[data-help="glueComp"],[data-dyn]')){
     const clone=node.cloneNode(true);
     if(clone.querySelector('canvas'))clone.querySelector('canvas').getContext('2d').drawImage(node.querySelector('canvas'),0,0);
     clone.style.width='100%';shot.append(clone);
    }
    document.body.append(shot);
   });
   await p.locator('#proof').screenshot({path:process.env.VD_CAPTURE+'.png'});
   await p.locator('#proof').evaluate(el=>el.remove());
  }
  for(const [width,height] of [[390,844],[1366,768]]){
   await p.setViewportSize({width,height});await settle(p);
   const widths=await root.locator('[data-gluepanel],[data-dyn]').evaluateAll(els=>els.map(el=>[el.clientWidth,el.scrollWidth]));
   console.log('Widths',width,widths);
   assert(widths.length===4&&widths.every(([w,s])=>w>0&&s<=w+2),'device horizontal overflow');
  }
  const saved=await p.evaluate(async()=>{
   const D=VigilioDAW,pack=await D.exportProjectPackage({quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'});
   const result=await D.loadProjectPackage(new File([pack.blob],'advanced.vdawpack'),{quiet:true,incompletePolicy:'abort'});
   const [comp,,multi,tr]=fxTest.P().tracks[0].devices.map(d=>d.params);
   return [result.ok,comp.lookahead,comp.stereoMode,multi.bandsCount,multi.b5curve2,tr.bandsCount];
  });
  assert.deepEqual(saved,[true,10,2,6,v,6]);assert.deepEqual(errors,[]);
  console.log('Dynamics advanced OK',saved);
 }catch(e){console.error(errors);throw e;}finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
