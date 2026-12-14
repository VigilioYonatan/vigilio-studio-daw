const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1280,820,false);
 await p.click('#vdAcademy');await p.waitForSelector('#routeHost iframe[data-current]',{state:'attached'});
 await p.evaluate(()=>{
  // Shorten only the audible wait. Render full PCM and exercise the actual ended event.
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(){return start.call(this,0,0,.008)}
 });
 for(const [name,prefix,count] of [['workflow','wf',50]]){
  await p.click('#'+name);await p.waitForSelector('#'+prefix+'-own',{state:'attached'});
  const issues=await p.locator('#vdLearn').evaluate(async(host,{prefix,count})=>{
   const root=host.shadowRoot,q=k=>root.getElementById(prefix+'-'+k),issues=[];
   const mix=true,status=mix?'msg':'status';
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
     const x=q('focus').querySelector('input,select');
     x.value=q('step').textContent.match(/(\d+) %\./)[1];x.onchange()
    }
    await hear('own');
    if(q('progress').value!==4)issues.push([i,'guide']);
    const x=q('focus').querySelector('input,select');
    x.value=x.options?x.options[x.selectedIndex===0?1:0].value:(+x.value===+x.min?x.max:x.min);x.onchange();
    q(mix?'monitor':'mode').selectedIndex=1;await hear('own');
    q('log').value='Escuché el cambio de ataque y el peso en el centro.';q('log').oninput();
    for(const b of q('answers').children)b.click();
    const random=Math.random;Math.random=()=>.1;q('ear').querySelector('button').focus();
    for(let j=0;j<3;j++)await (async()=>{await q('play').children[j].onclick();for(let k=0;k<100&&!q('msg').textContent.includes('✓');k++)await new Promise(ok=>setTimeout(ok,10))})();
    const buttons=[...q('play').children];buttons[3].click();
    if(q('result').textContent.includes('Era')){
     for(let j=0;j<3;j++){await q('play').children[j].onclick();for(let k=0;k<100&&!q('msg').textContent.includes('✓');k++)await new Promise(ok=>setTimeout(ok,10))}
     q('play').children[3].click()
    }
    Math.random=random;
    if(q('progress').value!==5)issues.push([i,'free',q('step').textContent])
   }
   return issues
  },{prefix,count});
  console.log(name,issues);assert.deepEqual(issues,[]);assert.deepEqual(errors,[])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})