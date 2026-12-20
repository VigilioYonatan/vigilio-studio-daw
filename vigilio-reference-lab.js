/* Vigilio Reference Lab v194 */
window.VigilioReferenceLab=(()=>{
 'use strict';
 const db=v=>20*Math.log10(Math.max(1e-6,v));
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 function describe(ch,sr){
  const measured=window.__vdAnalyzePcm(ch,sr);
  const [l,r=l]=ch,env=new Float32Array(320);
  let mid=0,side=0;
  for(let i=0;i<l.length;i++){
   mid+=(l[i]+r[i])**2;side+=(l[i]-r[i])**2;
   const k=Math.floor(i*env.length/l.length);
   env[k]=Math.max(env[k],Math.abs(l[i]),Math.abs(r[i]));
  }
  return {...measured,env,width:db(Math.sqrt(side/Math.max(mid,1e-9)))};
 }
 // Lower both takes to a common, peak-safe level. Leave headroom for A minus B.
 function match(a,b){
  if(Math.min(a.lufsI,b.lufsI)<=-69.9)throw Error('Tramo silencioso. Elige una parte con audio en A y B.');
  const target=Math.min(-16,a.lufsI-a.truePeakDb-7,b.lufsI-b.truePeakDb-7);
  return [a,b].map(m=>10**((target-m.lufsI)/20));
 }
 function scope(cv,data,level){
  const g=cv.getContext('2d'),h=cv.height;
  g.clearRect(0,0,cv.width,h);
  data.forEach((a,i)=>{
   const center=h*(i?.75:.25);
   g.fillStyle=i?'#ffb066':'#55d9fa';
   a.env.forEach((q,k)=>{
    const v=clamp(q*level[i]*h*.48,.6,h*.24);
    g.fillRect(2*k,center-v,1.8,2*v);
   });
  });
 }
 function player(ctx,clips,gains,channel,output){
  const at=ctx.currentTime+.03,ends=clips[0][0].length/ctx.sampleRate;
  const group=ctx.createGain();group.gain.value=0;group.connect(output);
  const voices=clips.map(([l,r=l],i)=>{
   const buf=ctx.createBuffer(2,l.length,ctx.sampleRate);
   if(channel==='stereo'){buf.copyToChannel(l,0);buf.copyToChannel(r,1);}
   else{
    const mono=buf.getChannelData(0),sign=channel==='side'?-1:1;
    for(let j=0;j<l.length;j++)mono[j]=.5*(l[j]+sign*r[j]);
    buf.copyToChannel(mono,1);
   }
   const src=ctx.createBufferSource(),volume=ctx.createGain();
   src.buffer=buf;src.loop=true;volume.gain.value=0;
   src.connect(volume).connect(group);src.start(at);
   return {src,volume};
  });
  group.gain.setTargetAtTime(1,at,.004);
  return {
   position:()=>Math.max(0,ctx.currentTime-at)%ends/ends,
   choose(k){voices.forEach(({volume},i)=>volume.gain.setTargetAtTime(k===2?(i?-1:1)*gains[i]:k===i?gains[i]:0,ctx.currentTime,.004));},
   stop(){
    group.gain.setTargetAtTime(0,ctx.currentTime,.003);
    const stopAt=Math.max(at,ctx.currentTime)+.024;
    for(const {src} of voices){src.onended=()=>group.disconnect();src.stop(stopAt);}
   }
  };
 }
 function open(options){
  if(document.getElementById('vdMatchLab'))return;
  const ui=document.createElement('dialog');ui.id='vdMatchLab';ui.setAttribute('aria-label','Reference Lab');
  ui.innerHTML=`<style>
   #vdMatchLab{margin:auto;width:min(560px,94vw);max-height:90dvh;overflow:auto;box-sizing:border-box;padding:16px;
    background:var(--vd-bg,#10151e);border:1px solid #48617c;color:var(--vd-text,#eef);border-radius:12px;font-size:13px;line-height:1.5}
   #vdMatchLab::backdrop{background:#060b13a6}
   #vdMatchLab header,#vdMatchLab .ctrl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}
   #vdMatchLab header{font-size:16px;justify-content:space-between}
   #vdMatchLab button,#vdMatchLab select,#vdMatchLab input{padding:6px;font:inherit;min-height:34px;max-width:100%;box-sizing:border-box}
   #vdMatchLab label{flex:1 1 100px;min-width:0}
   #vdMatchLab input[type=number]{width:100%;display:block}
   #vdMatchLab button[aria-pressed=true]{background:#194d62;color:#b5f7ff;border-color:#5addff}
   #vdMatchLab .graph{position:relative;background:#0a111b;margin-block:10px;border-radius:6px;overflow:hidden}
   #vdMatchLab canvas{width:100%;display:block}#vdMatchLab i{position:absolute;inset:0 auto 0 0;width:1px;background:white}
   #vdMatchLab output{display:block;white-space:pre-line;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
  </style>
  <header><b>Reference Lab</b><button data-close>Cerrar ✕</button></header>
  <div class="ctrl"><button data-file>Cargar referencia A</button><input hidden type="file" accept="audio/*"><span data-name style="overflow-wrap:anywhere"></span></div>
  <div class="ctrl"><label>Inicio A · s<input type="number" min="0" step=".001"></label>
   <label>Proyecto B · s<input type="number" min="0" step=".001"></label>
   <label>Duración · s<input type="number" min=".5" max="16" step=".001"></label></div>
  <div class="ctrl"><button data-render>Preparar A/B</button><label><input type="checkbox" data-align> Alinear ±50 ms</label></div>
  <output data-info>Elige el inicio en cada audio. B usa la selección del arreglo o el inicio del loop.</output>
  <div class="graph"><canvas width="640" height="156" aria-label="Picos de A arriba y B abajo"></canvas><i hidden></i></div>
  <div class="ctrl"><button data-take="0" disabled>A · Original</button><button data-take="1" disabled>B · Mezcla</button>
   <button data-take="2" disabled>Δ · A − B</button><select aria-label="Escucha"><option value="stereo">Estéreo</option><option value="mid">Mono · Mid</option><option value="side">Side</option></select><button data-stop>■ Parar</button></div>
  <output role="status"></output>
  <small>B es una captura del máster. Vuelve a prepararla si editas el proyecto. Δ incluye diferencias de fase y tiempo. La referencia queda fuera de la exportación.</small>`;
  document.body.append(ui);
  const el=s=>ui.querySelector(s),status=el('[role=status]'),info=el('[data-info]'),line=el('i');
  const [a,b,d]=ui.querySelectorAll('input[type=number]'),buttons=[...ui.querySelectorAll('[data-take]')];
  a.value=options.offset.toFixed(3);b.value=options.start.toFixed(3);d.value=clamp(options.length||4,.5,16).toFixed(3);
  let ref=options.reference,audio=null,af=0,clips=null,gains,token=0,current=-1,serial=0;
  el('[data-name]').textContent=ref?.name||'Sin archivo';
  function stop(){
   ++serial;audio?.stop();audio=null;current=-1;line.hidden=true;cancelAnimationFrame(af);
   buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'));
  }
  function clear(){
   ++token;stop();clips=null;
   buttons.forEach(btn=>btn.disabled=true);info.textContent='Prepara los fragmentos para comparar.';
   el('canvas').getContext('2d').clearRect(0,0,640,156);status.textContent='';
  }
  const file=el('input[type=file]');el('[data-file]').onclick=()=>file.click();
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;el('[data-file]').disabled=true;
   clear();ref=null;el('[data-name]').textContent='Sin archivo';const id=token;file.value='';status.textContent='Decodificando…';
   const render=el('[data-render]');render.disabled=true;
   try{
    const buf=await window.vdGetMasterCtx().decodeAudioData(await f.arrayBuffer());
    if(id!==token)return;
    ref={channels:[buf.getChannelData(0),buf.getChannelData(buf.numberOfChannels>1?1:0)],sr:buf.sampleRate};
    el('[data-name]').textContent=f.name;status.textContent='';
   }catch{if(id===token)status.textContent='No se pudo leer el archivo.';}
   finally{render.disabled=false;el('[data-file]').disabled=false;}
  };
  for(const field of [a,b,d,el('[data-align]')])field.oninput=()=>{if(ref)clear();};
  el('[data-render]').onclick=async e=>{
   const btn=e.currentTarget;clear();const id=token;
   try{
    if(!ref)throw Error('Carga una referencia de audio.');
    const sr=ref.sr,len=d.valueAsNumber,start=Math.round(sr*a.valueAsNumber),n=Math.round(len*sr);
    if([a,b,d].some(x=>!Number.isFinite(x.valueAsNumber)||!x.checkValidity())||start+n>ref.channels[0].length)throw Error('Revisa los tiempos. Selecciona entre 0,5 y 16 s dentro de ambos audios.');
    btn.disabled=true;el('[data-file]').disabled=true;status.textContent='Procesando solo el fragmento…';
    const {chans,report}=await options.mix(b.valueAsNumber,len,sr);
    if(id!==token)return;
    const ext=ref.channels.map(ch=>ch.subarray(start,start+n));
    const alignment=el('[data-align]').checked?options.compare(ext,chans,{sampleRate:sr,maxShift:Math.round(sr*.05)}):null;
    const lag=alignment?.delay||0;
    const sync=!alignment?'sin alinear':alignment.score>=.35?'ajuste '+(1000*lag/sr).toFixed(2)+' ms':'correlación baja · sin ajuste';
    const l=Math.max(0,-lag),r=Math.max(0,lag),size=Math.min(n-l,chans[0].length-r);
    clips=[ext.map(ch=>ch.subarray(l,l+size)),chans.map(ch=>ch.subarray(r,r+size))];
    const measurements=clips.map(ch=>describe(ch,sr));
    gains=match(...measurements);
    info.textContent=measurements.map((m,i)=>(i?'B':'A')+'   '+m.lufsI.toFixed(1)+' LUFS   ·   '+m.truePeakDb.toFixed(1)+' dBTP   ·   S/M '+m.width.toFixed(1)+' dB').join('\n');
    if(Number.isFinite(report.gainReductionDb)&&Number.isFinite(report.averageGrDb)){
     info.textContent+='\nLimitador B · reducción máx. '+report.gainReductionDb.toFixed(2)+' dB · media '+report.averageGrDb.toFixed(2)+' dB';
    }
    scope(el('canvas'),measurements,gains);
    status.textContent='Escucha a '+(measurements[0].lufsI+db(gains[0])).toFixed(1)+' LUFS · '+sync+' · '+report.clippedSamples+' muestras recortadas en B';
    buttons.forEach(button=>button.disabled=false);
   }catch(err){if(id===token)status.textContent=err.message;}
   finally{btn.disabled=false;el('[data-file]').disabled=false;}
  };
  function move(){if(!audio)return;line.style.left=100*audio.position()+'%';af=requestAnimationFrame(move);}
  buttons.forEach((btn,k)=>btn.onclick=async()=>{
   const ctx=window.vdGetMasterCtx(),id=++serial;
   try{
    await ctx.resume();if(!clips||serial!==id)return;
    if(ctx.sampleRate!==ref.sr)throw Error('Recarga la referencia a la frecuencia actual del motor.');
    if(!audio){audio=player(ctx,clips,gains,el('select').value,window.__vdUtilApi?.ensureChain(ctx).output||ctx.destination);line.hidden=false;move();}
    audio.choose(k);current=k;buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(k===i)));
   }catch(e){stop();status.textContent=e.message;}
  });
  el('select').onchange=()=>{const k=current;stop();if(k>=0)buttons[k].click();};
  el('[data-stop]').onclick=stop;el('[data-close]').onclick=()=>ui.close();
  ui.onclose=()=>{clear();ref=null;ui.remove();};
  ui.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')ui.close();};
  ui.showModal();
 }
 return Object.freeze({open,describe,match});
})();
