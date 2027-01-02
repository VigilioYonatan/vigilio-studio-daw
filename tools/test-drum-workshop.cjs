const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium,openStudio,errors,settle}=require('./studio-test-page.cjs');
global.window={};require('../vigilio-drum-patterns.js');
const dp=window.VigilioDrumPatterns;
for(const style in dp.styles)for(const breakType in dp.breaks)for(const bars of [1,2,4,8,16,32]){
 const opts={style,breakType,bars,section:bars>4?'route':'second',ornament:'ruff',swing:85,ghostKick:100,ghost:85,human:100};
 const p=dp.generate(opts),ends=new Map();
 for(const n of p.notes){
  const key=n.p===46?42:n.p;
  assert(n.s>=(ends.get(key)||0)-1e-8&&n.s+n.d<=bars*16&&n.d>=.001&&n.v>0&&n.v<=127);
  ends.set(key,n.s+n.d)
 }
 if(bars===32)assert.deepEqual([...new Set(p.parts)],['intro','verse','build','cut','drop','variation','break','bridge','second','outro'])
}
const map=dp.extractGroove([{s:2.2,v:86},{s:18.1,v:105}]);
assert(Math.abs(map[2].shift-.15)<1e-6);
assert(dp.generate({grooveMap:map}).notes.some(n=>Math.abs(n.s-2.15)<1e-6));
(async()=>{
 const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 let p;
 try{
  p=await openStudio(b,1440,920,false);
  const click=async s=>{await p.locator(s).first().evaluate(el=>el.click());await settle(p)};
  const state=()=>p.evaluate(()=>VigilioDAW.getProject());
  const panel=async name=>{await p.click('[data-studio='+name+']');await p.waitForSelector('[data-panel='+name+']:visible')};
  await p.evaluate(()=>{
   const a=VigilioDAW;a.loadTemplate('empty_master');a.addTrack('serum');
   const q=a.getProject(),i=q.tracks.length-1;
   q.tracks[i].name='Test Bass';q.tracks[i].mute=false;q.tracks[i].devices=[];
   q.clips=[{id:'demo-bass',name:'Bass test',track:i,len:4,start:0,kind:'midi',notes:[0,8,16,24,32,40,48,56].map(s=>({p:33,s,d:7,v:100}))}];
   q.bpm=174;q.tempoMap=[]
  });await settle(p);await click('#vdAddDrumBtn');
  const rack=q=>Object.values(q.drumRacks).at(-1);
  const old=await state();
  for(let i=0;i<5;i++)await click('#vdDrumExpand');
  const full=await state();
  assert.equal(rack(full).length,96);assert.equal(new Set(rack(full).map(x=>x.note)).size,96);
  assert.deepEqual(rack(full).slice(0,16),rack(old));
  assert.equal(await p.locator('#vdDrumPads [data-pad]').count(),16);
  assert.equal(await p.inputValue('#vdDrumPage'),'80');
  const slices=await p.evaluate(async()=>{
   const a=VigilioDAW,pcm=new Float32Array(96000);
   for(let i=0;i<pcm.length;i++)pcm[i]=.06*(1+Math.floor(i/12000))*Math.sin(2*Math.PI*440*i/48000);
   const id='break-test',channels=[pcm,pcm.slice()];
   a.getMediaPool().set(id,{id,name:'Test loop.wav',channels,sr:48000,duration:2,peaks:a.computePeaks(channels,256)});
   const rack=Object.values(a.getProject().drumRacks).at(-1).slice(80);
   const pad=rack.find(x=>x.note===31);Object.assign(pad,{wavAssetId:id,level:100,pan:0});
   const result=[];
   for(const art of ['dr:0:16','dr:0:128','dr:0:129']){
    const buf=await VigilioNativeBank.render(VigilioNativeBank.find('drum.stack.neuro'),{bpm:120,notes:[{p:47,s:0,d:2,v:127,art}]},structuredClone(rack));
    let peak=0;for(const x of buf.getChannelData(0))peak=Math.max(peak,Math.abs(x));result.push(peak)
   }
   return result
  });
  assert(slices[1]>slices[0]*7&&Math.abs(slices[2]-slices[1])<.002,JSON.stringify(slices));
  const base=await state();
  await click('[data-nb=drum]');await p.click('#nbPatterns');
  assert(!await p.evaluate(()=>!!window.VigilioDrumWorkshop));
  await panel('plan');await p.click('#dwSong');assert.equal(await p.locator('#dwPlan button').count(),32);
  await p.selectOption('#dwSection','bridge');assert.equal(await p.textContent('#dpPart'),'Bridge');
  await p.selectOption('#dpsection','drop');await p.selectOption('#dpbars','2');
  await p.selectOption('#dpkit','drum.stack.neuro');
  await panel('chop');await p.selectOption('#dwBreak','fracture');await p.click('#dwChop');
  await p.check('#dwLayer');
  assert.equal(await p.locator('#dpGrid .dp-line:last-child b').count(),8);
  await p.selectOption('#dwRepeat','5');await p.check('#dwRev');
  await p.locator('#dwPitch').evaluate(el=>{el.value='3';el.dispatchEvent(new Event('input',{bubbles:true}))});
  await p.check('#dwStutter');
  await p.click('#dwCapture');
  assert.match(await p.textContent('#dwMap'),/Groove aplicado/);
  for(const [width,height] of [[390,844],[1440,920]]){
   await p.setViewportSize({width,height});await settle(p);
   assert(await p.evaluate(()=>[dp,dpLab,dp.firstElementChild].every(el=>el.scrollWidth<=el.clientWidth+1)));
   if(process.env.DP_CAPTURE)await p.locator('#nb').screenshot({path:process.env.TEMP+'/work'+width+'.png'})
  }
  await panel('bus');await p.selectOption('#dwRecipe','carbon');await p.check('#dwroom');await p.check('#dwglue');
  const play=async id=>{
   await p.click('#dw'+id);await p.waitForFunction(()=>dwReadout.textContent||!dpStatus.textContent.includes('Preparando'),null,{timeout:20000});
   const msg=await p.textContent('#dwReadout');console.log(id,msg,await p.textContent('#dpStatus'));
   assert.match(msg,/Pico A/);await p.click('#dpPlay')
  };
  await play('Dry');await play('Wet');await p.check('#dwUseBus');
  await panel('bass');
  await p.selectOption('#dwBass',{label:'Test Bass'});await p.selectOption('#dwDecay','110');
  await p.check('#dwInvert');await play('B');assert.match(await p.textContent('#dwReadout'),/Solape/);
  await p.check('#dwUseBass');await panel('print');
  for(const type of ['Midi','Wav']){
   const download=p.waitForEvent('download',{timeout:12000});await p.click('#dw'+type);
   const data=fs.readFileSync(await (await download).path());
   assert.equal(data.slice(0,4).toString(),type==='Midi'?'MThd':'RIFF');
   if(type==='Wav')assert.equal(data.readUInt32LE(24),48000)
  }
  assert.deepEqual(rack(await state()),rack(base));
  await p.click('#dpAdd');await settle(p);
  assert.equal(await p.evaluate(()=>nb.open?dpStatus.textContent:'ok'),'ok');
  const after=await state(),bass=q=>q.tracks.find(t=>t.name==='Test Bass');
  assert.equal(bass(after).devices.at(-1).params.kickNote,20);
  assert.equal(bass(after).devices.at(-1).params.band,'low');
  assert.equal(rack(after)[80].decay,110);assert.equal(rack(after)[80].fx.invert,true);
  assert.deepEqual(rack(full).slice(0,80),rack(after).slice(0,80));
  assert(after.clips.at(-1).notes.filter(n=>n.art==='dr:3:1').length===5);
  assert(after.clips.at(-1).notes.every(n=>n.p>=20&&n.p<36));
  await p.evaluate(()=>VigilioDAW.undo());await settle(p);
  assert.deepEqual(rack(await state()),rack(base));assert.equal(bass(await state()).devices.length,0);
  await p.evaluate(()=>VigilioDAW.redo());await settle(p);
  assert.deepEqual(rack(await state()),rack(after));
  const report=await p.evaluate(async()=>{
   const o={quiet:true,forceBlobDownload:true,autoDownload:false,useSavePicker:false,incompletePolicy:'abort'};
   const pkg=await VigilioDAW.exportProjectPackage(o);
   await VigilioDAW.loadProjectPackage(new File([pkg.blob],'work.vdawpack'),o);
   const start=performance.now(),buf=await VigilioDAW.renderOffline(48000,2,{premaster:true});
   let peak=0;for(const x of buf.getChannelData(0))peak=Math.max(peak,Math.abs(x));
   return {ms:Math.round(performance.now()-start),peak,cache:VigilioDrumDesigner.bytes()}
  });
  console.log(report);
  assert(report.peak>0&&Number.isFinite(report.peak));assert.equal(rack(await state()).length,96);
  assert((await state()).clips.at(-1).notes.some(n=>n.art==='dr:3:1'));
  await click('[data-nb=drum]');await p.click('#nbPatterns');await panel('plan');await p.click('#dwSong');
  await p.click('#dpAdd');await settle(p);
  assert.equal(await p.evaluate(()=>nb.open?dpStatus.textContent:'ok'),'ok');
  const song=(await state()).clips.slice(-10);
  assert.deepEqual(song.map(x=>x.len),[4,4,3,1,4,4,2,2,4,4]);
  assert(song.every((c,i)=>!i||song[i-1].start+song[i-1].len===c.start));
  assert(song[0].notes.every(n=>n.art==='dr:0:2'));
  assert.equal(song[8].name,'Drop 2');
  assert.deepEqual(errors,[]);console.log('PASS Drum workshop')
 }catch(e){if(p)console.error(await p.evaluate(()=>[document.querySelector('#dpStatus')?.textContent,document.querySelector('#dwReadout')?.textContent]));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e,errors);process.exitCode=1})
