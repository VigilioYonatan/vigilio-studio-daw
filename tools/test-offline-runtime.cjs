// Install the actual worker under a subdirectory, then cut the network before first use.
const {chromium}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.wasm':'application/wasm','.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.md':'text/plain;charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 const name=url.pathname.slice('/studio/'.length)||'index.html',file=path.resolve(root,name);
 if(!url.pathname.startsWith('/studio/')||!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
  res.writeHead(404);res.end();return;
 }
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 const browser=await chromium.launch();
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/studio/');
  await page.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:20000});
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW);
  const available=await page.evaluate(async()=>{
   await Promise.all(['guide','record','export'].map(name=>VigilioRuntime.load(name)));
   return [!!navigator.serviceWorker.controller,!!window.vdProductionGuide,!!window.VigilioCapture,!!window.vdWavExport];
  });
  assert.deepEqual(available,[true,true,true,true]);
  await page.evaluate(async()=>{
   const worker=new Worker('./academy-search.js');
   try{
    await new Promise((resolve,reject)=>{
     worker.onerror=e=>reject(Error(e.message));
     worker.onmessage=({data})=>data.items[0]?.title.includes('quintas')?resolve():reject(Error('Offline search'));
     worker.postMessage({devices:[]});
     worker.postMessage({query:'circulo de quintas',limit:10,stars:[]});
    });
   }finally{worker.terminate()}
  });
  await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
  await page.click('#vdAcademy',{timeout:5000});
  const academy=page.locator('#vdLearn');
  await academy.locator('#findTopic').fill('circulo de quintas',{timeout:5000});
  await academy.locator('[data-result]').first().waitFor({timeout:5000});
  assert.match(await academy.locator('[data-result]').first().innerText(),/círculo de quintas/i);
  for(const format of ['mp3','flac']){
   const bytes=await page.evaluate(format=>new Promise((resolve,reject)=>{
    const worker=new Worker('./vigilio-codecs.js');
    worker.onerror=e=>reject(Error(e.message));
    worker.onmessage=({data})=>{
     if(data.error){worker.terminate();reject(Error(data.error))}
     else if(data.blob){worker.terminate();resolve(data.blob.size)}
     else worker.postMessage(new ArrayBuffer(4096*4));
    };
    worker.postMessage({format,sr:48000,bits:16,kbps:192,total:4096});
   }),format);
   assert.ok(bytes>42);
  }
  assert.deepEqual(errors,[]);
  console.log('Offline start, Academy search, guide, recorder and WAV module OK');
 }finally{
  server.close();server.closeAllConnections();await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
