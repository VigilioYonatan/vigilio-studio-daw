const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [width,height,touch] of [[1366,768,false],[320,660,true],[390,844,true]]){
  const p=await openStudio(browser,width,height,touch);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={','window.qa={AP_LOOKS,apLook};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);await p.waitForTimeout(500);
  await p.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  const themes=await p.evaluate(()=>Object.keys(qa.AP_LOOKS));
  for(const [id,trigger,tabs] of [['vMixDesk','vdConsole',['Canales','Matriz','Sidechain','Ganancia','Fase y espectro','Estados','Control Room']],['vMasterLab','s3uMasterLab',['Informe','Limitador','Multibanda','Códec']],['vdMatchLab','vdReferenceLab',['Referencia']]]){
   await p.evaluate(id=>document.getElementById(id).click(),trigger);
   const d=p.locator('#'+id);await d.waitFor();
   if(id==='vdMatchLab'){
    // Analyse a deterministic test signal so the interactive views aren't empty.
    await d.evaluate(el=>el.close());
    await d.waitFor({state:'detached'});
    await p.evaluate(()=>{
     const sr=48000;
     const wave=(hz)=>Float32Array.from({length:sr},(_,i)=>.2*Math.sin(2*Math.PI*hz*i/sr));
     const a=wave(440),b=wave(220);
     VigilioReferenceLab.open({reference:{name:'Prueba A/B',sr,channels:[a,a]},offset:0,start:0,length:1,
      mix:async()=>({chans:[b,b],report:{clippedSamples:0}})});
    });
    await d.locator('[data-render]').click();
    const segment=d.locator('[data-segments] button').last();
    if(touch)await segment.tap();else await segment.click();
    assert.equal(await segment.getAttribute('aria-pressed'),'true');
    assert.match(await segment.evaluate(el=>getComputedStyle(el).backgroundImage),/gradient/);
    const graph=d.locator('canvas');
    if(touch)await graph.tap();else await graph.click();
    assert.ok(+(await graph.getAttribute('aria-valuenow'))>100);
   }
   for(const tab of tabs){
    if(id!=='vdMatchLab'){
     const b=d.getByRole('button',{name:tab,exact:true}).first();
     if(touch)await b.tap();else await b.click();
    }
    if(tab==='Matriz'){
     const route=d.locator('tbody .route[data-kind=main]').first();
     if(touch)await route.tap();else await route.click();
     assert.equal(await d.getByLabel('%',{exact:true}).isVisible(),false);
    }
    if(touch&&tab==='Multibanda'){
     const top=await d.locator('canvas[aria-label^="Curva de transferencia"]').evaluate(el=>el.getBoundingClientRect().top);
     assert(top<height,'Selected controls below viewport '+top);
    }
    const colors=new Set();
    for(const key of themes){
     await p.evaluate(k=>VigilioDAW.appearance.apply(qa.apLook(qa.AP_LOOKS[k])),key);
     await settle(p);
     const [color,delta,over]=await d.evaluate(d=>{
      const r=d.getBoundingClientRect(),s=d.id==='vdMatchLab'?d:d.querySelector(':scope>section');
      return [getComputedStyle(d.querySelector('header')).backgroundColor,Math.max(-r.x,-r.y,r.right-innerWidth,r.bottom-innerHeight),s.scrollWidth-s.clientWidth];
     });
     colors.add(color);
     assert(delta<2&&over<2,JSON.stringify({key,tab,width,delta,over}));
     if(tab==='Canales')assert(await d.locator('.mixGauge i').first().evaluate(x=>x.getBoundingClientRect().width===0));
     if(process.env.VD_SHOTS&&(!process.env.VD_QUICK||key==='cyber'||key==='daylight'))await d.screenshot({path:process.env.VD_SHOTS+'/'+width+'-'+key+'-'+tab+'.png'});
    }
    assert(colors.size===themes.length,'Missing palette '+tab+' '+[...colors]);
    console.log(width,tab,themes.length);
   }
   await d.evaluate(d=>d.close());
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
