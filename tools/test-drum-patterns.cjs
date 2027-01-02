const assert=require('node:assert/strict');
const {chromium,openStudio,settle,errors}=require('./studio-test-page.cjs');
const vm=require('node:vm'),fs=require('node:fs');
const window={};
vm.runInNewContext(fs.readFileSync(require.resolve('../vigilio-drum-patterns.js'),'utf8'),{window});
const {generate,styles,sections,grooves}=window.VigilioDrumPatterns;
let cases=0;
for(const style in styles)for(const section in sections)for(const bars of [1,2,4,8,16])for(let variant=0;variant<4;variant++){
 if(section==='route'&&bars<8)continue;
 const opts={style,section,bars,variant,energy:[0,40,75,100][variant],human:100,swing:100,ghost:100};
 const p=generate(opts);
 assert(p.notes.length>0,JSON.stringify(opts));
 const ends={};
 for(const n of p.notes){
  const key=n.p===46?42:n.p;
  assert(n.s>=(ends[key]||0)-1e-8&&n.s+n.d<=bars*16&&n.d>=.001,JSON.stringify([opts,n]));
  ends[key]=n.s+n.d;
  assert(n.v>=1&&n.v<=127&&Number.isInteger(n.v));
  if(n.lane==='ghost')assert(n.v<=65&&n.p===38);
  if(section==='cut')assert(n.s<bars*16-4);
  if(section==='break')assert(!['snare','kick'].includes(n.lane))
 }
 cases++
}
const orig=generate(),without=generate({ghost:0});
assert(orig.notes.some(n=>n.lane==='ghost'));
assert.deepEqual(orig.notes.filter(n=>n.lane!=='ghost'),without.notes);
assert.deepEqual(generate({muted:['kick']}).notes,orig.notes.filter(n=>n.lane!=='kick'));
assert.deepEqual(generate(),orig);
const route16=generate({section:'route',bars:16});
assert.deepEqual(Array.from(new Set(route16.parts)),['intro','build','cut','drop','variation']);
assert.equal(new Set(['toms','snare','stop','rush'].map(ending=>JSON.stringify(generate({ending}).notes))).size,4);
for(const ending of ['toms','snare','stop','rush']){
 const fill=generate({ending,section:'fill',bars:1,swing:100,human:100});
 for(const n of fill.notes)assert(n.s+n.d<=16&&n.d>=.001);
 if(ending==='rush')assert.equal(fill.notes.filter(n=>n.pos>=14&&n.lane==='snare').length,4)
}
// Check rhythmic identity, rather than equating differences in gain with different beats.
function positions(p,lane,bar=0){
 return Array.from(p.notes.filter(n=>n.lane===lane&&n.bar===bar),n=>n.pos)
}
const phrase=(style,groove,options={})=>generate({style,groove,fill:0,human:0,...options});
const patterns=new Set();
for(const style in grooves)for(const groove in grooves[style]){
 const variants=new Set();
 for(let variant=0;variant<4;variant++){
  const p=phrase(style,groove,{variant});
  assert.equal(p.bpm,styles[style][1]);
  variants.add(JSON.stringify(p.notes.map(n=>[n.s,n.p,n.v])));
  if(!variant)patterns.add(JSON.stringify(p.notes.map(n=>[n.s,n.p])));
  for(let b=0;b<4;b++){
   assert.deepEqual(positions(p,'snare',b),groove==='switch'&&b>=2?[8]:Array.from(styles[style][3],x=>parseInt(x,16)));
   assert.equal(positions(p,'kick',b)[0],0);
   if(groove==='steady')assert.deepEqual(positions(p,'kick',b),[0,10]);
   if(groove==='four')assert.deepEqual(positions(p,'kick',b),[0,4,8,12])
  }
  for(const section of ['drop','variation','verse','chorus','fill','route'])for(const energy of [0,75,100]){
   const p=generate({style,groove,section,bars:8,variant,energy,ghost:100,human:100,swing:100});
   const ends={};
   for(const n of p.notes){
    const key=n.p===46?42:n.p;
    assert(n.s>=(ends[key]||0)-1e-8&&n.d>=.001&&n.s+n.d<=128);
    ends[key]=n.s+n.d
   }
   cases++
  }
 }
 assert.equal(variants.size,4,groove)
}
assert.equal(patterns.size,297);
assert.equal(Object.keys(styles).length,36);
assert.equal(window.VigilioDrumPatterns.dnbStyles.length,20);
for(const group of Object.values(grooves))assert(Object.keys(group).length>=8);
for(const [ornament,count] of [['flam',1],['drag',2],['ruff',3]]){
 const p=generate({bars:1,ghost:0,ornament,ghostKick:66,offsets:{hat:10},human:0,accent:'downbeat'});
 assert.equal(positions(p,'ghost').length,count*2);
 assert(p.notes.some(n=>n.lane==='ghostKick'&&n.p===36&&n.v<65));
 assert.equal(p.notes.find(n=>n.lane==='hat').s,.1);
 assert.equal(p.notes.find(n=>n.lane==='kick').s,0)
}
const trip=phrase('half','triplet',{swing:100,human:100,energy:100});
for(let b=0;b<4;b++){
 const hi=trip.notes.filter(n=>n.lane==='hat'&&n.bar===b);
 assert.equal(hi.length,12);
 hi.forEach((n,i)=>assert(Math.abs(n.s-(16*b+4*i/3))<1e-8))
}
const switchRoute=phrase('neuro','switch',{section:'route',bars:8});
for(const b of [4,5,6,7])assert.deepEqual(positions(switchRoute,'snare',b),b<6?[4,12]:[8]);
console.log(cases,'parameter combinations checked');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await openStudio(browser,1440,900,false);
  const click=async sel=>{await page.locator(sel).first().evaluate(el=>el.click());await settle(page)};
  const state=()=>page.evaluate(()=>VigilioDAW.getProject());
  const open=async()=>{await click('[data-nb=drum]');await page.click('#nbPatterns')};
  const closed=async()=>{await settle(page);assert.equal(await page.evaluate(()=>nb.open?dpStatus.textContent:'closed'),'closed')};
  await page.evaluate(()=>VigilioDAW.loadTemplate('empty_master'));await settle(page);
  await click('#vdAddDrumBtn');const before=await state();
  const bank=await page.evaluate(()=>{
   const search=query=>VigilioNativeBank.search({family:'drum',query});
   return {aliases:['half time','halftime','half-time'].map(q=>search(q).map(e=>e.bpm)),
    styles:[...new Set(search('drum & bass').map(e=>e.style))],neuro:search('neurofunk').length,
    oldHalf:VigilioNativeBank.search({family:'drum',genre:'Halftime'}).length}
  });
  assert.deepEqual(bank.aliases,Array.from({length:3},()=>Array(7).fill(174)));
  assert.equal(bank.neuro,10);
  assert.equal(bank.oldHalf,7);
  assert.equal(bank.styles.length,9);
  const measured=await page.evaluate(async()=>{
   const results=[];
   for(const kit of VigilioDrumPatterns.kits)for(const groove of ['base',...Object.keys(VigilioDrumPatterns.grooves[kit.style]||{})]){
    const {notes}=VigilioDrumPatterns.generate({style:kit.style,groove,bars:4,energy:95,ghost:80,ending:'toms'});
    const buf=await VigilioNativeBank.render(kit,{notes,bpm:kit.bpm});
    let peak=0,energy=0;
    for(let ch=0;ch<2;ch++)for(const v of buf.getChannelData(ch)){peak=Math.max(peak,Math.abs(v));energy+=v*v}
    results.push([kit.style+' '+groove,peak,Math.sqrt(energy/(buf.length*2))])
   }
   return results
  });
  assert.equal(measured.length,117);
  for(const [id,peak,rms] of measured)assert(peak>0&&peak<1&&rms>.0001,id+' peak '+peak);
  console.log(measured.length,'stereo renders · max peak',Math.max(...measured.map(row=>row[1])));
  await open();
  assert.equal(await page.locator('#dpkit option').count(),76);
  await page.selectOption('#dpstyle','half');
  await page.click('[data-groove=triplet]');
  assert.equal(await page.locator('#dpGrid .dp-line:nth-child(4) b').count(),12);
  await page.selectOption('#dpbars','1');
  await page.selectOption('#dpstyle','neuro');
  await page.click('[data-groove=switch]');
  assert.equal(await page.inputValue('#dpbars'),'4');
  await page.click('#dpBarsNav button:nth-child(3)');
  assert.equal(await page.locator('#dpGrid .dp-line:nth-child(2) b').count(),1);
  await page.click('[data-groove=base]');
  await page.selectOption('#dpstyle','neuro');
  assert.match(await page.textContent('#dpGuide'),/Kick corto/);
  await page.click('#dpGrid .dp-line:first-child i:first-of-type');
  await page.click('#nbKits');await page.click('#nbUseKit');
  assert.equal(await page.inputValue('#dpkit'),'drum.design.dnb');
  assert.equal(await page.inputValue('#dpstyle'),'neuro');
  await page.selectOption('#dpkit','');
  assert.equal(await page.locator('#dpGrid .dp-line:first-child i:first-of-type b').count(),0);
  await page.click('[data-take="2"]');
  await page.click('#dpTempo');
  await page.click('#dpPlay');
  await page.waitForSelector('#dpGrid .lit');
  assert.match(await page.textContent('#dpStatus'),/174 BPM/);
  await page.click('#dpPlay');
  assert.deepEqual((await state()).drumRacks,before.drumRacks);
  for(const [width,height] of [[1440,900],[390,844],[844,390]]){
   await page.setViewportSize({width,height});await settle(page);
   if(process.env.DP_CAPTURE)await page.locator('#nb').screenshot({path:process.env.TEMP+'/dp'+width+'.png'});
   assert(await page.evaluate(()=>[nb,dp,dp.firstElementChild].every(x=>x.scrollWidth<=x.clientWidth+1)))
  }
  await page.setViewportSize({width:1440,height:900});
  await page.click('#dpAdd');await closed();
  const added=await state();
  assert.deepEqual(added.drumRacks,before.drumRacks);
  assert.equal(added.clips.length,1);
  const clip=added.clips[0],expected=generate({style:'neuro',variant:2});
  assert.equal(clip.len,4);assert.equal(clip.notes.length,expected.notes.length);
  for(const {s,p,d,v} of expected.notes)assert(clip.notes.some(n=>n.p===p&&n.s===s&&n.d===d&&n.v===v));
  await open();
  await page.selectOption('#dpsection','route');await page.selectOption('#dpkit','drum.design.neuro');
  await page.click('#dpAdd');await closed();
  const route=await state();
  assert.equal(route.clips.length,6);
  assert.deepEqual(route.clips.map(c=>c.start),[0,4,6,7,8,10]);
  assert.notDeepEqual(route.drumRacks,before.drumRacks);
  await page.evaluate(()=>VigilioDAW.undo());await settle(page);
  assert.deepEqual((await state()).drumRacks,before.drumRacks);
  assert.deepEqual((await state()).clips,added.clips);
  await open();
  const drag=async(x,y)=>{
   const btn=await page.locator('#dpDrag').boundingBox();
   await page.mouse.move(btn.x+15,btn.y+10);await page.mouse.down();
   await page.mouse.move(x,y,{steps:8});await page.mouse.up();await settle(page)
  };
  const rect=await page.locator('#vdArrStage').boundingBox();
  const zoom=before.zoom||72;
  await drag(rect.x+zoom/2,rect.y+49);
  assert.match(await page.textContent('#dpStatus'),/ocupados/);
  await drag(rect.x+zoom*5.5,rect.y+49);await closed();
  assert.equal((await state()).clips.at(-1).start,5);
  await page.evaluate(()=>VigilioDAW.undo());await settle(page);
  await page.click('[data-nb=drum]');
  await page.selectOption('#nbGenre','all-dnb');
  assert.equal(await page.locator('#nbList button').count(),49);
  await page.fill('#nbSearch','half time');
  assert.equal(await page.locator('#nbList button').count(),7);
  await page.click('#nbPatterns');
  await page.click('[data-groove=triplet]');
  await page.selectOption('#dpfill','0');
  await drag(rect.x+zoom*5.5,rect.y+49);await closed();
  const tripletClip=(await state()).clips.at(-1);
  const hats=tripletClip.notes.filter(n=>n.p===42);
  assert.equal(hats.length,48);
  hats.forEach((n,i)=>assert(Math.abs(n.s-4*i/3)<1e-8));
  assert.equal(tripletClip.notes.filter(n=>n.p===38&&n.v>65).length,4);
  await page.evaluate(()=>{
   const clip=VigilioDAW.getProject().clips[0];
   clip.notes=[];VigilioDAW.openClipInDetailView(clip)
  });
  await settle(page);
  await page.click('#vdPrPatterns');
  const grid=await page.locator('#vdRollCanvas').boundingBox();
  const scroll=await page.locator('#vdPrScroll').boundingBox();
  const dropRoll=()=>drag(Math.max(grid.x,scroll.x)+55,Math.max(grid.y,scroll.y)+56);
  await page.selectOption('#dpbars','1');
  await page.click('#dpGrid .dp-line:first-child i:first-of-type');
  await dropRoll();await closed();
  const roll=await state();
  assert(roll.clips[0].notes.length>0);
  assert(!roll.clips[0].notes.some(n=>n.s===0&&n.p===36));
  await page.click('#vdPrPatterns');await dropRoll();
  assert.match(await page.textContent('#dpStatus'),/Hay notas/);
  assert.deepEqual((await state()).clips,roll.clips);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{
   const p=VigilioDAW.getProject();p.tsNum=3;
  });
  await open();await page.click('#dpAdd');
  assert.match(await page.textContent('#dpStatus'),/4\/4/);
  assert.deepEqual((await state()).clips,roll.clips);
  await page.keyboard.press('Escape');
  const protectedPads=await page.evaluate(()=>{
   const p=VigilioDAW.getProject();p.tsNum=4;
   const rack=Object.values(p.drumRacks)[0];
   rack[0].wavAssetId='test-missing-user-sample';
   rack[1].layers=[{wavAssetId:'test-missing-layer',minVel:0,maxVel:127}];
   return rack.slice(0,2)
  });
  await open();await page.selectOption('#dpkit','drum.design.liquid');await page.click('#dpAdd');await closed();
  assert.deepEqual(Object.values((await state()).drumRacks)[0].slice(0,2),protectedPads);
  assert.deepEqual(errors,[]);
  console.log('PASS: preview, MIDI parity, viewport, route, undo and drag')
 }finally{await browser.close()}
})().catch(err=>{console.error(err,errors);process.exitCode=1});
