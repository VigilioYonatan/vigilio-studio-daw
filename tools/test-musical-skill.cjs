// node tools/test-musical-skill.cjs [--sync] with Playwright Chromium installed.
// --sync embeds the Markdown verbatim before verifying the app and its copy actions.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.VD_PW||'playwright');
const root=path.join(__dirname,'..');
const file=path.join(root,'index.html');
const docPath=path.join(root,'vigilio-produccion-musical.md');
const workshop=fs.readFileSync(path.join(root,'skills/vigilio-recrear-audio/references/taller.md'),'utf8').replace(/\r/g,'').trim();
let doc=fs.readFileSync(docPath,'utf8').replace(/\r/g,'').trim();
const startWorkshop=doc.indexOf('\n## Taller de recreación y producción ·');
const endWorkshop=doc.indexOf('\n## Audio a MIDI · melodías y golpes',startWorkshop);
assert.ok(startWorkshop>0&&endWorkshop>startWorkshop&&workshop.startsWith('## Taller de recreación y producción ·'));
if(process.argv.includes('--sync')){
 const merged=doc.slice(0,startWorkshop)+'\n'+workshop+'\n'+doc.slice(endWorkshop);
 if(merged!==doc)fs.writeFileSync(docPath,merged+'\n');
 doc=merged;
}
assert.equal(doc.slice(startWorkshop,doc.indexOf('\n## Audio a MIDI · melodías y golpes',startWorkshop)).trim(),workshop,'Workshop out of sync');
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
   if(/^\/vigilio-[a-z0-9-]+\.js$/.test(url.pathname)){
    const file=path.join(root,url.pathname.slice(1));
    if(fs.existsSync(file))return route.fulfill({path:file});
   }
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
  const catalog=await page.evaluate(getCatalog);
  verifyCatalog(catalog);
  const topic=page.locator('#vdProductionSkillTopic'),preview=page.locator('#vdProductionSkillPreview');
  assert.equal(await topic.locator('option').count(),15);
  const examples=workshop.split(/\n(?=### )/).slice(1).map(t=>t.trim());
  assert.equal(examples.length,13);
  const designs=examples.slice(9,12).map(s=>JSON.parse(s.split('```json\n')[1].split('\n')[0]));
  const checks=await page.evaluate(async designs=>{
   const a=s3SerumApi,results=[];
   for(const [i,fields] of designs.entries()){
    const p={...a.initialSynthState().patch,...fields};
    if(p.lab)p.lab=VigilioSynthLab.clean(p.lab);
    if(p.modPatch)p.modPatch=a.readModPatch(p.modPatch);
    if(i===0&&!(p.lab.studio.A.warp.on&&p.lab.bus.lanes[1].params.eqMidGain===2))throw Error('FM setup');
    if(i===1&&p.lab.studio.modal.count!==7)throw Error('Modal setup');
    if(i===2&&p.modPatch.slots[2].b!=='2')throw Error('Routing');
    const n=[45,60,69][i];
    const audio=await a.render(p,[],[[0,[16,4,8][i],n,90]],120,1,[]);
    const samples=audio.getChannelData(0);
    const peak=samples.reduce((v,x)=>Math.max(v,Math.abs(x)),0);
    if(!(peak>.001&&Number.isFinite(peak)))throw Error('Invalid example '+i);
    if(i===2)for(const hz of [440,540]){
     let r=0,q=0;
     for(let j=4410;j<35280;j++){
      const t=j*hz*2*Math.PI/audio.sampleRate;
      r+=samples[j]*Math.cos(t);q+=samples[j]*Math.sin(t);
     }
     if(!(Math.hypot(r,q)>10))throw Error('Missing '+hz+' Hz');
    }
    results.push(peak);
   }
   return results;
  },designs);
  console.log('Workshop synth peaks',checks);
  const patch=JSON.parse(workshop.match(/```json\n([^\n]+)\n```/)[1]);
  for(const [id,val] of Object.entries(patch)){
   const param=catalog.synth.find(p=>p.id===id);
   assert.ok(param&&val>=param.min&&val<=param.max,'Workshop patch '+id);
  }
  const peak=await page.evaluate(async patch=>{
   const a=s3SerumApi;
   const audio=await a.render({...a.initialSynthState().patch,...patch},[],[[0,8,45,90],[8,4,48,80],[12,4,52,100]],120,1,[]);
   return audio.getChannelData(0).reduce((v,x)=>Math.max(v,Math.abs(x)),0);
  },patch);
  assert.ok(peak>.001&&Number.isFinite(peak),'Workshop bass is silent or invalid');
  for(const [i,expected] of [workshop,...examples].entries()){
   await topic.selectOption(i?String(i):'all');
   assert.ok((await preview.textContent()).includes(expected.split('\n')[0].replace(/^#+ /,'')));
   assert.equal(await preview.evaluate(e=>e.isContentEditable),false);
   if(i===2)assert.equal(await preview.locator('dl').count(),3);
   if(i===5)assert.deepEqual(JSON.parse(await preview.locator('pre').innerText()),patch);
   assert.ok(!await editor.isVisible());
   await copy('CopyTopic',expected);
  }
  await page.setViewportSize({width:390,height:800});
  assert.ok(await page.locator('#vdProductionSkill').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'Topic overflows on mobile');
  await page.setViewportSize({width:1440,height:900});
  await topic.selectOption('');
  assert.equal(await editor.inputValue(),doc);
  const old='Notas privadas\n\n'+doc.replace(workshop+'\n\n','').replace('## Escucha crítica · controles y límites de sonido\n','## Escucha crítica · controles y límites de sonido · v137\n');
  await editor.evaluate((e,text)=>{e.value=text;e.dispatchEvent(new Event('input',{bubbles:true}));},old);
  await topic.selectOption('2');
  await copy('CopyTopic',examples[1]);
  await page.locator('#vdProductionSkill form button').click();
  await openSkill();
  assert.equal(await topic.inputValue(),'');
  assert.equal(await editor.inputValue(),old);
  await add.click();
  assert.equal(await editor.inputValue(),old+'\n\n'+workshop);
  assert.ok(!await add.isVisible());
  // A previous edition can include the user's own phrasing or a lesson
  // already pasted by hand. Update exactly once without replacing either.
  const previous=[workshop.split('\n')[0].replace('236','223'),...examples.slice(0,6),examples[7]].join('\n\n');
  const personal=doc.replace(workshop,previous.replace(examples[0],examples[0].split('\n')[0]+'\n\nMi flujo personal'));
  await editor.evaluate((e,text)=>{e.value=text;e.dispatchEvent(new Event('input',{bubbles:true}));},personal);
  await add.click({timeout:5000});
  const expectedDraft=[personal,workshop.split('\n')[0],examples[6],...examples.slice(8)].join('\n\n');
  assert.equal((await editor.inputValue())===expectedDraft,true,'previous workshop lessons duplicated or overwritten');
  await openSkill();
  await copy('Copy',expectedDraft);
  assert.ok(!await add.isVisible());
  console.log('Workshop, thirteen copyable topics, bass render and legacy draft update OK');
  const heading='## Escucha crítica · controles y límites de sonido';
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
