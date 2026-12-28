// Null against an always-connected dry graph, including the final release.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({args:['--mute-audio']});
 try{
  const p=await openStudio(browser,1366,768,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={renderOfflineExport,TransportEventQueue};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  for(const [pluginId,model] of [['vpiano','concert'],['vguitarpro','Modern Humbucker'],['vbrass','trumpetBb'],['vwoodwinds','flute'],['vorchestra','violin']]){
   const report=await p.evaluate(async({pluginId,model})=>{
    const rate=48000;
    async function render(clean){
     const ctx=new OfflineAudioContext(2,6*rate,rate);
     const track={id:'dry',kind:'vinst',pluginId,pluginParams:{model,advanced:true,acousticDetail:true,bowMotion:true}};
     const output=ctx.createGain(),acoustic=new Set();
     output.connect(ctx.destination);
     for(const [t,n,v,len] of [[0,64,68,.24],[.32,64,89,.24],[.64,64,110,.24],[.96,67,94,.39],[1.34,69,99,.31],[1.64,71,103,1.45]]){
      VigilioDAW.triggerVInstNote(ctx,track,n,v,t,len,output,{offline:true,position:t,retireOutputs:clean?acoustic:null});
     }
     if(!clean)return ctx.startRendering();
     const queued=acoustic.size;
     let retired=0;
     const buffer=await qa.renderOfflineExport(ctx,{output,acoustic,sources:[],clips:new Set(),deferredEvents:new qa.TransportEventQueue()},{},()=>{retired=queued-acoustic.size});
     if(!queued||retired!==queued)throw Error(pluginId+' incomplete retirement '+retired+'/'+queued);
     return buffer;
    }
    const a=await render(false),b=await render(true);
    let sum=0,err=0,peak=0;
    for(const ch of [0,1]){
     const x=a.getChannelData(ch),y=b.getChannelData(ch);
     for(let i=0;i<x.length;i++){
      const diff=x[i]-y[i];
      sum+=x[i]*x[i];err+=diff*diff;peak=Math.max(peak,Math.abs(diff));
     }
    }
    return {pluginId,sum,peak,relative:Math.sqrt(err/sum)};
   },{pluginId,model});
   console.log(report);
   assert.ok(report.sum>0&&report.relative<1e-5&&report.peak<.0001);
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
