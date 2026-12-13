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
   for(let i=0;i<18;i++){
    q('category').value=i;q('category').onchange();
    const hear=async slot=>{audio=null;await q('test').children[slot].onclick();if(!audio)throw Error('Audio '+i+' '+q('msg').textContent);return audio};
    const a=await hear(0),b=await hear(1);
    if(![0,1].some(ch=>a.getChannelData(ch).some((v,j)=>v!==b.getChannelData(ch)[j])))issues.push(['ABX',i]);
   }
   const random=Math.random;
   for(let i=0;i<8;i++){
    Math.random=()=>i/8;audio=null;await q('case').onclick();Math.random=random;
    if(!audio||q('causes').children.length!==4)issues.push(['case',i]);
   }
   q('stop').click();
   if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('mutation');
   return {issues,report}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})