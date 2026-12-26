const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.VD_PW||'playwright');
const root=path.resolve(__dirname,'..');
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:970},serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   const file=path.resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname);
   return url.origin==='http://127.0.0.1'&&file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()
    ?route.fulfill({path:file}):route.abort();
  });
  await page.goto('http://127.0.0.1/');
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW&&window.s3SerumApi);
  await page.evaluate(async()=>{
   const app=VigilioDAW;
   app.loadTemplate('dnb');
   const p=app.getProject(),i=p.tracks.findIndex(t=>p.serumStates[t.id]?.patch.Apos===72);
   app.selectTrack(i);
   app.openFloatingPlugin(i,'inst_'+p.tracks[i].id,{layout:{width:1380,height:840,userResized:true}});
   await s3SerumApi.ensureAudio();
  });
  const mouse=page.mouse;
  const move=async selector=>{
   const loc=page.locator('#vdSerumHost '+selector+':visible').first();
   await loc.waitFor({timeout:3000});
   // Performance wheels can sit below the fold even in a floating window.
   await loc.scrollIntoViewIfNeeded();
   assert(await loc.evaluate(el=>{
    const b=el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
   }),'Unreachable drag handle '+selector);
   const b=await loc.boundingBox();
   await mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:5});
   if(process.env.DEBUG_DRAG)console.log(selector,b,await loc.evaluate(el=>{const b=el.getBoundingClientRect();return [document.body.className,document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.outerHTML.slice(0,120),el.closest('[data-mod-dest]')?.dataset.modDest]}));
  };
  const src=id=>'[data-modsrc="'+id+'"]';
  const dial=k=>'[data-knob="'+k+'"] .dial';
  const style=k=>page.locator('#vdSerumHost '+dial(k)+':visible').first().evaluate(el=>getComputedStyle(el).outline);
  const clean=async()=>assert.equal(await page.locator('.s2-mod-dragging,.s2-drop-hover,.s2-drag-source,#s2DragGhost:visible').count(),0);
  const routes=()=>page.evaluate(()=>s3SerumApi.routes);
  const frames=()=>page.evaluate(()=>['envActiveDisplay','s2LfoEditor'].map(id=>document.getElementById('s3s_'+id).toDataURL()));
  const highlights=()=>page.evaluate(()=>['envActiveDisplay','s2LfoEditor'].map(id=>{
   const c=document.getElementById('s3s_'+id),p=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
   let amber=0;
   for(let i=0;i<p.length;i+=4)if(p[i]>155&&p[i]>p[i+2]*2&&p[i+1]>70)amber++;
   return amber;
  }));
  const rms=()=>page.evaluate(()=>s3SerumApi.liveRms);
  await page.waitForTimeout(500);
  await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(dialogs=>dialogs.forEach(d=>d.close()));
  const initial=await routes();
  await move(src('LFO1'));await mouse.down();
  if(process.env.DEBUG_DRAG)console.log(await style('F1cut'),await page.evaluate(()=>document.body.className));
  assert.match(await style('F1cut'),/dashed.*rgb\(255, 171, 48\)|rgb\(255, 171, 48\).*dashed/);
  assert.doesNotMatch(await style('Auni'),/dashed/);
  await move(dial('F1cut'));
  assert.match(await style('F1cut'),/solid.*rgb\(255, 121, 26\)|rgb\(255, 121, 26\).*solid/);
  await page.keyboard.press('Escape');await mouse.up();await clean();
  assert.deepEqual(await routes(),initial);
  for(const [s,k] of [['ENV2','F1cut'],['LFO1','Apos'],['M1','Alevel'],['MW','Apan'],['VEL','F1res'],['NOTE','F1mix'],['AT','F1drive'],['CC74','F1fat']]){
   if(s==='AT')await page.locator('#vdSerumHost [data-lfotab="velo"]').click();
   await move(src(s));await mouse.down();await move(dial(k));await mouse.up();await clean();
   assert.ok((await routes()).some(r=>r[0]===s&&r[1]===k),s+' → '+k);
  }
  await page.locator('#vdSerumHost [data-lfotab="1"]').click();
  await page.evaluate(()=>s3SerumApi.assignMod('ENV2','F1cut',-17));
  await move(src('ENV2'));await mouse.down();await move(dial('F1cut'));await mouse.up();
  assert.deepEqual((await routes()).filter(r=>r[0]==='ENV2'&&r[1]==='F1cut').map(r=>r[2]),[-17]);
  await page.waitForTimeout(350);
  const still=await frames();
  assert.deepEqual(await highlights(),[0,0]);
  await page.waitForTimeout(300);
  assert.ok((await frames()).every((v,i)=>v===still[i]),'idle overlays moved');
  assert.equal(await rms(),0);
  await page.evaluate(()=>s3SerumApi.pressLiveKey('probe',60,100));
  await page.waitForTimeout(140);
  assert.ok((await highlights()).every(n=>n>0));
  assert.ok(await rms()>0);
  assert.ok((await frames()).every((v,i)=>v!==still[i]),'missing note overlays');
  await page.evaluate(()=>s3SerumApi.releaseLiveKey('probe'));
  await page.waitForTimeout(2500);
  assert.equal(await page.locator('#s3s_voiceCount').textContent(),'0');
  assert.ok(await rms()<1e-5);
  assert.deepEqual(await highlights(),[0,0],'stale note overlay');
  const after=await frames();
  await page.waitForTimeout(200);
  assert.ok((await frames()).every((v,i)=>v===after[i]),'animation after release');
  await move(src('LFO2'));await mouse.down();await move(dial('Auni'));
  const beforeInvalid=await routes();
  await mouse.up();await clean();
  assert.deepEqual(await routes(),beforeInvalid);
  assert.deepEqual(errors,[]);
  console.log('Synth drag, cancel, routes, idle, note and release passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
