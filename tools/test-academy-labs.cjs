const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,390,844,true);
 p.setDefaultTimeout(20000);
 await p.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));
 const snapshot=()=>p.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
 const before=await snapshot();
 await p.evaluate(()=>window.vdOpenStudy());
 const q=id=>p.locator('#vdStudy #'+id);
 const files=process.argv.slice(2);
 assert.ok(files.length,'Pass local .vdawpack files');
 const failures=[];
 for(const [index,f] of files.entries()){
  await q('block').selectOption('0');
  await q('file').setInputFiles(f);await q('track').waitFor({timeout:20000});
  console.log(require('node:path').basename(f));
  for(const block of ['6','7','8']){
   await q('block').selectOption(block);
   assert.equal(await q('caseLevel').locator('option').count(),5);
   for(const [i,l] of [...'BIAS'].entries()){
    await q('caseLevel').selectOption(String(i));
    assert.equal(await q('noteTitle').getAttribute('data-level'),l);
    assert.equal(await q('scoreBar').evaluate(el=>el.value),i);
    assert.ok(await q('caseWork').isVisible());
    const windows=[];
    for(const part of [0,1]){
     await q('part'+part).click();
     assert.match(await q('evidence').textContent(),/ataques/);
     const info=await q('evidence').textContent();
     const [,lo,hi,peak]=info.match(/ · ([A-G]♯?-?\d+) a ([A-G]♯?-?\d+) · Máximo simultáneo (\d+)/);
     const midi=s=>12*(1+Number(s.slice(s.includes('♯')?2:1)))+'C D EF G A B'.indexOf(s[0])+Number(s.includes('♯'));
     windows.push(i===0?midi(hi)-midi(lo):Number(peak));
     if(process.env.VD_STUDY_INSPECT_ONLY==='1')continue;
     const msg=await p.evaluate(async()=>{
      const $=id=>document.querySelector('#vdStudy').shadowRoot.getElementById(id);
      $('casePlay').click();
      for(let k=0;k<1200;k++){
       await new Promise(r=>setTimeout(r,50));
       const msg=$('status').textContent;
       if(msg.startsWith('Preparando'))continue;
       if(!msg.startsWith('A ·'))return msg;
       $('caseB').click();await new Promise(r=>setTimeout(r,25));
       const out=$('status').textContent;
       $('stop').click();
       if(!out.startsWith('B ·')||!$('measures').textContent.includes('Cresta'))return out;
       return $('match').textContent
      }
      return 'timeout'
     });
     assert.equal(await q('dynamics').isVisible(),true);
     if(block==='7'&&i===0&&part===1&&index===0){
      const original=await q('measures').textContent();
      await q('amount').fill('5400');assert.equal(await q('dynamics').isVisible(),false);
      await q('b').click();await q('dynamics').waitFor();
      const changed=await q('measures').textContent();
      assert.equal(original.split('\n')[1],changed.split('\n')[1]);
      await q('caseLesson').click();
      await p.locator('#vdLearn #lesson option:checked').filter({hasText:'Filtro low-pass'}).waitFor({state:'attached'});
      await q('back').click();assert.equal(await q('amount').inputValue(),'5400')
     }
     if(!/RMS igualado|Sin diferencia/.test(msg))failures.push([f,block,l,part,msg]);
     if(msg.startsWith('Sin diferencia'))console.log('null',block,l,part)
    }
    const answers=await q('caseAnswer').locator('option').allTextContents();
    const comparison=windows[0]===windows[1]?'Iguales':await q(windows[0]>windows[1]?'part0':'part1').textContent();
    const expected={
     6:[comparison,comparison,'Más de una altura simultánea','Retirándolo sin cambiar las demás capas'],
     7:['Agudos','Puede añadir armónicos','30000 / BPM ms','Mismo fragmento y nivel medio igualado'],
     8:['No, solo se ajusta una pista','Solapamiento de tiempo y frecuencia','Una señal de polaridad opuesta en L y R','La dinámica local']
    }[block][i];
    assert.ok(answers.includes(expected));
    await q('caseAnswer').selectOption({label:expected});await q('caseCheck').click();
    assert.equal(await q('scoreBar').evaluate(el=>el.value),i+1);
   }
   await q('toggleOverview').click();
   assert.ok((await q('totals').locator('[data-level="S"]').textContent()).endsWith((index+1)+'/16'));
   await q('toggleOverview').click();
   assert.ok(await p.locator('#vdStudy main').evaluate(el=>el.scrollWidth<=el.clientWidth));
  }
  assert.ok(before===await snapshot());
 }
 assert.deepEqual(failures,[]);assert.deepEqual(errors,[]);
 console.log('OK',files.length,'packages ·',files.length*12,'cases')
 }finally{await b.close()}
})().catch(e=>{console.error(errors,e);process.exitCode=1})