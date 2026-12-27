// Chromium, temporary profile. Medians in ms over seven edits after warm-up.
// u = pushHistory, q = explicit quick copy, idMain = synchronous call,
// idTotal = time until IndexedDB confirms the revision. Excludes UI redraw.
const {chromium,openStudio,errors}=require('./studio-test-page.cjs'),fs=require('node:fs');
(async()=>{
const browser=await chromium.launch();
try{
const page=await openStudio(browser,1440,900,false,()=>{window.startLog=[];new PerformanceObserver(l=>window.startLog.push(...l.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true})});
const html=fs.readFileSync(process.env.VD_BENCH_HTML||__dirname+'/../index.html','utf8').replace('window.VigilioDAW={','window.editTest={get P(){return P},UI,pushHistory,syncProjectQuickLocal,saveToIDB,reset(){clearTimeout(_saveTimer);clearTimeout(_quickTimer)}};window.VigilioDAW={');
await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
for(let i=0;i<3;i++){
 await page.reload();
 await page.waitForFunction(()=>window.__vdIdbRestored&&window.editTest&&window.s3SerumApi);
 await page.waitForTimeout(450);
 console.log(await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {load:Math.round(n.loadEventEnd),dcl:Math.round(n.domContentLoadedEventEnd),long:startLog,js:performance.getEntriesByType('resource').filter(x=>x.name.endsWith('.js')).length}}));
}
console.log(await page.evaluate(async()=>{
 const a=editTest, P=a.P,tr=P.tracks.find(t=>t.kind==='serum'),results=[];
 for(const [nt,nc] of [[16,256],[64,2048],[128,8192]]){
 P.tracks=Array.from({length:nt},(_,i)=>({...structuredClone(tr),id:'large'+i,name:'Layer '+i,busId:null,devices:[],solo:false,mute:false,vol:.01}));
 P.clips=Array.from({length:nc},(_,i)=>({id:'clip'+i,track:i%nt,name:'Test',kind:'midi',start:Math.floor(i/nt),len:1,notes:Array.from({length:12},(_,j)=>({p:48+j,s:j+0.1,d:.25,v:65}))}));P.bars=64;
 a.UI.undoStack.length=0;localStorage.removeItem('vd_project_quick_v3');
 let u=[],q=[],id=[],total=[];
 for(let i=0;i<8;i++){
 let t=performance.now();a.pushHistory();u.push(performance.now()-t);a.reset();P.clips[0].notes[0].v=70+i;
 t=performance.now();a.syncProjectQuickLocal();q.push(performance.now()-t);
 t=performance.now();const promise=a.saveToIDB();id.push(performance.now()-t);const result=await promise;total.push(performance.now()-t);
 if(!result.committed)throw Error(JSON.stringify(result));
 await new Promise(r=>setTimeout(r,30));
 }
 const median=x=>+x.slice(1).sort((a,b)=>a-b)[3].toFixed(2);
 results.push({nt,nc,length:JSON.stringify(P).length,u:median(u),q:median(q),quickSaved:!!localStorage.getItem('vd_project_quick_v3'),idMain:median(id),idTotal:median(total),undoLevels:a.UI.undoStack.length});
 }
 return results;
}));if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
