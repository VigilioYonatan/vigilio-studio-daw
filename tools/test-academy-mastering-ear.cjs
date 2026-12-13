const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');

(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1440,900,false);
 await p.click('#vdAcademy');await p.click('#mastering');await p.waitForSelector('#ma-own',{state:'attached'});
 const data=await p.locator('#vdLearn').evaluate(async host=>{
 const root=host.shadowRoot,q=k=>root.getElementById('ma-'+k),start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){return this.context instanceof OfflineAudioContext?start.apply(this,args):start.call(this,0,0,.01)};
 for(let i=0;i<16;i++){
  q('category').value=i;q('category').onchange();
  const buttons=q('blind').children;
  if(i===14){
   await buttons[0].onclick();
   if(!q('msg').textContent.includes('comprimida'))throw Error('codec guard');
   continue
  }
  for(let j=0;j<3;j++){
   await buttons[j].onclick();
   for(let x=0;x<80&&!q('answer').textContent.includes('Escuchado');x++)await new Promise(ok=>setTimeout(ok,10))
  }
  buttons[3].click();
  if(!q('answer').textContent.includes('X era'))throw Error(i+' '+q('answer').textContent+q('msg').textContent)
 }
 return q('history').textContent
});console.log(data);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})