const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const ids=['base-11','base-12','base-13','sol','fa','becuadro','base-14'];
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await browser.newPage({viewport:{width:320,height:800},hasTouch:true});
  p.on('pageerror',err=>errors.push(err.message));p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL(path.join(__dirname,'../theory.html')).href+'#base-11');
  const result=await p.evaluate(async ids=>{
   const container=$('visualCourse'),find=a=>container.querySelector('[data-tv="'+a+'"]');
   const check=(ok,msg)=>{if(!ok)throw Error(item.id+' '+msg)};
   const click=a=>{check(find(a),'missing '+a);find(a).click()};
   const change=(el,n)=>{el.value=n;el.dispatchEvent(new Event('change',{bubbles:true}))};
   const pick=(id,n)=>{openLesson(id);change(container.querySelector('[data-change=step]'),n-1)};
   let steps=0,examples=0,questions=0;
   const fit=()=>check(document.documentElement.scrollWidth<=innerWidth+1,'overflow '+container.innerText.slice(0,80));
   for(const [i,id] of ids.entries()){
    openLesson(id);check(item.num===i+14&&item.group.id==='base','number');
    const total=container.querySelector('[data-change=step]').options.length;
    for(let j=1;j<=total;j++){
     pick(id,j);fit();steps++;
     check(!/undefined|NaN|iframe|https?:/.test(container.innerText),'bad step '+j);
     for(const b of container.querySelectorAll('[data-score]')){
      const z=render(parse(b.dataset.score),120,1);
      check(z.some(Boolean)&&z.every(v=>isFinite(v)&&Math.abs(v)<1),'button '+j)
     }
    }
    click('tab1');
    for(let j=0;j<7;j++){
     click('level'+(j<3?0:j<5?1:2));click('example'+j);fit();
     click('hear');await new Promise(r=>setTimeout(r,20));
     for(let k=0;!player&&k<150;k++)await new Promise(r=>setTimeout(r,10));
     check(player&&player.buffer.getChannelData(0).some(Boolean),'preview '+j);stop();examples++
    }
    click('tab2');fit();
    const keys=['120','01201','01210','102102','1201201','1201202','10212012'][i];
    for(const [n,key] of [...keys].entries()){click('answer'+n+'-'+key);questions++}
    check(container.innerText.includes('100 %'),'quiz');fit();
    click('retry');click('tab3');
    for(const el of [...container.querySelectorAll('[data-goal]')])container.querySelector('[data-goal="'+el.dataset.goal+'"]').click();
    check(container.innerText.includes('100 %'),'goals');fit();
    if(i===3||i===4){click('tab4');click('cleftenor');fit();check(container.innerText.includes('261.63'),'C clef')}
   }
   pick('base-11',3);click('bpm120');check(container.innerText.includes('250 ms'),'pickup');
   pick('base-12',6);click('empty');click('cell60-0');click('cell64-0');click('shift1');check(container.querySelectorAll('.tvCells [aria-pressed=true]').length===2,'chord');
   pick('base-13',7);change(container.querySelector('[data-change=base]'),6);click('delta1');check(container.innerText.includes('MIDI 72'),'B sharp');
   pick('base-14',5);click('oct1');check(container.innerText.includes('523.25'),'octave');
   pick('becuadro',6);const seq=()=>container.querySelector('[data-score]').dataset.score;
   check(seq()==='F#4 F#4 F4 F4 F4 F4 F4 F4','accidental state');
   change(container.querySelector('[data-sign="2"]'),0);check(seq()==='F#4 F#4 F#4 F#4 F4 F4 F4 F4','bar reset');
   click('signature');check(seq().endsWith('F#4 F#4 F#4 F#4'),'signature');
   return {steps,examples,questions}
  },ids);
  console.log(result);assert.equal(result.examples,49);assert.equal(result.questions,41);
  await p.reload();
  await p.evaluate(()=>{openLesson('base-12')});
  assert.equal(await p.locator('.tvCells [aria-pressed=true]').count(),2);
  await p.locator('[data-tv=tab3]').tap();assert.match(await p.locator('#visualCourse').innerText(),/100 %/);
  await p.evaluate(()=>{openLesson('base-13');const menu=document.querySelector('[data-change=step]');menu.value='9';menu.dispatchEvent(new Event('change',{bubbles:true}))});
  await p.locator('[data-tv=listenRound]').tap();
  await p.waitForSelector('[data-tv=guess0]:enabled');
  await p.locator('[data-tv=guess0]').tap();await p.locator('[data-tv=another]').tap();
  assert.equal(await p.locator('[data-tv=guess0]').isDisabled(),true);
  await p.close();
  const page=await openStudio(browser,1440,900,false);
  const before=await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  await page.click('#vdAcademy');
  const root=page.locator('#vdLearn'),panel=id=>root.locator('#'+id);
  await root.locator('iframe[data-current="base-1"]').waitFor({state:'attached'});
  const f=page.frames().find(x=>x.name()==='vdTheoryInline');
  const go=async id=>{await panel('lesson').selectOption(id);await f.waitForFunction(id=>item.id===id,id)};
  const action=cmd=>f.locator('[data-tv="'+cmd+'"]').first();
  await go('base-11');await action('tab1').click();await action('example1').click();
  const download=page.waitForEvent('download');await action('midi').click();
  assert.ok((await download).suggestedFilename().endsWith('.mid'));
  await action('drag').scrollIntoViewIfNeeded();
  const point=await action('drag').boundingBox(),t=await page.locator('#vdArrStage').boundingBox();
  assert.equal(await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject())),before);
  const zoom=JSON.parse(before).zoom,x=point.x+point.width*.5,y=point.y+point.height*.5;
  await page.mouse.move(x,y);await page.mouse.down();
  await page.mouse.move(x-18,y,{steps:5});await page.waitForTimeout(100);
  await page.mouse.move(t.x+3.35*zoom,t.y+66,{steps:17});await page.mouse.move(t.x+3.35*zoom,t.y+66);await page.mouse.up();
  await page.waitForFunction(()=>VigilioDAW.getProject().clips.at(-1).name.includes('Clase 14'));
  const clip=await page.evaluate(()=>VigilioDAW.getProject().clips.at(-1));
  assert.equal(clip.start,3);assert.deepEqual(clip.notes.map(({p,s,d})=>[p,s,d]),[[55,14,2],[60,16,4]]);
  assert.equal(await page.locator('#vdRollCanvas').isVisible(),true);
  if(await panel('mini').innerText()==='+')await panel('mini').click();
  await go('base-14');await action('tab1').click();await action('place').click();
  await page.waitForFunction(()=>VigilioDAW.getProject().clips.at(-1).name.includes('Clase 20'));
  const after=await page.evaluate(()=>VigilioDAW.getProject());
  assert.equal(after.clips.length,JSON.parse(before).clips.length+2);
  assert.equal(after.tracks.length,JSON.parse(before).tracks.length+2);
  assert.equal(after.bpm,JSON.parse(before).bpm);assert.equal(after.clips.at(-1).start,0);
  const undo=await page.evaluate(()=>{
   const counts=()=>{const p=VigilioDAW.getProject();return [p.tracks.length,p.clips.length]};
   const results=[];
   for(const id of ['vdUndoBtn','vdUndoBtn','vdRedoBtn','vdRedoBtn']){
    document.getElementById(id).click();results.push(counts())
   }
   const previous=JSON.stringify(VigilioDAW.getProject());
   const invalid=[{p:60,s:14,d:4,v:100}];
   try{vdAcademyTools.insertTheory({notes:invalid,bars:1,title:'Límite'})}catch{results.push(previous===JSON.stringify(VigilioDAW.getProject()))}
   return results
  });
  assert.deepEqual(undo,[...[1,2,1,0].map(n=>[after.tracks.length-n,after.clips.length-n]),true]);
  assert.deepEqual(errors,[]);console.log('Touch, drafts, MIDI, drag, new tracks, Piano Roll and project tempo OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
