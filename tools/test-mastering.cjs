// Non-musical measurement fixtures run in an isolated Chromium instance.
const {openStudio,chromium,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {spawnSync}=require('node:child_process');
function ffmpeg(args,pcm){
 const r=spawnSync('ffmpeg',['-hide_banner','-nostdin',...args],{input:pcm,maxBuffer:32*1024*1024});
 if(r.error)throw r.error;
 assert.equal(r.status,0,r.stderr.toString().slice(-500));
 return r;
}
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 try{
 const page=await openStudio(browser,1366,768,false);
 const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 await page.route('http://127.0.0.1/',r=>r.fulfill({contentType:'text/html;charset=utf-8',body:html.replace('window.VigilioDAW={','window.testMaster={measureOfflineExport,processExportPcm,renderMasterAudioBuffer,openMasteringLab,encodeExportWav};window.VigilioDAW={')}));
 await page.reload();
 await page.waitForFunction(()=>window.testMaster&&window.__vdIdbRestored);
 await page.waitForTimeout(450);await page.locator('dialog[open]').evaluateAll(ds=>ds.forEach(d=>d.close()));
 const stats=await page.evaluate(async()=>{
  const T=VigilioMasterBands,analyze=window.__vdAnalyzePcm,results=[];
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  const diff=(a,b,k=0,g=1)=>{let worst=0;for(let i=0;i<a.length;i++)worst=Math.max(worst,Math.abs(a[i]-b[i+k]*g));return worst};
  for(const sr of [44100,48000,96000]){
   const n=sr/2;
   const source=[Float32Array.from({length:n},(_,i)=>i===400?1.8:.11*Math.sin(i*.16)),Float32Array.from({length:n},(_,i)=>i>300&&i<n*.7?1.1*Math.sin(i*Math.PI/2+.785398):0)];
   const bands=T.defaults();bands.on=true;bands.stereo='ms';
   const flat=T.process(source,sr,bands);
   check(source.every((ch,i)=>diff(ch,flat[i])<1e-6),'Unity null');
   bands.phase='lr4';
   const impulse=new Float32Array(n);impulse[0]=1;
   const ir=T.process([impulse,impulse],sr,bands);
   check(Math.abs(ir[0].reduce((sum,v)=>sum+v*v,0)-1)<.00001,'Crossover energy');
   bands.lanes[0].curve[5]=-18;bands.lanes[1].drive=8;bands.lanes[7].drive=4;bands.os=4;
   for(const limMode of ['truePeak','punch','transparent','aggressive','softClip','lowLatency','adaptive']){
    const settings={enabled:true,limit:-1,ceilDb:-1,limMode,inspect:true,measureInput:true,masterBands:limMode==='punch'?bands:null};
    const limiter=new __vdMasterLimiterCore(sr,settings);
    const render=testMaster.processExportPcm(source,sr,settings,analyze);
    check(render.finalRep.truePeakDb<=-1.119&&render.finalRep.clippedSamples===0,'Ceiling '+limMode);
    if(limMode==='adaptive'){
     const signal=Float32Array.from({length:4096},(_,i)=>Math.min(1,i/256,(4095-i)/256)*Math.cos((i-.125)*Math.PI/2));
     const four=__vdMeasureTruePeak(signal),eight=__vdMeasureTruePeak(signal,signal,null,null,true);
     check(eight>four+.01&&Math.abs(eight-1)<.001,'8x intersample peak');
     check(__vdMeasureTruePeak(...render.chans,null,null,true)<=10**(-1.119/20),'8x delivery ceiling');
     const below=signal.map(x=>x*.2);
     const pass=testMaster.processExportPcm([below,below],sr,settings,analyze);
     check(diff(pass.chans[0],below)===0,'below threshold null');
     const recovery=length=>{
      const core=new __vdMasterLimiterCore(sr,settings);
      for(let i=0;i<length;i++)core.push(2,-2);
      for(let i=0;i<core.latency+sr*.03;i++)core.push(0,0);
      return core.gain;
     };
     check(recovery(1)>recovery(sr/3),'program dependent recovery');
    }
    const lag=limiter.latency+(settings.masterBands?new T(sr,bands).latency:0);
    const ctx=new OfflineAudioContext(2,n+lag+128,sr);await __vdRegisterMasterProbe(ctx);
    const w=new AudioWorkletNode(ctx,'vigilio-master',{outputChannelCount:[2],processorOptions:settings});
    const src=ctx.createBufferSource();src.buffer=ctx.createBuffer(2,n,sr);
    source.forEach((ch,i)=>src.buffer.copyToChannel(ch,i));src.connect(w).connect(ctx.destination);src.start();
    const buf=await ctx.startRendering(),safety=10**(-render.safetyGrDb/20);
    const error=Math.max(...render.chans.map((x,i)=>diff(x,buf.getChannelData(i),lag,safety)));
    check(error<.000002,'Live vs export '+[limMode,sr,error,lag]);
    results.push({limMode,sr,lag,error});
   }
  }
  function fold(os){
   const p=T.defaults();p.on=true;p.os=os;p.lanes[3].drive=18;
   const x=Float32Array.from({length:4800},(_,i)=>.6*Math.sin(i*2*Math.PI*9000/48000));
   const y=T.process([x],48000,p)[0];let s=0,c=0;
   for(let i=480;i<4320;i++){const phase=i*2*Math.PI*21000/48000;s+=y[i]*Math.sin(phase);c+=y[i]*Math.cos(phase)}
   return Math.hypot(s,c);
  }
  const aliasDeltaDb=20*Math.log10(fold(4)/fold(1));
  check(aliasDeltaDb<-10,'Foldback '+aliasDeltaDb);
  const sr=48000,n=sr*7,buf=new AudioBuffer({length:n,sampleRate:sr,numberOfChannels:2});
  for(let ch=0;ch<2;ch++){
   const x=buf.getChannelData(ch);for(let i=0;i<n;i++)x[i]=(i>sr*2&&i<sr*3)?0:Math.sin(i*2*Math.PI*997/sr+ch*.3)*(i<sr*4?.18:1.25);
  }
  const probe={},left=buf.getChannelData(0).slice(0,sr+100);
  analyze([left,left.map(v=>-v)],sr,probe);
  check(probe.hops.length===11&&Math.abs(probe.correlation+1)<1e-8,'Partial tail and polarity');
  const opts={limit:-1,ceilDb:-1,limMode:'transparent',inspect:true,measureInput:true,masterBands:{on:true}};
  const a=await testMaster.measureOfflineExport(buf,sr,opts);
  const b=await testMaster.measureOfflineExport(buf,sr,opts);
  check(a.history.hops.length===70&&a.history.reduction.length===70,'History');
  check(VigilioMastering.statistics(a.history,{...a.finalRep,sr}).alerts.some(e=>e[1].includes('Silencio interior')),'Silence');
  check(a.chans.every((x,i)=>diff(x,b.chans[i])===0),'Repeatability');
  const samples=new Float32Array(n*2);for(let i=0;i<n;i++){samples[i*2]=a.chans[0][i];samples[i*2+1]=a.chans[1][i]}
  const bytes=new Uint8Array(samples.buffer);let raw='';
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return {aliasDeltaDb,tests:results.length,worst:Math.max(...results.map(x=>x.error)),report:a.finalRep,pcm:btoa(raw)};
 });
 const pcm=Buffer.from(stats.pcm,'base64');delete stats.pcm;console.log(stats);
 if(process.argv.includes('--ffmpeg')){
  const input=['-f','f32le','-ar','48000','-ac','2','-i','pipe:0'];
  for(const codec of ['pcm','aac','mp3']){
   const enc=codec==='pcm'?pcm:ffmpeg([...input,'-c:a',codec==='aac'?'aac':'libmp3lame','-b:a','192k','-f',codec==='aac'?'adts':'mp3','pipe:1'],pcm).stdout;
   const decoded=codec==='pcm'?pcm:ffmpeg(['-i','pipe:0','-f','f32le','pipe:1'],enc).stdout;
   const log=ffmpeg([...input,'-af','ebur128=peak=true','-f','null','-'],decoded).stderr.toString().split('Summary:').pop();
   const i=Number(log.match(/I:\s*([-\d.]+) LUFS/)?.[1]),tp=Number(log.match(/Peak:\s*([-\d.]+) dBFS/)?.[1]);
   console.log(codec,{i,tp});assert.ok(Number.isFinite(i+tp));
   const measured=codec==='pcm'?stats.report:await page.evaluate(data=>{
    const x=new Float32Array(Uint8Array.from(atob(data),s=>s.charCodeAt(0)).buffer);
    const l=new Float32Array(x.length/2),r=new Float32Array(l.length);
    for(let j=0;j<l.length;j++){l[j]=x[j*2];r[j]=x[j*2+1]}
    return window.__vdAnalyzePcm([l,r],48000);
   },decoded.toString('base64'));
   assert.ok(Math.abs(i-measured.lufsI)<.2,codec+' loudness '+measured.lufsI);
   assert.ok(Math.abs(tp-measured.truePeakDb)<.25,codec+' peak '+measured.truePeakDb);
  }
 }
 await page.evaluate(()=>document.getElementById('s3uMasterLab').click());
 const lab=page.locator('#vMasterLab');
 const button=name=>lab.getByRole('button',{name,exact:true});
 await button('Limitador').click();
 await lab.getByLabel('Perfil').selectOption('punch');
 await button('Multibanda').click();
 await lab.getByLabel('Activar',{exact:true}).check();
 await button('Comprimir ↓').click();
 await lab.getByLabel('Canales').selectOption('ms');
 await lab.getByLabel('Saturación').selectOption('4');
 await lab.getByLabel('Drive dB').fill('5');await page.keyboard.press('Tab');
 await button('Aplicar al máster').filter({visible:true}).click();
 assert.equal(await page.evaluate(()=>VigilioDAW.getProject().master.masterBands.lanes[0].drive),5);
 await page.evaluate(()=>{const p=VigilioDAW.getProject();p.loopStart=0;p.loopEnd=4;});
 await lab.getByLabel('Rango').selectOption('loop');
 await button('Analizar sin guardar').click();
 await lab.getByRole('status').first().filter({hasText:'Prueba terminada'}).waitFor({timeout:18000}).catch(async e=>{throw Error(e.message+' '+await lab.innerText())});
 await button('Informe').click();
 const history=lab.locator('canvas[role=slider]');
 await history.press('Home');assert.equal(await history.getAttribute('aria-valuenow'),'0');
 await history.press('ArrowRight');assert.ok(+(await history.getAttribute('aria-valuenow'))>0);
 const frequency=lab.getByLabel('Banda del espectro del máster');
 await frequency.press('Home');assert.match(await lab.locator('.hw-bin').innerText(),/^B1 \//);
 await frequency.press('End');assert.match(await lab.locator('.hw-bin').innerText(),/^B60 \//);
 await lab.locator('.hw-spectrum canvas').click({position:{x:8,y:16}});
 assert(+await frequency.inputValue()<5);
 const current=await frequency.inputValue();
 await history.press('ArrowRight');assert.equal(await frequency.inputValue(),current);
 assert.equal(await frequency.getAttribute('aria-valuetext'),await lab.locator('.hw-bin').innerText());
 if(process.env.MASTER_SHOT)await page.screenshot({path:process.env.MASTER_SHOT});
 await button('Limitador').click();
 await lab.getByLabel('Techo dBTP').fill('-1.7');
 await page.keyboard.press('Tab');
 assert.ok(await button('Exportar prueba WAV').isDisabled());
 assert.match(await lab.locator('.ceilingMap').innerText(),/-1.70 dBTP/);
 await button('Descartar cambios').filter({visible:true}).click();
 assert.ok(await button('Exportar prueba WAV').isEnabled());
 const download=page.waitForEvent('download');
 await button('Exportar prueba WAV').click();
 const file=await download;
 const wav=fs.readFileSync(await file.path());
 assert.equal(wav.toString('ascii',0,4),'RIFF');
 await lab.getByLabel('Archivo',{exact:true}).selectOption('mp3');
 const mp3=page.waitForEvent('download',{timeout:12000});
 await button('Exportar prueba MP3').click();
 assert.match((await mp3).suggestedFilename(),/\.mp3$/);
 const json=page.waitForEvent('download',{timeout:5000});
 await button('Informe JSON').click();
 const delivery=JSON.parse(fs.readFileSync(await (await json).path(),'utf8'));
 assert.equal(delivery.delivery.format,'mp3');
 assert.ok(Number.isFinite(delivery.delivery.encoded.truePeakDb));
 await lab.getByLabel('Archivo',{exact:true}).selectOption('wav');
 await button('Códec').click();
 await lab.locator('input[type=file]').setInputFiles({name:'master.wav',mimeType:'audio/wav',buffer:wav});
 await lab.getByText(/master.wav ·/).waitFor();
 console.log('Mastering Lab',await lab.getByText(/master.wav ·/).innerText());
 await lab.getByLabel('Rango').selectOption('all');
 await button('Informe').click();
 assert(await frequency.isHidden());
 assert.equal(await lab.locator('.hw-bin').textContent(),'');
 assert.ok(await button('Exportar prueba WAV').isDisabled());
 await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
