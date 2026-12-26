/* Vigilio MIDI Racks v253 */
'use strict';
window.VigilioMidiRacks=(()=>{
 const playable=t=>['serum','drum','vinst','midi'].includes(t?.kind)&&t.padSlot==null;
 const target=t=>playable(t)&&t.kind!=='midi';
 const chords={off:'Sin acorde',fifth:'Quinta',triad:'Tríada',seventh:'Séptima',ninth:'Novena',sus2:'Sus2',sus4:'Sus4',oct:'Octava'};
 const arps={off:'Sin arpegio',up:'Ascendente',down:'Descendente',updown:'Ida y vuelta',random:'Aleatorio',chord:'Stab'};
 const rates=[[1,'1/4'],[.5,'1/8'],[1/3,'1/8T'],[.25,'1/16'],[1/6,'1/16T'],[.125,'1/32']];
 const n=(v,d,a,b)=>Number.isFinite(v)?Math.min(b,Math.max(a,Math.round(v))):d;
 const name=v=>typeof v==='string'?v.trim().slice(0,36):'';
 const enabled=r=>r?.on&&r.chains?.length;
 // Durations are in beats in the editor and sixteenth notes in the engine.
 const divisions=[[4,'1/1'],[2,'1/2'],[1.5,'1/4 ·'],[1,'1/4'],[.75,'1/8 ·'],[2/3,'1/4T'],...rates.slice(1),[1/12,'1/32T']];
 const heldArpWindow=Symbol('heldArpWindow'),finiteKey=Symbol('finiteKey'),attack=Symbol('attack');
 const devices={
  dynamics:{label:'Velocity',fields:{low:[1,1,127],high:[127,1,127],curve:[0,-100,100]}},
  random:{label:'Random',fields:{chance:[50,0,100],step:[1,1,24],choices:[5,1,24],seed:[1,1,65535],direction:[0,-1,1]}},
  lengthFx:{label:'Note Length',fields:{relative:[0,0,1],rate:[.25],gate:[100,5,400]}},
  echo:{label:'Note Echo',fields:{rate:[.5],count:[3,1,8],feedback:[65,1,100],shift:[0,-24,24],gate:[80,5,100],wet:[0,0,1]}}
 };
 function device(key,raw){
  const out={on:raw?.on===true};
  for(const [field,[base,min,max]] of Object.entries(devices[key].fields)){
   const v=raw?.[field];
   out[field]=field==='rate'?(divisions.some(([r])=>r===v)?v:base):n(v,base,min,max);
  }
  return out;
 }
 function velocityAt(v,d){
  return n(d.low+(d.high-d.low)*Math.pow((v-1)/126,2**(-d.curve/50)),v,1,127);
 }
 // Reproducible per input attack, independent of rendering order, mute and seek.
 function randomize(e,d){
  let x=Math.imul(d.seed,0x9e3779b1)^Math.imul(e.p+1,0x85ebca6b)^Math.imul(e[attack]??Math.round(e.s*960),0xc2b2ae35);
  x=Math.imul(x^(x>>>16),0x7feb352d);
  x=Math.imul(x^(x>>>15),0x846ca68b);
  x=(x^(x>>>16))>>>0;
  if((x&65535)*100>=65536*d.chance)return;
  const down=d.direction===1?0:Math.min(d.choices,Math.floor(e.p/d.step));
  const up=d.direction===-1?0:Math.min(d.choices,Math.floor((127-e.p)/d.step));
  if(!down&&!up)return;
  const i=Math.floor((x>>>16)*(down+up)/65536);
  const delta=(i<down?-(i+1):i-down+1)*d.step;
  e.p+=delta;
  if(Number.isFinite(e.from))e.from=n(e.from+delta,0,0,127);
 }
 // New instruments include an enabled but neutral MIDI device. Share this
 // check with the inspector so it only blocks actual note transformations.
 function changesNotes(p){
  return !!(p&&(p.scale&&p.scale!=='off'&&p.scale!=='all'||p.chord&&p.chord!=='off'||p.arp&&p.arp!=='off'));
 }
 function arts(t){
  return ({vguitarpro:window.VigilioGuitar,vorchestra:window.VigilioOrchestralStrings,
   vbrass:window.VigilioBrass,vwoodwinds:window.VigilioWoodwinds})[t?.pluginId||t?.type]?.arts||{};
 }
 function normalize(data,inst,scales=[]){
  if(!Array.isArray(data?.chains))return;
  const chains=[],seen=new Set();
  for(const c of data.chains.slice(0,8)){
   if(!c||typeof c!=='object')continue;
   const lo=n(c.lo,0,0,127),min=n(c.min,1,1,127),start=n(c.start,0,0,127);
   const x={name:name(c.name),on:c.on!==false,solo:!!c.solo,lo,hi:n(c.hi,127,lo,127),min,max:n(c.max,127,min,127),
    shift:n(c.shift,0,-48,48),velocity:n(c.velocity,100,1,200),start,end:n(c.end,127,start,127),fade:n(c.fade,0,0,127)};
   if(inst){
    if(typeof c.target!=='string'||c.target.length>160||seen.has(c.target))continue;
    x.target=c.target;seen.add(c.target);
    x.gate=n(c.gate,100,5,200);x.lag=n(c.lag,0,0,100);x.curve=n(c.curve,0,-100,100);
    x.feel=n(c.feel,0,0,100);
    x.art=typeof c.art==='string'&&/^[a-zA-Z]{1,24}$/.test(c.art)&&
     (c.art==='preset'||['vguitarpro','vorchestra','vbrass','vwoodwinds'].some(pluginId=>Object.hasOwn(arts({pluginId}),c.art)))?c.art:'';
    x.expression=['all','noBend','none'].includes(c.expression)?c.expression:'all';
    if(c.target&&c.nested===true)x.nested=true;
   }else Object.assign(x,{
    scale:scales.some(s=>s.id===c.scale)?c.scale:'off',root:n(c.root,0,0,11),scaleRegister:'full',
    chord:typeof c.chord==='string'&&Object.hasOwn(chords,c.chord)?c.chord:'off',arp:typeof c.arp==='string'&&Object.hasOwn(arps,c.arp)?c.arp:'off',
    arpOct:n(c.arpOct,1,1,3),arpRate:rates.find(([rate])=>rate===c.arpRate)?.[0]??.5,
    arpGate:n(c.arpGate,80,20,110),arpTiming:'grid'
   });
   if(!inst)for(const key of Object.keys(devices)){
    if(c[key]&&typeof c[key]==='object')x[key]=device(key,c[key]);
   }
   chains.push(x);
  }
  if(!chains.length)return;
  return {on:data.on!==false,selector:n(data.selector,0,0,127),merge:data.merge!==false,chains};
 }
 function weight(r,c,pos=r.selector){
  if(!c?.on||r.chains.some(b=>b.on&&b.solo)&&!c.solo)return 0;
  const dist=Math.max(c.start-pos,pos-c.end,0);
  return !dist?1:c.fade?Math.max(0,1-dist/c.fade):0;
 }
 function zone(r,c,notes,at){
  if(!c?.on)return [];
  const level=weight(r,c);
  if(!level&&!at)return [];
  const out=[];
  for(const note of notes){
   const gain=at?weight(r,c,at(note.s)):level;
   if(!gain)continue;
   const touch=c.target&&note.layerTouch?.target===c.target?note.layerTouch:null;
   const v=touch?n((note.v??100)+touch.v,note.v??100,1,127):note.v??100,key=note.p+c.shift;
   if(note.p<c.lo||note.p>c.hi||v<c.min||v>c.max||key<0||key>127)continue;
   const x={...note,p:key,v:n(v*gain*c.velocity/100,100,1,127)};
   if(touch&&Number.isFinite(touch.d))x.d=Math.max(.001,x.d+touch.d);
   if(c.gate!=null){
    // Clip timing uses fractions of a sixteenth. Held live keys follow the
    // physical key-up, while generated notes and clips have known lengths.
    if(c.gate!==100&&x[heldArpWindow]===undefined)x.d*=c.gate/100;
    if(c.lag)x.s+=c.lag*.01;
    if(c.curve)x.v=n(127*(x.v/127)**(2**(-c.curve/70)),x.v,1,127);
    if(c.feel){
     const phase=13.7*(note[attack]??note.s)+note.p*43.31;
     x.v=n(x.v+Math.sin(phase)*c.feel*.13,x.v,1,127);
     x.s+=(1+Math.sin(phase*2.37))*.0006*c.feel;
    }
    if(c.art)x.art=c.art==='preset'?'':c.art;
   }
   if(c.shift&&Number.isFinite(x.from))x.from=n(x.from+c.shift,0,0,127);
   out.push(x);
  }
  if(c.feel)out.sort((a,b)=>a.s-b.s||a.p-b.p);
  return out;
 }
 function midi(r,notes,fx,at,end=Infinity){
  if(!enabled(r)||!notes.length)return notes;
  const out=[],seen=new Map();
  // Bound the work before the next layer can expand this rack again.
  const bounded=r.chains.some(c=>c.on&&(c.echo?.on||c.lengthFx?.on));
  const limit=bounded?(notes[0]?.[attack]!==undefined?4096:65536):Infinity;
  function add(e){
   if(e.s>=end-1e-8||out.length>=limit)return;
   if(r.merge){
    const k=[e.channel??0,e.string??0,e.art??'',e.p,Math.round(e.s*1e6),!!e.muted].join('/');
    const prior=seen.get(k);
    if(prior){
     prior.v=Math.max(prior.v,e.v);
     if(e.d>prior.d){prior.d=e.d;if(!e[finiteKey])delete prior[finiteKey];}
     return;
    }
    seen.set(k,e);
   }
   out.push(e);
  }
  for(const c of r.chains){
   if(out.length>=limit)break;
   const filtered=zone(r,c,notes,at);
   if(!filtered.length)continue;
   const {dynamics,random,lengthFx,echo}=c;
   if(dynamics?.on||random?.on)for(const e of filtered){
    if(dynamics?.on)e.v=velocityAt(e.v,dynamics);
    if(random?.on)randomize(e,random);
   }
   const taps=echo?.on?echo.count:0,delay=taps?4*echo.rate:0;
   for(const e of fx({on:true,parallel:true,params:c,limit:limit-out.length},filtered)){
    if(out.length>=limit)break;
    if(e.s>=end-1e-8)continue;
    const manual=e[heldArpWindow]!==undefined;
    if(lengthFx?.on){
     // A held key has no known duration. Use one quarter note as its relative reference.
     e.d=(lengthFx.relative?(manual?4:e.d):lengthFx.rate*4)*lengthFx.gate/100;
     if(manual){delete e[heldArpWindow];e[finiteKey]=true;}
    }
    if((taps||lengthFx?.on)&&e.s+e.d>end)e.d=end-e.s;
    // End the dry key before its first same-pitch retrigger (MIDI note-offs
    // cannot distinguish two overlapping instances on the same channel).
    if(taps&&!echo.wet&&!echo.shift&&e.s+delay<end-1e-8&&Math.round(e.v*echo.feedback/100))e.d=Math.min(e.d,delay);
    if(!taps||!echo.wet)add(e);
    for(let i=1;i<=taps&&out.length<limit;i++){
     const s=e.s+delay*i,p=e.p+echo.shift*i;
     if(s>=end-1e-8||p<0||p>127)break;
     const v=Math.round(e.v*(echo.feedback/100)**i);
     if(v<1)break;
     const copy={...e,s,p,v,d:Math.min(delay*echo.gate/100,end-s)};
     if(Number.isFinite(e.from))copy.from=n(e.from+echo.shift*i,0,0,127);
     if(manual){delete copy[heldArpWindow];copy[finiteKey]=true;}
     add(copy);
    }
   }
  }
  return out.sort((a,b)=>a.s-b.s||a.p-b.p);
 }
 // Nested routing is opt-in. Never include a track twice on the same path.
 const isPrinted=t=>t?.frozen&&t.frozenAssetIds?.some(x=>x.rackPrint);
 function routes(tr,tracks,validate=false){
  if(!enabled(tr?.instrumentRack))return [];
  const out=[],path=new Set();
  let visits=0;
  function visit(host,steps){
   if(!playable(host)||!validate&&host.frozen&&!isPrinted(host))return;
   const r=host.instrumentRack;
   path.add(host.id);
   for(const c of r.chains){
    if(!c.target)continue;
    if(!validate){
     if(!weight(r,c,c.start))continue;
     if(!weight(r,c)&&!host.automation?.['select:instrumentRack']?.length&&
      !host.modulators?.some(m=>m.targets?.some(x=>x.field==='select:instrumentRack')))continue;
    }
    const i=tracks.findIndex(t=>t.id===c.target),dest=tracks[i];
    if(!target(dest)||!validate&&dest.frozen&&!isPrinted(dest))continue;
    if(path.has(dest.id)||steps.length>=4||++visits>32){
     if(validate)throw Error(path.has(dest.id)?'Ruta circular hacia '+dest.name:'Máximo de 4 niveles y 32 enlaces por origen.');
     continue;
    }
    const next=[...steps,{host,chain:c}],nested=!!c.nested&&enabled(dest.instrumentRack);
    if(!nested||dest.instrumentRack.chains.some(x=>!x.target)){
     out.push({host:tr,chain:c,i,steps:next,nested:!!nested});
    }
    if(nested)visit(dest,next);
   }
   path.delete(host.id);
  }
  visit(tr,[]);
  return out;
 }
 function open({tr,tracks,inst,scales,roots,noteName,save,create,probe,audition,testPitch=60,layerProbe,esc,lane}){
  // The dialog's close event is queued. A closed editor must not block reopening.
  const previous=document.getElementById('vdNoteRack');
  if(previous?.open)return;
  previous?.remove();
  const key=inst?'instrumentRack':'midiRack';
  const initial=()=>normalize({chains:[{target:''}]},inst,scales);
  let r=normalize(tr[key],inst,scales)||initial(),idx=0,pitch=testPitch,velocity=100;
  const draftTracks=tracks.slice(),pending=new Map();
  function newTrack(type){
   const id='tr_'+Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(36)).join('_');
   const t={id,kind:type==='synth'?'serum':'vinst',type,name:create.find(x=>x[0]===type)[1]};
   pending.set(id,t);draftTracks.push(t);return id;
  }
  function ensureOutput(){
   if(inst&&!target(tr))for(const c of r.chains)if(!c.target)c.target=newTrack('synth');
  }
  ensureOutput();
  const dialog=document.createElement('dialog');
  dialog.id='vdNoteRack';dialog.setAttribute('aria-label',inst?'Instrument Rack':'MIDI Effect Rack');
  document.body.append(dialog);
  let stopTest;
  dialog.onclose=()=>{stopTest?.();dialog.remove();};
  dialog.onkeydown=e=>e.stopPropagation();
  const el=s=>dialog.querySelector(s);
  const opt=(v,label,cur)=>`<option value="${esc(String(v))}" ${v===cur?'selected':''}>${esc(label)}</option>`;
  const tools=(id,label,disabled=false)=>`<button type="button" data-do="${id}" ${disabled?'disabled':''}>${label}</button>`;
  function label(c,i){return c.name||(inst?(c.target?draftTracks.find(t=>t.id===c.target)?.name||'Pista ausente':tr.name):'Ruta '+(i+1));}
  let lastInput='',panel='dynamics';
  function panelMarkup(c){
   const d=c[panel]||device(panel),title=devices[panel].label;
   const select=(k,l,opts)=>`<label>${l}<select data-fx="${k}">${opts.map(([v,t])=>opt(v,t,d[k])).join('')}</select></label>`;
   const num=(k,l)=>{
    const [,min,max]=devices[panel].fields[k];
    return `<label>${l}<input type="number" data-fx="${k}" min="${min}" max="${max}" value="${d[k]}"></label>`;
   };
   let fields,hint;
   if(panel==='dynamics'){
    fields=num('low','Salida a 1')+num('high','Salida a 127')+num('curve','Curva ±100')+'<svg id="nrCurve" viewBox="0 0 108 44" aria-label="Curva de intensidad"></svg>';
    hint='Curva positiva refuerza golpes suaves. Iguala las dos salidas para fijar la intensidad o inviértelas para tocar al revés.';
   }else if(panel==='random'){
    fields=num('chance','Probabilidad %')+num('step','Paso en semit.')+num('choices','Intervalos')+select('direction','Dirección',[[0,'Ambas'],[1,'Subir'],[-1,'Bajar']])+num('seed','Semilla');
    hint='Varía la altura antes de la escala. La misma semilla repite el patrón del clip. Con paso 12 solo cambia la octava.';
   }else if(panel==='lengthFx'){
    fields=select('relative','Referencia',[[0,'División'],[1,'Duración original']])+select('rate','División',divisions)+num('gate','Duración %');
    hint='Después del arpegio. 100 % conserva la referencia. En directo, la duración original de una tecla se estima en una negra.';
   }else{
    fields=select('rate','Intervalo',divisions)+num('count','Ecos')+num('feedback','Fuerza %')+num('shift','Semit. / eco')+num('gate','Gate %')+select('wet','Salida',[[0,'Nota + ecos'],[1,'Solo ecos']]);
    hint='Cada eco genera otra nota MIDI. La fuerza y los semitonos se acumulan. El gate usa el intervalo. Los ecos terminan al final del clip.';
   }
   return `<div class="nr-devices nr-${panel}"><div class="nr-tabs">${Object.entries(devices).map(([k,v])=>
    `<button type="button" data-panel="${k}" aria-pressed="${k===panel}" class="${c[k]?.on?'enabled':''}">${v.label}</button>`).join('')}</div>
    <div class="nr-line"><label><input id="nrFxOn" type="checkbox" ${d.on?'checked':''}> Activar ${title}</label>
     ${panel==='random'?tools('seed','Otra semilla'):''}${tools('clearFx','Restablecer efecto')}</div>
    <div class="nr-grid">${fields}</div><small>${hint}</small></div>`;
  }
  function drawNotes(notes){
   const fmt=x=>+x.toFixed(3),first=notes[0];
   const end=Math.max(4,...notes.map(x=>x.s+x.d)),width=500/end;
   const low=Math.min(...notes.map(x=>x.p)),high=Math.max(...notes.map(x=>x.p));
   const row=Math.min(13,50/(high-low+1));
   const grid=Array.from({length:Math.ceil(end/4)},(_,i)=>`<path d="M${i*4*width} 0v54" stroke="#33465b"/>`);
   const bars=notes.slice(0,128).map(x=>`<rect x="${x.s*width}" y="${27+(high+low-2*x.p-1)*row/2}" width="${Math.max(1,x.d*width-.8)}" height="${Math.max(1.5,row-.8)}" rx="1" fill="#58e6cd" fill-opacity="${.25+.75*x.v/127}"><title>${esc(noteName(x.p))} · Vel ${x.v} · Inicio ${fmt(x.s/4)} · Duración ${fmt(x.d/4)} pulsos</title></rect>`);
   el('#nrNotes').innerHTML=grid.join('')+bars.join('');
   el('#nrSummary').textContent=first?`${notes.length>128?'128 de ':''}${notes.length} ${notes.length===1?'nota':'notas'} · Primer ataque en ${fmt(first.s/4)} · Vel ${first.v} · Duración ${fmt(first.d/4)} ${first.d===4?'pulso':'pulsos'}`:'Sin ataques';
  }
  function paint(){
   stopTest?.();
   const c=r.chains[idx];
   const num=(k,l,a,b)=>`<label>${l}<input type="number" data-k="${k}" min="${a}" max="${b}" value="${c[k]}"></label>`;
   const select=(k,l,opts)=>`<label>${l}<select data-k="${k}">${opts.map(([v,t])=>opt(v,t,c[k])).join('')}</select></label>`;
   const dest=c.target?draftTracks.find(t=>t.id===c.target):tr;
   const artChoices=[['','Heredar'],['preset','Del instrumento'],...Object.entries(arts(dest))];
   const choices=draftTracks.filter(t=>t!==tr&&target(t)&&(!t.frozen||isPrinted(t))&&!r.chains.some(x=>x!==c&&x.target===t.id)).map(t=>[t.id,t.name+(pending.has(t.id)?' · nueva':'')]);
   if(target(tr)&&!r.chains.some(x=>x!==c&&x.target===''))choices.unshift(['',tr.name+' · origen']);
   const free=choices.find(([v])=>v!==c.target);
   if(inst&&!choices.some(([v])=>v===c.target))choices.unshift([c.target,'Sin señal · revisa la pista']);
   dialog.innerHTML=`<header><div><small>${esc(tr.name)} &nbsp; / &nbsp; ${r.chains.length} de 8</small><strong>${inst?'Instrument Rack':'MIDI Effect Rack'}</strong></div>
    <label><input type="checkbox" id="nrOn" ${r.on?'checked':''}> Activo</label>${tools('close','Cerrar')}</header>
    <main class="${inst?'':'nr-midi'}"><section><div class="nr-line"><b>Selector</b><input type="range" min="0" max="127" id="nrSelect" aria-label="Selector" value="${r.selector}"><output>${r.selector}</output></div><small>El fundido escala la velocity. El selector se lee al entrar la nota.</small>
    <div class="nr-list">${r.chains.map((x,i)=>`<button data-route="${i}" aria-pressed="${idx===i}">
     <span>${i+1} &nbsp; ${esc(label(x,i))}</span><small>${!x.on?'OFF':x.solo?'SOLO':x.lo+' – '+x.hi}</small>
     <i data-zip="key"><u style="left:${100*x.lo/128}%;width:${100*(x.hi-x.lo+1)/128}%"></u></i><i data-zip="vel"><u></u></i><i data-zip="sel"><u></u></i></button>`).join('')}</div>
    <div class="nr-line">${tools('add',inst?'+ Vincular pista':'+ Ruta',r.chains.length>=8||inst&&!free)}${!inst?tools('copy','Duplicar',r.chains.length>=8):''}</div>
    ${inst?`<div class="nr-line"><select id="nrNew" aria-label="Nuevo instrumento">${create.map(([id,l])=>opt(id,l,'')).join('')}</select>${tools('new','+ Crear',r.chains.length>=8)}</div>`:`<label><input type="checkbox" id="nrMerge" ${r.merge?'checked':''}> Unir ataques coincidentes</label>`}
    <p>${inst&&!target(tr)?'En MIDI vacío, Aplicar crea las pistas nuevas. ':''}${inst?'Cada capa usa su propia pista y mezclador. Vincula pistas sin copiar clips. Activa el seguimiento para continuar por las capas del destino.':'Cada ruta procesa en paralelo. Orden de señal<br>Velocity → Random → Escala → Acorde → Arpegio → Note Length → Note Echo.<br><br>La prueba muestra una negra de entrada. El brillo indica la intensidad. Escucha el cambio antes de aplicarlo a la pista.'}</p>
    </section><section>
    <div class="nr-line"><input aria-label="Nombre" data-k="name" maxlength="36" placeholder="Nombre de la ruta" value="${esc(c.name)}">
    ${tools('mute',c.on?'Silenciar':'Activar')}${tools('solo',c.solo?'Quitar solo':'Solo')}${tools('up','↑',!idx)}${tools('down','↓',idx===r.chains.length-1)}${tools('del','Quitar',r.chains.length===1)}</div>
    ${inst?select('target','Instrumento de destino',choices):''}
    ${inst&&c.target?'<label><input type="checkbox" id="nrNested" '+(c.nested?'checked':'')+'> Seguir el Instrument Rack del destino</label>':''}
    <div class="nr-grid">${num('lo','Nota mín.',0,127)}${num('hi','Nota máx.',0,127)}${num('min','Vel. mín.',1,127)}${num('max','Vel. máx.',1,127)}
    ${num('shift','Semitonos',-48,48)}${num('velocity','Velocity %',1,200)}${num('start','Selector de',0,127)}${num('end','Hasta',0,127)}${num('fade','Fundido',0,127)}</div>
    ${inst?'':`<div class="nr-grid fx">${select('scale','Escala',[['off','Libre'],...scales.filter(x=>x.id!=='all').map(x=>[x.id,x.name])])}${select('root','Tónica',roots.map((v,i)=>[i,v]))}${select('chord','Acorde',Object.entries(chords))}${select('arp','Arpegio',Object.entries(arps))}${select('arpRate','División',rates)}${num('arpOct','Octavas',1,3)}${num('arpGate','Gate %',20,110)}</div>`}
    ${inst?`<div class="nr-devices nr-performance"><div class="nr-line"><strong>Interpretación</strong>${tools('neutral','Neutra')}${tools('double','Doble suave')}${tools('short','Corta')}</div>
     <div class="nr-grid">${num('gate','Duración %',5,200)}${num('lag','Retraso %',0,100)}${num('curve','Curva vel.',-100,100)}${num('feel','Variación',0,100)}</div>
     <div class="nr-line">${artChoices.length>2?select('art','Articulación',artChoices):''}${select('expression','Expresión del clip',[['all','Heredar'],['noBend','Sin pitch bend'],['none','Solo notas']])}</div>
     <small>Retraso relativo a una semicorchea. La duración respeta el fin del clip. En vivo, suelta la tecla para terminar. La variación modifica tiempo e intensidad.</small>
     <svg id="nrNotes" viewBox="0 0 500 54" preserveAspectRatio="none" aria-label="Respuesta de la capa"></svg><small id="nrSummary"></small></div>`:panelMarkup(c)}
    <div class="nr-line">${tools('split','Dividir en '+noteName(60)+' · 60',r.chains.length!==2)}${tools('vel','Dividir por fuerza',r.chains.length!==2)}${tools('all','Capas')}</div>
    <div class="nr-grid check"><label>Prueba MIDI<input type="number" min="0" max="127" value="${pitch}" id="nrPitch"></label><label>Velocidad<input type="number" min="1" max="127" value="${velocity}" id="nrVel"></label><output aria-live="polite" id="nrResult"></output>${inst?'':tools('test','▶ Escuchar prueba')}</div>
    ${inst?'':'<div class="nr-scope"><svg id="nrNotes" viewBox="0 0 500 54" preserveAspectRatio="none" aria-label="Notas de salida de las rutas"></svg><small id="nrSummary"></small></div>'}
    <small id="nrInput" aria-live="polite">Toca una tecla MIDI para ver la entrada. El sonido usa los ajustes aplicados.</small>
    </section></main><footer>${tools('reset','Reiniciar')}${tools('remove','Retirar rack',!tr[key])}${tools('lane','Aplicar + carril')}<button class="mint" data-do="apply">Aplicar</button></footer>`;
   if(!inst){
    const side=el('main section');
    side.insertBefore(el('.check'),side.querySelector('p'));
    side.insertBefore(el('#nrInput'),side.querySelector('p'));
   }
   function preview(){
    stopTest?.();
    const input=[{s:0,d:4,p:pitch,v:velocity}];
    el('#nrSelect+output').textContent=r.selector;
    const list=[];
    const nested=inst&&r.on&&r.chains.some(x=>x.nested);
    const paths=nested?routes({...tr,instrumentRack:r,devices:[],midiRack:null},draftTracks):[];
    dialog.querySelectorAll('[data-route]').forEach((b,i)=>{
     const x=r.chains[i],valid=!inst||!x.target||draftTracks.some(t=>t.id===x.target&&(!t.frozen||isPrinted(t))&&target(t));
     const hits=r.on&&valid?zone(r,x,input):[];
    const ranges=[[x.lo,x.hi,pitch,'Nota'],[x.min,x.max,velocity,'Vel'],[x.start,x.end,r.selector,'Sel']];
    b.querySelectorAll('[data-zip]').forEach((bar,j)=>{
     const [lo,hi,cursor,title]=ranges[j];
     bar.dataset.tag=title;
     bar.title=title+' '+lo+'–'+hi+' · '+cursor+(j===2?' · Fade '+x.fade:'');
     bar.firstChild.style.cssText='left:'+100*lo/128+'%;width:'+100*(hi-lo+1)/128+'%';
     bar.style.setProperty('--pos',(cursor+.5)*100/128+'%');
    });
     if(x.nested&&hits.length){
      const before=list.length;
      for(const path of paths){
       if(path.steps[0].chain!==x)continue;
       const dest=draftTracks[path.i],first=layerProbe(dest,path,input)[0];
       if(first)list.push([label(x,i),...path.steps.slice(1).map(step=>draftTracks.find(t=>t.id===step.chain.target)?.name)].join(' › ')+' → '+noteName(first.p)+' · Vel '+first.v);
      }
      b.classList.toggle('hit',list.length>before);
     }else{
      b.classList.toggle('hit',!!hits.length);
      if(hits.length)list.push(label(x,i)+' → '+noteName(hits[0].p)+' · Vel '+hits[0].v);
     }
    });
    if(inst)drawNotes(r.on?zone(r,c,input):input);
    const output=inst?[]:probe(r,input);
    if(!inst){
     drawNotes(output);
     const test=el('[data-do="test"]');
     test.disabled=!output.length;
     test.onclick=()=>{
      if(stopTest)return stopTest();
      el('#nrInput').textContent=lastInput||'Prueba de las rutas MIDI sin aplicar cambios.';
      test.textContent='■ Detener prueba';
      let ended=false;
      const cancel=audition(output,message=>{
       ended=true;stopTest=null;test.textContent='▶ Escuchar prueba';
       if(message)el('#nrInput').textContent=message;
      });
      if(!ended)stopTest=cancel;
     };
     if(panel==='dynamics'){
      const d=c.dynamics||device(panel);
      const points=Array.from({length:64},(_,i)=>`${2+i*104/63},${42-velocityAt(i*2+1,d)*40/127}`);
      el('#nrCurve').innerHTML=`<path d="M2 42L106 2" stroke="#4c6077" stroke-dasharray="4 3"/><polyline fill="none" stroke="#58e6cd" stroke-width="2" points="${points.join(' ')}"/>`;
     }
    }
    const notes=inst?list:output.slice(0,12).map(x=>noteName(x.p));
    el('#nrResult').textContent=!r.on?'Bypass':notes.join('   /   ')||'Sin salida para esta nota';
   }
   preview();
   if(lastInput)el('#nrInput').textContent=lastInput;
   dialog.reportMidi=(port,channel,cmd,key,value)=>{
    const on=cmd===144&&value>0;
    if(on){
     pitch=key;velocity=value;
     el('#nrPitch').value=pitch;el('#nrVel').value=velocity;
     preview();
    }
    const info=cmd===176?(key===64?'Pedal '+(value>=64?'ON':'OFF'):'Notas liberadas'):
     noteName(key)+(on?' · Vel '+value:' · Tecla levantada');
    lastInput=String(port||'MIDI').slice(0,48)+' · Canal '+channel+' · '+info;
    el('#nrInput').textContent=lastInput;
   };
   if(!inst){
    for(const b of dialog.querySelectorAll('[data-panel]'))b.onclick=()=>{panel=b.dataset.panel;paint();el('[data-panel="'+panel+'"]').focus({preventScroll:true});};
    const update=()=>{
     c[panel]=device(panel,c[panel]);
     el('[data-panel="'+panel+'"]').classList.toggle('enabled',c[panel].on);
     if(panel==='lengthFx')el('[data-fx="rate"]').disabled=!!c[panel].relative;
     preview();
    };
    el('#nrFxOn').onchange=e=>{c[panel]={...c[panel],on:e.target.checked};update();};
    for(const field of dialog.querySelectorAll('[data-fx]')){
     const k=field.dataset.fx;
     field.oninput=()=>{
      if(!field.value)return;
      c[panel]={...c[panel],[k]:+field.value};update();
     };
     field.onblur=()=>{field.value=(c[panel]||device(panel))[k];};
    }
    if(panel==='lengthFx')el('[data-fx="rate"]').disabled=!!c[panel]?.relative;
   }
   if(el('#nrNested'))el('#nrNested').onchange=e=>{c.nested=e.target.checked;preview();};
   el('#nrOn').onchange=e=>{r.on=e.target.checked;preview();};
   el('#nrSelect').oninput=e=>{r.selector=+e.target.value;preview();};
   if(!inst)el('#nrMerge').onchange=e=>{r.merge=e.target.checked;preview();};
   el('#nrPitch').oninput=e=>{pitch=n(e.target.valueAsNumber,60,0,127);preview();};
   el('#nrVel').oninput=e=>{velocity=n(e.target.valueAsNumber,100,1,127);preview();};
   for(const b of dialog.querySelectorAll('[data-route]'))b.onclick=()=>{idx=+b.dataset.route;paint();};
   for(const b of dialog.querySelectorAll('[data-k]'))b.onchange=()=>{
    const k=b.dataset.k;
    c[k]=typeof c[k]==='number'?(b.value===''?c[k]:+b.value):b.value;
    if(k==='target'){delete c.nested;c.art='';}
    if(k==='lo'&&c.lo>c.hi)c.hi=c.lo;
    if(k==='min'&&c.min>c.max)c.max=c.min;
    if(k==='start'&&c.start>c.end)c.end=c.start;
    Object.assign(c,normalize({chains:[c]},inst,scales).chains[0]);
    for(const field of dialog.querySelectorAll('[data-k]'))field.value=c[field.dataset.k];
    const row=el('[data-route="'+idx+'"]');
    row.querySelector('span').textContent=(idx+1)+'   '+label(c,idx);
    row.querySelector('small').textContent=!c.on?'OFF':c.solo?'SOLO':c.lo+' – '+c.hi;
    preview();
    if(k==='target')paint();
   };
   function add(x){r.chains.push({...initial().chains[0],...x});idx=r.chains.length-1;}
   for(const btn of dialog.querySelectorAll('[data-do]:not([data-do="test"])'))btn.onclick=()=>{
    const a=btn.dataset.do;
    if(a==='close'){stopTest?.();return dialog.close();}
    if(a==='clearFx'){delete c[panel];paint();return;}
    if(a==='seed'){
     c.random=device('random',{...c.random,seed:(c.random?.seed||1)%65535+1});
     el('[data-fx="seed"]').value=c.random.seed;
     preview();return;
    }
    if(inst&&['neutral','double','short'].includes(a)){
     Object.assign(c,{gate:100,lag:0,curve:0,feel:0,expression:'all',art:''},
      a==='double'?{gate:94,lag:9,curve:-14,feel:33}:a==='short'?{gate:52,curve:12}:{});
     paint();return;
    }
    if(a==='remove'&&!confirm('Se retirarán este rack y las asignaciones de su selector. Las pistas se conservan. ¿Continuar?'))return;
    if(a==='apply'||a==='lane'||a==='remove'){
     stopTest?.();
     const data=a!=='remove'?normalize(r,inst,scales):null;
     const needed=(data?.chains||[]).map(c=>pending.get(c.target)).filter(Boolean);
     if(inst&&data){
     const tracksToCheck=draftTracks.map(t=>t===tr?{...t,instrumentRack:data}:t);
     try{for(const track of tracksToCheck)routes(track,tracksToCheck,true);}
     catch(err){el('#nrResult').textContent=err.message;return;}
    }
    if(save(key,data,needed)){dialog.close();if(a==='lane')lane(key);}
     return;
    }
    if(a==='new'){
     add({target:newTrack(el('#nrNew').value),velocity:75});
    }
    if(a==='add')add(inst?{target:free[0],velocity:75}:{shift:12,velocity:75});
    if(a==='copy')add({...c,name:(label(c,idx)+' copia').slice(0,36),on:false,solo:false});
    if(a==='del'){r.chains.splice(idx,1);idx=Math.min(idx,r.chains.length-1);}
    if(a==='mute')c.on=!c.on;
    if(a==='solo'){c.solo=!c.solo;if(c.solo)c.on=true;}
    if(a==='up'||a==='down'){const next=idx+(a==='up'?-1:1);r.chains[idx]=r.chains[next];r.chains[next]=c;idx=next;}
    if(['split','vel','all'].includes(a))r.chains.forEach((x,i)=>Object.assign(x,{lo:a==='split'&&i?60:0,hi:a==='split'&&!i?59:127,min:a==='vel'&&i?81:1,max:a==='vel'&&!i?80:127}));
    if(a==='reset'){r=initial();idx=0;ensureOutput();}
    paint();
   };
  }
  paint();dialog.showModal();
 }
 return {open,normalize,changesNotes,playable,target,enabled,zone,midi,routes,isPrinted,heldArpWindow,finiteKey,attack};
})();
