const pw=require(process.env.VD_PW||'playwright');
(async()=>{const b=await pw.chromium.launch({headless:true});try{

const requests=[];
const fs=require('fs'),path=require('path'),server=require('http').createServer((req,res)=>{
 if(req.url.startsWith('/academy')||req.url==='/theory.html')requests.push(req.url);
 if(/^\/academy-audio\/03(?:\.5)?\/[1-9]\d{0,2}\.js$/.test(req.url)&&fs.existsSync('.'+req.url)){
  res.setHeader('Content-Type','application/javascript');fs.createReadStream('.'+req.url).pipe(res);return
 }
 const codec=new URL(req.url,'http://localhost').pathname.match(/^\/assets\/codecs\/(lame-1\.2\.7\.js|libflac\.min\.wasm\.(?:js|wasm))$/);
 if(codec){res.setHeader('Content-Type',codec[1].endsWith('.js')?'application/javascript':'application/wasm');fs.createReadStream('assets/codecs/'+codec[1]).pipe(res);return}
 const sub=new URL(req.url,'http://localhost').pathname.match(/^\/academy10\/(course\.html|recap\.js|practice\.(js|css)|voice\/[\w-]+\.mp3)$/);
 if(sub&&fs.existsSync('academy10/'+sub[1])){res.setHeader('content-type',{'html':'text/html','js':'application/javascript','css':'text/css','mp3':'audio/mpeg'}[sub[1].split('.').pop()]);fs.createReadStream('academy10/'+sub[1]).pipe(res);return}
 const file=path.basename(new URL(req.url,'http://localhost').pathname)||'index.html';
 if(!/^(?:index\.html|theory\.html|sw\.js|manifest\.webmanifest|vigilio-produccion-musical\.md|(?:vigilio-|academy)[a-z0-9.-]*\.js|[a-z0-9.-]+\.png)$/i.test(file)){res.writeHead(404).end();return}
 let name=file.endsWith('.png')?'assets/brand/'+file:file;
 if(!fs.existsSync(name)){console.log('missing',name);res.writeHead(404).end();return}
 res.setHeader('content-type',file.endsWith('js')?'application/javascript':file.endsWith('html')?'text/html':'application/octet-stream');fs.createReadStream(name).pipe(res)
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));server.unref();
const assert=require('node:assert/strict'),issues=[];const p=await b.newPage({viewport:{width:375,height:780}});p.setDefaultTimeout(15000);
p.on('requestfailed',r=>console.log(r.url(),r.failure()));p.on('pageerror',e=>issues.push(e.message));
await p.goto('http://127.0.0.1:'+server.address().port+'/');
console.log(await p.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise((_,fail)=>setTimeout(()=>fail(Error('offline install')),15000))]);return caches.keys()}));
await p.reload();
assert.deepEqual(requests,[],'No tutorial requests during installation');
await p.evaluate(()=>{const btn=document.getElementById('vdAcademy');btn.click();btn.click()});
await p.waitForSelector('#routeHost iframe[data-current]',{state:'attached'});
assert.deepEqual(requests,['/academy.js','/theory.html','/academy-decisions.js']);
await p.context().setOffline(true);
await p.locator('#one').evaluate(el=>el.click());
await p.waitForSelector('#routeHost iframe[data-current]',{state:'attached'});
assert.equal(await p.locator('#vdLearn #lesson option').count(),48);
await p.context().setOffline(false);
await p.locator('#sound').evaluate(b=>b.click());await p.waitForSelector('#sd-style',{state:'attached'});
assert.deepEqual(requests.slice(3),['/academy-03.5.js']);
const roll=p.locator('#vdLearn');
const hear=async btn=>{
 await roll.locator('#'+btn).evaluate(b=>b.click());
 await roll.locator('#head').waitFor({state:'attached'});
 await roll.locator('#stop').evaluate(b=>b.click());
};
await hear('a');await hear('b');
assert.deepEqual(requests.slice(4),['/academy-audio/03.5/1.js']);
await p.locator('#workflow').evaluate(b=>b.click());await p.waitForSelector('#wf-own',{state:'attached'});
await p.locator('#mastery').evaluate(b=>b.click());
const frame=()=>p.frames().find(f=>f.url().endsWith('course.html'));
await p.frameLocator('#masteryHost iframe').locator('#quick').waitFor();
await frame().evaluate(async()=>{setView('project');await $('cacheOne').onclick()});
await p.context().setOffline(true);await p.reload();await p.evaluate(()=>document.querySelector('#vdAcademy').click());

