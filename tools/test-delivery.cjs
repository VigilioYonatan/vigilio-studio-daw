const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,1366,768,false);
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))});
  const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8').replace('window.VigilioDAW={','window.delivery={openExportDialog,readExportModalCfg,downloadRenderedMaster,encodeExportWav};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html}));
  await p.reload();await p.waitForFunction(()=>window.delivery&&window.__vdIdbRestored);
  await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());delivery.openExportDialog()});
  await p.locator('#vdExpFormat').selectOption('mp3');
  assert.equal((await p.evaluate(()=>delivery.readExportModalCfg())).bits,16);
  await p.locator('#vdExpMode').selectOption('stems');
  assert.equal((await p.evaluate(()=>delivery.readExportModalCfg())).format,'wav');
  assert.ok(await p.locator('#vdExpFormat').isDisabled());
  await p.locator('#vdExpMode').selectOption('master');
  await p.locator('#vdExpFormat').selectOption('flac');
  await p.locator('#vdExpBits').selectOption('32');
  await p.locator('#vdExpDownloadBtn').click();
  assert.match(await p.locator('#vdExpStatus').innerText(),/FLAC/);
  await p.locator('#vdExpCloseBtn').click();
  for(const [format,bits,sr] of [['flac',24,48000],['flac',16,96000],['mp3',16,44100],['mp3',16,48000]]){
   const download=p.waitForEvent('download',{timeout:25000});download.catch(()=>{});
   const report=await p.evaluate(async({format,bits,sr})=>{
    const l=Float32Array.from({length:sr+137},(_,i)=>.55*Math.sin(i*440*2*Math.PI/sr));
    const chans=[l,l.map(x=>-x*.5)];
    const report={targetLabel:'Test',mode:'master',truePeakDb:-5,lufsI:-10,renderSeed:17,ceilDb:-1};
    const out=await delivery.downloadRenderedMaster({chans,report},bits,sr,{format,dither:false,projectName:'test'});
    if(!out.encoded||l[1]===0)throw Error('Missing measurement or mutated source');
    return out.encoded;
   },{format,bits,sr});
   const file=await download;
   assert.ok(file.suggestedFilename().endsWith('.'+format));
   const bytes=fs.readFileSync(await file.path());
   assert.ok(Number.isFinite(report.lufsI)&&Math.abs(report.truePeakDb+5)<1.6);
   console.log(format,bits,sr,bytes.length,report.frames,report.truePeakDb);
   if(format==='flac'){
    assert.equal(bytes.toString('ascii',0,4),'fLaC');
    assert.equal(report.frames,sr+137);
    const pcm=require('node:child_process').execFileSync('ffmpeg',['-loglevel','error','-i','pipe:0','-f','s32le','pipe:1'],{input:bytes,maxBuffer:2000000});
    assert.equal(pcm.length,(sr+137)*8);
    const scale=2**(bits-1);
    for(let i=0;i<sr+137;i++)for(let c=0;c<2;c++){
     const value=Math.fround(.55*Math.sin(i*440*2*Math.PI/sr))*(c?-.5:1);
     assert.ok(pcm.readInt32LE(i*8+c*4)===Math.round(value*(scale-1))*2**(32-bits));
    }
   }
  }
  const cancel=await p.evaluate(async()=>{
   const c=new AbortController(),x=new Float32Array(96000);
   const result=delivery.downloadRenderedMaster({chans:[x,x],report:{truePeakDb:-90}},16,48000,{signal:c.signal,format:'flac',onStage:stage=>{if(stage==='encode')c.abort()}});
   try{await result;return false}catch(e){return e.name==='AbortError'}
  });
  assert.ok(cancel);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
