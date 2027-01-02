/* Vigilio Reference Lab v326 */
Object.defineProperty(window,'VigilioReferenceLab',{configurable:true,get(){
 const api=(()=>{
 'use strict';
 const db=v=>20*Math.log10(Math.max(1e-6,v));
 const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
 function describe(ch,sr){
  const measured=window.__vdAnalyzePcm(ch,sr);
  const [l,r=l]=ch;
  let mid=0,side=0;
  for(let i=0;i<l.length;i++){
   mid+=(l[i]+r[i])**2;side+=(l[i]-r[i])**2;
  }
  return {...measured,width:db(Math.sqrt(side/Math.max(mid,1e-9)))};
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
 // Use the same gain and filter path for A, B and the difference signal.
 function dynamics([l,r=l]){
  let ll=0,rr=0,lr=0,peak=0;
  for(let i=0;i<l.length;i++){
   ll+=l[i]*l[i];rr+=r[i]*r[i];lr+=l[i]*r[i];
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
  }
  const rms=Math.sqrt((ll+rr)/(2*l.length));
  return {rms,crest:rms>1e-6?db(peak/rms):null,correlation:ll*rr>1e-12?clamp(lr/Math.sqrt(ll*rr),-1,1):null};
 }
 function player(ctx,clips,gains,channel,output,band){
  const ends=clips[0][0].length/ctx.sampleRate;
  const group=ctx.createGain();group.gain.value=0;
  // Keep both sources running. Switching bands must not restart or copy the loop.
  const dry=ctx.createGain();group.connect(dry).connect(output);
  let hp,lp,wet;
  function listen(index){
   if(index>=0&&!wet){
    hp=ctx.createBiquadFilter();lp=ctx.createBiquadFilter();wet=ctx.createGain();
    hp.type='highpass';lp.type='lowpass';hp.Q.value=lp.Q.value=-3.0103;
    wet.gain.value=0;
    group.connect(hp).connect(lp).connect(wet).connect(output);
   }
   const now=ctx.currentTime;
   if(index>=0){
    const low=edges[index],high=Math.min(ctx.sampleRate/2,edges[index+1]);
    if(wet.gain.value<.001){hp.frequency.value=low;lp.frequency.value=high;}
    hp.frequency.setTargetAtTime(low,now,.004);lp.frequency.setTargetAtTime(high,now,.004);
   }
   dry.gain.setTargetAtTime(index<0?1:0,now,.003);
   wet?.gain.setTargetAtTime(index<0?0:1,now,.003);
  }
  listen(band);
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
   src.connect(volume).connect(group);
   return {src,volume};
  });
  // Build both buffers first so a slow copy cannot shift one take by a render quantum.
  const at=ctx.currentTime+.03;
  for(const {src} of voices)src.start(at);
  group.gain.setTargetAtTime(1,at,.004);
  return {
   listen,
   position:()=>Math.max(0,ctx.currentTime-at)%ends/ends,
   choose(k){voices.forEach(({volume},i)=>volume.gain.setTargetAtTime(k===2?(i?-1:1)*gains[i]:k===i?gains[i]:0,ctx.currentTime,.004));},
   stop(){
    group.gain.cancelScheduledValues(ctx.currentTime);
    group.gain.setTargetAtTime(0,ctx.currentTime,.003);
    const stopAt=Math.max(at,ctx.currentTime)+.024;
    for(const {src} of voices){src.onended=()=>{src.disconnect();group.disconnect();dry.disconnect();wet?.disconnect();};src.stop(stopAt);}
   }
  };
 }
 // Compare integrated stereo power, not a mono sum (anti-phase material matters).
 const edges=[25,60,120,250,500,1000,2000,4000,8000,16000,20000];
 function spectralWorkspace(sr){
  const size=sr>=80000?8192:4096;
  const win=Float64Array.from({length:size},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/size));
  return {size,win,real:new Float64Array(size),imag:new Float64Array(size)};
 }
 function balance(ch,sr,level,limit=96,workspace=spectralWorkspace(sr),framesOut=null){
  const bins=new Float64Array(edges.length-1),{size,win,real,imag}=workspace;
  const span=Math.max(0,ch[0].length-size),frames=Math.min(limit,1+Math.ceil(span/(size/2)));
  // Keep time and frequency positions paired. Two signals at opposite
  // ends of the same octave need not compete for the same spectral bins.
  if(framesOut)framesOut.fill(0);
  for(const x of ch)for(let k=0;k<frames;k++){
   const offset=Math.round(k*span/Math.max(1,frames-1));
   for(let i=0;i<size;i++)real[i]=(x[offset+i]||0)*win[i];
   imag.fill(0);window.vdSpectrumFFT(real,imag);
   let band=0;
   for(let i=Math.ceil(edges[0]*size/sr);i<size/2;i++){
    const hz=i*sr/size;
    while(hz>=edges[band+1])band++;
    if(band>=bins.length)break;
    const power=real[i]**2+imag[i]**2;
    bins[band]+=power;
    if(framesOut)framesOut[k*size/2+i]+=power*level*level/ch.length;
   }
  }
  return bins.map(v=>db(Math.sqrt(v*2/(size*size*.375*frames*ch.length))*level));
 }
 // Estimate shared energy at matching times. Reference A and master B
 // are alternative mixes, so masking scores are only shown for two stems.
 function spectralSlice(pair,sr,gains,workspace=spectralWorkspace(sr),mask=true){
  const half=workspace.size/2;
  if(mask)workspace.probes??=[new Float64Array(6*half),new Float64Array(6*half)];
  const values=pair.map((channels,k)=>balance(channels,sr,gains[k],6,workspace,mask?workspace.probes[k]:null));
  const top=Math.max(...values[0],...values[1]);
  return Array.from(values[0],(a,i)=>{
   const b=values[1][i],low=Math.min(a,b),delta=b-a;
   const valid=Math.max(a,b)>-78,shared=clamp((low-Math.max(-78,top-36))/30,0,1);
   let score=0;
   if(mask&&shared>0){
    const [x,y]=workspace.probes;
    let overlap=0,total=0;
    const start=Math.ceil(edges[i]*workspace.size/sr),end=Math.min(half,Math.ceil(edges[i+1]*workspace.size/sr));
    for(let k=0;k<6;k++)for(let j=k*half+start;j<k*half+end;j++){
     overlap+=Math.min(x[j],y[j]);total+=x[j]+y[j];
    }
    score=shared*Math.sqrt(2*overlap/Math.max(1e-20,total));
   }
   return {a,b,delta,valid,score};
  });
 }
 async function drawBands(box,pair,sr,gains,intervals,mask,current,choose){
  const count=edges.filter(f=>f<sr/2&&f<20000).length;
  const workspace=spectralWorkspace(sr);
  const slices=[],rows=[],info=box.querySelector('output'),body=box.querySelector('section');
  body.replaceChildren();info.textContent='Analizando…';
  let best=-1,summary='Sin energía suficiente';
  for(let j=0;j<intervals.length;j++){
   if(!(j%2))await new Promise(done=>setTimeout(done,0));
   if(!current())return;
   const [l,r]=intervals[j];
   slices.push(spectralSlice(pair.map(ch=>ch.map(x=>x.subarray(l,r))),sr,gains,workspace,mask));
  }
  const describe=(i,j)=>{
   const [l,r]=intervals[j],x=slices[j][i];
   const band=edges[i]+'–'+Math.min(edges[i+1],sr/2)+' Hz';
   const time=(l/sr).toFixed(2)+'–'+(r/sr).toFixed(2)+' s';
   return time+' · '+band+' · '+(!x.valid?'Silencio':mask?
    'Coincidencia '+Math.round(100*x.score)+' % · '+x.a.toFixed(1)+' / '+x.b.toFixed(1)+' dB':
    'B − A '+clamp(x.delta,-99,99).toFixed(1)+' dB');
  };
  for(let i=count-1;i>=0;i--){
   const row=document.createElement('div'),label=document.createElement('span');
   label.textContent=(edges[i]>=1000?edges[i]/1000+'k':edges[i])+' Hz';row.append(label);
   const strip=document.createElement('div');strip.tabIndex=0;strip.setAttribute('role','slider');
   strip.setAttribute('aria-label','Tiempo · '+label.textContent);strip.setAttribute('aria-valuemin','0');
   strip.setAttribute('aria-valuemax',intervals.length-1);
   let index=0;
   const point=j=>{
    index=clamp(j,0,intervals.length-1);
    for(const other of rows)other.children[1].removeAttribute('data-point');
    strip.dataset.point='';strip.style.setProperty('--point',100*(index+.5)/intervals.length+'%');
    strip.setAttribute('aria-valuenow',index);
    const msg=describe(i,index);strip.setAttribute('aria-valuetext',msg);info.textContent=msg;
   };
   const inspect=e=>point(Math.floor((e.clientX-strip.getBoundingClientRect().left)/strip.clientWidth*intervals.length));
   strip.onpointermove=inspect;
   strip.onclick=e=>{inspect(e);choose?.(i,index);};
   strip.onfocus=()=>point(index);
   strip.onkeydown=e=>{
    if(e.key==='Enter'){choose?.(i,index);return;}
    const j=({ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:intervals.length-1})[e.key];
    if(j!=null){e.preventDefault();point(j);}
   };
   for(let j=0;j<slices.length;j++){
    const cell=document.createElement('span'),x=slices[j][i];
    const amount=mask?x.score:x.valid?Math.min(1,Math.abs(x.delta)/12):0;
    if(amount>0&&amount>best){best=amount;summary=describe(i,j);}
    cell.style.background=mask?'#ed83bb':x.delta>0?'#ffa769':'#73d9ff';
    cell.style.opacity=amount;strip.append(cell);
   }
   strip.setAttribute('aria-valuenow',0);row.append(strip);rows.push(row);
  }
  body.replaceChildren(...rows);
  info.textContent=best<0?(mask?'Sin coincidencias relevantes':'Sin diferencias relevantes'):summary;
 }
 function showMatch(box,clips,gains,sr){
  const [a,b]=clips.map((ch,i)=>balance(ch,sr,gains[i]));
  const hz=f=>f>=1000?f/1000+'k':f;
  const rows=[];
  for(let i=0;i<a.length;i++){
   const upper=Math.min(edges[i+1],sr/2);
   if(upper<=edges[i])break;
   const delta=b[i]-a[i],weak=Math.min(a[i],b[i])<-78;
   const label=hz(edges[i])+'–'+hz(upper);
   const bar=x=>`<span style="width:${clamp((x+78)*100/78,0,100)}%"></span>`;
   rows.push(`<div class="match-row"><button data-solo="${i}" aria-label="Escuchar ${label} Hz" aria-pressed="false">${label}</button><div>${bar(a[i])}${bar(b[i])}</div>
    <span>${a[i].toFixed(1)}</span><span>${b[i].toFixed(1)}</span><strong>${weak?'—':(delta>0?'+':'')+delta.toFixed(1)}</strong></div>`);
  }
  box.innerHTML=`<b>Reference Matching</b><div class="match-row"><span>Hz</span><span>Nivel · dB</span><span>A</span><span>B</span><span>B − A</span></div>${rows.join('')}<small>Nivel RMS por banda con sonoridad igualada. + indica más energía en tu mezcla. — indica señal insuficiente. Compara partes musicales equivalentes antes de ecualizar.</small>`;
 }
 // FFT cross-correlation of a common high-energy region. Normalize each lag
 // over the actual overlap, retaining the sign for polarity inversion.
 function phase(a,b,sr){
  const len=Math.min(a[0].length,b[0].length),n=Math.min(65536,len);
  const limit=Math.min(Math.floor(sr*.05),n>>2);
  if(n<1024)throw Error('Selecciona un tramo más largo.');
  const channels=Math.min(a.length,b.length);
  let start=0,max=0;
  for(let pos=0;pos<len;pos+=n>>1){
   const first=Math.min(pos,len-n);
   let aa=0,bb=0;
   for(let ch=0;ch<channels;ch++)for(let i=first;i<first+n;i++){
    aa+=a[ch][i]**2;bb+=b[ch][i]**2;
   }
   if(aa*bb>max){start=first;max=aa*bb;}
   if(first===len-n)break;
  }
  const size=2**Math.ceil(Math.log2(2*n)),real=new Float64Array(size),imag=new Float64Array(size);
  const ea=new Float64Array(n+1),eb=new Float64Array(n+1);
  const x=new Float64Array(size),y=new Float64Array(size),u=new Float64Array(size),v=new Float64Array(size);
  for(let ch=0;ch<channels;ch++){
   x.fill(0);y.fill(0);u.fill(0);v.fill(0);
   for(let i=0;i<n;i++){
    x[i]=a[ch][i+start];u[i]=b[ch][i+start];
    ea[i+1]+=x[i]**2;eb[i+1]+=u[i]**2;
   }
   window.vdSpectrumFFT(x,y);window.vdSpectrumFFT(u,v);
   for(let i=0;i<size;i++){
    real[i]+=x[i]*u[i]+y[i]*v[i];
    imag[i]+=x[i]*v[i]-y[i]*u[i];
   }
  }
  for(let i=1;i<=n;i++){ea[i]+=ea[i-1];eb[i]+=eb[i-1];}
  if(Math.min(ea[n],eb[n])<1e-10*n)throw Error('Hay una capa en silencio. Selecciona un tramo con ambas pistas.');
  window.vdSpectrumFFT(real,imag,true);
  const corr=k=>{
   const l=Math.max(0,-k),r=Math.max(0,k);
   const norm=Math.sqrt((ea[n-r]-ea[l])*(eb[n-l]-eb[r]));
   return norm>1e-10?clamp(real[k<0?size+k:k]/norm,-1,1):0;
  };
  const before=corr(0);
  let score=before,lag=0;
  for(let i=1;i<=limit;i++)for(const k of [i,-i]){
   const value=corr(k);
   if(Math.abs(value)>Math.abs(score)+1e-7){lag=k;score=value;}
  }
  let rival=0;
  for(let k=-limit;k<=limit;k++)if(Math.abs(k-lag)>Math.max(5,sr*.0005))rival=Math.max(rival,Math.abs(corr(k)));
  const left=Math.abs(corr(lag-1)),right=Math.abs(corr(lag+1)),curve=2*Math.abs(score)-left-right;
  const fine=curve>1e-7?clamp(.5*(right-left)/curve,-.5,.5):0;
  return {before,score,lag:lag+fine,invert:score<0,reliable:Math.abs(score)>=.55&&Math.abs(score)-rival>.025&&Math.abs(lag)<limit};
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
   #vdMatchLab .match-row{display:grid;grid-template-columns:64px 1fr repeat(3,42px);align-items:center;gap:2px;text-align:right;font:11px monospace;margin:6px 0}
   #vdMatchLab .match-row>:first-child{text-align:left}
   #vdMatchLab [data-solo]{min-height:24px;padding:2px 3px;font:inherit;cursor:pointer}
   #vdMatchLab .match-row div{background:#070e16}
   #vdMatchLab .match-row div span{display:block;height:4px;background:#73d9ff}
   #vdMatchLab .match-row div span+span{background:#ffa769;margin-top:2px}
   #vdMatchLab .spectral-map{margin:10px 0}
   #vdMatchLab .spectral-map section>div{display:grid;grid-template-columns:54px 1fr;align-items:center;gap:5px;text-align:right;font:10px monospace;margin:2px 0}
   #vdMatchLab .spectral-map [role=slider]{display:flex;height:17px;background:#182536;position:relative;cursor:crosshair}
   #vdMatchLab .spectral-map [role=slider]>span{flex:1;pointer-events:none}
   #vdMatchLab [data-point]::after{content:'';position:absolute;inset:0 auto 0 var(--point);border-left:1px solid white}
   #vdMatchLab .spectral-map output{font-size:12px}
   #vdMatchLab [data-mask] select{max-width:100%;flex:1;min-width:110px}
   @media(pointer:coarse){#vdMatchLab .spectral-map [role=slider]{height:27px}}
  </style>
  <header><b>Reference Lab</b><button data-close>Cerrar ✕</button></header>
  <div class="ctrl"><button data-file>Cargar referencia A</button><input hidden type="file" accept="audio/*"><span data-name style="overflow-wrap:anywhere"></span></div>
  <div class="ctrl"><label>Inicio A · s<input type="number" min="0" step=".001"></label>
   <label>Proyecto B · s<input type="number" min="0" step=".001"></label>
   <label>Duración · s<input type="number" min=".5" max="120" step=".001"></label></div>
  <div class="ctrl"><button data-render>Preparar A/B</button><label><input type="checkbox" data-align> Alinear ±50 ms</label></div>
  <output data-info>Elige el inicio en cada audio. B usa la selección del arreglo o el inicio del loop.</output>
  <div class="refScale"><b>A · Referencia</b><output data-probe>Sin análisis</output><b>B · Proyecto</b></div>
  <div class="graph" data-empty="Prepara A/B para comparar los picos de ambos audios"><canvas width="640" height="156" aria-label="Picos de A arriba y B abajo"></canvas><i hidden></i></div>
  <div class="ctrl"><button data-take="0" disabled>A · Original</button><button data-take="1" disabled>B · Mezcla</button>
   <button data-take="2" disabled>Δ · A − B</button><select aria-label="Escucha"><option value="stereo">Estéreo</option><option value="mid">Mono · Mid</option><option value="side">Side</option></select><button data-stop>■ Parar</button></div>
  <div class="ctrl"><label>Escuchar banda <select data-band disabled><option value="-1">Completa</option></select></label>
   <label>Comparar tramo <select data-window disabled><option value="-1">Completo</option></select></label></div>
  <section data-timeline hidden>
   <small>Δ RMS · B respecto a A · ±12 dB · elige un tramo</small>
   <div data-segments style="display:flex;align-items:stretch;height:46px;background:#0a111b"></div>
   <output data-compare></output></section>
  <div class="spectral-map" data-heat hidden>
   <b>Balance por tiempo y frecuencia</b>
   <div><small>Azul · domina A　 Naranja · domina B　 ±12 dB</small></div>
   <section></section><output></output><small>Selecciona una celda para escuchar su banda y tramo. Flechas y Enter con teclado. Se muestrean hasta seis ventanas por tramo.</small>
  </div>
  <output data-dynamics></output>
  <output role="status"></output><section data-tonal></section>
  <details data-mask hidden><summary>Enmascaramiento entre pistas</summary>
   <p>Usa el inicio de B y la duración indicados arriba. Mantiene los niveles de cada pista sin retornos. Elige dos pistas que suenen al mismo tiempo.</p>
   <div class="ctrl"><select aria-label="Pista 1"></select><select aria-label="Pista 2"></select><button data-check>Analizar pistas</button></div>
   <div class="spectral-map"><section></section><output></output></div>
   <small>Rosa indica energía de nivel similar en las mismas frecuencias y ventanas de tiempo. Se muestrean hasta seis ventanas por tramo. La coincidencia es un indicio de posible enmascaramiento. Comprueba la mezcla antes de recortar.</small>
  </details>
  <small>B es una captura del máster. Vuelve a prepararla si editas el proyecto. Δ incluye diferencias de fase y tiempo. La referencia queda fuera de la exportación.</small>`;
  document.body.append(ui);
  const el=s=>ui.querySelector(s),status=el('[role=status]'),info=el('[data-info]'),line=el('i');
  const [a,b,d]=ui.querySelectorAll('input[type=number]'),buttons=[...ui.querySelectorAll('[data-take]')];
  a.value=options.offset.toFixed(3);b.value=options.start.toFixed(3);d.value=clamp(options.length||4,.5,120).toFixed(3);
  const band=el('[data-band]'),part=el('[data-window]'),dyn=el('[data-dynamics]');
  let whole,windows=[],revision=0;
  const mask=el('[data-mask]'),check=el('[data-check]'),heat=el('[data-heat]');
  if(options.sources?.length>1&&options.stems){
   mask.hidden=false;
   const picks=[...mask.querySelectorAll('select')];
   const reset=()=>{
    revision++;mask.querySelector('section').replaceChildren();mask.querySelector('output').textContent='';
   };
   picks.forEach((pick,i)=>{
    for(const item of options.sources)pick.add(new Option(item.name,item.i));
    pick.selectedIndex=i;pick.onchange=reset;
   });
   check.onclick=async()=>{
    reset();
    const id=revision,indices=picks.map(x=>+x.value),out=mask.querySelector('output');
    const current=()=>ui.open&&revision===id;
    try{
     if(indices[0]===indices[1])throw Error('Selecciona dos pistas distintas.');
     if([b,d].some(x=>!Number.isFinite(x.valueAsNumber)||!x.checkValidity()))throw Error('Revisa el tramo de B.');
     stop();check.disabled=el('[data-file]').disabled=el('[data-render]').disabled=true;out.textContent='Preparando las dos pistas…';
     const {pair,sr}=await options.stems(b.valueAsNumber,d.valueAsNumber,indices,current);
     if(!current())return;
     const n=Math.min(pair[0][0].length,pair[1][0].length),count=clamp(Math.floor(n/(sr*.25)),1,96);
     await drawBands(mask,pair,sr,[1,1],Array.from({length:count},(_,i)=>[Math.floor(n*i/count),Math.floor(n*(i+1)/count)]),true,current);
    }catch(e){if(current())out.textContent=e.message;}
    finally{check.disabled=el('[data-file]').disabled=el('[data-render]').disabled=false;}
   };
   for(const field of [b,d])field.addEventListener('input',reset);
  }
  function timeline(){
   const box=el('[data-segments]'),timeline=el('[data-timeline]'),label=el('[data-compare]');
   box.replaceChildren();label.textContent='';timeline.hidden=!windows.length;
   const rows=windows.map(([l,r],i)=>{
    const [a,b]=whole.map((ch,k)=>dynamics(ch.map(x=>x.subarray(l,r))).rms*gains[k]);
    const diff=db(b)-db(a);
    const title=part.options[i+1].text+'   '+(Math.max(a,b)<1e-6?'Silencio':'Δ '+(diff>0?'+':'')+diff.toFixed(1)+' dB');
    const btn=document.createElement('button'),pct=clamp(Math.abs(diff)/12*50,2,50);
    btn.type='button';btn.title=title;btn.setAttribute('aria-label',title);
    const top=diff>0?50-pct:50,color=diff>0?'#ffa64d':'#3dc6f0';
    btn.style.cssText='flex:1;min-width:0;padding:0;border:0;border-right:1px solid #121d29;border-radius:0;background:linear-gradient(transparent '+top+'%,'+color+' '+top+'% '+(top+pct)+'%,transparent '+(top+pct)+'%)';
    btn.style.setProperty('--segment',btn.style.backgroundImage);
    btn.onfocus=btn.onmouseenter=()=>{label.textContent=title};
    btn.onclick=()=>{part.value=String(i);part.onchange({target:part})};
    box.append(btn);return {title,diff};
   });
   if(rows.length)label.textContent='Mayor diferencia · '+rows.reduce((x,y)=>Math.abs(x.diff)>=Math.abs(y.diff)?x:y).title;
  }
  function chooseWindow(){
   [...el('[data-segments]').children].forEach((btn,i)=>{btn.style.outline=i===+part.value?'1px solid white':'';btn.setAttribute('aria-pressed',String(i===+part.value))});
   const [left,right]=windows[+part.value]||[0,whole[0][0].length];
   clips=whole.map(ch=>ch.map(x=>x.subarray(left,right)));
   const fmt=n=>n==null?'—':n.toFixed(2);
   dyn.textContent=clips.map((channels,i)=>{
    const {crest,correlation}=dynamics(channels);
    return (i?'B':'A')+'  ·  Cresta '+fmt(crest)+' dB  ·  Correlación L/R '+fmt(correlation);
   }).join('\n')+'\nMedidas de banda completa. Ganancia A/B fija en todos los tramos.';
   const envelopes=clips.map(ch=>{
    const env=new Float32Array(320);
    for(const x of ch)for(let j=0;j<x.length;j++){
     const k=Math.floor(j*320/x.length);env[k]=Math.max(env[k],Math.abs(x[j]));
    }
    return {env};
   });
   scope(el('canvas'),envelopes,gains);
   const graph=el('canvas'),probe=el('[data-probe]');
   let bin=0;
   function inspect(i){
    bin=clamp(i,0,319);
    const peak=k=>{
     const v=envelopes[k].env[bin]*gains[k];
     return v>0?(20*Math.log10(v)).toFixed(1):'−∞';
    };
    probe.textContent=((left+bin*(right-left)/320)/ref.sr).toFixed(2)+' s · '+peak(0)+' / '+peak(1)+' dBFS';
    graph.parentElement.style.setProperty('--probe',(bin+.5)/3.2+'%');
    graph.setAttribute('aria-valuenow',bin);
    graph.setAttribute('aria-valuetext',probe.textContent);
   }
   graph.tabIndex=0;graph.setAttribute('role','slider');graph.setAttribute('aria-valuemax','319');
   graph.onpointerdown=e=>{graph.setPointerCapture(e.pointerId);graph.onpointermove=v=>inspect(Math.floor(v.offsetX*320/graph.clientWidth));graph.onpointermove(e)};
   graph.onlostpointercapture=()=>graph.onpointermove=null;
   graph.onkeydown=e=>{
    const i={Home:0,End:319,ArrowLeft:bin-1,ArrowRight:bin+1}[e.key];
    if(Number.isFinite(i)){e.preventDefault();inspect(i)}
   };
   probe.title='Tiempo relativo al inicio de la comparación y picos por intervalo con ganancia de escucha';
   inspect(0);
   showMatch(el('[data-tonal]'),clips,gains,ref.sr);
   highlightBand();
  }
  let ref=options.reference,audio=null,af=0,clips=null,gains,token=0,current=-1,serial=0;
  el('[data-name]').textContent=ref?.name||'Sin archivo';
  function stop(){
   ++serial;audio?.stop();audio=null;current=-1;line.hidden=true;cancelAnimationFrame(af);
   buttons.forEach(btn=>btn.setAttribute('aria-pressed','false'));
  }
  function clear(){
   const graph=el('canvas');
   graph.onpointermove=graph.onpointerdown=graph.onkeydown=null;graph.tabIndex=-1;
   for(const key of ['role','aria-valuemax','aria-valuenow','aria-valuetext'])graph.removeAttribute(key);graph.parentElement.style.removeProperty('--probe');
   el('[data-probe]').textContent='Sin análisis';
   heat.hidden=true;heat.querySelector('section').replaceChildren();
   ++token;stop();whole=clips=null;windows=[];dyn.textContent='';el('[data-timeline]').hidden=true;el('[data-segments]').replaceChildren();
   band.disabled=part.disabled=true;band.length=part.length=1;el('[data-tonal]').replaceChildren();
   buttons.forEach(btn=>btn.disabled=true);info.textContent='Prepara los fragmentos para comparar.';
   el('canvas').getContext('2d').clearRect(0,0,640,156);status.textContent='';
  }
  const file=el('input[type=file]');el('[data-file]').onclick=()=>file.click();
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;el('[data-file]').disabled=true;
   clear();ref=null;el('[data-name]').textContent='Sin archivo';const id=token;file.value='';status.textContent='Decodificando…';
   const render=el('[data-render]');render.disabled=check.disabled=true;
   try{
    const buf=await window.vdGetMasterCtx().decodeAudioData(await f.arrayBuffer());
    if(id!==token)return;
    ref={channels:[buf.getChannelData(0),buf.getChannelData(buf.numberOfChannels>1?1:0)],sr:buf.sampleRate};
    el('[data-name]').textContent=f.name;status.textContent='';
   }catch{if(id===token)status.textContent='No se pudo leer el archivo.';}
   finally{render.disabled=check.disabled=false;el('[data-file]').disabled=false;}
  };
  for(const field of [a,b,d,el('[data-align]')])field.oninput=()=>{if(ref)clear();};
  el('[data-render]').onclick=async e=>{
   const btn=e.currentTarget;clear();const id=token;
   try{
    if(!ref)throw Error('Carga una referencia de audio.');
    const sr=ref.sr,len=d.valueAsNumber,start=Math.round(sr*a.valueAsNumber),n=Math.round(len*sr);
    if([a,b,d].some(x=>!Number.isFinite(x.valueAsNumber)||!x.checkValidity())||start+n>ref.channels[0].length)throw Error('Revisa los tiempos. Selecciona entre 0,5 y 120 s dentro de ambos audios.');
    btn.disabled=check.disabled=true;el('[data-file]').disabled=true;status.textContent='Procesando solo el fragmento…';
    const {chans,report}=await options.mix(b.valueAsNumber,len,sr);
    if(id!==token)return;
    const ext=ref.channels.map(ch=>ch.subarray(start,start+n));
    // Use the loudest common window, even after an extended rest. Never
    // shift a repeated beat by an arbitrary period or hide inverted polarity.
    const alignment=el('[data-align]').checked?phase(ext,chans,sr):null;
    const lock=alignment&&(alignment.reliable||alignment.before>=.98);
    const lag=alignment?.reliable?Math.round(alignment.lag):0;
    const sync=!alignment?'sin alinear':(lock?'ajuste '+(1000*lag/sr).toFixed(2)+' ms':'alineación ambigua · sin ajuste')+
     (alignment.invert&&alignment.score<=-.55?' · posible polaridad invertida':'');
    const l=Math.max(0,-lag),r=Math.max(0,lag),size=Math.min(n-l,chans[0].length-r);
    clips=[ext.map(ch=>ch.subarray(l,l+size)),chans.map(ch=>ch.subarray(r,r+size))];
    const measurements=clips.map(ch=>describe(ch,sr));
    gains=match(...measurements);
    info.textContent=measurements.map((m,i)=>(i?'B':'A')+'   '+m.lufsI.toFixed(1)+' LUFS   ·   '+m.truePeakDb.toFixed(1)+' dBTP   ·   S/M '+m.width.toFixed(1)+' dB').join('\n');
    if(Number.isFinite(report.gainReductionDb)&&Number.isFinite(report.averageGrDb)){
     info.textContent+='\nLimitador B · reducción máx. '+report.gainReductionDb.toFixed(2)+' dB · media '+report.averageGrDb.toFixed(2)+' dB';
    }
    whole=clips;
    for(let j=0;j<edges.length-1&&edges[j]<sr/2;j++)band.add(new Option(edges[j]+'–'+Math.min(edges[j+1],sr/2)+' Hz',j));
    // Equal divisions avoid a final sliver and keep both sources sample-aligned.
    const count=Math.min(96,Math.floor(size/(sr*.5)));
    if(count>1)for(let j=0;j<count;j++){
     const l=Math.round(size*j/count),r=Math.round(size*(j+1)/count);
     windows.push([l,r]);part.add(new Option((l/sr).toFixed(2)+'–'+(r/sr).toFixed(2)+' s',j));
    }
    band.disabled=false;part.disabled=!windows.length;timeline();
    chooseWindow();
    heat.hidden=false;
    drawBands(heat,whole,sr,gains,windows.length?windows:[[0,size]],false,()=>id===token&&ui.open,(i,j)=>{
     band.value=String(i);part.value=windows.length?String(j):'-1';part.onchange({target:part});
    }).catch(e=>{if(token===id)heat.querySelector('output').textContent=e.message;});
    if(id!==token)return;
    status.textContent='Escucha a '+(measurements[0].lufsI+db(gains[0])).toFixed(1)+' LUFS · '+sync+' · '+report.clippedSamples+' muestras recortadas en B';
    buttons.forEach(button=>button.disabled=false);
   }catch(err){if(id===token)status.textContent=err.message;}
   finally{btn.disabled=check.disabled=false;el('[data-file]').disabled=false;}
  };
  function move(){if(!audio)return;line.style.left=100*audio.position()+'%';af=requestAnimationFrame(move);}
  buttons.forEach((btn,k)=>btn.onclick=async()=>{
   const ctx=window.vdGetMasterCtx(),id=++serial;
   try{
    await ctx.resume();if(!clips||serial!==id)return;
    if(ctx.sampleRate!==ref.sr)throw Error('Recarga la referencia a la frecuencia actual del motor.');
    if(!audio){audio=player(ctx,clips,gains,el('select').value,window.__vdUtilApi?.ensureChain(ctx).output||ctx.destination,+band.value);line.hidden=false;move();}
    audio.choose(k);current=k;buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(k===i)));
   }catch(e){stop();status.textContent=e.message;}
  });
  function highlightBand(){
   for(const row of ui.querySelectorAll('[data-solo]'))row.setAttribute('aria-pressed',String(row.dataset.solo===band.value));
  }
  band.onchange=()=>{highlightBand();audio?.listen(+band.value);};
  el('[data-tonal]').onclick=e=>{
   const b=e.target.closest('[data-solo]');if(!b)return;
   band.value=b.dataset.solo===band.value?'-1':b.dataset.solo;
   band.onchange();
  };
  el('select').onchange=part.onchange=e=>{
   const k=current;stop();if(!whole)return;
   if(e.target===part)chooseWindow();
   if(k>=0)buttons[k].click();
  };
  el('[data-stop]').onclick=stop;el('[data-close]').onclick=()=>ui.close();
  ui.onclose=()=>{revision++;clear();ref=null;ui.remove();options.onClose?.();};
  ui.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')ui.close();};
  ui.showModal();
  if(options.paired){
   el('[data-file]').hidden=true;
   for(const field of [a,b,d,el('[data-align]')])field.parentElement.hidden=true;
   el('[data-render]').click();
  }
 }
 return Object.freeze({open,describe,match,balance,phase,dynamics,spectralSlice});
})();
 Object.defineProperty(window,'VigilioReferenceLab',{configurable:true,writable:true,value:api});
 return api;
}});
