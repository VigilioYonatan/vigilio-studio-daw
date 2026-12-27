const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const ids=['base-11','base-12','base-13','sol','fa','becuadro','base-14',"base-15", "base-16", "distancia", "base-17", "armadura", "base-18", "base-19", "base-20", "base-21", "base-22", "relativas", "quintas", "base-23", "transponer", "base-24","triadas","base-25","base-26","base-27"];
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
     check(container.querySelectorAll('.tvPitch').length===container.querySelectorAll('.tvLane').length&&container.querySelector('.tvGrid')&&container.querySelector('.tvBlock').textContent,'piano roll');
     click('hear');await new Promise(r=>setTimeout(r,20));
     for(let k=0;!player&&k<150;k++)await new Promise(r=>setTimeout(r,10));
     check(player&&player.buffer.getChannelData(0).some(Boolean),'preview '+j);stop();examples++
    }
    click('tab2');fit();
    const keys=['120','01201','01210','102102','1201201','1201202','10212012',"102", "201", "11021012", "01212012", "001201201021", "120111", "202010", "102", "021", "102", "102", "201", "120", "201", "102","1121","1012","1201","0211"][i];
    for(const [n,key] of [...keys].entries()){click('answer'+n+'-'+key);questions++}
    check(container.innerText.includes('100 %'),'quiz');fit();
    click('retry');click('tab3');
    for(const el of [...container.querySelectorAll('[data-goal]')])container.querySelector('[data-goal="'+el.dataset.goal+'"]').click();
    check(container.innerText.includes('100 %'),'goals');fit();
    if(i===3||i===4){click('tab4');click('cleftenor');fit();check(container.innerText.includes('261.63'),'C clef')}
   }
   const changeLab=(k,x)=>change(container.querySelector('[data-lab="'+k+'"]'),x);
   pick('triadas',1);click('quality2');click('restoreG');check(container.innerText.includes('Menor ·')||container.innerText.includes('→ Menor'),'restore G');
   pick('base-25',1);click('mute2');check(container.querySelectorAll('.tvBlock').length===16,'without melody');click('isolate0');check(container.querySelectorAll('.tvBlock').length===4,'solo');
   click('mute0');check(!find('hear'),'mute all');
   pick('base-26',1);click('bars16');fit();check(container.querySelector('.tvHead').dataset.length==='64','16 bars');
   pick('base-15',1);changeLab('a',4);click('walk1');check(container.innerText.includes('Mi4 · Fa4'),'step');
   click('restore');check(container.innerText.includes('1.2599'),'ratio');
   pick('distancia',1);click('pair7');check(container.innerText.includes('5ª disminuida'),'tritone');
   pick('armadura',1);changeLab('tonic',9);check(container.innerText.includes('Fa♯ Do♯'),'D major');
   changeLab('tonic',4);check(container.innerText.includes('Si♭ Mi♭ La♭'),'Eb major');
   pick('base-17',1);
   for(let i=0;i<15;i++){
    changeLab('tonic',i);
    for(let m=0;m<5;m++){
     changeLab('mode',m);fit();
     const score=parse(find('play').dataset.score);
     const midi=score[0].map(x=>keys(x.p)[0]);
     check(midi.at(-1)-midi[0]===(m===4?14:12),'steps');
    }
   }
   click('stride0');check(container.innerText.includes('15 semitonos'),'free pattern');
   pick('base-20',2);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    click('section'+i);click('part'+j);fit();
    check(container.querySelector('.tvHead').dataset.length===(i===3?'12':'4'),'section');
   }
   pick('base-21',1);changeLab('note2',0);check(container.innerText.includes('✓'),'repeat');
   pick('quintas',1);click('fifth-3');check(container.innerText.includes('Mi♭ mayor'),'fifths');
   pick('base-23',2);changeLab('tonic',6);[1,3,5].forEach((n,i)=>changeLab('guess'+i,n));
   check(container.innerText.includes('Fa4 · La4 · Do5'),'degrees');
   pick('transponer',1);check(container.innerText.includes('Fa♯4'),'transpose');
   pick('base-24',1);changeLab('type',2);check(container.querySelector('[data-score="C4+Eb4+Gb4"]'),'diminished');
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
  console.log(result);assert.equal(result.examples,182);assert.equal(result.questions,127);
  await p.reload();
  await p.evaluate(()=>{openLesson('base-12')});
  assert.equal(await p.locator('.tvCells [aria-pressed=true]').count(),2);
  await p.locator('[data-tv=tab3]').tap();assert.match(await p.locator('#visualCourse').innerText(),/100 %/);
  await p.evaluate(()=>{openLesson('base-13');const menu=document.querySelector('[data-change=step]');menu.value='9';menu.dispatchEvent(new Event('change',{bubbles:true}))});
  await p.locator('[data-tv=listenRound]').tap();
  await p.waitForSelector('[data-tv=guess0]:enabled');
  await p.locator('[data-tv=guess0]').tap();await p.locator('[data-tv=another]').tap();
  assert.equal(await p.locator('[data-tv=guess0]').isDisabled(),true);
  await p.evaluate(()=>{openLesson('base-26');document.querySelector('[data-tv=bars16]').click()});
  const tv=p.locator('#visualCourse');
  await tv.locator('[data-change=tempo]').fill('220');
  await tv.locator('[data-tv=hear]').tap();
  await p.waitForFunction(()=>document.querySelector('.tvPreview').scrollLeft>0);
  assert.ok(await tv.locator('.tvPitch.lit').count());
  assert.ok(await tv.locator('.tvHead').isVisible());
  await tv.locator('[data-tv=stop]').tap();
  await p.evaluate(()=>{openLesson('base-27');const s=document.querySelector('[data-change=step]');s.value=2;s.dispatchEvent(new Event('change',{bubbles:true}))});
  assert.equal(await tv.locator('.tvPreview,[data-score],[data-tv=write0]').count(),0);
  await tv.locator('[data-tv=listenRound]').tap();
  await tv.locator('[data-tv=write0]').waitFor();
  for(const n of [0,1,2,3,2])await tv.locator('[data-tv=write'+n+']').tap();
  assert.equal(await tv.locator('.tvPreview').count(),0);
  await tv.locator('[data-tv=submitEar]').tap();
  assert.equal(await tv.locator('.tvBlock').count(),5);
  await tv.locator('[data-tv=another]').tap();
  assert.equal(await tv.locator('.tvPreview,[data-score]').count(),0);
  await p.close();
  const page=await openStudio(browser,1440,900,false);
  const before=await page.evaluate(()=>JSON.stringify(VigilioDAW.getProject()));
  await page.click('#vdAcademy');
  const root=page.locator('#vdLearn'),panel=id=>root.locator('#'+id);
  await root.locator('iframe[data-current="base-1"]').waitFor({state:'attached'});
  const f=page.frames().find(x=>x.name()==='vdTheoryInline');
  const go=async id=>{await panel('lesson').selectOption(id);await f.waitForFunction(id=>item.id===id,id)};
  const action=cmd=>f.locator('[data-tv="'+cmd+'"]').first();
  // Inspect every payload without adding 133 tracks to the user's session.
  const payloads=await f.evaluate(ids=>{
   const results=[],send=window.parent.postMessage;
   const click=a=>$('visualCourse').querySelector('[data-tv="'+a+'"]').click();
   try{
    window.parent.postMessage=function(data,...args){
     if(data?.insertScore){results.push(data.insertScore);return}
     return send.call(this,data,...args)
    };
    for(const id of ids){
     openLesson(id);click('tab1');
     for(let j=0;j<7;j++){
      click('level'+(j<3?0:j<5?1:2));click('example'+j);click('place')
     }
    }
   }finally{window.parent.postMessage=send}
   return results
  },ids.slice(7));
  assert.equal(payloads.length,133);
  for(const {title,bars,notes} of payloads){
   assert.ok(bars>=1&&bars<=16&&notes.length&&notes.length<=128,title);
   assert.ok(notes.every(({p,s,d,v})=>[p,s,d,v].every(Number.isInteger)&&p>=24&&p<=96&&s>=0&&d>0&&s+d<=16*bars&&v>0&&v<=127),title)
  }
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
  if(await panel('mini').innerText()==='+')await panel('mini').click();
  await go('base-24');await action('tab1').click();await action('example1').click();
  await action('drag').scrollIntoViewIfNeeded();
  const target=await page.evaluate(()=>{
   const canvas=document.getElementById('vdRollCanvas'),r=canvas.getBoundingClientRect();
   for(let x=Math.max(r.left+16,16);x<innerWidth;x+=15)for(let y=innerHeight-10;y>0;y-=10)
    if(document.elementFromPoint(x,y)===canvas)return {x,y};
  });
  assert.ok(target,'visible roll drop zone');
  const pt=await action('drag').boundingBox();
  await page.mouse.move(pt.x+20,pt.y+12);await page.mouse.down();
  await page.mouse.move(pt.x+5,pt.y+12,{steps:6});await page.waitForTimeout(100);
  await page.mouse.move(target.x,target.y,{steps:20});await page.mouse.move(target.x+1,target.y);await page.mouse.up();
  await page.waitForFunction(()=>VigilioDAW.getProject().clips.at(-1).name.includes('Clase 35'),null,{timeout:4000});
  const rolled=await page.evaluate(()=>VigilioDAW.getProject());
  assert.deepEqual(rolled.clips.at(-1).notes.map(n=>n.p),[60,63,67,60,63,67]);
  assert.deepEqual(rolled.clips.slice(0,-1),after.clips);
  const phrase=payloads.find(x=>x.bars===16);
  assert.ok(phrase);
  const inserted=await page.evaluate(score=>{
   vdAcademyTools.insertTheory(score,2);
   return VigilioDAW.getProject().clips.at(-1)
  },phrase);
  assert.equal(inserted.len,16);assert.equal(inserted.notes.at(-1).s,252);
  assert.deepEqual(errors,[]);console.log('Touch, drafts, MIDI, drag, new tracks, Piano Roll and project tempo OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
