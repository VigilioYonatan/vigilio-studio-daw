const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#remixing');await p.waitForSelector('#rx-own',{state:'attached'});
  const result=await p.locator('#rx').evaluate(async el=>{
   const r=el.getRootNode(),q=k=>r.getElementById('rx-'+k),go=i=>{const s=i>50?q('class'):r.getElementById('lesson');s.value=i>50?i-50:i-1;s.onchange()};
   const before=JSON.stringify(VigilioDAW.getProject()),issues=[],report={};
   const start=AudioBufferSourceNode.prototype.start;let audio;
   AudioBufferSourceNode.prototype.start=function(...args){audio=this.buffer;return start.apply(this,args)};
   async function play(v){
    audio=null;await q(v).onclick();
    if(!audio)throw Error(q('msg').textContent);
    const data=audio;
    if(['a','b','c'].includes(v)&&!q('shape').getAttribute('aria-label').startsWith(v.toUpperCase()+' · '))issues.push(['diagram',v]);
    q('stop').click();return data
   }
   for(let i=1;i<=62;i++){
    go(i);r.getElementById('rx').querySelectorAll('details').forEach(d=>d.open=true);
    if(r.getElementById('rx').scrollWidth>r.getElementById('rx').clientWidth+1)issues.push([i,'layout']);
    const a=await play('a'),b=await play('b'),c=await play('c');
    function diff(u,v){
     if(u.length!==v.length)return 1;let e=0;
     for(let j=0;j<2;j++){
      const l=u.getChannelData(j),r=v.getChannelData(j);
      for(let x=0;x<l.length;x++)e+=(l[x]-r[x])**2
     }
     return Math.sqrt(e/u.length)
    }
    if(!(diff(a,b)>1e-5&&diff(b,c)>1e-5))issues.push([i,'delta',diff(a,b),diff(b,c)]);
    if([2,16,27,35].includes(i))report[i]=q('stats').innerText;
    q('guide').click();q('reset').click();
    if(q('focus').children.length!==1||r.getElementById('classPath').hidden!==(i>50))issues.push(['path',i])
   }
   if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('mutation');
   return {issues,report}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})