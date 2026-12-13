const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#mixing');await p.waitForSelector('#mx-own',{state:'attached'});
  const result=await p.locator('#mx-panel').evaluate(async el=>{
   const r=el.getRootNode(),q=k=>r.getElementById('mx-'+k),go=i=>{const s=i>50?q('class'):r.getElementById('lesson');s.value=i>50?i-50:i-1;s.onchange()};
   const before=JSON.stringify(VigilioDAW.getProject()),issues=[],report={};
   const start=AudioBufferSourceNode.prototype.start;let audio;
   AudioBufferSourceNode.prototype.start=function(...args){audio=this.buffer;return start.apply(this,args)};
   async function play(v){
    audio=null;await q(v).onclick();
    if(!audio)throw Error(q('msg').textContent);
    const data=audio; q('stop').click();return data
   }
   for(let i=1;i<=62;i++){
    go(i);q('panel').querySelectorAll('details').forEach(d=>d.open=true);
    if(q('panel').scrollWidth>q('panel').clientWidth+1)issues.push([i,'layout']);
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
    if([2,14,20,47].includes(i)){
     report[i]=[a,b].map(buf=>{const x=buf.getChannelData(0),y=buf.getChannelData(1);let peak=0,lr=0;for(let k=0;k<x.length;k++){peak=Math.max(peak,Math.abs(x[k]));lr+=x[k]*y[k]}return [peak,Math.sign(lr)]})
    }
    q('guide').click();q('undo').click();q('redo').click();
    if(!q('focus').querySelector('input'))issues.push([i,'controls'])
   }
   for(const i of [14,47])if(report[i][0][1]!==-1||report[i][1][1]!==1)issues.push(['phase',i]);
   if(report[2][0][0]<=1||report[2][1][0]>=1)issues.push('headroom');
   if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('mutation');
   return {issues,report}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
