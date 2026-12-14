const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const read=file=>fs.readFileSync(require.resolve('../'+file),'utf8');
const ids=['01','02','03','03.5','04','05','06','07','08','09'];
const lessons=ids.map(code=>JSON.parse(read('academy-'+code+'.js').split('window.vdCourse(').at(-1).trim().slice(0,-2)));
for(let k=6;k<=9;k++){
 assert.equal(lessons[k].length,50);
 lessons[k].forEach(({prep},i)=>{
  assert.ok(prep.note&&prep.refs.length);
  for(const [id,n,title] of prep.refs){
   const j=ids.indexOf(id);
   assert.ok(j>=0&&n>0&&(j<k||j===k&&n<=i),ids[k]+'.'+(i+1)+' → '+id+'.'+n);
   assert.equal(lessons[j][n-1].title,title)
  }
 })
}
const graph=read('academy10/practice.js').match(/const bases=`([\s\S]+?)`/)[1].split(/\s+/);
assert.equal(graph.length,200);
graph.forEach((group,i)=>group.split(',').forEach(n=>assert.ok(i?+n>0&&+n<=i:n==='0',i+1+' → '+n)));
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1160,780,false);
  await p.click('#vdAcademy');await p.click('#routeWorkshops');await p.waitForSelector('#t-go',{state:'attached'});
  const root=p.locator('#vdLearn'),button=id=>root.locator('#'+id).evaluate(el=>el.click());
  for(const [id,code] of [['mastering','06'],['remixing','07'],['identity','08'],['workflow','09']]){
   await button(id);
   await root.locator('[data-proof]').waitFor({state:'attached'});
   const back='Volver a '+code+' · 1';
   await root.locator('#links button').first().evaluate(el=>el.click());
   await root.locator('#links button').filter({hasText:back}).evaluate(el=>el.click());
   assert.equal(await root.locator('#lesson').inputValue(),'0');
   assert.equal(await root.locator('#links button').first().textContent().then(s=>s.includes('Volver')),false)
  }
  const proof=root.locator('[data-proof]');
  assert.match(await proof.textContent(),/pendiente/);
  await root.locator('#wf-fields').evaluate(el=>{
   for(const l of el.querySelectorAll('label')){
    const x=l.querySelector('input');
    if(/Objetivo|Próxima acción|Tres condiciones/.test(l.textContent)){
     x.value=l.textContent.includes('Tres')?'intro, desarrollo, cierre':'Terminar un borrador';
     x.oninput()
    }
   }
  });
  assert.match(await proof.textContent(),/Aplicación registrada/);
  await button('mastery');await p.frameLocator('#masteryHost iframe').locator('#quick').waitFor();
  const f=p.frames().find(x=>x.url().includes('academy10/course.html'));
  const problems=await f.evaluate(()=>{
   const issues=[];
   const check=(v,msg)=>{if(!v)issues.push([current+1,msg])};
   const btn=t=>[...$('labBody').querySelectorAll('button')].find(b=>b.textContent===t);
   for(let n=1;n<=200;n++){
    jump(n-1);
    check(n===1||$('recall10')?.querySelector('button'),'repaso');
    if(n>25)continue;
    $('lab10').click();
    check($('labBody').textContent.includes(LESSONS[n-1].task),'consigna');
    if(n===2){
     check($('labBody').textContent.includes('Marca 8 pulsos'),'pulso');
     $('mStart').click();$('mReset').click()
    }
    if(n===3||n===7){
     $('earNew').click();check($('earAnswers').children.length===(n===3?3:4),'pares');
     check(!$('v4EarType'),'oído avanzado')
    }
    if(n===6){btn('Do4').click();btn('Re4').click();check($('labBody').textContent.includes('2 semitonos'),'distancias')}
    if(n===17){
     btn('3/4 · 90 BPM').click();check($('labBody').querySelectorAll('.tile').length===4,'3/4');
     btn('4/4 · 90 BPM').click();check($('labBody').querySelectorAll('.tile').length===3,'4/4')
    }
    if(n===21){
     btn('Comprobar').click();check(!S.recent[0].ok,'rechazar patrón vacío');
     for(const i of [0,3,6])$('labBody').querySelectorAll('[aria-pressed]')[i].click();
     btn('Comprobar').click();check(S.recent[0].ok,'patrón esperado')
    }
    btn('Volver a clase').click();check(view==='course'&&current===n-1,'volver')
   }
   $('recall10').querySelector('button').click();check(current<199,'ir a base');
   $('return10').click();check(current===199,'volver al final');
   jump(6);const size=()=>$('controls10').querySelectorAll('.pads button:not([hidden])').length;
   check(size()===4,'cuatro intervalos');
   const range=$('controls10').querySelector('[aria-label="Intervalos disponibles"]');
   range.selectedIndex=1;range.onchange();check(size()===13,'intervalos libres');
   setView('project');$('path10').selectedIndex=3;$('path10').onchange();
   check($('preview10').textContent.includes('1 Escucha activa'),'ruta básica');
   $('order10').selectedIndex=1;$('order10').onchange();
   check($('preview10').textContent.includes('21 Ritmo de oído'),'ruta libre');
   return issues
  });
  assert.deepEqual(problems,[]);assert.deepEqual(errors,[]);
  console.log('400 lessons: prior links and return, evidence, 25 guided introductions, pitch, meter, rhythm and route order OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
