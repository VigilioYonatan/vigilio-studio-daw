const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1280,820,false);
 await p.click('#vdAcademy');await p.click('#production');await p.waitForSelector('#pl-own',{state:'attached'});
 const result=await p.locator('#pl').evaluate(async el=>{
  const before=JSON.stringify(VigilioDAW.getProject()),root=el.getRootNode(),q=k=>root.getElementById('pl-'+k);
  const hear=async k=>{
   await q(k).onclick();
   for(let i=0;i<120&&!q('status').textContent.includes('completa');i++)await new Promise(resolve=>setTimeout(resolve,25));
   if(!q('status').textContent.includes('completa'))throw Error(k+' '+q('status').textContent)
  };
  if(window.vdSoundContext()||q('status').textContent)throw Error('Unexpected start');
  await hear('a');await hear('b');
  const dial=q('focus').querySelector('input');
  dial.value=47;dial.onchange();await hear('own');
  if(q('bar').value!==2)throw Error('False credit');
  dial.value=48;dial.onchange();await hear('own');
  dial.value=32;dial.onchange();q('mode').selectedIndex=1;await hear('own');
  q('log').value='Más claridad en el primer ataque al reducir la saturación';q('log').oninput();
  if(q('bar').value!==5)throw Error(q('step').textContent);
  q('share').checked=true;
  for(let i=1;i<=5;i++){
   await q('print').onclick();
   if(window.vdSoundContext().academyProduction.slot!==i)throw Error('Generation '+i);
  }
  if(!q('print').disabled)throw Error('Missing bank limit');
  q('class').value=48;q('class').onchange();
  if(!root.getElementById('classPath').hidden||window.vdSoundContext())throw Error('Workshop isolation');
  const sizes=[],make=URL.createObjectURL;URL.createObjectURL=blob=>{if(blob.size>1e6)sizes.push(blob.size);return make.call(URL,blob)};
  for(const n of ['32','64']){
   q('bars').value=n;await q('wav').onclick();
   if(!q('status').textContent.includes('24 bits'))throw Error(q('status').textContent)
  }
  URL.createObjectURL=make;
  q('class').value=1;q('class').onchange();
  if(root.getElementById('classPath').hidden||q('bar').value!==5)throw Error('Restore');
  const pending=q('a').onclick();root.getElementById('close').click();await pending;
  return [sizes,JSON.stringify(VigilioDAW.getProject())===before]
 });
 console.log(result);assert.deepEqual(errors,[]);assert.equal(result[1],true);
 assert.deepEqual(result[0],[32,64].map(n=>44+6*n*Math.round(48000*240/142)))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})