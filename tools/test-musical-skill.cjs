// node tools/test-musical-skill.cjs [--sync] with Playwright Chromium installed.
// --sync embeds the Markdown verbatim before verifying the app and its copy actions.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.VD_PW||'playwright');
const root=path.join(__dirname,'..');
const file=path.join(root,'index.html');
const doc=fs.readFileSync(path.join(root,'vigilio-produccion-musical.md'),'utf8').replace(/\r/g,'').trim();
const tag='<script id="vdProductionSkillText" type="text/plain">';
let html=fs.readFileSync(file,'utf8');
assert.equal(html.split(tag).length,2,'Expected one musical skill');
const start=html.indexOf(tag)+tag.length,end=html.indexOf('</script>',start);
assert.ok(end>start&&doc.startsWith('---\nname: vigilio-produccion-musical\n')&&!/<\/script/i.test(doc));
if(process.argv.includes('--sync')){
 const nl=html.includes('\r\n')?'\r\n':'\n';
 html=html.slice(0,start)+nl+doc.replace(/\n/g,nl)+nl+nl+html.slice(end);
 fs.writeFileSync(file,html);
}
assert.ok(html.split(tag)[1].split('</script>')[0].replace(/\r/g,'').trim()===doc,'Stale embedded skill. Run with --sync');

function getCatalog(){
 const api=window.VigilioProduction;
 const {instruments,effects}=api.search({catalog:true});
 const catalog={};
 for(const family of [...instruments,...effects,{id:'mixer'},{id:'master'}].map(x=>x.id==='serum'?'synth':x.id)){
  let offset=0;const rows=[];
  do{
   const page=api.searchParameters({family,offset,limit:32});
   rows.push(...page.items);offset=page.next;
  }while(offset!=null);
  catalog[family]=rows;
 }
 return catalog;
}

function verifyCatalog(catalog){
 const tables=new Map();
 let table;
 for(const line of doc.split('\n')){
  if(line.startsWith('#'))table=null;
  const header=line.match(/^#### .+ · (\w+) · (\d+)$/);
  if(header){
   const [,family,count]=header;
   assert.equal(Number(count),catalog[family]?.length,family);
   assert.ok(!tables.has(family),'Duplicate '+family);
   table=new Map();tables.set(family,table);
  }else if(table&&line.startsWith('| ')&&!line.startsWith('| ID |')&&!line.startsWith('| ---')){
   const cells=line.slice(2,-2).split(' | ');
   assert.equal(cells.length,9,line);
   assert.ok(!table.has(cells[0]),'Duplicate '+cells[0]);
   table.set(cells[0],cells);
  }
 }
 const flag=x=>x==null?'—':x?'Sí':'No';
 let count=0;
 for(const [family,controls] of Object.entries(catalog)){
  const rows=tables.get(family);
  assert.equal(rows?.size,controls.length,family);
  for(const c of controls){
   const key=family+'.'+c.id,row=rows.get(c.id);
   assert.ok(row,key);
   assert.equal(row[2].split(' · ')[0],c.type??'number',key);
   if(c.min!=null)assert.equal(row[3],c.min+' a '+c.max,key);
   if(c.step!=null)assert.equal(row[4],String(c.step),key);
   if(c.defaultValue!=null)assert.equal(row[5],JSON.stringify(c.defaultValue),key);
   const choices=c.enum??c.choices?.map(x=>x.value);
   if(choices)assert.deepEqual(row[6].split(/ · (?=[^·]+ = )/).flatMap(x=>x.includes(' = ')?[x.split(' = ')[0]]:x.split(' · ')),choices.map(String),key);
   assert.equal(row[7],flag(c.automatable),key);
   assert.equal(row[8],flag(c.modulatable),key);
   count++;
  }
 }
 assert.ok(doc.includes(count+' parámetros de '+tables.size+' familias'));
 console.log('Verified '+count+' parameters across '+tables.size+' families.');
}

async function run(){
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage({serviceWorkers:'block',locale:'es-PE',viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin!=='http://127.0.0.1')return route.abort();
   if(url.pathname==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
   if(url.pathname==='/vigilio-synth-lab.js')return route.fulfill({path:path.join(root,'vigilio-synth-lab.js')});
   if(url.pathname==='/vigilio-help.js')return route.fulfill({path:path.join(root,'vigilio-help.js')});
   return route.fulfill({status:404});
  });
  // Capture the actual writes without touching the user's system clipboard.
  await page.addInitScript(()=>{
   window.writes=[];
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.writes.push(text);}}});
  });
  async function openSkill(){
   await page.goto('http://127.0.0.1/');
   await page.waitForFunction(()=>window.__vdIdbRestored&&window.VigilioProduction);
   await page.evaluate(()=>{
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    document.getElementById('vdDlgCancelBtn')?.click();
    document.getElementById('vdProductionSkillBtn').click();
   });
   await page.locator('#vdProductionSkill').waitFor();
  }
  const editor=page.locator('#vdProductionSkillEditor');
  const add=page.locator('#vdProductionSkillExamples');
  const copy=async(id,expected)=>{
   await page.locator('#vdProductionSkill'+id).click({timeout:5000});
   assert.ok(await page.evaluate(text=>window.writes.pop()===text,expected),id+' payload mismatch');
  };
  await openSkill();
  assert.ok(await editor.inputValue()===doc,'Default skill text mismatch');
  await copy('Copy',doc);
  assert.ok(!await add.isVisible());
  verifyCatalog(await page.evaluate(getCatalog));
  const heading='## Escucha crítica · controles y límites de sonido · v137';
  const i=doc.indexOf(heading);assert.ok(i>0);
  const draft='Mi versión personal\n\n'+doc.slice(0,i).trim();
  await page.evaluate(value=>localStorage.setItem('vigilio-production-skill-draft',value),draft);
  await openSkill();
  await copy('Copy',draft);
  await copy('CopyOriginal',doc);
  assert.ok(await editor.inputValue()===draft,'Bundled copy must preserve draft');
  await add.click({timeout:5000});
  const merged=draft+'\n\n'+doc.slice(i);
  assert.ok(await editor.inputValue()===merged,'Unexpected update to draft');
  assert.ok(!await add.isVisible());
  await openSkill();
  await copy('Copy',merged);
  assert.ok(!await add.isVisible());
  assert.deepEqual(errors,[]);
  console.log('Verified default copy, bundled copy, custom draft, append once and persistence.');
 }finally{await browser.close();}
}
run().catch(err=>{console.error(err);process.exitCode=1;});
