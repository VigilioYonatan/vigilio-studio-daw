const assert=require('node:assert/strict');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1440,940,false);
  p.setDefaultTimeout(6000);
  await p.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://127.0.0.1'});
  await p.click('#vdAcademy');
  const a=p.locator('#vdLearn'),q=a.locator('#findTopic'),why=a.locator('#why');
  await a.locator('iframe[data-current]').waitFor({state:'attached'});
  await a.locator('button').filter({hasText:'Composición'}).first().click();
  await why.waitFor();
  const menu=el=>el.evaluate(node=>node.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,composed:true})));
  await why.click({clickCount:3});
  const text=await p.evaluate(()=>getSelection().toString().trim());
  assert.match(text,/brief/i);
  assert.equal(await menu(why),true);
  await p.keyboard.press('Control+c');
  assert.equal((await p.evaluate(()=>navigator.clipboard.readText())).trim(),text);
  await q.click();
  await p.keyboard.press('Control+v');
  assert.equal((await q.inputValue()).trim(),text.slice(0,100).trim());
  assert.equal(await menu(q),true);
  await q.press('Escape');
  await why.click();
  assert.equal(await menu(why),false);
  assert.deepEqual(errors,[]);
  console.log('Academy clipboard OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
