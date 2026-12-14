const {chromium,openStudio}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,390,844,true), errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.click('#vdAcademy');
  const root=p.locator('#vdLearn');
  await p.click('#routeWorkshops');await root.locator('#t-go').waitFor({state:'attached'});
  await root.locator('#mode').selectOption({index:1});
  let count=0,variants=0;
  for(const id of ['one','two','arr','sound','production','mixing','mastering','remixing','identity','workflow']){
   const prev=await root.locator('#lesson option').first().textContent();
   if(id!=='one')await root.locator('#'+id).evaluate(b=>b.click());
   if(id!=='one')await p.waitForFunction(before=>{
    const label=document.querySelector('#vdLearn').shadowRoot.getElementById('lesson').options[0]?.text;
    return label&&label!==before&&/^1 /.test(label);
   },prev,{timeout:5000});
   const result=await p.evaluate(()=>{
    const $=id=>document.querySelector('#vdLearn').shadowRoot.getElementById(id), titles=new Set(), bad=[];
    for(const opt of Array.from($('lesson').options)){
     $('lesson').value=opt.value;$('lesson').onchange();
     const intro=$('why').textContent,card=$('primer');
     if(!card.open||!card.offsetWidth||card.scrollWidth>card.clientWidth+2||intro.length<28||titles.has(intro)||!opt.text.endsWith($('title').textContent)||$('vocabulary').children.length<4||$('firstSteps').children.length<2||!$('takeaway').textContent||!$('objective').textContent||/undefined|\[object Object\]/.test(card.innerText))bad.push([opt.value,card.clientWidth,card.scrollWidth,intro.slice(0,20)]);
     if($('title').textContent==='LFO básico'){
      for(const word of ['Rate','Shape','Amount','Destino','1/4','1/8','Cutoff','Matrix'])if(!card.innerText.includes(word))bad.push(['LFO',word]);
     }
     titles.add(intro);
    }
    const menu=$('theory').querySelector('#sd-style,select[id$="-class"]');
    if(menu){
     const title=$('title').textContent;
     for(let j=1;j<menu.length;j++){
      menu.selectedIndex=j;menu.onchange();
      if(!$('objective').textContent||$('title').textContent===title||$('why').hidden||/undefined|\[object Object\]/.test($('primer').innerText))bad.push(['variant',j,$('objective').textContent]);
     }
     menu.selectedIndex=0;menu.onchange();if($('title').textContent!==title)bad.push('return');
    }
    return [titles.size,bad,menu?menu.length-1:0];
   });
   console.log(id,result[0],result[1].slice(0,4));count+=result[0];variants+=result[2];
   if(result[1].length)errors.push(id+' '+result[1].length);
  }
  assert.equal(count,564);assert.equal(variants,92);
  const module10=await browser.newPage({viewport:{width:390,height:844}});
  module10.on('pageerror',e=>errors.push(e.message));
  await module10.goto(require('node:url').pathToFileURL(process.cwd()+'/academy10/course.html').href);
  const total=await module10.evaluate(()=>{
   let n=0;
   const examples=new Set();
   function check(q){
    const card=document.querySelector(q+' .concept10');
    if(!card||card.hidden||!card.clientWidth)throw Error(q+' missing introduction '+n);
    let end=card.getBoundingClientRect().top;
    for(const sel of ['.meaning10','.example10 p','.goal10','summary']){
     const el=card.querySelector(sel),rect=el.getBoundingClientRect();
     if(!rect.width||rect.top<end-1||el.textContent.trim().length<8)throw Error(q+' '+n+' '+sel);
     end=rect.bottom;
    }
    const first=document.querySelector(q+(q==='#quick'?' #hear10':' #v4CinemaScreen'));
    if(first.getBoundingClientRect().top<end-1)throw Error('Practice before opening '+n);
    if(q==='#quick'&&[153,158].includes(current)&&!$('hearB').textContent.includes('Comprobar'))throw Error('Unlabelled memory replay');
    const example=card.querySelector('.example10 p').textContent;
    if(q==='#quick'||v4Level===0){
     if(examples.has(example))throw Error('Repeated example '+n);
     examples.add(example)
    }
    if(q==='#v4LessonPanel'){
     const demo=v4Demo(routeIndex,v4Lesson,v4Level);
     if(!$('v4CinCaption').textContent.includes(demo.caption)||!$('v4RouteCanvas').width)throw Error('Instrument diagram '+n)
    }
    card.querySelector('details').open=true;
    if(!card||card.textContent.includes('undefined')||card.scrollWidth>card.clientWidth+2)throw Error(q+' '+n);
    n++;
   }
   for(let i=0;i<200;i++){jump(i);check('#quick')}
   setView('routes');
   for(routeIndex=0;routeIndex<15;routeIndex++)for(v4Lesson=0;v4Lesson<10;v4Lesson++)for(v4Level=0;v4Level<4;v4Level++){renderRoutes();check('#v4LessonPanel')}
   if(examples.size!==350)throw Error('Unexpected number of concrete examples');
   return n;
  });
  assert.equal(total,800);assert.deepEqual(errors,[]);console.log('Lesson introductions OK',count+total,variants,'variants');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
