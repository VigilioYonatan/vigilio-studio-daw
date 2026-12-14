// Accelerate only playback duration. Use real decoding, routing and completion handlers.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1280,800,false);
 const ui=p.locator('#vdLearn');await p.click('#vdAcademy');await ui.locator('#routeHost iframe[data-current]').waitFor();
 await p.evaluate(()=>{
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(when,at,len){
   if(this.context instanceof OfflineAudioContext)return start.apply(this,arguments);
   return start.call(this,Math.min(this.context.currentTime,when??0),at??0,Math.min(.009,len??.009))
  };
  const hook=window.vdCourse;
  window.vdCourse=rows=>{window.rowsQA=rows;hook(rows)}
 });
 for(const [id,total] of [['arr',50],['sound',100],['production',40],['mixing',50],['mastering',50],['remixing',50],['identity',50],['workflow',50]]){
  await p.evaluate(()=>{window.rowsQA=null});
  await ui.locator('#'+id).click();
  await p.waitForFunction(n=>window.rowsQA?.length===n,total);
  const output=await ui.evaluate(async host=>{
   const $=id=>host.shadowRoot.getElementById(id);
   const wait=async f=>{
    const start=performance.now();
    while(!f()){
     if(performance.now()-start>4500)throw Error($('lesson').value+' '+$('prompt').innerText+' '+$('readout').innerText);
     await new Promise(r=>setTimeout(r,12))
    }
   };
   const at=n=>$('prompt').textContent.startsWith('Paso '+n+' ');
   const labs=new Set();
   for(const [i,r] of rowsQA.entries()){
    $('lesson').value=i;$('lesson').onchange();
    if(!at(1))throw Error('initial state '+i+' '+$('prompt').textContent);
    $('a').click();await wait(()=>at(2));
    $('b').click();await wait(()=>at(3));
    const options=[...$('answers').children],right=r.quiz[0][1][0];
    options.find(o=>o.textContent!==right).click();
    if(!at(3))throw Error('wrong answer advanced');
    const random=Math.random;
    Math.random=()=>.15;options.find(o=>o.textContent===right).click();Math.random=random;
    if(!at(4)||!$('answers').children[1].disabled)throw Error('blind question');
    $('answers').firstElementChild.click();await wait(()=>!$('answers').children[1].disabled);
    $('answers').children[1].click();
    if(!at(5))throw Error('experiment');
    if(!$('slice').hidden){
     const slot=[...$('slice').options].find(o=>$('prompt').textContent.includes(o.text));
     labs.add(slot.text);$('slice').value=slot.value;$('slice').onchange()
    }else{
     labs.add($('dialLabel').textContent);$('amount').value=40;$('amount').onchange()
    }
    await wait(()=>at(6));$('neutral').click();
    for(let j=0;j<3;j++){
     if(!at(7+j)||!$('prompt').textContent.includes(r.steps[j]))throw Error('practice '+i);
     $('confirm').click()
    }
    if(!$('prompt').textContent.includes('completada'))throw Error('completion '+i)
   }
   return [$('score').textContent,[...labs]]
  });
  console.log(id,output);assert.deepEqual(errors,[])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})