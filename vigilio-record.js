/* Vigilio record v326 */
'use strict';
window.VigilioCapture=(()=>{
 const modules=new WeakMap();
 function register(){
  class Capture extends AudioWorkletProcessor{
   constructor(){
    super();
    this.peaks=new Float32Array(8);
    // Signed min/max pairs at 120 Hz for the input overview. No PCM copies for display.
    this.wave=new Float32Array(8);
    this.bin=Math.max(1,Math.round(sampleRate/120));
    this.count=0;this.frames=0;
    this.port.onmessage=({data:m})=>{
     if(m.close)this.closed=true;
     if(m.start!==undefined){
      this.stereo=m.stereo;this.required=0;this.first=m.start;this.last=m.end;this.map=m.map;this.audio=m.map.map(()=>new Float32Array(8192));
      this.count=0;this.enabled=true;this.began=false;
     }
     if(m.stop&&this.enabled)this.finish();
    };
   }
   finish(error){
    if(!error)this.flush();
    this.enabled=false;this.audio=null;
    this.port.postMessage({done:true,error});
   }
   flush(){
    if(!this.count)return;
    const data=this.audio.map(ch=>ch.slice(0,this.count));
    this.port.postMessage({data},data.map(ch=>ch.buffer));this.count=0;
   }
   process(inputs,outputs){
    if(this.closed)return false;
    const channels=inputs[0],n=outputs[0][0].length;
    for(let i=0;i<Math.min(8,channels.length);i++){
     const x=channels[i];let pk=this.peaks[i];
     for(let j=0;j<n;){
      const at=Math.min(3,Math.floor((this.frames+j)/this.bin)),k=at*2;
      const until=at===3?n:Math.min(n,(at+1)*this.bin-this.frames);
      let lo=0,hi=0;
      for(;j<until;j++){const y=x[j];lo=Math.min(lo,y);hi=Math.max(hi,y)}
      pk=Math.max(pk,hi,-lo);
      this.wave[k]=Math.min(this.wave[k],lo);this.wave[k+1]=Math.max(this.wave[k+1],hi);
     }
     this.peaks[i]=pk;
    }
    this.frames+=n;
    if(this.frames>=this.bin*4){
     this.port.postMessage({peaks:this.peaks,channels:channels.length,wave:this.wave});this.wave.fill(0);
     this.frames=0;this.peaks.fill(0);
    }
    if(this.enabled&&currentFrame+n>this.first){
     if(!channels.length||channels.length<this.required){
      this.finish('Se perdió el canal de entrada.');return true;
     }
     if(!this.began){
      this.required=1+Math.max(...this.map);
      if(this.required>channels.length){
       if(this.map.length===2&&this.map[0]===0&&this.map[1]===1&&channels.length===1&&this.stereo){
        this.map[1]=0;this.required=1;
       }else{this.finish('Faltan canales físicos para la configuración seleccionada.');return true}
      }
      this.began=true;
      this.port.postMessage({began:Math.max(currentFrame,this.first)});
     }
     const to=Math.min(n,this.last-currentFrame);
     for(let j=Math.max(0,this.first-currentFrame);j<to;j++){
      for(let i=0;i<this.map.length;i++)this.audio[i][this.count]=channels[this.map[i]][j];
      if(++this.count===8192)this.flush();
     }
     if(currentFrame+n>=this.last)this.finish();
    }
    return true;
   }
  }
  registerProcessor('vd-input-bank',Capture);
 }
 async function connect(ctx,source,meter=()=>{}){
  if(!modules.has(ctx)){
   const url='data:application/javascript,'+encodeURIComponent('('+register.toString()+')()');
   const p=ctx.audioWorklet.addModule(url);modules.set(ctx,p);p.catch(()=>modules.delete(ctx));
  }
  await modules.get(ctx);
  const node=new AudioWorkletNode(ctx,'vd-input-bank',{numberOfInputs:1,numberOfOutputs:1,
   channelCountMode:'max',channelInterpretation:'discrete',outputChannelCount:[1]});
  // Silent output keeps capture live on engines that prune disconnected inputs.
  source.connect(node);node.connect(ctx.destination);
  let take,closed=false,channels=0;
  async function complete(error){
   const current=take;
   if(!current||current.finishing)return;
   current.finishing=true;
   let results;
   try{
    if(error)await Promise.all(current.lanes.map(r=>r.abort()));
    else results=await Promise.all(current.lanes.map(r=>r.finish()));
   }catch(e){error=e}
   take=null;
   current.done(results,error,current.began);
  }
  node.onprocessorerror=()=>complete(Error('La captura PCM se interrumpió.'));
  node.port.onmessage=({data:m})=>{
   if(m.peaks){channels=m.channels;meter(m.peaks,channels,m.wave);return}
   if(!take)return;
   if(m.done){complete(m.error?Error(m.error):null);return}
   if(m.began!==undefined)take.began=m.began;
   if(m.data)take.lanes.forEach((r,i)=>r.push(m.data[i],m.data[take.split?i:1]));
  };
  return {get channels(){return channels},get busy(){return !!take},
   start({map=[0,1],split=false,stereo=true,first=0,end=Infinity},done){
    if(closed||take)throw Error('Captura ocupada');
    if(!map.length||map.length>8||map.some(i=>!Number.isInteger(i)||i<0||i>7)||!split&&map.length!==2||!(end>first))throw Error('Intervalo o canales inválidos');
    take={done,split,lanes:Array.from({length:split?map.length:1},()=>VigilioStream.recorder())};
    node.port.postMessage({start:first,end,map,stereo});
   },
   stop(){node.port.postMessage({stop:true})},
   close(){if(closed)return;closed=true;node.port.postMessage({close:true});node.port.close();
    try{source.disconnect(node)}catch{}node.disconnect();if(take)void complete(Error('Entrada cerrada'))}
  };
 }
 function probe(sr){
  const signal=new Float32Array(511);
  let seed=987613;
  for(let i=0;i<signal.length;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   signal[i]=((seed>>>31)?1:-1)*.045*Math.sin(Math.PI*i/signal.length);
  }
  return {signal,gap:Math.round(sr*.12)};
 }
 function correlate(input,signal,from,until){
  let best=0,frame=-1,energy=0,power=0;
  for(let j=0;j<signal.length;j++){power+=signal[j]**2;energy+=input[from+j]**2}
  for(let i=from;i<=until&&i+signal.length<=input.length;i++){
   if(energy>1e-7){
    let dot=0;for(let j=0;j<signal.length;j++)dot+=input[i+j]*signal[j];
    const score=Math.abs(dot)/Math.sqrt(energy*power);
    if(score>best){best=score;frame=i}
   }
   energy+=input[i+signal.length]**2-input[i]**2;
  }
  return {frame,best};
 }
 function measure(input,sr){
  const {signal,gap}=probe(sr);
  const max=Math.floor(.3*sr);
  if(input.length<max+gap+signal.length)throw Error('Retorno incompleto');
  const a=correlate(input,signal,0,max);
  // The second probe must confirm the same delay, not just a single transient.
  const lag=a.frame>=gap&&correlate(input,signal,a.frame-gap,a.frame-gap).best>.5?a.frame-gap:a.frame;
  const b=correlate(input,signal,Math.max(0,lag+gap-3),lag+gap+3);
  if(a.best<.55||b.best<.55||lag<0||lag>max)throw Error('Retorno sin confirmar. Revisa cable y nivel de línea.');
  return Math.round(lag*1000/sr);
 }
 return {connect,probe,measure};
})();

