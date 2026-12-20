/* Vigilio MIDI Racks v201 */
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
    if(c.target&&c.nested===true)x.nested=true;
   }else Object.assign(x,{
    scale:scales.some(s=>s.id===c.scale)?c.scale:'off',root:n(c.root,0,0,11),scaleRegister:'full',
    chord:typeof c.chord==='string'&&Object.hasOwn(chords,c.chord)?c.chord:'off',arp:typeof c.arp==='string'&&Object.hasOwn(arps,c.arp)?c.arp:'off',
    arpOct:n(c.arpOct,1,1,3),arpRate:rates.find(([rate])=>rate===c.arpRate)?.[0]??.5,
    arpGate:n(c.arpGate,80,20,110),arpTiming:'grid'
   });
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
   const v=note.v??100,key=note.p+c.shift;
   if(note.p<c.lo||note.p>c.hi||v<c.min||v>c.max||key<0||key>127)continue;
   const x={...note,p:key,v:n(v*gain*c.velocity/100,100,1,127)};
   if(c.shift&&Number.isFinite(x.from))x.from=n(x.from+c.shift,0,0,127);
   out.push(x);
  }
  return out;
 }
 function midi(r,notes,fx,at){
  if(!enabled(r)||!notes.length)return notes;
  const out=[],seen=new Map();
  for(const c of r.chains){
   const filtered=zone(r,c,notes,at);
   if(!filtered.length)continue;
   for(const e of fx({on:true,parallel:true,params:c},filtered)){
    if(r.merge){
     const k=[e.channel??0,e.string??0,e.art??'',e.p,Math.round(e.s*1e6),!!e.muted].join('/');
     const prior=seen.get(k);
     if(prior){prior.v=Math.max(prior.v,e.v);prior.d=Math.max(prior.d,e.d);continue;}
     seen.set(k,e);
    }
    out.push(e);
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
 function open({tr,tracks,inst,scales,roots,noteName,save,create,probe,layerProbe,esc,lane}){
  // The dialog's close event is queued. A closed editor must not block reopening.
  const previous=document.getElementById('vdNoteRack');
  if(previous?.open)return;
  previous?.remove();
  const key=inst?'instrumentRack':'midiRack';
  const initial=()=>normalize({chains:[{target:''}]},inst,scales);
  let r=normalize(tr[key],inst,scales)||initial(),idx=0,pitch=60,velocity=100;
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
  dialog.onclose=()=>dialog.remove();
  dialog.onkeydown=e=>e.stopPropagation();
  const el=s=>dialog.querySelector(s);
  const opt=(v,label,cur)=>`<option value="${esc(String(v))}" ${v===cur?'selected':''}>${esc(label)}</option>`;
  const tools=(id,label,disabled=false)=>`<button type="button" data-do="${id}" ${disabled?'disabled':''}>${label}</button>`;
  function label(c,i){return c.name||(inst?(c.target?draftTracks.find(t=>t.id===c.target)?.name||'Pista ausente':tr.name):'Ruta '+(i+1));}
  let lastInput='';
  function paint(){
   const c=r.chains[idx];
   const num=(k,l,a,b)=>`<label>${l}<input type="number" data-k="${k}" min="${a}" max="${b}" value="${c[k]}"></label>`;
   const select=(k,l,opts)=>`<label>${l}<select data-k="${k}">${opts.map(([v,t])=>opt(v,t,c[k])).join('')}</select></label>`;
   const choices=draftTracks.filter(t=>t!==tr&&target(t)&&(!t.frozen||isPrinted(t))&&!r.chains.some(x=>x!==c&&x.target===t.id)).map(t=>[t.id,t.name+(pending.has(t.id)?' · nueva':'')]);
   if(target(tr)&&!r.chains.some(x=>x!==c&&x.target===''))choices.unshift(['',tr.name+' · origen']);
   const free=choices.find(([v])=>v!==c.target);
   if(inst&&!choices.some(([v])=>v===c.target))choices.unshift([c.target,'Sin señal · revisa la pista']);
   dialog.innerHTML=`<header><div><small>${esc(tr.name)} &nbsp; / &nbsp; ${r.chains.length} de 8</small><strong>${inst?'Instrument Rack':'MIDI Effect Rack'}</strong></div>
    <label><input type="checkbox" id="nrOn" ${r.on?'checked':''}> Activo</label>${tools('close','Cerrar')}</header>
    <main><section><div class="nr-line"><b>Selector</b><input type="range" min="0" max="127" id="nrSelect" aria-label="Selector" value="${r.selector}"><output>${r.selector}</output></div><small>El fundido escala la velocity. El selector se lee al entrar la nota.</small>
    <div class="nr-list">${r.chains.map((x,i)=>`<button data-route="${i}" aria-pressed="${idx===i}">
     <span>${i+1} &nbsp; ${esc(label(x,i))}</span><small>${!x.on?'OFF':x.solo?'SOLO':x.lo+' – '+x.hi}</small>
     <i><u style="left:${100*x.lo/128}%;width:${100*(x.hi-x.lo+1)/128}%"></u></i></button>`).join('')}</div>
    <div class="nr-line">${tools('add',inst?'+ Vincular pista':'+ Ruta',r.chains.length>=8||inst&&!free)}${!inst?tools('copy','Duplicar',r.chains.length>=8):''}</div>
    ${inst?`<div class="nr-line"><select id="nrNew" aria-label="Nuevo instrumento">${create.map(([id,l])=>opt(id,l,'')).join('')}</select>${tools('new','+ Crear',r.chains.length>=8)}</div>`:`<label><input type="checkbox" id="nrMerge" ${r.merge?'checked':''}> Unir ataques coincidentes</label>`}
    <p>${inst&&!target(tr)?'En MIDI vacío, Aplicar crea las pistas nuevas. ':''}${inst?'Cada capa usa su propia pista y mezclador. Vincula pistas sin copiar clips. Activa el seguimiento para continuar por las capas del destino.':'Procesa las rutas en paralelo después de los MIDI FX en serie. Cada ruta usa su propia escala, acorde y arpegio.'}</p>
    </section><section>
    <div class="nr-line"><input aria-label="Nombre" data-k="name" maxlength="36" placeholder="Nombre de la ruta" value="${esc(c.name)}">
    ${tools('mute',c.on?'Silenciar':'Activar')}${tools('solo',c.solo?'Quitar solo':'Solo')}${tools('up','↑',!idx)}${tools('down','↓',idx===r.chains.length-1)}${tools('del','Quitar',r.chains.length===1)}</div>
    ${inst?select('target','Instrumento de destino',choices):''}
    ${inst&&c.target?'<label><input type="checkbox" id="nrNested" '+(c.nested?'checked':'')+'> Seguir el Instrument Rack del destino</label>':''}
    <div class="nr-grid">${num('lo','Nota mín.',0,127)}${num('hi','Nota máx.',0,127)}${num('min','Vel. mín.',1,127)}${num('max','Vel. máx.',1,127)}
    ${num('shift','Semitonos',-48,48)}${num('velocity','Velocity %',1,200)}${num('start','Selector de',0,127)}${num('end','Hasta',0,127)}${num('fade','Fundido',0,127)}</div>
    ${inst?'':`<div class="nr-grid fx">${select('scale','Escala',[['off','Libre'],...scales.filter(x=>x.id!=='all').map(x=>[x.id,x.name])])}${select('root','Tónica',roots.map((v,i)=>[i,v]))}${select('chord','Acorde',Object.entries(chords))}${select('arp','Arpegio',Object.entries(arps))}${select('arpRate','División',rates)}${num('arpOct','Octavas',1,3)}${num('arpGate','Gate %',20,110)}</div>`}
    <div class="nr-line">${tools('split','Dividir en '+noteName(60)+' · 60',r.chains.length!==2)}${tools('vel','Dividir por fuerza',r.chains.length!==2)}${tools('all','Capas')}</div>
    <div class="nr-grid check"><label>Prueba MIDI<input type="number" min="0" max="127" value="${pitch}" id="nrPitch"></label><label>Velocidad<input type="number" min="1" max="127" value="${velocity}" id="nrVel"></label><output aria-live="polite" id="nrResult"></output></div>
    <small id="nrInput" aria-live="polite">Toca una tecla MIDI para ver la entrada. El sonido usa los ajustes aplicados.</small>
    </section></main><footer>${tools('reset','Reiniciar')}${tools('remove','Retirar rack',!tr[key])}${tools('lane','Aplicar + carril')}<button class="mint" data-do="apply">Aplicar</button></footer>`;
   function preview(){
    const input=[{s:0,d:4,p:pitch,v:velocity}];
    el('#nrSelect+output').textContent=r.selector;
    const list=[];
    const nested=inst&&r.on&&r.chains.some(x=>x.nested);
    const paths=nested?routes({...tr,instrumentRack:r,devices:[],midiRack:null},draftTracks):[];
    dialog.querySelectorAll('[data-route]').forEach((b,i)=>{
     const x=r.chains[i],valid=!inst||!x.target||draftTracks.some(t=>t.id===x.target&&(!t.frozen||isPrinted(t))&&target(t));
     const hits=r.on&&valid?zone(r,x,input):[];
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
    const notes=inst?list:probe(r,input).slice(0,12).map(x=>noteName(x.p));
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
    if(k==='target')delete c.nested;
    if(k==='lo'&&c.lo>c.hi)c.hi=c.lo;
    if(k==='min'&&c.min>c.max)c.max=c.min;
    if(k==='start'&&c.start>c.end)c.end=c.start;
    Object.assign(c,normalize({chains:[c]},inst,scales).chains[0]);
    for(const field of dialog.querySelectorAll('[data-k]'))field.value=c[field.dataset.k];
    const row=el('[data-route="'+idx+'"]');
    row.querySelector('span').textContent=(idx+1)+'   '+label(c,idx);
    row.querySelector('i u').style.cssText='left:'+100*c.lo/128+'%;width:'+100*(c.hi-c.lo+1)/128+'%';
    row.querySelector('small').textContent=!c.on?'OFF':c.solo?'SOLO':c.lo+' – '+c.hi;
    preview();
    if(k==='target')paint();
   };
   function add(x){r.chains.push({...initial().chains[0],...x});idx=r.chains.length-1;}
   for(const btn of dialog.querySelectorAll('[data-do]'))btn.onclick=()=>{
    const a=btn.dataset.do;
    if(a==='close')return dialog.close();
    if(a==='remove'&&!confirm('Se retirarán este rack y las asignaciones de su selector. Las pistas se conservan. ¿Continuar?'))return;
    if(a==='apply'||a==='lane'||a==='remove'){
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
 return {open,normalize,playable,target,enabled,zone,midi,routes,isPrinted};
})();