await p.frameLocator('#masteryHost iframe').locator('#quick').waitFor();
const f=frame();
assert.equal(await f.evaluate(()=>typeof window.vdLevelReview),'function','Offline review module');
const result=await f.evaluate(async()=>{
 const res=await fetch(__CIN_HD_PACK[0].a,{headers:{Range:'bytes=0-19'}});
 return [res.status,(await res.arrayBuffer()).byteLength,LESSONS.length,ACADEMIES.length,LABS.length,__CIN_HD_PACK.length,new TextDecoder().decode(makeMidi([{name:'Melodía',notes:[]}],120)).includes('Melodia')];
});
assert.deepEqual(result,[206,20,200,15,16,200,true]);
const report=await f.evaluate(()=>{
 let e=[],demos=new Set(),labs=[];
 for(let i=0;i<200;i++){
  try{jump(i);if(!$('quick').textContent.includes(LESSONS[i].title)||lessonVariants(LESSONS[i]).length!==4||!$('cinVideoCanvas'))e.push(i+1);
  if($('play10')){$('play10').querySelectorAll('button').forEach(b=>b.click());stopAudio()}}
  catch(ex){e.push([i+1,ex.message])}
 }
 for(let [k] of LABS){activeLab=k;setView('labs');labs.push([k,$('labBody').innerText.length,document.documentElement.scrollWidth]);}
 setView('routes');
 for(let i=0;i<15;i++)for(let l=0;l<4;l++)for(let j=0;j<10;j++){
  routeIndex=i;v4Level=l;v4Lesson=j;
  try{renderRoutes();if(!$('v4Evidence')||!$('routes').textContent.includes(ACADEMIES[i].topics[j][0]))e.push([i,l,j]);const d=v4Demo(i,j,l);demos.add(d.type);if(l===0){v4PlayDemo(d,true);stopAudio()}}catch(ex){e.push([i,l,j,ex.message])}
 }
 setView('project');$('start10').click();$('advance').click();return [e.length,e.slice(0,3),labs,[...demos],document.documentElement.scrollWidth,innerWidth]
});
assert.equal(report[0],0,JSON.stringify(report[1]));
assert.ok(report[2].every(([,n,w])=>n>0&&w===report[5]));
assert.deepEqual(await f.evaluate(()=>{
 activeLab='blind';setView('labs');$('blindGuessA').click();
 const locked=$('blindResult').textContent;
 activeLab='motor';setView('labs');$('mStart').click();$('mTap').click();$('mTap').click();
 return [locked,$('mErr').textContent.endsWith('1 dobles')];
}),['Escucha A, B y X primero.',true]);
// Stop must invalidate work that has not yet reached the speakers.
assert.deepEqual(await f.evaluate(async()=>{
 $('mReset').click();$('mStart').click();stopAudio();$('mTap').click();
 const tap=$('mErr').textContent.includes('detenida');
 activeLab='blind';setView('labs');
 const attempt=$('blindA').onclick();pausePractice();await attempt;
 const cancelled=!nodes.size;
 const toneBuffer=audio().createBuffer(1,44100,44100);
 const input=toneBuffer.getChannelData(0);
 for(let i=0;i<input.length;i++)input[i]=.1*Math.sin(i*.1);
 refBuffer=replicaBuffer=toneBuffer;$('blindType').value='13';$('blindType').onchange();
 await $('blindA').onclick();
 const same=$('blindResult').textContent.includes('coinciden');
 refBuffer=replicaBuffer=null;
 setView('course');jump(6);
 $('play10').querySelector('button').click();stopAudio();
 $('controls10').querySelector('.pads button').click();
 return [tap,cancelled,same,$('report10').textContent.includes('interrumpido')]
}),[true,true,true,true]);
await f.evaluate(()=>{activeLab='blind';setView('labs')});
for(const id of ['A','B','X']){
 await f.evaluate(id=>$('blind'+id).click(),id);
 await f.waitForFunction(id=>$('blindResult').textContent.startsWith('Escuchado')&&$('blindResult').textContent.endsWith(id),id)
}
assert.equal(await f.evaluate(()=>{$('blindGuessA').click();$('blindGuessB').click();return S.recent.filter(r=>r.key.startsWith('ABX')).length}),1);
await f.evaluate(()=>{activeLab='studio';setView('labs');$('sendMidi').click()});
assert.match(await f.locator('#labStatus').textContent(),/insertada/);
await p.locator('#workflow').evaluate(b=>b.click());await p.waitForSelector('#wf-own',{state:'attached'});
await p.locator('#sound').evaluate(b=>b.click());await p.waitForSelector('#sd-style',{state:'attached'});
await hear('a');
await p.evaluate(()=>window.vdAcademyReference({name:'test',sr:48000,channels:[new Float32Array(48000)]}));
await frame().evaluate(()=>{if(!refBuffer||refBuffer.duration!==1)throw Error('reference decode')});
assert.match(await frame().locator('#labStatus').textContent(),/Original intacto/);
for(const width of [320,768,1440]){
 await p.setViewportSize({width,height:810});
 await p.locator('#sizes button').nth(width===320?0:2).evaluate(b=>b.click());
 const overflow=await frame().evaluate(()=>[0,6,44,65,82,100,113,128,136,147,150,171,186,199].filter(i=>{jump(i);return document.documentElement.scrollWidth>innerWidth+1}));
 assert.deepEqual(overflow,[]);
}
await p.locator('#mini').evaluate(b=>{b.click();b.click()});await p.locator('#close').evaluate(b=>b.click());
assert.deepEqual(issues,[]);console.log('200 lessons, 600 practices, 16 labs, offline range, MIDI and DAW OK',report[3]);
server.close();
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
