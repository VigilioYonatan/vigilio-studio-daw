const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:1220,height:920}});
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(7000);
  await p.goto(pathToFileURL(path.resolve(__dirname,'../theory.html')).href);
  if(process.env.SCREEN)await p.screenshot({path:process.env.SCREEN});
  assert.deepEqual(await p.evaluate(()=>levels.map(g=>g.rows.length)),[28,36,24,40,12]);
  const failed=await p.evaluate(()=>{
   const failures=[];
   for(const l of lessons){
    history.replaceState(null,'','#'+l.id);openLesson();
    if(!$('roll').querySelector('g')||!item.focus||!item.recap||item!==l)failures.push(l.id+' load');
    const [a,b]=[l.a,l.b].map(score=>render(score,l.bpm,1));
    if([a,b].some(buf=>!buf.some(Boolean)||buf.some(v=>!Number.isFinite(v)||Math.abs(v)>=1)))failures.push(l.id+' pcm');
    if(a.length===b.length&&a.every((v,i)=>v===b[i]))failures.push(l.id+' identical');
    if(new Set([...$('options').children].map(el=>el.textContent)).size!==3)failures.push(l.id+' choices');
    for(const el of $('options').children){
     el.click();$('check').click();
     if(!!record().edit!==(el.textContent===format(quiz.e)))failures.push(l.id+' check');
     delete record().edit;
    }
    const m=makeMidi(l.b,l.bpm);
    if(new DataView(m.buffer).getUint32(18)!==m.length-22)failures.push(l.id+' midi');
   }
   done={};save();history.replaceState(null,'','#base-1');openLesson();
   return failures;
  });
  assert.deepEqual(failed,[]);
  console.log('140 lessons, 280 distinct-within-pair PCM renders, 420 choices, MIDI lengths OK');
  await p.click('#a');await p.click('#stop');
  assert.equal(await p.evaluate(()=>seen.size),0);
  for(const key of ['a','b','x']){
   await p.click('#'+key);
   await p.waitForFunction(()=>!player);
  }
  await p.evaluate(()=>$(answer==='a'?'guessB':'guessA').click());
  assert.equal(await p.evaluate(()=>!!record().ear),false);
  await p.click('#x');await p.waitForFunction(()=>revealed);
  await p.evaluate(()=>{$(answer==='a'?'guessA':'guessB').click();[...$('options').children].find(el=>el.textContent===format(quiz.e)).click();$('check').click()});
  await p.reload();assert.equal(await p.evaluate(()=>passed(item)),true);
  await p.selectOption('#lesson','base-14');await p.waitForFunction(()=>item.id==='base-14');
  await p.click('#studio summary');await p.click('#repeat');
  await p.fill('#pitch','Eb3+G3');await p.click('#edit button');
  assert.equal(await p.evaluate(()=>work[0][4].p),'Eb3+G3');
  const download=p.waitForEvent('download');await p.click('#midi');
  const midi=fs.readFileSync(await (await download).path());
  assert.equal(midi.toString('ascii',0,4),'MThd');
  for(const width of [320,390,768,1040]){
   await p.setViewportSize({width,height:740});
   assert.deepEqual(await p.evaluate(()=>{
    const wide=[];for(const l of lessons){
     history.replaceState(null,'','#'+l.id);openLesson();$('studio').open=true;
     if(document.documentElement.scrollWidth>innerWidth+1)wide.push(l.id);
    }return wide;
   }),[]);
  }
  console.log('Blind listening, progress, editing, MIDI download and four widths OK');
  const studio=await openStudio(browser,390,844,true);
  await studio.click('#vdAcademy');
  await studio.waitForSelector('#t-route',{state:'attached'});
  assert.equal(await studio.locator('#t-route').getAttribute('href'),'./theory.html');
  assert.deepEqual(errors,[]);
  console.log('DAW entry OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
