const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,820,720);
  await p.evaluate(()=>{
   const orig=document.head.append;
   document.head.append=function(...args){
    if(args[0]?.src?.endsWith('/academy-01.js')){
     const cb=window.vdCourse;
     window.vdCourse=data=>{window.qaCourse=data;cb(data)}
    }
    return orig.apply(this,args)
   }
  });
  await p.click('#vdAcademy');await p.click('#routeWorkshops');
  for(const [tab,count,ready] of [['one',24,'t-go'],['two',100,'c-go'],['arr',50,'ar-play'],['sound',100,'sd-go']]){
   if(tab!=='one')await p.click('#'+tab);
   await p.waitForSelector('#'+ready,{state:'attached'});
   const result=await p.evaluate(({tab,count})=>{
    const root=document.getElementById('vdLearn').shadowRoot,ui=id=>root.getElementById(id);
    const before=JSON.stringify(VigilioDAW.getProject());
    const issues=[];let refs=0,chapters=0;
    if(ui('lesson').length!==(tab==='two'?122:count))throw Error('lesson count '+tab);
    for(let i=0;i<count;i++){
     ui('lesson').value=i;ui('lesson').onchange();
     const row=window.qaCourse[i];
     if(!row.refs?.length||!row.title||!row.goal||!row.listen||!row.quiz?.length)issues.push(['metadata',i+1]);
     for(const [id,start,title,,end] of row.refs||[]){
      refs++;
      if(end!=null)chapters++;
      if(!/^[A-Za-z0-9_-]{11}$/.test(id)||!title||!Number.isFinite(start)||start<0||(end!=null&&(!Number.isFinite(end)||end<=start)))issues.push(['video',i+1,id,start,end])
     }
    }
    if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('project mutation');
    return {refs,chapters,issues}
   },{tab,count});
   console.log(tab,result);assert.deepEqual(result.issues,[])
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
