/* Academy v323 */
'use strict';
// IDs come from the search catalogue. Never bind by display number or title.
(function(scope){
const id=r=>[r.c,r.family||'',r.i].join('/');
const key=(c,i,f='')=>id({c,i,family:f});
const theory=i=>key(-1,i), mix=i=>key(5,i), lab=(i,f)=>key(12,'studio-'+i,f);
const inst={vguitarpro:81,vguitar:82,vpiano:83,vorchestra:84,vbrass:85,vwoodwinds:86,vwinds:87,vstrings:88,vkeys:89,vbass:90,vperc:91,drum:92};
const instruments=Object.fromEntries(Object.entries(inst).map(([k,n])=>[k,lab(n,'instruments')]));
instruments.serum=key(12,'path','synth');
instruments.vsampler=lab(116,'remixing');
const effects={eq8:mix(5),dyneq:mix(5),comp:mix(8),gluebus:mix(9),sat:mix(10),tape:mix(10),bassharm:mix(10),
 trackfx:key(12,'lab5-22','mixing'),phasealign:key(12,'lab5-14','mixing'),multidyn:key(12,'lab6-19','mastering'),
 tune:135,harmony:136,doubler:136,vocalalign:137,denoise:138,dereverb:138,vocalclean:139,deesser:139,rider:139,vocalstrip:140};
for(const [k,v] of Object.entries(effects))if(typeof v==='number')effects[k]=lab(v,'science');
const basics={
 pulse:[theory('base-3'),theory('base-4'),theory('base-5'),key(1,1)],
 drums:[theory('base-9'),key(1,5),key(8,14),key(2,30),key(4,33)],
 accent:[theory('base-8'),key(1,115)], subdivision:[theory('base-6')],
 pitch:[theory('base-12'),lab(112,'remixing')],interval:[theory('base-16'),key(1,9)],
 octave:[theory('base-14')],step:[theory('base-15')],triad:[theory('base-24'),theory('triadas')],
 layers:[theory('elige-capas'),key(2,10),mix(2),key(10,117),key(1,78)],
 synth:[key(3,0),key(10,135),key(10,186)],audio:[lab(117,'remixing')],
 automation:[lab(96,'movement')],inserts:[key(4,0),mix(0)],balance:[mix(2),mix(3)],
 repeat:[key(1,7)],triple:[theory('metro')],compound:[theory('compuesto')]
};
const questions={
 drums:['¿Qué debes seguir para reconocer el patrón de Drums?','La posición de cada golpe respecto al pulso','La altura de un acorde mayor'],
 pulse:['¿Qué ocurre si coinciden dos golpes en un pulso?','El pulso sigue en su sitio','El tempo se duplica'],
 subdivision:['¿Cuántas semicorcheas equivalen a una negra?','Cuatro','Dos'],
 accent:['¿Qué cambia al variar Velocity sin mover las notas?','La intensidad MIDI del ataque','La posición del golpe'],
 interval:['¿Cómo mides este salto en el teclado?','Cuento desplazamientos entre teclas contiguas','Cuento solo las teclas blancas'],
 step:['¿Cuántos semitonos tiene un tono?','Dos','Tres'],
 octave:['Al subir doce semitonos, ¿qué cambia?','El registro','El nombre de la nota'],
 pitch:['¿Qué indica la fila de una nota en el Piano Roll?','Su altura MIDI','Su duración'],
 repeat:['¿Qué se conserva en los primeros dos ataques?','La altura','Necesariamente la intensidad'],
 triad:['¿Qué debes comparar para distinguir el tipo de tríada?','Las distancias entre fundamental, tercera y quinta','Los BPM del clip'],
 layers:['¿Cómo compruebas cuánto aporta esta capa?','Comparo la mezcla con y sin la pista','Cambio el tempo de la mezcla'],
 balance:['¿Qué puedes deducir de este registro?','Podría sostener el grave. Hay que escucharlo en contexto','Siempre es el Bass principal'],
 audio:['¿Dónde buscarías el primer ataque de este clip?','En la forma de onda','En la armadura'],
 automation:['¿Qué indica un punto de automatización?','El valor de un parámetro en un momento','Un cambio obligatorio de compás'],
 compound:['¿Cómo agruparías las corcheas en 6/8 compuesto?','Dos grupos de tres','Dos grupos de cuatro'],
 triple:['¿Cuántas negras caben en 3/4?','Tres','Cuatro'],
 synth:['¿Cómo investigarías el timbre del Synth?','Sigo la señal del oscilador a la salida','Cambio el tempo global'],
 instrument:['¿Cómo investigarías el sonido del instrumento?','Cambio un control en una copia y comparo la misma frase','Cambio simultáneamente instrumento, tempo y notas'],
 inserts:['¿Cómo aislarías el efecto de un inserto?','Activo y desactivo solo ese inserto al mismo nivel','Subo el máster al comparar'],
 device:['¿Qué demuestra que el dispositivo esté encendido?','Está habilitado. Falta comprobar el efecto audible','Necesariamente altera el sonido de este tramo']
};
const prerequisites={accent:'pulse',subdivision:'pulse',drums:'pulse',layers:'pulse',octave:'pitch',step:'pitch',interval:'pitch',triad:'interval',repeat:'pitch',balance:'layers',automation:'pulse'};
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const pitch=n=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1);
const scalar=o=>Object.entries(o||{}).filter(([,v])=>['number','boolean','string'].includes(typeof v)&&String(v).length<64);
const brief=o=>scalar(o).slice(0,3).map(([k,v])=>k+' = '+v).join(' · ');
function describeParams(kind,p){
 if(!p)return '';
 const values=[];
 if(kind==='serum'){
  const sources=['A','B','C'].filter(k=>p[k+'on']===1||p[k+'on']===true);
  if(sources.length)values.push('Osc. '+sources.join(' + '));
  if(p.Aon&&Number.isFinite(p.Auni))values.push('Unison A ×'+p.Auni);
  if(Number.isFinite(p.attack))values.push('Attack '+p.attack+' ms');
 }
 if(kind==='comp'){
  if(Number.isFinite(p.threshold))values.push('Umbral '+p.threshold+' dB');
  if(Number.isFinite(p.ratio))values.push('Ratio '+p.ratio+'∶1');
  if(Number.isFinite(p.attack))values.push('Attack '+p.attack+' ms');
 }
 if(kind==='eq8'&&Array.isArray(p.bands))values.push(p.bands.filter(b=>b.on).length+' bandas encendidas');
 return values.join(' · ')||brief(p);
}
const detectors=[
 function timing({events:e,m,add,drums,pads}){
  if(!e.length)return;
  const n=e[0],when='C. '+(1+Math.floor(n.x));
  add('pulse',69,'Al inicio del tramo · '+m.bpm+' BPM · '+m.tsNum+'/'+m.tsDen+' · '+e.length+' ataques MIDI.','Cuenta el pulso aunque coincidan varios ataques.');
  if(m.tsNum===3&&m.tsDen===4)add('triple',94,'Compás de 3/4.','Marca tres negras por compás.');
  if(m.tsNum===6&&m.tsDen===8)add('compound',94,'Compás de 6/8.','Agrupa las seis corcheas de tres en tres.');
  if(drums){
   const hits=new Set(e.map(v=>v.p));
   add('drums',99,hits.size+' filas de percusión · '+[...hits].slice(0,5).map(p=>pads.find(v=>v.note===p)?.name||'MIDI '+p).join(', '),'Escucha en Solo y localiza qué fila sostiene el pulso.');
  }
  const v=e.find(a=>a.p===n.p&&Number.isFinite(a.v)&&Number.isFinite(n.v)&&a.v!==n.v);
  if(v)add('accent',85,when+' · MIDI '+n.p+' tiene velocidades '+n.v+' y '+v.v+' (segunda en C. '+(1+Math.floor(v.x))+').','Compara su intensidad. La respuesta depende del instrumento.');
  const sub=e.find(a=>[1,2,4].includes(a.d));
  if(sub)add('subdivision',82,'C. '+(1+Math.floor(sub.x))+' · Duración escrita de '+({1:'semicorchea',2:'corchea',4:'negra'})[sub.d]+'.','Cuenta cuántas caben en una negra.');
 },
 function notes({events:e,drums,add}){
  if(drums||!e.length)return;
  const a=e[0],b=e.find(v=>v.x>a.x),where='C. '+(1+Math.floor(a.x));
  add('pitch',72,where+' · '+pitch(a.p)+' (MIDI '+a.p+').','Busca la fila y comprueba su octava.');
  if(b&&e[1]===b&&!e.some(v=>v!==b&&v.x===b.x)){
   const d=Math.abs(a.p-b.p),text=where+' · '+pitch(a.p)+' → '+pitch(b.p)+' · '+d+' semitonos.';
   add(d?'interval':'repeat',89,text,'Canta el segundo ataque antes de volver a escucharlo.');
   if(d===12)add('octave',97,text,'Compara el nombre y el registro.');
   if(d===1||d===2)add('step',94,text,'Cuenta cada tecla intermedia y la de llegada.');
  }
  const starts=new Map();
  for(const n of e){
   if(!starts.has(n.x))starts.set(n.x,new Set());
   starts.get(n.x).add(n.p%12);
  }
  for(const [x,set] of starts){
   if(set.size!==3)continue;
   const shape=[...set].some(p=>[[4,7],[3,7],[3,6],[4,8]].some(pair=>pair.every(d=>set.has((p+d)%12))));
   if(shape){add('triad',98,'C. '+(Math.floor(x)+1)+' · '+[...set].map(p=>pitch(p+60).slice(0,-1)).join(' + ')+' empiezan juntas.','Ordena las tres alturas por terceras. Comprueba la quinta.');break}
  }
 },
 function sources({project:p,t,kind,add,devices,meta,audio}){
  if(audio)add('audio',83,'El tramo cruza un clip de audio.','Abre el editor y compara el inicio con el primer ataque.');
  const label=meta.get(kind)?.name||kind, params=kind==='serum'?p.serumStates?.[t.id]?.patch:t.pluginParams;
  if(Object.hasOwn(instruments,kind))add('instrument',91,label+' · '+(describeParams(kind,params)||'Instrumento de la pista.'),'Localiza su control de timbre y compara dos ajustes en el laboratorio.','fact',[instruments[kind]]);
  if(kind==='serum')add('synth',80,label+' · '+(describeParams(kind,params)||'Síntesis en la pista.'),'Sigue el recorrido desde el oscilador hasta la salida.');
  if(devices.length)add('inserts',74,'Insertos encendidos · '+devices.map(d=>meta.get(d.type)?.name||d.type).join(', '),'Compara el mismo fragmento con y sin un inserto.');
  for(const d of devices){
   const detail=describeParams(d.type,d.params)||Object.keys(d.params||{}).slice(0,3).join(', ');
   add('device',Object.hasOwn(effects,d.type)?88:64,(meta.get(d.type)?.name||d.type)+' activo · '+detail,'Selecciona el inserto y compara A con B al mismo nivel. Comprueba si cambia el sonido.','fact',[Object.hasOwn(effects,d.type)?effects[d.type]:key(4,0)],d.id);
  }
 },
 function arrangement({t,start,end,add,peers,events,drums}){
  if(peers.length)add('layers',87,'Coinciden clips en '+[t.name,...peers.slice(0,3)].join(' · ')+'.','Alterna Solo y Mezcla. Identifica qué capa deja espacio a las otras.');
  if(!drums&&events.length>=3&&events.every(n=>n.p<49))add('balance',77,'Registro grave. Esta línea podría servir de Bass.','Escucha la mezcla sin esta pista y comprueba qué apoyo desaparece.','possible');
  const lane=Object.entries(t.automation||{}).find(([,points])=>Array.isArray(points)&&points.some(n=>n.bar>=start&&n.bar<end));
  if(lane)add('automation',88,'Hay puntos en el carril '+lane[0]+'.','Busca el primer punto y sigue el cambio en el tiempo.');
 }
];
function create(rows,inventory,meter){
 const byId=new Map(rows.map(r=>[id(r),r])), meta=new Map(inventory.map(r=>[r.type,r]));
 const direct=new Set([...Object.values(scope.vdStudioLessons.links).flat(),...Object.values(scope.vdMusicalStudy.links).flat(),...Object.values(basics).flat(),...Object.values(instruments),...Object.values(effects)]);
 const audit=()=>({catalog,total:rows.length,unique:byId.size,missing:[...direct].filter(k=>!byId.has(k)),manual:rows.filter(r=>!direct.has(id(r))).map(id),inventory});
 const areas=['Teoría','Teoría aplicada','Composición','Arrangement','Síntesis','Producción','Mixing','Mastering','Remix','Identidad','Workflow','Dominio','Instrumentos','Laboratorio'];
 const catalog=rows.map(r=>({id:id(r),area:r.family||areas[r.c+1],level:r.level||null,title:r.title,direct:direct.has(id(r))}));
 const index=rows.map(r=>({r,text:norm([r.title,r.text,r.family].join(' '))}));
 const lookup=new Map(index.map(entry=>[id(entry.r),entry]));
 const memo=new Map();
 let project,tracks;
 const metrics=new Map();
 function at(p,x){
  const bar=Math.floor(x);
  if(!metrics.has(bar))metrics.set(bar,meter(p,bar));
  return metrics.get(bar)
 }
 function reset(){memo.clear();metrics.clear();project=tracks=null}
 function analyze(p,s){
  if(p!==project){
   reset();project=p;tracks=p.tracks.map(()=>[]);
   for(const c of p.clips)if(!c.sessionOnly&&!c.muted&&!c.arrMuted)tracks[c.track]?.push(c);
  }
  const token=JSON.stringify(s);
  if(memo.has(token))return memo.get(token);
  const {ti,start,end,device,clipId,selected,group,onlyClip}=s,t=p.tracks[ti],m=meter(p,start);
  const kind=t.pluginId||t.kind,drums=kind==='drum'||kind==='vperc';
  const events=[],selection=selected?.length?new Set(selected):null;
  const visible=tracks[ti].filter(c=>c.start<end&&c.start+c.len>start&&(!(selection||onlyClip)||clipId===c.id));
  for(const c of visible){
   const steps=at(p,c.start).stepsPerBar;
   (c.notes||[]).forEach((n,i)=>{
    if(n.muted||selection&&!selection.has(i))return;
    const x=c.start+n.s/steps;
    if(x>=start&&x<end&&Number.isInteger(n.p)){
     const m=at(p,x),spb=m.stepsPerBar;
     events.push({x,p:n.p,d:n.d,v:n.v,art:n.art,spb,den:m.tsDen,local:(x%1)*spb});
    }
   });
  }
  events.sort((a,b)=>a.x-b.x);
  const peers=[],related=[];
  if(!t.mute&&visible.length)tracks.forEach((list,i)=>{
   if(i===ti||p.tracks[i].mute||group?.length&&!group.includes(i))return;
   if(list.some(c=>c.start<end&&c.start+c.len>start&&visible.some(v=>Math.max(c.start,v.start,start)<Math.min(c.start+c.len,v.start+v.len,end)))){peers.push(p.tracks[i].name);related.push(i)}
  });
  const neutral=d=>d.type==='midifx'&&['scale','chord','arp'].every(k=>!d.params?.[k]||d.params[k]==='off');
  const enabled=(t.devices||[]).filter(d=>d.on&&!neutral(d));
  const devices=enabled.filter(d=>!device||device===d.id);
  const matches=new Map();
  function add(concept,weight,why,task,status='fact',keys=basics[concept],deviceId){
   const dependency=prerequisites[concept]||(
    ['seven','extension','voicing','inversion','harmony','voices','reharm','degree','fifth','bass','melody'].includes(concept)?'triad':
    ['contour','motif','passing','ending','transpose','ear','major','minor','relative'].includes(concept)?'interval':
    ['meter','gap','triplet','anticipation','sync','swing','offset','ghost','pattern','variation','roll'].includes(concept)?'pulse':
    keys?.[0]?.startsWith('12/synth/')?'synth':null);
   const before=byId.get(basics[dependency]?.[0]);
   keys.forEach((k,i)=>{
    const r=byId.get(k),score=weight-i*3+(deviceId&&device===deviceId?20:0);
    if(r&&(!matches.has(k)||score>matches.get(k).score))matches.set(k,{concept,score,why,task,status,r,before,question:questions[concept],deviceId,tool:deviceId?devices.find(d=>d.id===deviceId)?.type:kind});
   });
  }
  for(const detect of detectors)detect({project:p,events,t,kind,drums,meta,pads:p.drumRacks?.[t.id]||[],m,devices,start,end,peers,add,audio:visible.some(c=>c.kind==='audio')});
  function* other(){
   for(const i of related){
    const tr=p.tracks[i];
    if(tr.kind==='drum'||tr.pluginId==='vperc')continue;
    const events=[];
    for(const clip of tracks[i]){
     if(clip.start>=end||clip.start+clip.len<=start||!clip.notes?.length)continue;
     const spb=at(p,clip.start).stepsPerBar;
     for(const n of clip.notes){
      const x=clip.start+n.s/spb;
      if(!n.muted&&x>=start&&x<end)events.push({x,p:n.p});
     }
    }
    if(events.length)yield {name:tr.name,events:events.sort((a,b)=>a.x-b.x)};
   }
  }
  const practice=scope.vdMusicalStudy.inspect({events,drums,pads:p.drumRacks?.[t.id]||[],meter,p,t,start,end,kind,add,other});
  const facts=scope.vdStudioLessons.inspect({p,t,add,start,end,devices,meta,peers,visible,events,drums});
  const result={facts,practice,kind,matches,count:events.length,peers,tools:[kind,...new Set(devices.map(d=>d.type))],bypassed:(t.devices||[]).filter(d=>!d.on).map(d=>meta.get(d.type)?.name||d.type),muted:t.mute,selection:!!selection};
  if(memo.size>=32)memo.delete(memo.keys().next().value);
  memo.set(token,result);return result;
 }
 function search(data,{query='',course='',level='',tool='',all=false,visited=()=>false}={}){
  const terms=norm(query).trim().split(/\s+/).filter(Boolean);
  const results=[];
  for(const {r,text} of all?index:Array.from(data?.matches.values()||[],({r})=>lookup.get(id(r)))){
   const item=data?.matches.get(id(r));
   if(!item&&!all)continue;
   if(course!==''&&r.c!==Number(course)||level&&(r.level||'lab')!==level)continue;
   if(tool&&item?.tool!==tool)continue;
   if(terms.length&&!terms.every(w=>text.includes(w)||item&&norm(item.why+' '+item.concept).includes(w)))continue;
   const seen=visited(r);
   results.push({...item,r,seen,score:(item?.score||0)-(seen?6:0)+(terms.length&&terms.every(w=>norm(r.title).includes(w))?12:0)});
  }
  return results.sort((a,b)=>b.score-a.score);
 }
 return {analyze,search,audit,reset,id,meta};
}
scope.vdStudyContext={create,id};
})(globalThis);
