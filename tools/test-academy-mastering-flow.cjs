const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,1440,900,false);
 await p.click('#vdAcademy');await p.click('#mastering');await p.waitForSelector('#ma-own',{state:'attached'});
 const data=await p.locator('#vdLearn').evaluate(async host=>{
  const r=host.shadowRoot,q=k=>r.getElementById('ma-'+k),go=i=>{r.getElementById('lesson').value=i-1;r.getElementById('lesson').onchange()};
  const before=JSON.stringify(VigilioDAW.getProject());
  const run=async k=>{await q(k).onclick();if(!/▶|✓/.test(q('msg').textContent))throw Error(k+' '+q('msg').textContent);q('stop').click()};
  if(window.vdSoundContext()||q('msg').textContent)throw Error('Activation');
  go(16);await run('a');const original=q('stats').textContent;await run('b');
  const limited=q('stats').textContent;
  q('share').checked=true;
  if(!window.vdSoundContext()?.academyMastering)throw Error('Opt-in');
  go(6);q('guide').click();
  if(window.vdSoundContext())throw Error('Sharing carried over');
  q('bypass').click();await run('delta');
  if(!q('stats').textContent.match(/Pico -[9\d]\d\d?\.\d dBFS/))throw Error('Bypass '+q('stats').textContent);
  go(12);q('guide').click();
  const rawURL=URL.createObjectURL;let blob;
  URL.createObjectURL=b=>{if(b.type==='audio/wav')blob=b;return rawURL.call(URL,b)};
  const list=[];
  for(let i=0;i<3;i++){
   q('rate').value=i;q('bits').value=i;await run('export');q('save').click();
   const h=new DataView(await blob.slice(0,44).arrayBuffer());
   list.push([h.getUint32(24,true),h.getUint16(34,true),h.getUint16(20,true),blob.size])
  }
  URL.createObjectURL=rawURL;
  const rate=48000,L=Float32Array.from({length:rate*4},(_,i)=>.125*Math.sin(i*2*Math.PI*1000/rate));
  const wav=vdAcademyTools.masterWav([L,L],rate,24,{dither:false});
  const transfer=new DataTransfer();transfer.items.add(new File([wav],'test.wav',{type:'audio/wav'}));
  for(const k of ['file','refFile']){q(k).files=transfer.files;await q(k).onchange()}
  await run('pre');
  const tone=q('stats').textContent;
  q('project').click();await new Promise(ok=>setTimeout(ok,30));
  if(JSON.stringify(VigilioDAW.getProject())!==before)throw Error('Project mutation');
  return {list,tone,original,limited}
 });
 console.log(data);assert.deepEqual(errors,[]);
 assert.deepEqual(data.list,[[48000,24,1,1152044],[44100,16,1,705644],[96000,32,3,3072044]]);
 assert.match(data.original,/1\.3 dBTP/);assert.match(data.limited,/-1\.1 dBTP/);
 assert.match(data.tone,/-18\.1 dBFS/);assert.match(data.tone,/RMS -21\.1/);
 if(process.env.VD_FFMPEG){
  const a=Float32Array.from({length:48000*8},(_,i)=>.125*Math.sin(Math.floor(i/2)*2*Math.PI*1000/48000));
  const res=spawnSync('ffmpeg',['-hide_banner','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-af','ebur128=peak=true','-f','null','-'],{input:Buffer.from(a.buffer)});
  const out=res.stderr.toString().split('Summary:').pop();console.log(out);
  assert.ok(Math.abs(+out.match(/I:\s*(-?[\d.]+)/)[1]-Number(data.tone.match(/· I (-?[\d.]+)/)[1]))<=.2)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})