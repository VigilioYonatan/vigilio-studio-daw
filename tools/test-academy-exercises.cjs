const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1280,820,false);
 await p.click('#vdAcademy');await p.click('#routeWorkshops');await p.waitForSelector('#t-go',{state:'attached'});
 await p.evaluate(()=>{
  // Shorten only the audible wait. Render full PCM and exercise the actual ended event.
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(){return start.call(this,0,0,.008)}
 });
 for(const [name,prefix,count] of [['production','pl',40],['mixing','mx',50]]){
  await p.click('#'+name);await p.waitForSelector('#'+prefix+'-own',{state:'attached'});
  const issues=await p.locator('#vdLearn').evaluate(async(host,{prefix,count})=>{
   const root=host.shadowRoot,q=k=>root.getElementById(prefix+'-'+k),issues=[];
   const mix=prefix==='mx',status=mix?'msg':'status';
   const hear=async k=>{
    await q(k).onclick();
    for(let i=0;i<150&&!/✓/.test(q(status).textContent);i++)await new Promise(ok=>setTimeout(ok,10));
    if(!/✓/.test(q(status).textContent))throw Error(k+' '+q(status).textContent)
   };
   for(let i=1;i<=count+12;i++){
    if(i<=count){const s=root.getElementById('lesson');s.value=i-1;s.onchange()}
    else{const s=q('class');s.selectedIndex=i-count;s.onchange()}
    if(root.getElementById('classPath').hidden!==(i>count))issues.push([i,'path']);
    await hear('a');await hear('b');
    if(mix)q('guide').click();
    else{
     const x=q('focus').querySelector('input');
     x.value=q('step').textContent.match(/(\d+) %\./)[1];x.onchange()
    }
    await hear('own');
    if(q('bar').value!==4)issues.push([i,'guide']);
    const x=q('focus').querySelector('input');
    x.value=mix?(+x.value===+x.min?x.max:x.min):23;x.onchange();
    q(mix?'monitor':'mode').selectedIndex=1;await hear('own');
    q('log').value='Escuché el cambio de ataque y el peso en el centro.';q('log').oninput();
    if(q('bar').value!==5)issues.push([i,'free',q(mix?'steps':'step').textContent])
   }
   return issues
  },{prefix,count});
  console.log(name,issues);assert.deepEqual(issues,[]);assert.deepEqual(errors,[])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})