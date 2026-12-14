const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,1280,800,false);
  const requested=()=>p.evaluate(()=>performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname).filter(path=>path.startsWith('/academy')));
  assert.deepEqual(await requested(),[]);
  await p.route('**/academy.js',route=>route.abort(),{times:1});
  await p.keyboard.press('Alt+u');
  await p.waitForFunction(()=>document.querySelector('#vdAcademy').title.includes('no disponible'));
  assert.equal(await p.locator('#vdLearn').count(),0);
  await p.keyboard.press('Alt+u');
  await p.waitForSelector('#routeHost iframe[data-current]',{state:'attached'});
  const ui=p.locator('#vdLearn');
  await ui.locator('#arr').click();
  await p.waitForSelector('#ar-play',{state:'attached'});
  assert.ok(!(await requested()).some(path=>path.includes('audio')));
  const first=await p.waitForFunction(()=>document.getElementById('vdLearn').shadowRoot.getElementById('lesson').options.length===50);
  await first.dispose();
  for(const n of [0,49]){
   await ui.locator('#lesson').selectOption(String(n));
   for(const id of ['a','b']){
    await ui.locator('#'+id).click();
    await ui.locator('#head').waitFor({state:'attached'});
    await ui.locator('#stop').click();
   }
  }
  assert.deepEqual((await requested()).filter(path=>path.includes('audio')),['/academy-audio/03/1.js','/academy-audio/03/50.js']);
  await ui.locator('#close').click();
  await p.reload();
  await p.evaluate(()=>window.vdAcademyReference({name:'test',sr:48000,channels:[new Float32Array(48000)]}));
  const paths=await requested();
  assert.ok(paths.includes('/academy10/course.html'));
  assert.ok(!paths.some(s=>s.startsWith('/academy-')),paths.join(','));
  assert.deepEqual(errors,[]);
  console.log('Lazy load, retry, per-lesson audio and direct reference to module 10 OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
