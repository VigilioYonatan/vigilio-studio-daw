const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#arr');await p.waitForSelector('#ar-play',{state:'attached'});
  const ui=p.locator('#vdLearn');
  const results=await ui.evaluate(async host=>{
   const $=k=>host.shadowRoot.getElementById(k),go=i=>{$('lesson').value=i-1;$('lesson').onchange()};
   const snapshot=JSON.stringify(VigilioDAW.getProject());
   const issues=[];
   for(let i=1;i<=50;i++){
    go(i);const panel=$('ar-panel');panel.querySelectorAll('details').forEach(d=>d.open=true);
    if(panel.scrollWidth>panel.clientWidth+1||panel.textContent.includes('undefined'))issues.push(['layout',i]);
    const read=()=>localStorage.getItem('vd.arr.1.'+i);
    $('ar-log').oninput();
    for(let j=0;j<(i===2?3:2);j++){
     const before=read();$('ar-guide').click();
     if(before===read())issues.push(['no change',i,j]);
    }
    if(!$('ar-creative').textContent.startsWith('✓'))issues.push(['criterion',i]);
    if(!$('ar-guide').textContent.includes('Comprobar'))issues.push(['stage',i]);
    const after=read();$('ar-undo').click();$('ar-redo').click();
    if(read()!==after)issues.push(['history',i]);
    go(i);if(!$('ar-guide').textContent.includes('Comprobar'))issues.push(['resume',i]);
    $('ar-play').click();await new Promise(r=>setTimeout(r,12));$('ar-stop').click()
   }
   if(snapshot!==JSON.stringify(VigilioDAW.getProject()))issues.push('project changed');
   return issues
  });
  assert.deepEqual(results,[]);
  // Reopening a lesson intentionally starts a fresh local undo history.
  await ui.evaluate(host=>{
   const $=k=>host.shadowRoot.getElementById(k);
   $('ar-template').click();$('ar-guide').click();$('ar-guide').click()
  });
  await ui.locator('#ar-play').evaluate(b=>b.click());
  await p.waitForFunction(()=>document.querySelector('#vdLearn').shadowRoot.getElementById('ar-step').textContent.includes('✓'));
  await ui.locator('#ar-stop').evaluate(b=>b.click());
  const files=await ui.evaluate(async host=>{
   const $=k=>host.shadowRoot.getElementById(k),project=JSON.stringify(VigilioDAW.getProject());
   $('ar-log').value='Dos capas en la entrada';$('ar-log').oninput();
   $('ar-undo').click();
   if($('ar-guide').textContent==='Abrir reto'||$('ar-log').value!=='Dos capas en la entrada')throw Error('stale validation or lost notes');
   $('ar-redo').click();
   if($('ar-guide').textContent!=='Abrir reto')throw Error('lost guide on redo');
   const report={},create=URL.createObjectURL.bind(URL);
   let blob;URL.createObjectURL=b=>{blob=b;return create(b)};
   HTMLAnchorElement.prototype.click=function(){};
   for(const button of $('ar-files').children){
    blob=null;button.click();
    const limit=performance.now()+120000;
    while(button.disabled&&performance.now()<limit)await new Promise(r=>setTimeout(r,50));
    if(!blob)throw Error($('ar-msg').textContent);
    report[button.textContent]=blob.size;
    const prefix=await blob.slice(0,4).text();
    if(button.textContent==='WAV'){
     if(prefix!=='RIFF'||blob.size!==44+6*Math.ceil(44100*128*240/174))throw Error('WAV format');
     const chunk=new Uint8Array(await blob.slice(40000,80000).arrayBuffer());
     if(!chunk.some(v=>v>1&&v<254))throw Error('silence')
    }
    if(button.textContent==='MIDI'&&prefix!=='MThd')throw Error('MIDI');
    if(button.textContent==='VDAWPACK'&&!prefix.startsWith('PK'))throw Error('pack');
    if(button.textContent==='JSON'&&JSON.parse(await blob.text()).arrangement.bars!==128)throw Error('JSON')
   }
   if(project!==JSON.stringify(VigilioDAW.getProject()))throw Error('mutated project');
   return report
  });
  assert.deepEqual(errors,[]);console.log('50 lessons · edit, history, reload, playback, export OK',files)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
