const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const [w,h] of [[1440,900],[390,844],[820,680]]){
 const p=await openStudio(b,w,h,w<900);
 p.on('pageerror',e=>console.error(e.message));
 const ui=p.locator('#vdLearn');
 console.log(w,await p.locator('#vdAcademy').boundingBox(),errors.slice(0,2));
 await p.click('#vdAcademy');await p.click('#routeWorkshops');await ui.locator('#a').waitFor();
 console.log(await ui.boundingBox());
 const before=await p.evaluate(()=>VigilioDAW.getProject().tracks.length);
 for(const [course,count] of [['one',24],['two',100]]){
 if(course!=='one')await ui.locator('#'+course).click();await p.waitForFunction(n=>document.querySelector('#vdLearn').shadowRoot.querySelector('#lesson').length===n,count);
 if(w===1440)await ui.evaluate(async(host,count)=>{
 const $=id=>host.shadowRoot.getElementById(id);
 for(let i=0;i<count;i++){
 $('lesson').value=i;$('lesson').onchange();
 for(const id of ['why','task','challenge','detail','label','prompt'])if(!$(id).textContent||$(id).textContent.includes('undefined'))throw Error(id+i);
 $('a').click();await new Promise(r=>setTimeout(r,5));$('b').click();await new Promise(r=>setTimeout(r,5));
 for(let q=0;q<4&&$('answers').childElementCount;q++){
  for(const btn of [...$('answers').children])if(btn.isConnected)btn.click()
 }
 if($('confirm').hidden)throw Error(i+' '+$('prompt').textContent);
 $('confirm').click();if(!$('prompt').textContent.includes('completada'))throw Error('completion '+i)
 $('again').click();
 }
 $('lesson').value=0;$('lesson').onchange()
 },count);
 }
 await ui.locator('#a').click();await ui.locator('#b').click();
 await ui.locator('#answers button').first().waitFor();
 await ui.locator('#answers button').evaluateAll(bs=>{for(const btn of bs)if(btn.isConnected)btn.click()});
 assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks.length),before);
 await ui.locator('#answers button').evaluateAll(bs=>{for(const btn of bs)if(btn.isConnected)btn.click()});
 await ui.locator('#confirm').click();
 await ui.locator('#project summary').click();await ui.locator('#insert').click();
 console.log(await ui.locator('#check').textContent());
 assert.equal(await p.evaluate(()=>VigilioDAW.getProject().tracks.length),before+1);
 const pitches=()=>p.evaluate(()=>window.vdAcademyTools.current().notes.map(n=>n.p));
 const original=await pitches();
 await p.keyboard.press('ArrowDown');
 assert.equal(await ui.locator('#check').filter({hasText:'superado'}).count(),0);
 await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowUp');
 assert.equal((await pitches()).filter((v,i)=>v!==original[i]).length,1);
 await ui.locator('#check').filter({hasText:'superado'}).waitFor();
 await ui.locator('#close').click();await p.keyboard.press('Alt+u');
 assert.match(await ui.locator('#prompt').innerText(),/completada/);
 if(await ui.locator('#save').getAttribute('aria-pressed')!=='true')await ui.locator('#save').click();
 await ui.locator('#mode').selectOption({index:3});
 await ui.locator('#again').click();
 await ui.locator('#b').click();
 assert.match(await ui.locator('#prompt').innerText(),/Paso 1/);
 await ui.locator('#a').click();await ui.locator('#b').click();
 await ui.locator('#answers button').first().waitFor();
 await ui.locator('#answers button').evaluateAll(bs=>{for(const btn of bs)if(btn.isConnected)btn.click()});
 assert.match(await ui.locator('#prompt').innerText(),/capa 2/);
 await ui.locator('#answers button').filter({hasText:'La altura'}).click();
 assert.match(await ui.locator('#prompt').innerText(),/Paso 4/);
 await ui.locator('#answers button').filter({hasText:'El timbre'}).click();
 assert.match(await ui.locator('#prompt').innerText(),/Paso 5/);
 await ui.locator('#mode').selectOption({index:0});
 await ui.locator('#lesson').selectOption('35');
 await ui.locator('#a').click();await ui.locator('#b').click();
 await ui.locator('#answers button').first().waitFor();
 await ui.locator('#answers button').evaluateAll(bs=>{for(const btn of bs)if(btn.isConnected)btn.click()});
 // Composition 36 moves G#4 from step 29 to 27. Both examples have zero swing.
 assert.match(await ui.locator('#prompt').innerText(),/G#4.*paso 29/);
 await ui.locator('#answers button').filter({hasText:'Más temprano'}).click();
 assert.match(await ui.locator('#prompt').innerText(),/Paso 5/);
 await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})