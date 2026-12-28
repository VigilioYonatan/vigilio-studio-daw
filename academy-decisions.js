/* Academy v300 */
// Small original studies. The view, audition and Studio all consume the same MIDI events.
window.vdDecisions=(()=>{
'use strict';
const units=new Map();
function add(id,title,idea,task,question,correct,other,reason,options){
 units.set(id,{title,idea,task,question,correct,other,reason,options})
}
const note=(p,s,d=3,v=85)=>({p,s,d,v});
const line=(...ps)=>ps.flatMap((p,i)=>p?[note(p,i*4)]:[]);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).flat();
const melody=(label,notes,mode='major',bpm=100)=>({label,notes,mode,bpm});
const pulse=(label,n,d,step,count,accent)=>({label,n,d,bpm:90,kit:repeat(count,i=>note(i%accent?42:36,i*step,1,i%accent?55:112))});
add('compuesto','Elegir tempo y compás',
 'El tempo cambia la velocidad. El compás agrupa pulsos. Prueba cuatro apoyos para caminar, tres para balancearte o dos grupos de tres corcheas para mecerte.',
 'Cuenta 1 y 2 y 3 y en 3/4 y 1 2 3 · 4 5 6 en 6/8. Mantén los BPM y cambia de compás. Después sube de 90 a 120 BPM.',
 '¿Qué diferencia estos dos ejemplos de seis corcheas?', 'Los acentos','La cantidad de corcheas',
 'En 3/4 se agrupan de dos en dos. En 6/8 se agrupan de tres en tres. Aquí los BPM miden negras.',
 [pulse('4/4',4,4,2,8,2),pulse('3/4',3,4,2,6,2),pulse('6/8',6,8,2,6,3)]);
const ticks=repeat(8,i=>note(i%4?42:36,4*i,1,65));
add('base-11','Decisiones rítmicas',
 'El silencio deja sitio al primer sonido. Una entrada anticipada prepara el apoyo. Si la retrasas, el pulso se oye primero.',
 'Cuenta cuatro pulsos con Drums. Canta el primer sonido de Melody. Compara dónde cae respecto al segundo compás y cuál recibe el acento.',
 '¿Dónde entra la anacrusa de este ejemplo?', 'En la última «y» del cuatro','En el segundo uno',
 'La nota suave ocupa la última corchea del primer compás. El acento llega en el siguiente uno.',
 [[16],[14,16],[18]].map((times,i)=>({...melody(['En el uno','Anticipada','Retrasada'][i],times.map(t=>t===14?note(67,t,2,58):note(72,t,6,106)),'major',80),bars:2,kit:ticks})));
add('relativas','Elegir tonalidad y registro',
 'La tónica es el centro. Mayor y menor cambian las distancias. Una octava cambia el registro sin cambiar los nombres de las notas.',
 'Compara Do mayor con Do menor. Luego mueve la tónica de Do a Sol. Canta la frase y prueba otra octava si te queda incómoda.',
 '¿Qué conserva una frase al subir una octava?', 'Los nombres de las notas','Las frecuencias originales',
 'Al subir doce semitonos, cada frecuencia se duplica. Elige un registro que la voz o el instrumento puedan interpretar.',
 [melody('Mayor',line(60,64,67,60)),melody('Menor',line(60,63,67,60),'minor')]);
add('base-26','Construir una melodía',
 'Puedes empezar lejos de la tónica. Repetir la primera nota fija el ritmo y un paso pequeño da dirección al final.',
 'Empieza en Mi, repítelo y baja a Re. Compara dejar el final en Si con volver a Do. Sostén la última nota al cantar.',
 '¿Qué cambia entre los finales?', 'La nota de llegada','La primera nota',
 'En Do mayor, Si suele pedir continuación y Do ofrece reposo. Las dos frases empiezan en Mi.',
 [59,60].map((p,i)=>melody(i?'Llegada':'Pregunta',[note(64,0,2),note(64,2,2),note(62,4,4),note(p,8,8)])));
add('triadas','Introducción a las emociones',
 'La tercera da color al acorde. El registro y la articulación también influyen. Una escala por sí sola no impone una emoción.',
 'Compara alegre y triste al mismo tempo. Después escucha qué cambia al bajar o subir una octava. ¿Coincide tu impresión con la etiqueta?',
 '¿Qué cambia entre las dos primeras versiones?', 'La tercera','La tónica',
 'Mi baja a Mi♭ mientras Do y Sol permanecen. Las etiquetas son propuestas de escucha.',
 ['Alegre','Triste','Oscura','Luminosa'].map((label,i)=>({label,bpm:94,mode:i===1||i===2?'minor':'major',pad:[60,i===1||i===2?63:64,67].map(p=>note(p+[0,0,-12,12][i],0,16))})));
function piece(label,minor=false,bpm=104){
 const third=minor?63:64,sixth=minor?68:69;
 return {label,bpm,bars:4,mode:minor?'harmMinor':'major',
  kit:repeat(4,i=>repeat(4,j=>note(j%2?38:36,i*16+j*4,1,j%2?78:97))),
  bass:repeat(4,i=>note([48,41,43,48][i],i*16,14)),
  pad:repeat(4,i=>[[60,third,67],[53,sixth-12,60],[55,59,62],[60,third,67]][i].map(p=>note(p,i*16,16,55))),
  notes:line(72,third+12,79,0,77,sixth+12,79,77,74,77,74,71,72,0,67,72)}
}
add('base-25','Relación entre instrumentos',
 'Drums marca el pulso. Bass sostiene la nota grave. Pad toca los acordes (Chords) y Melody lleva la frase que puedes cantar.',
 'Escucha Todo. Aísla Bass y Pad en el primer compás. Luego canta Melody sobre la versión sin ella.',
 '¿Qué pista toca varias notas a la vez aquí?', 'Pad','Bass',
 'El Pad toca Do, Mi y Sol a la vez. Bass sostiene un Do grave. Juntos dan contexto a Melody.',
 [piece('Con Melody'),{...piece('Sin Melody'),notes:null}]);
add('base-28','Composición con intención',
 'Elige si buscas una llegada luminosa o con más tensión. Las cuatro pistas comparten ritmo y forma para que distingas el color.',
 'Elige una versión y una tónica. Ajusta el tempo, escucha las capas y lleva Todo al arreglo. Cambia solo el final de Melody en el Piano Roll.',
 'En Do menor armónica, ¿qué nota empuja hacia Do en el compás 3?', 'Si natural','Si bemol',
 'Si natural queda a un semitono de Do. Escucha el paso del tercer al cuarto compás y justifica tu elección.',
 [piece('Mayor',false,174),piece('Menor armónica',true,174)]);
// Composition IDs are stable 1-based catalogue positions.
const phrase=(ps,d=3,v=85)=>line(...ps).map(e=>({...e,d,v}));
add(21,'Alegría y euforia',
 'Los ataques breves dejan huecos para el pulso. Un motivo ascendente puede sugerir esperanza o celebración.',
 'Escucha la subida sostenida. Acorta los ataques y sube el tempo para buscar más energía sin cambiar las alturas.',
 'Al mismo tempo, ¿qué crea más espacio?', 'Notas cortas','Notas largas',
 'Las entradas siguen en los mismos pulsos. El silencio entre ataques hace que cada nota se distinga.',
 [4,1.5].map((d,i)=>melody(i?'Celebración':'Esperanza',phrase([60,64,67,72],d), 'major',112)));
add(11,'Tristeza y nostalgia',
 'Una línea descendente con notas largas puede transmitir calma o melancolía. La altura cambia la cercanía que percibes.',
 'Compara dos registros. Baja el tempo y tararea la frase como una despedida o una respuesta romántica.',
 '¿Qué cambia al bajar doce semitonos?', 'El registro','El modo',
 'La frase conserva el modo menor y el mismo ritmo. Escoge la octava por cómo se oye en contexto.',
 [0,-12].map((x,i)=>melody(i?'Grave':'Medio',phrase([72,70,67,63].map(p=>p+x),4,68),'minor',76)));
add(33,'Oscuridad y tensión',
 'Una segunda menor contra una nota grave sostenida puede producir roce. Con ataques suaves sugiere misterio. Con golpes marcados puede sonar amenazante.',
 'Compara Re y Re♭ sobre Do. Prueba el último ejemplo para transformar el suspenso en agresividad.',
 '¿Qué nota queda más cerca de Do?', 'Re♭','Re',
 'Re♭ está a un semitono. Escucha cómo la intensidad cambia la sensación de miedo sin cambiar ese intervalo.',
 [62,61,61].map((p,i)=>({...melody(['Eólico','Frigio','Frigio acentuado'][i],phrase([60,p,63,60],3,i===2?120:62),i?'phrygian':'minor'),bass:[note(36,0,16,68)]})));
add(79,'Épica y dramatismo',
 'Un aumento gradual de intensidad crea expectativa. El salto final puede convertir esa expectativa en una llegada amplia.',
 'Escucha los mismos cuatro ataques con y sin crecimiento. Prueba a retrasar el último Do en el Arrangement y escucha la liberación.',
 '¿Qué crece en el segundo ejemplo?', 'La velocidad MIDI','Los BPM',
 'Los ataques conservan su posición. La fuerza de cada nota aumenta hacia la octava.',
 [false,true].map(x=>melody(x?'Crecimiento':'Uniforme',line(60,63,67,72).map((e,i)=>({...e,v:x?50+i*22:83})),'minor',88)));
add(83,'Transformación emocional',
 'Conserva el ritmo y cambia el modo. Después cambia solo la velocidad del pulso para separar ambas decisiones.',
 'Compara las versiones al mismo tempo. Escoge una emoción, ajusta el registro y crea un proyecto. Anota qué cambio conservarías y por qué.',
 '¿Cómo comprobar el efecto del modo?', 'Mantener el tempo','Cambiar a la vez el tempo y el modo',
 'Al fijar ritmo y tempo puedes atribuir el cambio de color a las alturas. Repite con Bass y Pad por separado.',
 [piece('Abierta'),piece('Tensa',true)]);
add(23,'Crear desde cero',
 'Para salir del bloqueo, limita primero las alturas y decide el ritmo. Añade una nota cuando puedas cantar el patrón.',
 'Imita el ritmo con una sílaba. Sustituye el tercer ataque por Sol y termina tu propia respuesta en el editor.',
 '¿Qué se mantiene al añadir Sol?', 'El ritmo','Todas las alturas',
 'Una restricción deja una decisión clara. Aquí cambias una altura conservando los cuatro ataques.',
 [60,67].map((p,i)=>melody(i?'Dos notas':'Una nota',[note(60,0,3),note(60,5,2),note(p,8,4),note(60,14,2)])));
add(60,'Movimiento melódico',
 'Un salto abre el registro y los pasos conectan notas. Una nota ajena a la escala puede dirigir el oído a la siguiente.',
 'Sigue el salto Do–Sol. Compara Fa y Fa♯ antes del último Sol. Observa qué nota queda fuera de Do mayor.',
 '¿Qué llegada a Sol recorre un semitono?', 'Fa♯ a Sol','Fa a Sol',
 'El Fa♯ de paso acerca la llegada sin obligar a cambiar de tonalidad.',
 [65,66].map((p,i)=>melody(i?'Cromático':'Diatónico',line(60,67,p,67))));
add(38,'Ritmo y expresión melódica',
 'La repetición hace reconocible el patrón. Pequeños cambios de duración, intensidad y tiempo dan intención a los ataques.',
 'Compara el patrón recto con el expresivo. Escucha el segundo Mi, más suave y ligeramente tarde.',
 '¿Qué se conserva en ambas tomas?', 'El orden de las notas','Todas las duraciones',
 'El segundo Mi se retrasa un cuarto de semicorchea. El último ataque sigue en el cuarto pulso.',
 [melody('Recto',line(60,64,64,67)),melody('Expresivo',[note(60,0,3,99),note(64,4,2),note(64,8.25,1.5,60),note(67,12,4,98)])]);
add(34,'Hooks memorables',
 'Un Hook es la frase que recuerdas. Una segunda línea puede responder en sus huecos y dejar la primera reconocible.',
 'Canta las tres notas iniciales. Activa la respuesta del Bass y comprueba que puedes seguir cantando el motivo.',
 '¿Dónde responde el Bass?', 'En el hueco final','Sobre el primer ataque',
 'La respuesta empieza cuando termina el último Sol. Prueba otra nota final sin cambiar el ritmo.',
 [false,true].map(x=>({...melody(x?'Con respuesta':'Motivo',[note(60,0,2),note(64,2,2),note(67,4,4)]),bass:x?[note(52,8,3),note(48,12,4)]:null})));
add(81,'Diagnóstico melódico',
 'Si todo se repite puede faltar dirección. Si todo cambia puede faltar identidad. Una frase abierta también puede ser deliberada.',
 'Compara la repetición, los saltos dispersos y la pregunta. Elige un cierre y explica qué conservaste.',
 '¿Qué devuelve la última versión a Do?', 'La nota final','Un cambio de BPM',
 'La pregunta llega a Si. La respuesta conserva los tres primeros ataques y descansa en Do.',
 [[60,60,60,60],[60,79,53,71],[60,64,67,71],[60,64,67,72]].map((a,i)=>melody(['Repetición','Dispersa','Pregunta','Cierre'][i],line(...a))));

const names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
const modes={major:'mayor',minor:'menor natural',harmMinor:'menor armónica',phrygian:'frigio',all:'ritmo'};
const labels=VigilioPerformance.lessonTracks;
function build(id,choice,bpm,root,oct,solo){
 const u=units.get(id),o=u.options[choice],n=o.n||4,d=o.d||4;
 const tracks=[];
 [o.kit,o.bass,o.pad,o.notes].forEach((notes,i)=>{
  if(!notes||solo&&solo!==labels[i])return;
  tracks.push({name:labels[i],kind:i?'serum':'drum',notes:notes.map(e=>({...e,p:e.p+(i?root+12*oct:0)}))})
 });
 return {exercise:true,title:u.title+' · '+o.label,tracks,bpm,tsNum:n,tsDen:d,bars:o.bars||1,scaleRoot:root,scaleMode:o.mode||'all'}
}
function mount(host,id,api){
 const u=units.get(id);
 host.hidden=!u;
 if(!u&&!host.shadowRoot)return;
 const ui=host.shadowRoot||host.attachShadow({mode:'open'});
 ui.replaceChildren();
 if(!u)return;
 const state=api.state;
 let source,token=0,frame,score;
 ui.innerHTML=`<style>
 :host{display:block;margin:10px 0;min-width:0;line-height:1.45;overflow-wrap:anywhere}
 :host([hidden]),[hidden]{display:none!important}
 details{border:1px solid var(--line,#395169);border-radius:9px;padding:10px}
 summary,b{color:var(--mint,#80ebcc);font-weight:700}summary{cursor:pointer}
 .row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:8px 0}
 label{display:grid;gap:3px;font-size:12px}
 p{margin:7px 0}button,select,input{font:inherit;font-size:13px;color:inherit;background:var(--panel,#172638);padding:7px;border-radius:6px;border:1px solid var(--line,#456480);max-width:100%;box-sizing:border-box}
 button{cursor:pointer}button[aria-pressed=true]{background:var(--mint,#80ebcc);color:#0b1823}
 button:hover,:focus-visible{outline:2px solid var(--blue,#79bfff)}input{width:80px}
 @media(pointer:coarse){button,select,input{min-height:42px}}
 .map{position:relative;overflow:hidden;border-radius:6px;background:var(--prBlack,#0a1420);color:var(--ink,#eff7ff)}
 .lane{display:flex;height:24px;align-items:center;font:600 11px system-ui}
 .lane span{width:58px;padding-left:5px;box-sizing:border-box}
 .lane div{height:100%;position:relative;flex:1}
 i{position:absolute;top:0;bottom:0}i.hit{top:5px;bottom:5px;border-radius:2px;box-sizing:border-box;border-right:1px solid #123}
 .head{left:58px;right:0;pointer-events:none}.head i{background:var(--ink,#eef6ff);width:2px}
 output{display:block}small{display:block;margin:5px 0}
 </style><details><summary></summary><p></p><div class="row variants"></div>
 <div class="row settings"></div><b class="meta"></b><div class="map"></div>
 <div class="row transport"></div><output role="status"></output><small></small>
 <p class="task"></p><b class="question"></b><div class="row answers"></div><output class="answer" aria-live="polite"></output></details>`;
 const q=s=>ui.querySelector(s),info=q('output'),map=q('.map');
 q('summary').textContent='Taller · '+u.title;
 q('p').textContent=u.idea;q('.question').textContent=u.question;
 function add(parent,tag,text=''){
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 }
 function button(group,label,fn){
  const b=add(q(group),'button',label);b.type='button';b.onclick=fn;return b
 }
 function field(label,key,items){
  const l=add(q('.settings'),'label',label),el=add(l,items?'select':'input');
  el.dataset.field=key;
  if(items)items.forEach(([v,t])=>el.add(new Option(t,v)));
  else Object.assign(el,{type:'number',min:40,max:220});
  el.onchange=draw;return el
 }
 const tempo=field('BPM','bpm');tempo.value=state.bpm||u.options[0].bpm;
 const pitched=!!u.options[0].mode;
 const root=pitched&&field('Tónica','root',names.map((n,i)=>[i,n])),oct=pitched&&field('Octava','oct',[[-1,'−1'],[0,'Original'],[1,'+1']]);
 if(root){root.value=state.root||0;oct.value=state.oct||0}
 const solo=field('Pista','solo',[['','Todo']]);
 let choice=u.options[state.choice]?state.choice:0;
 const variants=u.options.map((v,i)=>button('.variants',v.label,()=>{choice=i;draw()}));
 function stop(){
  token++;cancelAnimationFrame(frame);
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  map.querySelector('.head')?.remove();info.textContent=''
 }
 function draw(){
  stop();
  const bpm=Math.min(220,Math.max(40,Math.round(+tempo.value||u.options[choice].bpm)));
  tempo.value=bpm;
  if(oct){
   const max=Math.max(...build(id,choice,bpm,0,0).tracks.filter(t=>t.kind!=='drum').flatMap(t=>t.notes.map(e=>e.p)));
   oct.options[2].disabled=max+(+root.value)+12>96;
   if(oct.value==='1'&&oct.options[2].disabled)oct.value=0
  }
  Object.assign(state,{choice,bpm,root:root?+root.value:0,oct:oct?+oct.value:0});
  const full=build(id,choice,bpm,state.root,state.oct);
  const current=solo.value;
  solo.replaceChildren(new Option('Todo',''),...full.tracks.map(t=>new Option(t.name,t.name)));
  solo.parentElement.hidden=full.tracks.length===1;
  if(full.tracks.some(t=>t.name===current))solo.value=current;
  score=solo.value?{...full,tracks:full.tracks.filter(t=>t.name===solo.value)}:full;
  variants.forEach((b,i)=>b.setAttribute('aria-pressed',i===choice));
  api.save();
  const {bars,tsNum:n,tsDen:d,tracks}=score,bar=16*n/d,len=bars*bar;
  q('.task').textContent=(state.root?'Los nombres de la guía corresponden a C. Vuelve a C para seguirlos. ':'')+u.task;
  q('.meta').textContent=[n+'/'+d,bpm+' BPM',bars+(bars===1?' compás':' compases'),pitched?names[state.root]+' '+modes[score.scaleMode]:'Drums'].join(' · ');
  map.replaceChildren();
  const palette={pianoSubLine:'#48607938',pianoBeatLine:'#546f8a88',pianoBarLine:'#7e9cb7'};
  const grid=[];
  VigilioPerformance.rollDivisions(Math.max(1,(map.clientWidth-58)/len),{stepsPerBar:bar,stepPerBeat:16/d},{steps:1},palette,(gap,color,w,skip)=>{for(let t=0;t<len;t+=gap)if(!skip?.(t))grid.push([t,color,w])});
  const colored=['#75dec0','#bd9bff','#f2b95d','#75befd'];
  for(const track of tracks){
   const kit=track.kind==='drum',split=tracks.length===1;
   const pitches=split?[...new Set(track.notes.map(e=>e.p))].sort((a,b)=>b-a):[null];
   for(const pitch of pitches){
    const lane=add(map,'div');lane.className='lane';
    add(lane,'span',!split?track.name:kit?({36:'Kick',38:'Snare',42:'Hi-Hat'})[pitch]:names[pitch%12]+(Math.floor(pitch/12)-1));
    const body=add(lane,'div');
    for(const [t,color,w] of grid)Object.assign(add(body,'i').style,{left:100*t/len+'%',width:w+'px',background:color});
    for(const e of track.notes){
     if(split&&pitch!==e.p)continue;
     const hit=add(body,'i');hit.className='hit';
     Object.assign(hit.style,{left:100*e.s/len+'%',width:100*e.d/len+'%',background:colored[labels.indexOf(track.name)],opacity:.35+.65*e.v/127});
     if(!split){const y=kit?({36:17,38:10,42:3})[e.p]:18-(e.p-state.root-state.oct*12-(track.name==='Bass'?36:track.name==='Pad'?51:66))*.95;
      Object.assign(hit.style,{top:Math.min(19,Math.max(1,y))+'px',height:'4px'})}
    }
   }
  }
  map.setAttribute('aria-label',score.title+' · '+tracks.map(t=>t.name).join(', '));map.setAttribute('role','img')
 }
 async function listen(){
  api.stop();const rev=++token;
  info.textContent='Preparando…';
  try{
   const ctx=api.context();await ctx.resume();if(rev!==token)return;
   const channels=await api.audio(score);if(rev!==token||!channels||!host.isConnected)return;
   const buffer=ctx.createBuffer(channels.length,channels[0].length,44100);
   channels.forEach((data,i)=>buffer.copyToChannel(data,i));
   source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
   const head=add(map,'i');head.className='head';const cursor=add(head,'i');
   const start=ctx.currentTime;
   source.onended=()=>{stop();info.textContent='Fin de la escucha'};
   source.start(start);info.textContent=score.title;
   function update(){cursor.style.left=100*Math.min(1,(ctx.currentTime-start)/buffer.duration)+'%';frame=requestAnimationFrame(update)}
   update()
  }catch(e){if(rev===token){stop();info.textContent=e.message}}
 }
 const run=fn=>async()=>{api.stop();try{await fn(score)}catch(e){info.textContent=e.message}};
 button('.transport','▶ Escuchar',listen);button('.transport','■ Parar',stop);
 if(api.place){
  button('.transport','Insertar y ver',run(api.place));button('.transport','Crear proyecto nuevo',run(api.create));
  const drag=button('.transport','⠿ Arrastrar al arreglo',()=>{info.textContent='Arrastra al compás deseado o pulsa Insertar y ver.'});
  drag.draggable=true;drag.ondragstart=e=>{api.stop();api.drag(e,score)};drag.ondragend=api.endDrag;
  q('small').textContent='Insertar conserva el tempo de tu sesión y requiere el mismo compás. Proyecto nuevo usa los BPM del taller.'
 }
 const replies=u.title.length%2?[u.correct,u.other]:[u.other,u.correct];
 function answer(i){
  state.answer=i;api.save();
  q('.answer').textContent=(replies[i]===u.correct?'✓ Correcto. ':'Vuelve a escuchar. ')+u.reason;
  q('summary').textContent='Taller · '+u.title+(replies[i]===u.correct?' ✓':'')
 }
 replies.forEach((t,i)=>button('.answers',t,()=>answer(i)));
 if(replies[state.answer])answer(state.answer);
 q('details').ontoggle=()=>{if(!q('details').open)stop();else if(!score)draw()};
 return {stop,feedback:text=>{info.textContent=text}}
}
return {units,mount,build}
})();
