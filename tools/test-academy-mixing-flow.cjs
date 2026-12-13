const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1440,900);
  await p.click('#vdAcademy');await p.click('#mixing');await p.waitForSelector('#mx-own',{state:'attached'});
  const result=await p.locator('#mx-panel').evaluate(async el=>{
   const r=el.getRootNode(),q=k=>r.getElementById('mx-'+k),go=i=>{const s=i>50?q('class'):r.getElementById('lesson');s.value=i>50?i-50:i-1;s.onchange()};
   const before=JSON.stringify(VigilioDAW.getProject()),issues=[],report={};
   const hear=async k=>{
    await q(k).onclick();
    for(let i=0;i<150&&!q('msg').textContent.includes('terminada');i++)await new Promise(ok=>setTimeout(ok,40));
    if(!q('msg').textContent.includes('terminada'))throw Error(k+' '+q('msg').textContent)
   };
   go(3);await hear('a');await hear('b');q('guide').click();await hear('own');
   const input=q('focus').querySelector('input');input.value=-5;input.onchange();
   q('monitor').value=1;await hear('own');
   q('log').value='Al bajar el lead la caja se distingue mejor.';q('log').oninput();
   if(q('bar').value!==5)issues.push(q('steps').textContent);
   go(4);go(3);if(q('bar').value!==5)issues.push('restore');
   go(14);q('guide').click();
   for(const rate of [0,1,2]){
    q('rate').value=rate;await q('wav').onclick();
    const line=q('msg').textContent;
    if(!line.includes('24 bits'))issues.push(line);report[rate]=line
   }
   q('rate').value=0;await q('sum').onclick();report.null=q('msg').textContent;
   if(!/Residual interno (-1[2-9]\d|-∞)/.test(report.null))issues.push(report.null);
   if(JSON.stringify(VigilioDAW.getProject())!==before)issues.push('mutation');
   return {issues,report}
  });
  console.log(JSON.stringify(result));assert.deepEqual(errors,[]);assert.deepEqual(result.issues,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})