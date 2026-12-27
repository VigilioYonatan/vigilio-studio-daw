// Install the actual worker under a subdirectory, then cut the network before first use.
const {chromium}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.md':'text/plain;charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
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
  assert.deepEqual(errors,[]);
  console.log('Offline start, guide, recorder and WAV module OK');
 }finally{
  server.close();server.closeAllConnections();await browser.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
