const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,390,844);
 await p.click('#vdAcademy');await p.click('#sound');await p.waitForSelector('#sd-go',{state:'attached'});
 const issues=await p.locator('#sd-panel').evaluate(async el=>{
  const r=el.getRootNode(),q=k=>r.getElementById('sd-'+k),out=[];
  const initial=JSON.stringify(VigilioDAW.getProject()),tool=vdAcademyTools,render=tool.soundRender;
  let last=null;
  tool.soundRender=async(...args)=>last=await render(...args);
  const select=i=>{
   const s=i>100?q('style'):r.getElementById('lesson');s.value=i>100?i-100:i-1;s.onchange()
  };
  async function go(){
   last=null;q('go').click();
   for(let t=0;t<250&&q('msg').textContent.startsWith('Preparando');t++)await new Promise(r=>setTimeout(r,10));
   if(!last||!q('meter').textContent.includes('RMS'))throw Error(q('style').options[0].text+' '+q('msg').textContent);
   q('stop').click();return last.getChannelData(0)
  }
  for(let i=1;i<=120;i++){
   select(i);q('init').click();q('start').click();q('mode').value=0;
   q('panel').querySelectorAll('details:not(#sd-video)').forEach(d=>d.open=true);
   if(q('panel').scrollWidth>q('panel').clientWidth+1)out.push([i,'width']);
   const a=await go();
   for(const b of r.querySelectorAll('#sd-controls button'))if(b.textContent==='Guía')b.click();
   const c=await go();
   if(!q('progress').textContent.includes('✓ Construir'))out.push([i,'step']);
   if(!c.every(Number.isFinite)||!c.some(x=>Math.abs(x)>1e-7)||a.every((x,j)=>Math.abs(x-c[j])<1e-6))out.push([i,'audio']);
   q('undo').click();q('redo').click();q('self').click();
   const slider=q('controls').querySelector('input');slider.value=slider.value===slider.min?slider.max:slider.min;slider.onchange();
   await go();if(!q('progress').textContent.includes('✓ Variar'))out.push([i,'variation']);
  }
  tool.soundRender=render;
  if(JSON.stringify(VigilioDAW.getProject())!==initial)out.push('project modified');
  for(const width of [0,1,2,3,4,5,6,7,8]){
   select(46);q('start').click();q('mode').value=width;await q('go').onclick();
   if(!q('meter').textContent.includes('RMS'))out.push(['mode',width,q('msg').textContent]);q('stop').click()
  }
  select(46);q('start').click();
  await q('before').onclick();await q('go').onclick();
  if(q('go').textContent!=='■ Parar')out.push('base to C');
  q('stop').click();q('save').click();q('init').click();q('load').click();
  await q('devices').onclick();
  if(!q('inspect').textContent||JSON.stringify(VigilioDAW.getProject())!==initial)out.push('inspector');
  await q('x').onclick();
  if(q('choices').childElementCount!==4)out.push('ear');
  for(const b of q('choices').children)b.click();
  if(!q('progress').textContent.includes('✓ Oído'))out.push('ear progress');
  q('stop').click();
  if(window.vdSoundContext())out.push('private');
  q('share').checked=true;
  if(window.vdSoundContext()?.academySound.id!==46)out.push('context');
  q('auto').checked=true;q('insert').click();
  const project=VigilioDAW.getProject(),track=project.tracks.at(-1);
  if(!track.automation['serum:Apos']||project.serumStates[track.id].patch.Auni!==1)out.push('insert');
  select(75);await q('sampler').onclick();
  if(project.tracks.at(-1).pluginParams?.zones?.length!==9)out.push(['zones',q('msg').textContent]);
  return out
 });
 console.log(issues,errors);assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);
 await p.locator('#sd-panel').evaluate(async panel=>{
  const r=panel.getRootNode(),q=k=>r.getElementById('sd-'+k),create=URL.createObjectURL;
  let blob;
  URL.createObjectURL=b=>{blob=b;return create(b)};
  HTMLAnchorElement.prototype.click=function(){};
  for(const i of [98,99,100]){
   const s=r.getElementById('lesson');s.value=i-1;s.onchange();
   blob=null;await q('parts').querySelector('button').onclick();
   if(!blob||blob.size<1000||await blob.slice(0,2).text()!=='PK')throw Error(q('msg').textContent||'bad package');
  }
 });
  assert.deepEqual(errors,[]);
 console.log('120 workshops, 9 monitors, insert, 9 zones, three project exports OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})