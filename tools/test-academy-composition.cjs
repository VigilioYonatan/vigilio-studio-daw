const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,390,844);
 await p.click('#vdAcademy');await p.click('#two');await p.waitForSelector('#c-go',{state:'attached'});
 const stats=await p.evaluate(async()=>{
  const r=document.querySelector('#vdLearn').shadowRoot,$=id=>r.getElementById(id);
  const lesson=i=>{$('lesson').value=i-1;$('lesson').onchange()};
  const before=JSON.stringify(VigilioDAW.getProject());
  const check=(condition,label)=>{if(!condition)throw Error(label)};
  for(let i=1;i<=100;i++){
   lesson(i);const panel=$('c-studio');
   panel.querySelectorAll('details').forEach(d=>d.open=true);
   check(!panel.textContent.includes('undefined'),'text '+i);
   check(panel.scrollWidth<=panel.clientWidth+1,'width '+i);
   const init=$('c-info').textContent;
   $('c-r0').value=60;$('c-r0').onchange();$('c-undo').click();
   check(init===$('c-info').textContent,'undo '+i);
   $('c-redo').click();lesson(i);check($('c-r0').value==='60','persistence '+i);
   for(const btn of $('c-focus').querySelectorAll('button')){
    btn.click();$('c-undo').click()
   }
   $('c-copyB').click();$('c-solve').click();
   check($('c-help').textContent.length>20,'solution '+i)
  }
  for(let i=1;i<=100;i++)localStorage.removeItem('vd.composition.2.'+i);
  lesson(4);
  $('c-focus').querySelector('button').click();$('c-focus').querySelectorAll('button')[1].click();
  check($('c-studio').textContent.includes('hasta el final'),'motif');
  lesson(79);Array.from($('c-focus').querySelectorAll('button')).find(b=>b.textContent==='Seis capas').click();
  check($('c-map').querySelectorAll('button').length===30,'matrix');
  $('c-map').querySelector('button').click();
  lesson(45);$('c-focus').querySelector('button').click();
  check($('c-studio').textContent.includes('hasta el final'),'riff');
  check(before===JSON.stringify(VigilioDAW.getProject()),'project mutated');
  $('c-go').click();return $('lesson').length
 });
 assert.equal(stats,122);
 await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('c-mission').textContent.includes('1/2'));
 await p.evaluate(()=>{
  const create=URL.createObjectURL.bind(URL);
  URL.createObjectURL=blob=>{window.exportData=blob;return create(blob)}
 });
 for(const ext of ['midi','wav','json']){
  await p.evaluate(()=>window.exportData=null);
  await p.locator('#c-'+ext).evaluate(btn=>btn.click());
  await p.waitForFunction(()=>window.exportData instanceof Blob);
  const buf=Buffer.from(await p.evaluate(async()=>Array.from(new Uint8Array(await window.exportData.arrayBuffer()))));
  if(ext==='wav'){assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.readUInt16LE(22),2);assert.equal(buf.readUInt16LE(34),24);assert(buf.subarray(44).some(x=>x!==0))}
  if(ext==='midi')assert.equal(buf.toString('ascii',0,4),'MThd');
  if(ext==='json')assert.equal(JSON.parse(buf).C.notes[1][3],1)
 }
 assert.deepEqual(errors,[]);
 console.log('100 composition studios, focus actions, undo, storage, mobile, motif, matrix, riff, real audio and export OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