window.vdRecorderFactory=api=>{
 const {ctx,ui,state,toast,track}=api;
 const dialog=document.createElement('dialog');
 dialog.id='vdInputPanel';dialog.setAttribute('aria-labelledby','vdInputTitle');
 dialog.innerHTML=`<style>
 #vdInputPanel{box-sizing:border-box;width:min(560px,calc(100vw - 18px));padding:0;color:var(--vd-text);background:var(--vd-panel);border:1px solid var(--vd-border-hi);border-radius:12px;max-height:calc(100dvh - 22px);overflow:auto;font-size:13px}
 #vdInputPanel::backdrop{background:#060913aa}
 #vdInputPanel header,#vdInputPanel footer,#vdInputPanel .io-line{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
 #vdInputPanel header,#vdInputPanel footer{padding:12px 16px;background:var(--vd-bg);border-bottom:1px solid var(--vd-border)}
 #vdInputPanel{scroll-padding:64px 0 72px}
 #vdInputPanel header{position:sticky;top:0;z-index:2}
 #vdInputPanel footer{position:sticky;bottom:0;z-index:2;border-top:1px solid var(--vd-border)}
 #vdInputPanel footer button{flex:1 1 auto;justify-content:center}
 @media(max-width:420px){
  #vdInputPanel{scroll-padding-bottom:112px}
  #vdInputPanel footer{display:grid;grid-template-columns:1fr 1fr;padding:8px 12px}
  #vdInputPanel #ioDisconnect{grid-column:1/-1}
 }
 @media(pointer:coarse){#vdInputPanel{--io-target:42px;scroll-padding-bottom:124px}}
 @media(max-height:390px){#vdInputPanel header{position:static}#vdInputPanel{scroll-padding-top:0}}
 #vdInputPanel section{display:grid;gap:12px;padding:14px 16px}
 #vdInputPanel label{display:grid;gap:5px;min-width:0;font-size:12px}
 #vdInputPanel .io-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:10px}
 #vdInputPanel :is(button,select,input[type=number]){font-size:12px;min-height:var(--io-target,34px);min-width:0;max-width:100%;box-sizing:border-box}
 #vdInputPanel canvas{width:100%;height:86px;display:block;background:var(--vd-bg);border-radius:6px}
 #vdInputPanel small{line-height:1.45;color:var(--vd-muted);font-size:11px}
 #vdInputPanel output{font:12px var(--vd-mono);line-height:1.4}
 #vdInputPanel [hidden]{display:none!important}
 #vdInputPanel .io-clip{color:var(--vd-red,#f45454)}
 #vdInputPanel #ioLevels{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:6px}
 #vdInputPanel meter{width:100%;height:10px}
 </style>
 <header><strong id="vdInputTitle">Audio · Entradas y grabación</strong><button id="ioClose" aria-label="Cerrar">✕</button></header>
 <section>
 <div class="io-grid"><label>Entrada<select id="ioInput"></select></label><label>Salida del motor<select id="ioOutput"></select></label></div>
 <label><input id="ioLowLatency" type="checkbox" role="switch" aria-describedby="ioLowStatus"> Baja latencia global</label>
 <small id="ioLowStatus"></small>
 <div class="io-line"><button id="ioListen">Activar entrada</button><button id="ioScan">Actualizar dispositivos</button></div>
 <div class="io-grid"><label>Captura<select id="ioFormat"><option value="stereo">Estéreo 1 + 2</option><option value="left">Mono 1</option><option value="right">Mono 2</option><option value="2">2 pistas mono</option><option value="4">4 pistas mono</option><option value="8">8 pistas mono</option></select></label>
 <label>Monitor<select id="ioMode"><option>OFF</option><option>AUTO</option><option>IN</option></select></label></div>
 <div class="io-line"><label><span><input id="ioFx" type="checkbox"> Escuchar con efectos de pista</span></label>
 <label>Retorno <input type="range" min="-60" max="0" value="-18" id="ioGain" aria-label="Nivel de escucha en dB"></label></div>
 <small>Usa auriculares. AUTO permite escuchar la pista armada en reposo y durante la toma. IN mantiene la escucha al cerrar. Se graba la entrada limpia.</small>
 <div id="ioLevels"></div><canvas id="ioScope" width="960" height="156" aria-label="Forma de onda de entrada · mínimos y máximos"></canvas>
 <div class="io-line"><output id="ioPeak">Sin señal</output><button id="ioClear">Borrar pico</button></div>
 <label><span><input type="checkbox" id="ioPunch"> Punch · grabar solo entre compases</span></label>
 <div class="io-grid" id="ioBounds" hidden><label>Entrada, desde<input id="ioFrom" type="number" step="0.25" min="1" value="1"></label><label>Salida, hasta<input id="ioTo" type="number" step="0.25" min="1" value="2"></label></div>
 <details><summary>Compensación de latencia</summary><p>Conecta salida de línea 1 a entrada de línea 1. Desactiva el retorno directo de la interfaz y desconecta los altavoces.</p>
 <label><span><input type="checkbox" id="ioLoop"> He conectado el retorno por cable</span></label>
 <button id="ioCalibrate" disabled>Medir ida y vuelta</button></details>
 <output id="ioStatus" role="status"></output></section>
 <footer><button id="ioRecord" class="pri">Grabar audio</button><button id="ioStop">Detener</button><button id="ioDisconnect">Desconectar</button></footer>`;
 document.body.append(dialog);
 const el=id=>dialog.querySelector('#io'+id);
 const status=msg=>{el('Status').textContent=msg;if(!dialog.open)toast(msg)};
 const info=fn=>async()=>{try{await fn()}catch(e){status(e.message)}};
 const split=()=>Number(el('Format').value)||0;
 let source,stream,input,monitor,gain,channel,calibrating=false,opening,generation=0,monitorRev=0;
 const recButton=document.getElementById('vdRecBtn'),recTitle=recButton.title;
 function indicate(active){
  recButton.toggleAttribute('data-input-live',active);
  recButton.title=active?'Entrada activa · Clic derecho para desconectar':recTitle;
 }
 let gateStart=0,gateEnd=Infinity;
 let peak=0,head=0,lastTime=0,mapping='',lastCh=0;
 const history=new Float32Array(960);
 const canvas=el('Scope'),pen=canvas.getContext('2d');
 function meter(peaks,n,wave){
  let high=0;for(let i=0;i<peaks.length;i++)high=Math.max(high,peaks[i]);
  peak=Math.max(peak,high);history.set(wave,head);head=(head+wave.length)%history.length;
  if(!dialog.open||document.hidden||performance.now()-lastTime<42)return;
  lastTime=performance.now();
  if(lastCh!==n){
   lastCh=n;el('Levels').replaceChildren();
   for(let i=0;i<Math.min(n,8);i++){
    const l=document.createElement('label'),m=document.createElement('meter');
    m.min=0;m.max=1;m.low=.7;m.high=.97;m.optimum=.5;l.append('IN '+(i+1),m);el('Levels').append(l);
   }
  }
  el('Levels').querySelectorAll('meter').forEach((m,i)=>m.value=peaks[i]);
  el('Peak').textContent=(peak?20*Math.log10(peak): -Infinity).toFixed(1)+' dBFS'+(peak>=1?' · CLIP':'')+' · '+n+' canales';
  el('Peak').classList.toggle('io-clip',peak>=1);
  const accent=getComputedStyle(dialog).getPropertyValue('--vd-hl').trim()||'#39c8fa';
  pen.clearRect(0,0,960,156);
  pen.fillStyle=accent;
  for(let i=0;i<history.length;i+=2){
   const k=(head+i)%history.length,lo=history[k],hi=history[k+1];
   const clip=hi>=1||lo<=-1;
   if(clip)pen.fillStyle='#ff5868';
   pen.fillRect(i,78-76*Math.min(1,hi),2,Math.max(1,76*(Math.min(1,hi)-Math.max(-1,lo))));
   if(clip)pen.fillStyle=accent;
  }
 }
 function reset(){peak=0;history.fill(0);pen.clearRect(0,0,960,156);el('Peak').textContent='Sin señal';el('Peak').classList.remove('io-clip')}
 function lock(on){
  for(const id of ['Input','Output','Format','Punch','From','To','Scan','Listen','Record','Disconnect','Loop'])el(id).disabled=on;
  el('LowLatency').disabled=on;
  el('Output').disabled=on||!('setSinkId' in AudioContext.prototype);
  el('Calibrate').disabled=on||!el('Loop').checked;
 }
 async function scan(){
  const devices=await navigator.mediaDevices?.enumerateDevices?.()||[];
  for(const [key,type] of [['Input','audioinput'],['Output','audiooutput']]){
   const s=el(key),prev=s.value;
   s.replaceChildren(new Option('Predeterminado del sistema',''));
   for(const dev of devices)if(dev.kind===type&&dev.deviceId&&dev.deviceId!=='default')
    s.add(new Option(dev.label||'Dispositivo '+s.options.length,dev.deviceId));
   if([...s.options].some(o=>o.value===prev))s.value=prev;
  }
 }
 function mute(){
  monitorRev++;mapping='';
  if(channel)try{source.disconnect(channel)}catch{}
  try{monitor?.cleanup()}catch{}
  gain?.disconnect();gain=monitor=channel=null;
 }
 function disconnect(){
  generation++;indicate(false);mute();input?.close();source?.disconnect();
  stream?.getTracks().forEach(t=>t.stop());stream=source=input=null;
  lastCh=0;el('Levels').replaceChildren();el('Listen').textContent='Activar entrada';
 }
 function decide(){
  const tr=track();
  const mode=ui.recMonitor;
  const active=mode==='IN'||mode==='AUTO'&&(input?.busy||tr?.arm&&!state.playing);
  const fx=el('Fx').checked&&!api.latencyMode().active;
  const key=active&&source&&!calibrating?[mode,tr?.id,fx,el('Format').value].join('/'):'';
  if(mapping===key)return;
  mute();if(!key)return;
  const token=monitorRev,c=ctx();
  mapping=key;
  void (async()=>{
   if(fx){
    if(!tr)throw Error('Selecciona una pista de audio para escuchar los efectos.');
    await api.prepare(c,tr);
   }
   if(token!==monitorRev)return;
   channel=c.createGain();source.connect(channel);
   if(mode==='AUTO'&&input?.busy){
    const now=c.currentTime;
    if(gateStart>now){
     channel.gain.setValueAtTime(0,now);
     channel.gain.setValueAtTime(1,gateStart);
    }
    if(Number.isFinite(gateEnd))channel.gain.setValueAtTime(0,Math.max(now,gateEnd));
   }
   const feed=fx?c.createGain():null;
   gain=c.createGain();gain.gain.setValueAtTime(0,c.currentTime);
   gain.gain.linearRampToValueAtTime(10**(+el('Gain').value/20),c.currentTime+.05);
   if(['left','right'].includes(el('Format').value)){
    const splitter=c.createChannelSplitter(2);channel.connect(splitter);splitter.connect(feed||gain,el('Format').value==='left'?0:1);
   }else{channel.channelCount=2;channel.channelCountMode='clamped-max';channel.channelInterpretation='discrete';channel.connect(feed||gain)}
   if(feed)monitor=api.route(c,tr,feed,gain);
   gain.connect(c.destination);
  })().catch(e=>{if(token===monitorRev){mute();status(e.message)}});
 }
 async function activate(){
  if(input&&stream?.active)return input;
  if(opening)return opening;
  disconnect();
  const gen=generation,c=ctx(),deviceId=el('Input').value;
  if(!c.audioWorklet)throw Error('Se necesita AudioWorklet para activar la entrada avanzada.');
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Entrada de audio no disponible.');
  opening=(async()=>{
   if(api.claim&&!await api.claim())throw Error('Entrada ocupada en otra ventana.');
   await c.resume();
   if(generation!==gen)throw Error('Entrada cancelada');
   const media=await navigator.mediaDevices.getUserMedia({audio:{...(deviceId?{deviceId:{exact:deviceId}}:{}),
    channelCount:{ideal:split()||2},autoGainControl:false,noiseSuppression:false,echoCancellation:false}});
   let src,capture;
   try{
    src=c.createMediaStreamSource(media);
    capture=await VigilioCapture.connect(c,src,meter);
    if(gen!==generation)throw Error('Entrada cancelada');
    source=src;stream=media;input=capture;
    media.getAudioTracks()[0].onended=()=>{if(media===stream){input.stop();mute();indicate(false);status('Entrada desconectada')}};
    el('Listen').textContent='Entrada activa';indicate(true);decide();
    void scan().catch(()=>{});return input;
   }catch(e){capture?.close();src?.disconnect();media.getTracks().forEach(t=>t.stop());throw e}
  })();
  try{return await opening}finally{opening=null}
 }
 function sync(){
  const {active,msg}=api.latencyMode();
  el('LowLatency').checked=active;el('Fx').disabled=active;
  if(el('LowStatus').textContent!==msg)el('LowStatus').textContent=msg;
  if(dialog.open)lock(!!input?.busy||calibrating||state.recording||!!state.mediaRec);
  decide();
 }
 function mode(value){
  ui.recMonitor=value;el('Mode').value=value;api.mode(value);
  decide();
 }
 async function calibrate(){
  if(input?.busy||state.playing||state.recording||calibrating||!el('Loop').checked)throw Error('Detén el transporte y confirma el retorno por cable.');
  mute();calibrating=true;lock(true);
  let src,timer;
  try{
   const cap=await activate(),c=ctx(),sr=c.sampleRate,{signal,gap}=VigilioCapture.probe(sr);
   const at=Math.ceil((c.currentTime+.12)*sr),len=Math.ceil(sr*.5);
   const buffer=c.createBuffer(1,gap+signal.length,sr);
   buffer.copyToChannel(signal,0);buffer.copyToChannel(signal,0,gap);
   src=c.createBufferSource();src.buffer=buffer;src.connect(c.destination);
   const result=await new Promise((ok,fail)=>{
    timer=setTimeout(()=>{cap.stop();fail(Error('No se recibió el retorno'))},3000);
    cap.start({map:[0,0],first:at,end:at+len},(audio,err,began)=>err?fail(err):began!==at?fail(Error('Inicio tardío')):ok(audio[0][0]));
    src.start(at/sr);
   });
   const ms=VigilioCapture.measure(result,sr);api.calibrated(ms);status('Retorno confirmado · '+ms+' ms');
  }finally{
   clearTimeout(timer);src?.disconnect();mode('OFF');el('Loop').checked=false;calibrating=false;
   disconnect();sync();
  }
 }
 const bounds=()=>{
  if(!el('Punch').checked)return null;
  const a=+el('From').value-1,b=+el('To').value-1;
  if(!Number.isFinite(a)||!Number.isFinite(b)||a<0||b<=a||b>api.bars())throw Error('Ajusta la entrada y salida dentro del arreglo.');
  return [a,b];
 };
 function open(){
  if(!dialog.open)dialog.showModal();
  lock(!!state.recording||!!state.mediaRec);
  el('Mode').value=ui.recMonitor;
  if(!split())el('Format').value=['left','right'].includes(api.format())?api.format():'stereo';
  sync();void scan().catch(e=>status(e.message));
 }
 el('Scan').onclick=info(scan);el('Listen').onclick=info(activate);
 el('Clear').onclick=reset;el('Close').onclick=()=>dialog.close();
 el('Input').onchange=disconnect;
 el('Format').onchange=()=>{api.setFormat(split()?'stereo':el('Format').value);disconnect()};
 el('Gain').oninput=()=>{if(gain)gain.gain.setTargetAtTime(10**(+el('Gain').value/20),ctx().currentTime,.01)};
 el('Mode').onchange=info(async()=>{
  mode(el('Mode').value);
  if(ui.recMonitor!=='OFF')try{await activate()}catch(e){mode('OFF');throw e}
 });
 el('LowLatency').onchange=()=>{
  if(!input?.busy&&!calibrating&&!state.recording&&!state.mediaRec)api.latencyMode(el('LowLatency').checked);
  sync();
 };
 el('Fx').onchange=decide;
 el('Output').onchange=info(async()=>{
  const c=ctx();mute();
  try{await c.setSinkId(el('Output').value)}
  catch(e){el('Output').value=c.sinkId||'';throw e}finally{decide()}
 });
 el('Punch').onchange=()=>{el('Bounds').hidden=!el('Punch').checked};
 el('Loop').onchange=sync;el('Calibrate').onclick=info(calibrate);
 el('Record').onclick=info(async()=>{bounds();await api.record();sync()});
 el('Stop').onclick=api.stop;
 el('Disconnect').onclick=()=>{mode('OFF');disconnect();reset()};
 dialog.onclose=()=>{if(!input?.busy&&!calibrating&&ui.recMonitor!=='IN')disconnect()};
 window.addEventListener('pagehide',disconnect);
 return {open,sync,mode,activate,disconnect,bounds,split,reset,el,
  window(start=0,end=Infinity){gateStart=start;gateEnd=end;if(ui.recMonitor==='AUTO')mute()},
  get opening(){return !!opening},get monitoring(){return !!gain},
  get calibrating(){return calibrating},get stream(){return stream},get busy(){return input?.busy},
  release(){if(!dialog.open&&ui.recMonitor!=='IN')disconnect();sync()}};
};
