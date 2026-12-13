const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#production');await p.waitForSelector('#pl-own',{state:'attached'});
  const result=await p.locator('#pl').evaluate(async el=>{
   const r=el.getRootNode(),q=k=>r.getElementById('pl-'+k),go=i=>{const s=i>40?q('class'):r.getElementById('lesson');s.value=i>40?i:i-1;s.onchange()};
   const before=JSON.stringify(VigilioDAW.getProject()),issues=[],report={};
   const start=AudioBufferSourceNode.prototype.start;let audio;
   AudioBufferSourceNode.prototype.start=function(...args){audio=this.buffer;return start.apply(this,args)};
   async function play(v){
    audio=null;await q(v).onclick();
    if(!audio)throw Error(q('status').textContent);
    const data=audio; q('stop').click();return data
   }
   for(let i=1;i<=52;i++){
    go(i);el=r.getElementById('pl');el.querySelectorAll('details').forEach(d=>d.open=true);
    if(el.scrollWidth>el.clientWidth+1)issues.push([i,'layout']);
    const a=await play('a'),b=await play('b'),c=await play('c');
    function diff(u,v){
     let e=0;
     for(let j=0;j<2;j++){
      const l=u.getChannelData(j),r=v.getChannelData(j);
      for(let x=0;x<l.length;x++)e+=(l[x]-r[x])**2
     }
     return Math.sqrt(e/u.length)
    }
    if(!(diff(a,b)>1e-5&&diff(b,c)>1e-5))issues.push([i,'delta',diff(a,b),diff(b,c)]);
    const d=await play('d');
    if(!(diff(b,d)>1e-5))issues.push([i,'context']);
    q('locate').click();
    if(!q('focus').querySelector('input').matches(':focus'))issues.push([i,'focus']);
    q('reset').click();const reset=await play('own');
    if(!reset.getChannelData(0).every(Number.isFinite))issues.push([i,'invalid'])
   }
   if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('mutation');
   return {issues,report}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})