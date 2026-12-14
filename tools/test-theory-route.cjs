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
  assert.deepEqual(await p.evaluate(()=>levels.map(g=>g.rows.length)),[40,40,24,40,12]);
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
  console.log('156 lessons, 312 distinct-within-pair PCM renders, 468 choices, MIDI lengths OK');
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
  const checks=await p.evaluate(async()=>{
   const open=id=>{history.replaceState(null,'','#'+id);openLesson()};
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   check(new Set(lessons.map(l=>l.id)).size===156,'duplicate id');
   for(const [id,beats,unit] of [['metro',3,2],['compuesto',6,3],['senior-26',7,3]]){
    open(id);
    const data=makeMidi(item.b,item.bpm);
    check(data[24]===88&&data[26]===beats&&data[27]===unit,id+' time signature');
   }
   for(const id of ['sol','fa','becuadro']){
    open(id);chart(item.b);
    check($('visual').querySelectorAll('g[data-beat]').length===item.b[0].length,id+' notes');
   }
   open('quintas');check($('circle').querySelectorAll('button').length===12,'fifths');
   for(const [id,[bars]] of Object.entries(projects)){
    open(id);
    record().ear=true;record().edit=true;
    check(!passed(item),id+' unedited project');
    for(let i=0;duration(work)<bars*4&&i<5;i++)$('repeat').click();
    check(!passed(item),id+' exact repetition');
    const copy=clone(work),[top,lower,lead]=copy;
    if(id==='base-28'){
     lead.at(-1).d=.5;lead.at(-1).p='G5';lead.push({p:'r',d:.5,v:82});
    }else if(id==='inter-36'){
     lower[1].p='F2';top.at(-1).p='G5';
    }else if(id==='avanzado-24'){
     top.at(-2).p='F2';lower.at(-1).p='F4+Ab4+C5';
    }else{
     top[12].p='r';top[52].p='G';top[84].p='r';top[123].p='A';
    }
    commitEdit(copy,[0,0]);
    check(passed(item),id+' missing '+JSON.stringify(projectChecks(id,work)));
    $('undo').click();check(!passed(item),id+' undo');
    commitEdit(copy,[0,0]);open('base-2');open(id);
    check(passed(item)&&JSON.stringify(work)===JSON.stringify(copy),id+' draft');
   }
   const pending=prepare(work,174,1,-1);
   check(job,'worker not started');const arr=await pending;
   check(arr.some(Boolean)&&arr.every(Number.isFinite),'long render');
   const second=prepare(work,174,1,-1);stop();check(await second===null,'cancel');
   open('base-1');return true;
  });
  assert.ok(checks);
  console.log('Meters, staves, fifths, four project rubrics, undo, drafts and background rendering OK');
  await p.evaluate(()=>{location.hash='sol'});
  await p.waitForFunction(()=>item.id==='sol');
  await p.click('#b');
  await p.waitForFunction(()=>document.querySelector('#visual .lit')&&document.querySelector('#strip .lit'));
  await p.click('#stop');
  assert.equal(await p.locator('.lit').count(),0);
  await p.evaluate(()=>{location.hash='base-6'});
  await p.waitForFunction(()=>item.id==='base-6');
  for(const n of [16,32,64]){
   await p.locator('#visual button').filter({hasText:new RegExp('^'+n+' ')}).click();
   assert.equal(await p.evaluate(()=>current[0].length),n);
  }
  await p.click('#stop');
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
  const ui=studio.locator('#vdLearn'),inline=ui.frameLocator('#routeHost iframe');
  await inline.locator('#title').filter({hasText:'Vibración y altura'}).waitFor();
  assert.deepEqual(await ui.locator('#level option').allTextContents(),['Básico · 40','Intermedio · 40','Avanzado · 24','Senior · 40','Trucos · 12']);
  assert.equal(studio.context().pages().length,1);
  assert.deepEqual(errors,[]);
  console.log('DAW entry OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
