/* Vigilio drum-workshop v325 */
window.VigilioDrumWorkshop=(host,api)=>{
 'use strict';
 const {io,status,update,stop}=api,dp=window.VigilioDrumPatterns;
 const $=id=>host.querySelector('#dw'+id),all=s=>host.querySelectorAll(s);
 const labels={trans:'Transient Designer',eq:'Dynamic EQ',sat:'Tube',parallel:'Parallel Comp',glue:'Glue',room:'Room',clip:'Soft Clip'};
 const recipes={clean:[],punch:['trans','glue','clip'],carbon:['trans','eq','sat','parallel','clip'],space:['eq','sat','glue','room'],live:['parallel','room','glue']};
 const range=(id,label,min,max,n)=>'<label>'+label+' <output>'+n+'</output><input type="range" id="dw'+id+'" min="'+min+'" max="'+max+'" value="'+n+'"></label>';
 host.innerHTML=`<style>
 #dpLab{padding:12px;margin-top:10px;border-radius:8px;background:var(--tile);border:1px solid var(--line)}
 #dpLab .dw-flex{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:7px 0}
 #dpLab .dw-flex label{flex:1 1 100px}
 #dpLab small{display:block;line-height:1.5;color:var(--dim);margin:6px 0}
 #dpLab input[type=checkbox]{width:15px;vertical-align:middle;accent-color:var(--a)}
 #dpLab select{max-width:100%;min-width:0}
 #dpLab .dw-slices{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px;margin-top:6px}
 #dpLab .dw-slices select{padding:5px 0;text-align:center}
 #dpLab .dw-slices label{text-align:center}
 #dpLab #dwReadout{font:12px/1.6 ui-monospace,monospace;color:var(--a);overflow-wrap:anywhere}
 #dpStudio button[aria-pressed=true],#dpLab button[aria-pressed=true]{background:var(--soft);border-color:var(--a);color:var(--a)}
 #dpLab [hidden]{display:none!important}
 @media(max-width:550px){#dpLab .dw-slices{grid-template-columns:repeat(4,minmax(0,1fr))}}
 </style>
 <section data-panel="chop">
 <div class="dw-flex"><label>Break MIDI · dos compases<select id="dwBreak">
 <option value="">Solo patrón</option><option value="pocket">Pocket · Rim</option><option value="fracture">Fracture · Toms</option>
 <option value="skip">Skip · Ghost Perc</option><option value="shuffle">Shuffle · Shaker</option></select></label>
 <button id="dwFlip">Invertir orden</button><button id="dwChop">Reordenar</button><button id="dwClear">Orden original</button></div>
 <small id="dwSliceTitle"></small><div class="dw-slices" id="dwSlices"></div>
 <small>Las ocho columnas son corcheas. El número indica qué corte MIDI sonará ahí. Rim y Ghost Perc usan síntesis o los samples acústicos que cargues en esos pads.</small>
 <div class="dw-flex"><label><input type="checkbox" id="dwLayer"> Audio Break</label>${range('Blend','Velocity · WAV',1,110,60)}</div>
 <small id="dwSource"></small>
 <label>Golpe · elige aquí o pulsa una celda ocupada<select id="dwHit"></select></label>
 <div class="dw-flex"><label>Retrigger<select id="dwRepeat"><option value="1">Único</option><option value="2">Doble</option><option value="3">Tresillo</option><option value="4">Cuatro</option><option value="5">Quintillo</option><option value="8">Ocho</option></select></label>
 <label>Intervalo total<select id="dwSpan"><option value="1">1/16</option><option value="2">1/8</option><option value="4">1/4</option></select></label>
 ${range('Pitch','Pitch · st',-12,12,0)}
 <label><input type="checkbox" id="dwRev"> Reverse</label><label><input type="checkbox" id="dwStutter"> Stutter ↓</label>
 <button id="dwUndoHit">Restaurar golpe</button></div>
 <small>El retrigger cabe dentro del compás. Stutter reduce la velocidad de cada repetición. Las ediciones de golpe siguen la posición de destino.</small>
 <div class="dw-flex"><button id="dwExtract">Extraer de mi clip</button><button id="dwCapture">Extraer de este compás</button>
 ${range('Groove','Aplicar Groove · %',0,100,100)}<button id="dwFree">Quitar Groove</button></div>
 <small id="dwMap"></small></section>
 <section data-panel="plan">
 <div class="dw-flex"><button id="dwSong">Recorrido · 32</button><label>Sección de este compás<select id="dwSection"></select></label><button id="dwRemove">Restaurar compás</button></div>
 <div id="dwPlan" class="dw-slices"></div><small id="dwTip"></small>
 <small>Selecciona un compás y cámbiale la sección. Al insertar en Arrangement, cada bloque continuo genera un clip. El Piano Roll recibe las notas en el clip abierto.</small></section>
 <section data-panel="bass">
 <label>Bass del proyecto · mismo tramo que la inserción<select id="dwBass"></select></label>
 <div class="dw-flex"><label>Ducking<select id="dwBand"><option value="low">Sub · banda baja</option><option value="mid">Banda media</option><option value="full">Banda completa</option></select></label>
 ${range('Depth','Profundidad · %',0,100,65)}${range('Cross','Cruce · Hz',50,600,135)}${range('Release','Retorno · ms',20,600,142)}</div>
 <div class="dw-flex"><label>Kick · duración<select id="dwDecay"><option value="0">Original</option>${[80,110,140,180,220,280,340].map(t=>'<option value="'+t+'">'+t+' ms</option>').join('')}</select></label>
 <label><input type="checkbox" id="dwInvert"> Ø Kick</label><label><input type="checkbox" id="dwMono" checked> Escucha mono</label>
 <button id="dwA">▶ A · Original</button><button id="dwB">▶ B · Ajuste</button></div>
 <small>Se mide el solapamiento y la correlación de graves. Revisa los huecos antes de la siguiente respuesta del Bass. El Shaper actúa en toda la pista con el Kick de esta página a partir de velocity 66.</small>
 <label><input id="dwUseBass" type="checkbox"> Aplicar ajustes de Kick y Shaper al insertar. Mono solo afecta a la escucha.</label></section>
 <section data-panel="bus">
 <label>Drum Bus · cadena de pista<select id="dwRecipe"><option value="clean">Sin procesar</option><option value="punch">Pulse · Punch</option><option value="carbon">Neuro · Carbon</option><option value="space">Half-time · Space</option><option value="live">Jungle · Room</option></select></label>
 <div class="dw-flex">${Object.entries(labels).map(([id,name])=>'<label><input type="checkbox" id="dw'+id+'"> '+name+'</label>').join('')}</div>
 <div class="dw-flex">${range('Trim','Salida · dB',-18,0,0)}<button id="dwDry">▶ A · Dry</button><button id="dwWet">▶ B · Bus</button></div>
 <small>A/B compara el par de compases seleccionado con RMS igualado y picos originales. Evalúa los pads y esta cadena antes del Master. Al insertar se añaden efectos editables a la pista completa, después de los existentes.</small>
 <label><input id="dwUseBus" type="checkbox"> Añadir esta cadena al insertar</label></section>
 <section data-panel="print">
 <div class="dw-flex"><button id="dwMidi">↓ MIDI · canal 10</button><button id="dwWav">↓ WAV · 48 kHz / 24 bits</button></div>
 <small>WAV imprime los Drums con los ajustes de Kick y Bus marcados para insertar. Duración exacta del loop. En MIDI estándar se conservan los golpes, el tempo y las velocidades. Guarda el .vdawpack para conservar instrumentos y articulaciones.</small></section>
 <div id="dwReadout" role="status"></div>`;
 let tab='',focus='',selectedSession=null,pair=null;
 const identity=()=>Array.from({length:8},(_,i)=>i);
 const bus=()=>({...Object.fromEntries(Object.keys(labels).map(k=>[k,$(k).checked])),trim:+$('Trim').value});
 const kick=()=>({invert:$('Invert').checked,decay:+$('Decay').value});
 const duck=()=>({depth:+$('Depth').value,band:$('Band').value,release:+$('Release').value,cross:+$('Cross').value});
 function finish(){
  const mix=$('UseBus').checked,bass=$('UseBass').checked;
  if(!mix&&!bass)return null;
  return {bus:mix?bus():{},kick:bass?kick():{},bassId:bass?$('Bass').value:'',duck:bass?duck():{}}
 }
 function read(text){$('Readout').textContent=text}
 function show(which){
  tab=tab===which?'':which;host.hidden=!tab;
  for(const el of host.parentNode.querySelectorAll('[data-studio]'))el.setAttribute('aria-pressed',el.dataset.studio===tab);
  for(const el of all('[data-panel]'))el.hidden=el.dataset.panel!==tab;
  read('');sync()
 }
 function reset(){
  for(const el of all('input')){if(el.type==='checkbox')el.checked=el.defaultChecked;else el.value=el.defaultValue}
  for(const el of all('select'))el.selectedIndex=0;
  focus='';selectedSession=null;pair=null;show('')
 }
 function sync(){
  const {snap,config:c,pattern:p,bar:b}=api.data;
  if(selectedSession!==snap){
   selectedSession=snap;
   $('Layer').disabled=!snap.loopInfo.name;
   $('Source').textContent=(snap.loopInfo.name?'WAV · '+snap.loopInfo.name:'Carga un loop de un compás en el pad '+snap.loopInfo.label+' sin capas y reabre el banco.')+' Usa el mismo BPM. Se disparan ocho cortes sin estirar el audio.';
   $('Bass').replaceChildren(new Option('Solo Kick · sin Shaper',''));
   for(const t of snap.project.tracks)if(!t.frozen&&!['drum','bus'].includes(t.kind))$('Bass').add(new Option(t.name,t.id))
  }
  if(!tab)return;
  if(tab==='plan'){
   $('Section').value=p.parts[b];
   $('Plan').replaceChildren(...p.parts.map((part,i)=>{
    const btn=document.createElement('button');btn.textContent=i+1;btn.title=dp.sections[part][0];
    btn.setAttribute('aria-label',(i+1)+' · '+btn.title);btn.setAttribute('aria-pressed',i===b);
    btn.style.borderBottom='3px solid hsl('+Object.keys(dp.sections).indexOf(part)*31+' 65% 62%)';
    btn.onclick=()=>document.querySelector('#dpBarsNav').children[i].click();return btn
   }));
   $('Tip').textContent='C. '+(b+1)+' · '+dp.sections[p.parts[b]].join(' · ');
  }
  if(tab==='chop'){
   $('SliceTitle').textContent='C. '+(b+1)+' · Cortes de 1/8';
   $('Break').value=c.breakType||'';
   const order=c.slices?.[b]||identity();
   [...$('Slices').querySelectorAll('select')].forEach((s,i)=>s.value=order[i]);
   const seen=new Set(),items=[];
   for(const n of p.notes)if(n.bar===b){
    const pos=n.origin??n.pos,key=dp.hitKey(b,n.lane,pos);
    if(seen.has(key)||n.lane==='ghost'&&pos%1)continue;
    seen.add(key);items.push(new Option(dp.lanes.find(l=>l[0]===n.lane)[1]+' · paso '+ +(pos+1).toFixed(2)+' · v'+n.v,key))
   }
   $('Hit').replaceChildren(...items);if(seen.has(focus))$('Hit').value=focus;
   focus=$('Hit').value;const h=c.hits?.[focus]||{};
   $('Repeat').value=h.repeat||1;$('Span').value=h.span||1;$('Pitch').value=h.pitch||0;
   $('Rev').checked=!!h.reverse;$('Stutter').checked=!!h.stutter;
   for(const k of ['Repeat','Pitch','Span','Rev','Stutter','UndoHit'])$(k).disabled=!focus;
   $('Map').textContent=c.grooveMap?'Groove aplicado · '+c.grooveMap.filter(Boolean).length+' posiciones con referencia de tiempo y velocidad.':'Selecciona un clip MIDI de este rack antes de abrir el banco o usa el compás actual.'
  }
  for(const el of all('input[type=range]'))el.previousElementSibling.value=el.value
 }
 function pick(lane,pos){
  if(tab!=='chop')return false;
  const {bar,pattern}=api.data;
  const n=pattern.notes.find(x=>x.bar===bar&&x.lane===lane&&Math.floor(x.pos)===pos);
  if(!n)return false;
  stop();focus=dp.hitKey(bar,lane,n.origin??n.pos);sync();return true
 }
 function order(next){
  const {config:c,bar:b}=api.data;
  (c.slices??={})[b]=next;update()
 }
 for(const i of identity()){
  const label=document.createElement('label'),s=document.createElement('select');
  label.textContent='→ '+(i+1);
  for(const k of identity())s.add(new Option(k+1,k));
  s.onchange=()=>order([...$('Slices').querySelectorAll('select')].map(x=>+x.value));
  label.append(s);$('Slices').append(label)
 }
 $('Break').onchange=()=>{api.data.config.breakType=$('Break').value;update()};
 $('Layer').oninput=$('Blend').oninput=()=>{
  api.data.config.audioBreak=$('Layer').checked?+$('Blend').value:0;
  if(!api.data.config.audioBreak)for(const [b,changes] of Object.entries(api.data.config.edits||{}))api.data.config.edits[b]=changes.filter(e=>e.lane!=='loop');
  update()
 };
 $('Clear').onclick=()=>order(identity());
 $('Flip').onclick=()=>order([...(api.data.config.slices?.[api.data.bar]||identity())].reverse());
 $('Chop').onclick=()=>order([0,1,5,3,4,2,7,6]);
 $('Hit').onchange=()=>{stop();focus=$('Hit').value;sync()};
 for(const k of ['Pitch','Repeat','Span','Rev','Stutter'])$(k).oninput=()=>{
  const c=api.data.config;
  (c.hits??={})[focus]={pitch:+$('Pitch').value,repeat:+$('Repeat').value,span:+$('Span').value,reverse:$('Rev').checked,stutter:$('Stutter').checked};
  update()
 };
 $('UndoHit').onclick=()=>{delete api.data.config.hits?.[focus];update()};
 function capture(notes){
  const g=dp.extractGroove(notes);
  if(!g)return read('Sin notas próximas a la rejilla de semicorcheas.');
  api.data.config.grooveMap=g;read('');update()
 }
 $('Capture').onclick=()=>capture(api.data.pattern.notes.filter(n=>n.bar===api.data.bar));
 $('Extract').onclick=()=>capture(api.data.snap.grooveNotes());
 $('Free').onclick=()=>{delete api.data.config.grooveMap;update()};
 $('Groove').oninput=()=>{api.data.config.grooveAmount=+$('Groove').value;update()};
 for(const [id,[name]] of Object.entries(dp.sections))if(id!=='route')$('Section').add(new Option(name,id));
 $('Section').onchange=()=>{
  const {config:c,bar:b}=api.data;(c.plan??={})[b]=$('Section').value;update()
 };
 $('Remove').onclick=()=>{delete api.data.config.plan?.[api.data.bar];update()};
 $('Song').onclick=()=>{
  const {config:c}=api.data;Object.assign(c,{section:'route',bars:32,plan:{}});update()
 };
 $('Recipe').onchange=()=>{
  const items=recipes[$('Recipe').value];
  for(const k of Object.keys(labels))$(k).checked=items.includes(k);
  $('Trim').value=items.length?-2:0;sync()
 };
 function flags(){
  const f=finish(),el=document.querySelector('#dpAdd');
  if(!el)return;
  el.textContent=(api.data.config.kit?'+ Kit y MIDI':'+ Insertar MIDI')+(f?' + ajustes':'')
 }
 host.addEventListener('input',ev=>{
  if(ev.target.matches('input[type=range]'))ev.target.previousElementSibling.value=ev.target.value;
  read('');stop();flags()
 });
 for(const [id,mode] of Object.entries({A:'bassA',B:'bassB',Dry:'dry',Wet:'wet',Midi:'midi',Wav:'wav'})){
  $(id).onclick=()=>{stop();read('');api.play(mode)}
 }
 function levels(buffer){
  let peak=0,energy=0;
  for(let c=0;c<2;c++)for(const x of buffer.getChannelData(c)){peak=Math.max(peak,Math.abs(x));energy+=x*x}
  if(!Number.isFinite(peak)||!peak)throw Error('Sin señal. Revisa Solo, Mute y los pads.');
  return {peak,rms:Math.sqrt(energy/(2*buffer.length))}
 }
 const db=v=>(20*Math.log10(Math.max(v,1e-7))).toFixed(1);
 function match(a,b,wet,key){
  const la=levels(a),lb=levels(b);
  const goal=Math.min(.65*la.rms/la.peak,.65*lb.rms/lb.peak,.12);
  for(const [out,level] of [[a,la],[b,lb]])for(let c=0;c<2;c++){
   const factor=goal/level.rms,ch=out.getChannelData(c);
   for(let i=0;i<ch.length;i++)ch[i]*=factor
  }
  read('Pico A '+db(la.peak)+' / B '+db(lb.peak)+' dBFS · Escucha '+db(goal)+' dB RMS'+(lb.peak>=1?' · Reduce la salida de B.':''));
  pair={key,a,b,info:$('Readout').textContent};
  return wet?b:a
 }
 // Estimate overlap in 10 ms windows. This is a diagnostic, not a pitch detector.
 function combine(out,bass,cross,mono){
  const l=out.getChannelData(0),r=out.getChannelData(1),a=1-Math.exp(-2*Math.PI*cross/out.sampleRate);
  let x=0,y=0,xx=0,yy=0,xy=0,k=0,s=0,both=0,low=0,drum=0;
  for(let i=0;i<l.length;i++){
   const bl=bass?.[0][i]||0,br=bass?.[1][i]||0;
   x+=a*((l[i]+r[i])*.5-x);y+=a*((bl+br)*.5-y);
   k+=x*x;s+=y*y;xx+=x*x;yy+=y*y;xy+=x*y;
   if(i%480===479){
    if(s>.00048)low++;
    if(k>.00048){drum++;if(s>.00048)both++}
    k=s=0
   }
   l[i]+=bl;r[i]+=br;
   if(mono)l[i]=r[i]=(l[i]+r[i])*.5
  }
  if(!bass)return 'Kick aislado';
  if(!low)return 'Sin graves detectables en Bass durante el tramo';
  return 'Solape '+both*10+' ms de '+drum*10+' ms de Kick · correlación '+(xy/Math.sqrt(Math.max(1e-20,xx*yy))).toFixed(2)+' · Bass sin Kick '+(low-both)*10+' ms'
 }
 async function render(mode,e,time,valid,pattern,first){
  const {snap,config}=api.data;
  const isBass=mode.startsWith('bass');
  const key=JSON.stringify([isBass,first,config.kit,time.start,time.duration,pattern.notes,
   isBass?[$('Bass').value,$('Mono').checked,kick(),duck()]:bus()]);
  if(pair?.key===key&&(isBass||mode==='dry'||mode==='wet')){
   read(pair.info);return mode==='wet'||mode==='bassB'?pair.b:pair.a
  }
  pair=null;
  const print=(notes,bus,kick)=>{
   const rack=structuredClone(snap.current);
   return io.render(e,{notes,bpm:time.bpm,timeline:time,rack,bus,kick},config.kit?null:rack)
  };
  if(mode==='dry'||mode==='wet'){
   const a=await print(pattern.notes);if(!valid())return;
   const b=await print(pattern.notes,bus());if(!valid())return;
   return match(a,b,mode==='wet',key)
  }
  if(mode==='bassA'||mode==='bassB'){
   const notes=pattern.notes.filter(n=>n.p===36),id=$('Bass').value;
   if(!notes.length)throw Error('Activa una sección con Kick.');
   const monitor=$('Mono').checked,opts=duck();
   const a=await print(notes);if(!valid())return;
   const dry=combine(a,id?await io.bassPrint(snap,id,pattern,time):null,opts.cross,monitor);if(!valid())return;
   const b=await print(notes,null,kick());if(!valid())return;
   const wet=combine(b,id?await io.bassPrint(snap,id,pattern,time,opts):null,opts.cross,monitor);if(!valid())return;
   const out=match(a,b,mode==='bassB',key);
   pair.info+=' · A '+dry+' · B '+wet;read(pair.info);return out
  }
  const f=finish();
  return print(pattern.notes,f?.bus,f?.kick)
 }
 reset();
 return {pick,finish,reset,show,sync(){sync();flags()},render,release(){pair=null;selectedSession=null}}
};
