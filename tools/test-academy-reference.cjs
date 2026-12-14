const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1280,800,false);
  await p.click('#vdAcademy');
  await p.click('#routeWorkshops');await p.waitForSelector('#t-go',{state:'attached'});
  const ui=p.locator('#vdLearn'),el=id=>ui.locator('#'+id);
  await el('mixing').click();
  await el('mx-own').waitFor({state:'attached'});
  const result=await el('mx-panel').evaluate(async el=>{
   const q=id=>el.getRootNode().getElementById('mx-'+id);
   const f=q('ref');
   // One second of mono PCM16. Capture the actual reference sent to Web Audio.
   const start=AudioBufferSourceNode.prototype.start;let audio;
   AudioBufferSourceNode.prototype.start=function(...args){audio=this.buffer;return start.apply(this,args)};
   const wav=new ArrayBuffer(44+96000),v=new DataView(wav);const ascii=(i,w)=>{for(let j=0;j<w.length;j++)v.setUint8(i+j,w.charCodeAt(j))};ascii(0,'RIFF');ascii(8,'WAVEfmt ');ascii(36,'data'); for(const [i,n] of [[4,96036],[16,16],[24,48000],[28,96000],[40,96000]])v.setUint32(i,n,true);for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true);for(let i=0;i<48000;i++)v.setInt16(44+i*2,3200*Math.sin(i/48000*2*Math.PI*440),true);
 const dt=new DataTransfer();dt.items.add(new File([wav],'ref.wav',{type:'audio/wav'}));f.files=dt.files;
 await f.onchange();await q('refPlay').onclick();
   AudioBufferSourceNode.prototype.start=start;
   if(!audio)throw Error(q('msg').textContent);
   const left=audio.getChannelData(0),right=audio.getChannelData(1);
   let cycles=0;
   for(let i=1;i<left.length;i++){
    if(left[i-1]<=0&&left[i]>0)cycles++;
    if(!Number.isFinite(left[i])||left[i]!==right[i])throw Error('Mono reference lost on stereo monitor')
   }
   return {cycles,duration:audio.duration,info:q('refInfo').textContent}
  });
  assert.ok(Math.abs(result.duration-1)<.001);
  assert.ok(Math.abs(result.cycles-440)<=1);
  assert.match(result.info,/LUFS-I/);
  await el('lesson').selectOption('1');
  assert.doesNotMatch(await el('mx-refInfo').textContent(),/LUFS-I/);
  // A/B/X gain cues must remain audible, even if the previous exercise used matching.
  for(const [course,ready,ids] of [['mixing','mx-own',[2,46,48,50]],['mastering','ma-own',[2,5,16,36]]]){
   await el(course).evaluate(b=>b.click());
   await el(ready).waitFor({state:'attached'});
   for(const n of ids){
    await el('lesson').selectOption(String(n-1));
    assert.ok(await el('match').isDisabled(),course+n);
    assert.ok(!await el('match').isChecked())
   }
  }
  assert.deepEqual(errors,[]);console.log(result,'8 level exercises OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
