const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#identity');await p.waitForSelector('#dna-own',{state:'attached'});
  const result=await p.locator('#dna').evaluate(async el=>{
 const r=el.getRootNode(),q=k=>r.getElementById('dna-'+k),start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(){return start.call(this,0,0,.008)};
 for(let i=0;i<=36;i++){
  q('ear').value=i;q('ear').onchange();
  const buttons=q('play').children;
  for(let j=0;j<3;j++){
   await buttons[j].onclick();
   for(let k=0;k<100&&!q('msg').textContent.startsWith('✓');k++)await new Promise(ok=>setTimeout(ok,10));
   if(!q('msg').textContent.startsWith('✓'))throw Error(i+' '+q('msg').textContent)
  }
  buttons[3].click();
  if(!/Correcto|Era/.test(q('result').textContent))throw Error(i+' '+q('result').textContent)
 }
 return 'ABX + 36'
});console.log(result);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})