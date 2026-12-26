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
  for(const [id,trigger,tabs] of [['vMixDesk','vdConsole',['Canales','Matriz','Ganancia','Fase y espectro']],['vMasterLab','s3uMasterLab',['Informe','Limitador']],['vdMatchLab','vdReferenceLab',['Referencia']]]){
   await p.evaluate(id=>document.getElementById(id).click(),trigger);
   const d=p.locator('#'+id);await d.waitFor();
   for(const tab of tabs){
    if(id!=='vdMatchLab'){
     const b=d.getByRole('button',{name:tab,exact:true}).first();
     if(touch)await b.tap();else await b.click();
    }
    const colors=new Set();
    for(const key of themes){
     await p.evaluate(k=>VigilioDAW.appearance.apply(qa.apLook(qa.AP_LOOKS[k])),key);
     await settle(p);
     const [color,delta,over]=await d.evaluate(d=>{
      const r=d.getBoundingClientRect(),s=d.querySelector(':scope>section')||d;
      return [getComputedStyle(d.querySelector('header')).backgroundColor,Math.max(-r.x,r.right-innerWidth,r.bottom-innerHeight),s.scrollWidth-s.clientWidth];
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
