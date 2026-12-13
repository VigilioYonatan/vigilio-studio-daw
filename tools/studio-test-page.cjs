const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.VD_PW||'playwright');
const root=path.resolve(__dirname,'..');
const errors=[];

async function openStudio(browser,width,height,touch=true,init=null){
 const page=await browser.newPage({
  viewport:{width,height},hasTouch:touch,isMobile:touch,
  deviceScaleFactor:touch?2:1,serviceWorkers:'block'
 });
 page.setDefaultTimeout(5000);
 page.on('pageerror',err=>errors.push(err.message));
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  const file=path.resolve(root,url.pathname==='/'?'index.html':'.'+url.pathname);
  return url.origin==='http://127.0.0.1'&&file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()
   ?route.fulfill({path:file}):route.abort();
 });
 if(init)await page.addInitScript(init);
 await page.goto('http://127.0.0.1/');
 await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioDAW&&window.s3SerumApi,null,{timeout:15000});
 await page.waitForTimeout(450);
 await page.locator('dialog.vd-ps-dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
 return page;
}
const settle=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
module.exports={chromium,errors,openStudio,settle};
