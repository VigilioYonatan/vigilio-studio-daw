/* Academy v326 */
'use strict';
(function(scope){
const topics={
 gain:[5,1,39],pan:[5,3],eq8:[5,6],comp:[5,9],side:[5,12],overlap:[5,7],low:[5,14],
 dyneq:[5,18],multidyn:[5,19],parallel:[5,20],space:[5,21],echo:[5,22],ms:[5,23],bus:[5,24],
 resonance:[5,26],serial:[5,30],gate:[5,31],mb:[5,32],fader:[5,34],returns:[5,37],
 pre:[6,0,1,2,3,4,15,16,24,38],limit:[6,10,26],masterFx:[6,12],masterMB:[6,18],
 markers:[2,1,2,14],movement:[2,9,12,17],lane:[2,16,33],pause:[2,20],long:[2,32],
 intro:[2,4],build:[2,5,13],drop:[2,6,43],breakdown:[2,7],outro:[2,8],recycle:[2,21,27,34]
};
const links=Object.fromEntries(Object.entries(topics).map(([k,[c,...ids]])=>[k,ids.map(i=>c+'//'+i)]));
const db=v=>v>0?(20*Math.log10(v)).toFixed(1)+' dB':'−∞ dB';
const fixed=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'—';
const atBar=v=>'C. '+Number((v+1).toFixed(3));
function reference(p,o,k){
 const t=Object.hasOwn(o,k+'Id')?p.tracks.find(t=>o[k+'Id']!=null&&t.id===o[k+'Id']):p.tracks[o[k]];
 return t?.kind!=='bus'?t:null
}
function inspect({p,t,add,start,end,devices,meta,peers,visible,events,drums}){
 const facts=[];
 function tell(type,text,task,dev,possible=false){
  facts.push(text);
  add(type,possible?54:66,text,task,possible?'possible':'fact',links[type],dev?.id)
 }
 if(!visible.length)return facts;
 if(Number.isFinite(t.vol))tell('gain','Fader base · '+db(t.vol)+'.','Comprueba el margen del audio medido antes de subir nivel.');
 if(Number.isFinite(t.pan))tell('pan','Pan base · '+(t.pan===0?'Centro':fixed(Math.abs(t.pan)*100,0)+' % '+(t.pan<0?'L':'R'))+'.','Escucha el centro y los lados. Comprueba la suma mono.');
 const bus=p.tracks.find(v=>v.kind==='bus'&&v.id===t.busId);
 if(bus)tell('bus','Ruta · '+t.name+' → '+bus.name+'.','Revisa el bus antes de atribuir el color al instrumento.');
 if(t.sendA>0||t.sendB>0)tell('returns','Sends A/B · '+fixed(t.sendA??0,2)+' / '+fixed(t.sendB??0,2)+'.','Prueba los retornos apagados en la copia.');
 const source=reference(p,t,'scSource');
 if(source&&source!==t&&t.scDepth>0)tell('side','Sidechain de pista · '+source.name+' → '+t.name+' · '+fixed(t.scDepth,2),'Contrasta el pulso del disparador con el nivel de la pista.');
 for(const d of devices){
  const q=d.params||{},label=meta.get(d.type)?.name||d.type;
  const fx=(k,desc,task)=>tell(k,label+' · '+desc,task,d);
  if(d.type==='eq8'){
   const bands=(q.bands||[]).filter(b=>b.on);
   if(bands.length)fx('eq8',bands.map(b=>b.t+' '+b.f+' Hz · '+fixed(b.g)+' dB · Q '+fixed(b.q,2)).join(' / '),'Desactiva el EQ y busca el cambio por zonas.');
  }
  if(d.type==='comp')fx('comp','Threshold '+fixed(q.threshold)+' dB · Ratio '+fixed(q.ratio)+'∶1 · Attack '+fixed(q.attack)+' ms · Release '+fixed(q.release)+' ms.','Mide la reducción y compara el ataque con bypass.');
  if(q.scMode==='audio'){
   const key=reference(p,q,'audioKey');
   if(key&&key!==t)fx('side','Detector externo · '+key.name,'Escucha el efecto en mezcla para conservar el disparador.');
  }
  if(['gate','dyneq','multidyn','mb','resonance'].includes(d.type))fx(d.type,'habilitado','Alterna el bypass y compara el cuerpo del sonido.');
  if(d.type==='rack')fx(q.ms?'ms':'parallel',(q.ms?'Mid/Side':'Paralelo')+' · '+(q.chains||[]).map(c=>c.name).join(' / '),'Prueba el rack completo con y sin procesamiento.');
  if(d.type==='convolver'||d.type==='trackfx'&&q.revMix>0)fx('space','Mezcla de espacio '+fixed(q.revMix??q.wet)+' %.','Escucha el final de las notas en bypass.');
  if(d.type==='trackfx'&&q.dlMix>0)fx('echo','Delay '+q.dlTime+' ms · Feedback '+q.dlFb+' %.','Cuenta las repeticiones contra el pulso.');
 }
 if(devices.filter(d=>['comp','gluebus'].includes(d.type)).length>=2)tell('serial','Varios compresores habilitados en serie.','Evalúa la función de cada etapa por separado.');
 if(peers.length)tell('overlap','Coincide con '+peers.slice(0,3).join(', ')+'.','Mide ambas pistas. Compartir una banda no demuestra enmascaramiento.',null,true);
 if(!drums&&events.some(n=>n.p<48)&&p.tracks.some(v=>v.kind==='drum'&&peers.includes(v.name)))tell('low','Notas graves y Drums en el tramo.','Aísla el Kick y el grave antes de decidir si compiten.',null,true);
 const m=p.master;
 if(m){
  tell('pre','Bus Master disponible.','Mide el fragmento completo antes y después del máster.');
  if(m.limiterOn!==false)tell('limit','Limiter · Techo '+fixed(Math.max(-12,Math.min(-.1,m.ceilDb??-1)))+' dB.','Compara el True Peak de salida con el techo configurado.');
  if(m.masterBands?.on)tell('masterMB','Bandas del Master activadas.','Revisa si se conserva el movimiento de la mezcla.');
  const on=m.devices?.filter(d=>d.on);
  if(on?.length)tell('masterFx','Master · '+on.map(d=>meta.get(d.type)?.name||d.type).join(' → '),'Revisa el orden antes de ajustar el nivel final.');
 }
 const points=Object.entries(t.automation||{}).filter(([,a])=>Array.isArray(a)&&a.some(n=>n.bar>=start&&n.bar<end));
 if(points.length)tell('lane','Carriles con puntos · '+points.map(([k])=>k).join(', '),'Escucha el paso de un compás al siguiente.');
 if(points.some(([k])=>k==='vol'))tell('fader','Automatización de volumen en el tramo.','El valor base no describe toda la evolución.');
 const markers=(p.locators||[]).filter(l=>l.bar<end).sort((a,b)=>a.bar-b.bar);
 const active=markers.filter(l=>l.bar<=start).at(-1);
 for(const l of markers.filter(l=>l===active||l.bar>start)){
  const desc=atBar(l.bar)+' · Marcador «'+l.name+'».';
  tell('markers',desc,'Selecciona dos comienzos en Arreglo y compara sus entradas.');
  for(const k of ['intro','build','drop','breakdown','outro'])if(new RegExp('\\b'+k+(k==='build'?'(?:[ -]?up)?':'')+'\\b','i').test(l.name))tell(k,desc,'El nombre propone una función. Confírmala escuchando el contraste.',null,true);
 }
 if(visible.some(c=>c.start>start||c.start+c.len<end))tell('movement','Inicio o final de clip dentro del tramo.','Busca una entrada o salida de capa. Comprueba si el nivel cambia.');
 if(visible.some(c=>c.len>=8))tell('long','Clip de al menos ocho compases.','Escucha cómo se sostiene frente a las capas breves.');
 const sorted=visible.slice().sort((a,b)=>a.start-b.start);
 let until=start;
 for(const c of sorted){
  if(c.start>until){tell('pause','Hueco de clips en '+t.name+' desde '+atBar(until)+'.','Escucha si las colas llenan el hueco.');break}
  until=Math.max(until,c.start+c.len);
 }
 if(sorted.length>1){
  const f=sorted[0];
  const g=sorted.slice(1).find(c=>c.len===f.len&&f.notes?.length&&f.notes.length===c.notes?.length&&f.notes.every((n,i)=>['p','s','d','v','muted'].every(k=>n[k]===c.notes[i][k])));
  if(g)tell('recycle','Mismo patrón MIDI en '+atBar(f.start)+' y '+atBar(g.start)+'.','Identifica qué cambia en las otras capas.');
 }
 return facts
}
function edit(p,i,change,meter,start,end){
 const t=p.tracks[i];
 if(change==='returns'){
  t.sendA=t.sendB=0;
  for(const k of ['sendA','sendB'])for(const n of t.automation?.[k]||[])n.v=0;
 }else if(change==='center'){
  t.pan=0;for(const n of t.automation?.pan||[])n.v=.5;
 }else if(change==='chain'){
  for(const d of t.devices||[])if(d.type!=='midifx')d.on=false
 }else if(change==='straight'){
  for(const c of p.clips){
   if(c.track!==i||!c.notes?.length||c.arrMuted||c.muted)continue;
   const steps=meter(p,c.start).stepsPerBar;
   const first=Math.max(0,start-c.start)*steps,last=Math.min(c.len,end-c.start)*steps;
   for(const n of c.notes){
    if(n.muted||n.s<first||n.s>=last)continue;
    // Keep the last attack audible, even when rounding would push it past the cut.
    const next=Math.round(n.s);
    if(next>=first&&next<last)n.s=next
   }
  }
 }
}
// Index activity independently of loudness. Names and counts never assert energy.
function timeline(p,start,end,meter){
 const bars=Array.from({length:end-start},(_,i)=>({bar:i+start,layers:new Set(),hits:0,audio:0,lanes:0}));
 for(const c of p.clips){
  const t=p.tracks[c.track];
  if(!t||t.mute||c.sessionOnly||c.arrMuted||c.muted||c.start>=end||c.start+c.len<=start)continue;
  for(let k=Math.max(start,Math.floor(c.start));k<Math.min(end,c.start+c.len);k++){
   const row=bars[k-start];row.layers.add(c.track);if(c.kind==='audio')row.audio++;
  }
  if(c.notes?.length){
   const spb=meter(p,c.start).stepsPerBar;
   for(const n of c.notes)if(!n.muted){
    const row=bars[Math.floor(c.start+n.s/spb)-start];if(row)row.hits++
   }
  }
 }
 for(const t of p.tracks)for(const lane of Object.values(t.automation||{}))if(Array.isArray(lane))for(const pt of lane){
  const row=bars[Math.floor(pt.bar)-start];if(row)row.lanes++
 }
 return bars
}
function score(p,range,meter,flip=false){
 const {track,start,end}=range,t=p.tracks[track],m=meter(p,start),bars=end-start;
 const drums=t.kind==='drum',notes=[];
 if(!Number.isInteger(m.bpm)||m.bpm>220||![4,8].includes(m.tsDen)||t.pluginId==='vperc')return null;
 if(!Number.isInteger(bars)||bars<1||bars>16||m.bpm<40)return null;
 if(p.tempoMap?.some(event=>event.bar>start&&event.bar<end&&
    (event.bpm!==m.bpm||event.tsNum!==m.tsNum||event.tsDen!==m.tsDen)))return null;
 const clips=p.clips.filter(c=>c.track===track&&!c.muted&&!c.arrMuted&&!c.sessionOnly&&c.start<end&&c.start+c.len>start);
 if(clips.some(c=>c.kind==='audio'))return null;
 for(const c of clips){
  const spb=meter(p,c.start).stepsPerBar;
  if(spb!==m.stepsPerBar)return null;
  for(const n of c.notes||[]){
   const x=n.s+(c.start-start)*spb;
   if(n.muted||x>=bars*spb)continue;
   if(x<0){if(x+n.d>1e-6)return null;continue}
   if(!Number.isFinite(x)||!Number.isFinite(n.d)||!Number.isInteger(n.p))return null;
   const s=flip?(bars-1-Math.floor(x/spb))*spb+x%spb:x;
   if(n.p<24||n.p>96||!Number.isInteger(n.v)||n.v<1||n.v>127||n.d<.25||s+n.d>bars*spb+1e-6||flip&&x%spb+n.d>spb+1e-6)return null;
   notes.push({p:n.p,v:n.v,d:n.d,s})
  }
 }
 if(!notes.length||notes.length>128)return null;
 const same=clips.every(c=>c.scaleRoot===clips[0].scaleRoot&&c.scaleMode===clips[0].scaleMode);
 const guide=same&&Number.isInteger(clips[0].scaleRoot)&&clips[0].scaleMode?{scaleRoot:clips[0].scaleRoot,scaleMode:clips[0].scaleMode}:{};
 return {title:'Estudio · '+(flip?'Orden inverso':'Fragmento MIDI'),exercise:true,bars,bpm:m.bpm,tsNum:m.tsNum,tsDen:m.tsDen,...guide,
  tracks:[{kind:drums?'drum':'serum',name:drums?'Drums':'Melody',notes:notes.sort((a,b)=>a.s-b.s)}]}
}
const bands=[20,60,120,250,500,1000,2000,4000,8000,16000,20000];
async function spectrum(buffer,signal){
 const n=4096,real=new Float64Array(n),imag=new Float64Array(n);
 const power=new Float64Array(bands.length-1),win=Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/n));
 const frames=Math.min(24,Math.ceil(buffer.length/n));
 for(let f=0;f<frames;f++){
  if(f%6===0)await new Promise(resolve=>setTimeout(resolve,0));
  signal.throwIfAborted();
  const start=Math.max(0,Math.round(f*(buffer.length-n)/Math.max(1,frames-1)));
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
   const samples=buffer.getChannelData(ch);
   for(let i=0;i<n;i++)real[i]=(samples[start+i]||0)*win[i];
   imag.fill(0);scope.vdSpectrumFFT(real,imag);
   for(let k=1,b=0;k<n/2;k++){
    const hz=k*buffer.sampleRate/n;
    if(hz<bands[0])continue;
    while(hz>=bands[b+1])b++;
    if(b>=power.length)break;
    power[b]+=real[k]*real[k]+imag[k]*imag[k]
   }
  }
 }
 const sum=power.reduce((a,b)=>a+b,0);
 return Array.from(power,v=>sum?v/sum:0)
}
function match(rows){
 const active=rows.filter(r=>r.report.samplePeakDb>-95&&r.report.rmsDb>-95);
 const lufs=active.length&&active.every(r=>r.report.lufsI>-70&&r.buffer.duration>=.4);
 const unit=lufs?'lufsI':'rmsDb';
 const target=Math.min(...active.map(r=>r.report[unit]));
 const gain=Math.min(0,...active.map(r=>-1-r.report.truePeakDb-(target-r.report[unit])));
 for(const row of rows)row.gain=active.includes(row)?10**((target-row.report[unit]+gain)/20):0;
 return lufs?'LUFS-I':'RMS'
}
function mono(buffer){
 const output=new AudioBuffer({length:buffer.length,numberOfChannels:2,sampleRate:buffer.sampleRate});
 const l=buffer.getChannelData(0),r=buffer.getChannelData(1),v=output.getChannelData(0);
 for(let i=0;i<v.length;i++)v[i]=(l[i]+r[i])/2;
 output.copyToChannel(v,1);return output
}
function mount({$,tools,academy,get,stop,listen,say}){
 let controller,rows=[],hidden=-1,heard=new Set(),generation=0,transfer=null,practice=null,active=false;
 const el=(parent,tag,label)=>{const node=document.createElement(tag);node.textContent=label;parent.append(node);return node};
 const choose=(id,list,value)=>{
  const select=$(id);select.replaceChildren(...list.map(([key,label])=>new Option(label,key)));
  if(list.some(([key])=>String(key)===String(value)))select.value=value;
 };
 const info=message=>$('labStatus').textContent=message;
 function cancel(){
  if(controller)info('Preparación cancelada. Puedes volver a comparar.');
  controller?.abort();controller=null;
  $('measureLab').disabled=false
 }
 function clear(){
  cancel();generation++;rows=[];hidden=-1;heard.clear();transfer=null;
  $('readings').replaceChildren();$('tests').replaceChildren();$('labStatus').textContent='';
  $('printLab').disabled=true;$('labListen').hidden=true;$('labFeedback').textContent='';$('labQuiz').hidden=true;
  $('readings').hidden=false
 }
 function reset(){
  clear();practice=null;active=false;$('productionPanel').hidden=true;$('openProduction').setAttribute('aria-expanded','false');
  $('labReference').value='';$('labFacts').replaceChildren();$('barMap').replaceChildren();
  for(const key of ['labVariant','labSection','labPartner'])$(key).replaceChildren()
 }
 function refresh(){
  if(!active)return;
  clear();
  const {project:p,track:t,range:r}=get();
  const tracks=p.tracks.flatMap((v,i)=>i===r.track||v.kind==='bus'?[]:[[i,v.name]]);
  choose('labPartner',tracks,$('labPartner').value);
  const len=r.end-r.start,max=Math.max(0,Math.floor(p.bars)-len);
  const markers=(p.locators||[]).slice().sort((a,b)=>a.bar-b.bar);
  const choices=new Set([...markers.map(v=>Math.floor(v.bar)),r.start+len,r.start-len,0]);
  const sections=[...choices].filter(v=>v>=0&&v<=max&&v!==r.start).sort((a,b)=>a-b);
  const next=markers.find(v=>v.bar>r.start&&v.bar<=max);
  choose('labSection',sections.map(v=>[v,atBar(v)+' · '+(markers.find(l=>l.bar===v)?.name||'Tramo')]),Math.floor(next?.bar??r.start+len));
  $('labBar').max=max+1;$('labBar').value=Number($('labSection').value)+1;
  $('labSection').disabled=!sections.length;
  const variants=[['trim','Fader −6 dB'],['center','Pan al centro'],['returns','Sin envíos A/B'],['chain','Bypass de cadena de audio']];
  for(const d of t.devices||[])if(d.on&&d.id&&d.type!=='midifx')variants.push(['fx:'+d.id,'Bypass · '+(d.name||d.type)]);
  choose('labVariant',variants,'fx:'+$('device').value);
  $('labFacts').replaceChildren();
  for(const text of get().data?.facts||[])el($('labFacts'),'p',text);
  configure()
 }
 function configure(){
  clear();practice=null;
  const {project:p,range:r}=get(),mode=$('labMode').value;
  for(const id of ['mix','master','arrange','practice'])$('lab_'+id).hidden=mode!==id;
  $('labScope').textContent=p.tracks[r.track].name+' · '+atBar(r.start)+'–'+r.end+' · '+({mix:'A mezcla · B cambio · C sin esta pista',master:'A premáster · B máster · C mono o referencia',arrange:'A tramo actual · B otro tramo · C orden B → A',practice:'A original · B rejilla de semicorcheas · C sin la pista'})[mode];
  if(mode==='mix'&&$('labCompare').value==='overlap')$('labScope').textContent='A pista en Solo · B segunda pista en Solo · C mezcla completa';
  $('labVariant').hidden=$('labCompare').value==='overlap';$('labPartner').hidden=!$('labVariant').hidden;
  $('barMap').replaceChildren();
  if(mode==='arrange'){
   const from=Math.max(0,r.start-4),to=Math.min(Math.ceil(p.bars),from+16);
   for(const row of timeline(p,from,to,tools.meter)){
    const b=el($('barMap'),'button',String(row.bar+1));
    b.type='button';b.style.setProperty('--height',Math.min(100,row.layers.size*8)+'%');
    const label=atBar(row.bar)+' · '+row.layers.size+' pistas con clips · '+row.hits+' ataques MIDI · '+row.audio+' clips de audio · '+row.lanes+' puntos de automatización.';
    b.title=label;b.setAttribute('aria-label',label);
    b.onclick=()=>{stop();clear();$('labMapInfo').textContent=label;if(row.bar<+$('labBar').max)$('labBar').value=row.bar+1}
   }
   $('labMapInfo').textContent='Altura por número de pistas con clips. Toca una columna para ver los datos y elegir B.'
  }
  if(mode==='practice'){
   practice=score(p,r,tools.meter,$('labFlip').checked);
   $('labMidi').hidden=!practice;
   $('labTransfer').textContent=practice?practice.tsNum+'/'+practice.tsDen+' · '+practice.bpm+' BPM · '+practice.tracks[0].notes.length+' notas. Copia MIDI con instrumento de práctica. Insertar conserva el tempo de destino.':'Sin transferencia exacta. Usa un tramo MIDI sencillo con notas completas, hasta 128, compás constante y tempo fijo de 40 a 220 BPM enteros.'
  }
  info('Medición bajo demanda · Detén el transporte.')
 }
 function open(mode,item){
  stop();
  if(active&&!mode){reset();return}
  if(mode)$('labMode').value=mode;
  active=true;$('productionPanel').hidden=false;$('openProduction').setAttribute('aria-expanded','true');
  refresh();
  if(mode==='mix'&&item){
   const variant=item.deviceId?'fx:'+item.deviceId:({pan:'center',returns:'returns',bus:'returns'})[item.concept]||'trim';
   $('labCompare').value=['overlap','low'].includes(item.concept)?'overlap':'chain';
   if([...$('labVariant').options].some(o=>o.value===variant))$('labVariant').value=variant;
   configure()
  }
  $('labMode').focus();$('productionPanel').scrollIntoView({block:'nearest'})
 }
 $('labEvidence').onclick=()=>{$('labFacts').hidden=!$('labFacts').hidden;$('labEvidence').setAttribute('aria-expanded',String(!$('labFacts').hidden))};
 $('openProduction').onclick=()=>open();
 for(const id of ['labMode','labCompare','labFlip'])$(id).onchange=()=>{stop();configure()};
 $('labSection').onchange=()=>{$('labBar').value=Number($('labSection').value)+1;stop();clear()};
 for(const id of ['labVariant','labBar','labPartner','labReference','refOffset'])$(id).onchange=()=>{stop();clear()};
 async function prepare(){
  stop();clear();
  const {project:p,file,range:r,track:t}=get(),mode=$('labMode').value;
  const job=controller=new AbortController(),signal=job.signal;
  const render=async(label,change={})=>{
   signal.throwIfAborted();info('Preparando '+label+'…');
   const result=await tools.render(p,file,{...r,layer:'mix',measure:true,...change},signal);
   signal.throwIfAborted();return {...result,label}
  };
  const analyze=async(label,buffer)=>({...await tools.inspectBuffer(buffer,signal),label});
  $('measureLab').disabled=true;
  try{
   let a,b,c;
   if(mode==='mix'&&$('labCompare').value==='overlap'){
    if(!$('labPartner').value)throw Error('Selecciona una segunda pista.');
    a=await render(t.name,{layer:'solo'});
    const i=+$('labPartner').value;
    b=await render(p.tracks[i].name,{track:i,layer:'solo'});
    c=await render('Mezcla')
   }else if(mode==='master'){
    a=await render('Premáster');b=await render('Máster',{master:true});
    const f=$('labReference').files[0];
    if(f){
     if(f.size>48000000)throw Error('Usa una referencia de menos de 48 MB.');
     const context=new OfflineAudioContext(2,1,48000),ref=await context.decodeAudioData(await f.arrayBuffer());
     signal.throwIfAborted();
     const offset=Math.round(Number($('refOffset').value)*48000);
     if(!Number.isSafeInteger(offset)||offset<0||ref.length-offset<b.buffer.length)throw Error('La referencia debe cubrir toda la duración desde el inicio elegido.');
     const buffer=new AudioBuffer({numberOfChannels:2,sampleRate:48000,length:b.buffer.length});
     for(let i=0;i<2;i++)buffer.copyToChannel(ref.getChannelData(Math.min(i,ref.numberOfChannels-1)).subarray(offset,offset+buffer.length),i);
     c=await analyze('Referencia',buffer)
    }else c=await analyze('Máster en mono',mono(b.buffer))
   }else if(mode==='arrange'){
    const start=Number($('labBar').value)-1,end=start+r.end-r.start;
    if(!Number.isInteger(start)||start<0||end>p.bars||start===r.start)throw Error('Elige otro inicio con suficientes compases.');
    a=await render(atBar(r.start));b=await render(atBar(start),{start,end});
    const joined=new AudioBuffer({numberOfChannels:2,length:a.buffer.length+b.buffer.length,sampleRate:48000});
    for(let ch=0;ch<2;ch++){
     joined.copyToChannel(b.buffer.getChannelData(ch),ch);
     joined.copyToChannel(a.buffer.getChannelData(ch),ch,b.buffer.length);
     const x=joined.getChannelData(ch),cut=b.buffer.length;
     for(let j=0;j<192;j++){x[cut-1-j]*=j/192;x[cut+j]*=j/192}
    }
    c=await analyze('B → A · corte de práctica',joined)
   }else{
    const variant=mode==='practice'?'straight':$('labVariant').value;
    const id=variant.startsWith('fx:')?variant.slice(3):null;
    const grId=t.devices?.find(d=>d.on&&d.type==='comp'&&(!id||id===d.id))?.id;
    a=await render('Original',{grId});
    b=await render(mode==='practice'?'Rejilla':$('labVariant').selectedOptions[0].textContent,id?{device:id}:variant==='trim'?{trim:true}:{productionEdit:variant});
    c=await render('Sin '+t.name,{layer:'mute'})
   }
   const set=[a,b,c];
   for(const row of set)row.power=await spectrum(row.buffer,signal);
   signal.throwIfAborted();
   const unit=match(set);
   if(!set.some(r=>r.gain))throw Error('No hay señal en este tramo.');
   rows=set;display(mode);info('Escucha igualada por '+unit+' · Cifras antes de igualar · 48 kHz, float 32.');
  }catch(error){if(!signal.aborted)info(error.message)}
  finally{if(controller===job){controller=null;$('measureLab').disabled=false}}
 }
 function display(mode){
  const body=$('readings');
  if(mode==='arrange'){
   const {project:p,range:r}=get(),start=+$('labBar').value-1;
   for(const [i,first] of [r.start,start].entries()){
    const stats=timeline(p,first,first+r.end-r.start,tools.meter);
    el(body,'p','AB'[i]+' · '+stats.map(s=>atBar(s.bar)+' · '+s.layers.size+' capas · '+s.hits+' ataques · '+s.lanes+' puntos').join(' / '));
   }
   const [a,b]=rows.map(v=>v.report.lufsI);
   if(a>-70&&b>-70)el(body,'p','B frente a A · '+fixed(b-a)+' LU antes de igualar. Compara la densidad con la sonoridad medida.');
  }
  const table=el(body,'table','');
  const line=(title,fn)=>{
   const row=el(table,'tr','');el(row,'th',title);
   for(const entry of rows)el(row,'td',fn(entry.report,entry))
  };
  line('Sin igualar',(_,row)=>'ABC'[rows.indexOf(row)]);
  for(const [title,k] of [['Pico dBFS','samplePeakDb'],['True Peak dBTP','truePeakDb'],['RMS dBFS','rmsDb'],['LUFS-I','lufsI'],['LUFS-M máx.','lufsM'],['LUFS-S máx.','lufsS'],['LRA · LU','lra'],['Correlación','correlation'],['GR limiter máx.','gainReductionDb'],['GR comp. observada','compressorGR'],['Muestras ≥ 0,9999','clippedSamples']]){
   if(!rows.some(row=>Number.isFinite(row.report[k])&&(k!=='gainReductionDb'||row.report.limiterEnabled)))continue;
   line(title,(r,e)=>!e.gain||k==='gainReductionDb'&&!r.limiterEnabled||k==='lufsS'&&e.buffer.duration<3||k==='lra'&&e.buffer.duration<10?'—':fixed(r[k],k==='clippedSamples'?0:k==='correlation'?2:1))
  }
  line('Crest · dB',(r,e)=>e.gain?fixed(r.samplePeakDb-r.rmsDb):'—');
  for(const [i,row] of rows.entries()){
   el(body,'p','ABC'[i]+' · '+row.label+' · '+fixed(row.buffer.duration,2)+' s'+(!row.gain?' · Sin señal':''));
   const plot=el(body,'div','');plot.className='labBands';
   row.power.forEach((v,j)=>{
    const bar=el(plot,'span','');bar.style.height=100*Math.sqrt(v)+'%';
    bar.title=bands[j]+'–'+bands[j+1]+' Hz · '+fixed(v*100)+' %'
   })
  }
  el(body,'small','Energía relativa por bandas de 20 Hz a 20 kHz · FFT por ventanas. Valores del fragmento, no de toda la sesión.');
  if(mode==='master'){
   const r=rows[1].report;
   el(body,'p',rows[1].gain?(r.truePeakDb>0?'El pico reconstruido supera 0 dBTP. ':r.limiterEnabled&&r.truePeakDb>r.ceilDb+.05?'Revisa el techo del limitador. ':'')+'Salida · '+fixed(r.truePeakDb)+' dBTP · '+(r.limiterEnabled?'Techo '+fixed(r.ceilDb)+' dB':'Limiter desactivado')+'. Verifica de nuevo el archivo final tras codificar.':'Máster sin señal.');
   $('printLab').disabled=!rows[1].gain
  }
  if(mode==='mix'&&$('labCompare').value==='overlap'){
   const shared=rows[0].power.map((v,i)=>Math.min(v,rows[1].power[i])),i=shared.indexOf(Math.max(...shared));
   el(body,'p',shared[i]>0?'Mayor coincidencia relativa · '+bands[i]+'–'+bands[i+1]+' Hz. Compara A y B con C para decidir si compiten.':'Sin datos compartidos suficientes.')
  }
  $('labListen').hidden=false;
  for(let i=0;i<3;i++)$('listen'+'ABC'[i]).disabled=!rows[i].gain;
  const quiz=$('tests');
  if(rows[0].gain&&rows[1].gain){
   const diff=rows[0].report.truePeakDb-rows[1].report.truePeakDb;
   el(quiz,'p','¿Qué versión tiene mayor True Peak antes de igualar? Considera empate hasta 0,1 dB.');
   for(const [i,title] of ['A','B','Empate'].entries()){
    const b=el(quiz,'button',title);
    b.onclick=()=>{$('labFeedback').textContent=(i===(Math.abs(diff)<=.1?2:diff>0?0:1)?'Correcto. ':'Revisa los picos. ')+'A − B = '+fixed(diff,3)+' dB.'}
   }
  }
 }
 function play(i){
  if(!rows[i]?.gain)return;
  listen(rows[i].buffer,rows[i].gain);
  if(hidden<0)heard.add(i);
 }
 for(let i=0;i<3;i++){
  $('listen'+'ABC'[i]).onclick=()=>play(i);
  $('pick'+'ABC'[i]).onclick=()=>{
   if(hidden<0)return;
   $('labFeedback').textContent=i===hidden?'Correcto. Era '+rows[i].label+'.':'Era '+'ABC'[hidden]+'. Compara el ataque, los graves y las colas.';
   hidden=-1;$('labQuiz').hidden=true;$('readings').hidden=false
  }
 }
 $('listenX').onclick=()=>{
  if(hidden<0){
   const list=[...heard].filter(i=>rows[i].gain);
   const distinct=[];
   for(const i of list){
    if(distinct.some(j=>{
     if(rows[i].buffer.length!==rows[j].buffer.length)return false;
     let sum=0,energy=0;
     for(let ch=0;ch<2;ch++){
      const a=rows[i].buffer.getChannelData(ch),b=rows[j].buffer.getChannelData(ch);
      for(let k=0;k<a.length;k+=4){
       const x=a[k]*rows[i].gain,y=b[k]*rows[j].gain;
       sum+=(x-y)**2;energy+=x*x+y*y
      }
     }
     return sum<=energy*1e-6
    }))continue;
    distinct.push(i)
   }
   if(distinct.length<2){info('Escucha primero dos versiones distintas con señal.');return}
   hidden=distinct[Math.floor(Math.random()*distinct.length)];
   for(let i=0;i<3;i++)$('pick'+'ABC'[i]).hidden=!distinct.includes(i);
   $('labFeedback').textContent='Identifica X sin mirar las medidas.';$('labQuiz').hidden=false;$('readings').hidden=true
  }
  play(hidden)
 };
 $('measureLab').onclick=prepare;
 $('printLab').onclick=async()=>{
  const b=rows[1]?.buffer;if(!b||$('labMode').value!=='master')return;
  const id=generation;
  try{
   const blob=await tools.studyWav(b);
   if(id!==generation)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Estudio-Master-48k-float32.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
  }catch(e){if(id===generation)info(e.message)}
 };
 function insert(bar){
  if(!practice)return;
  try{stop();academy.insertTheory(practice,bar);info('Copia MIDI añadida. Deshacer revierte la inserción.')}catch(e){info(e.message)}
 }
 $('labInsert').onclick=()=>insert(0);
 $('labInsert').ondragstart=e=>{
  if(!practice)return e.preventDefault();
  transfer=crypto.randomUUID();e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-vigilio-lesson',transfer)
 };
 $('labInsert').ondragend=()=>{transfer=null;academy.endTheoryDrag()};
 $('labNew').onclick=async()=>{
  const original=practice,id=generation;
  if(!original)return;
  try{
   stop();await academy.newTheory(original,()=>active&&generation===id&&practice===original,()=>info('Proyecto de práctica creado.'))
  }catch(e){info(e.message)}
 };
 return {open,refresh,reset,cancel,drop(id,bar){if(!transfer||id!==transfer||!active)return false;transfer=null;insert(bar);return true}}
}
scope.vdStudioLessons={mount,links,inspect,edit,timeline,score,spectrum,match};
})(globalThis);
