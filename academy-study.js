/* Academy v321 */
(()=>{
'use strict';
// Public metadata only. Audio, MIDI and project files stay on the user's machine.
const catalog=[["Don't Fight It","Melano_V5.vdawpack",172,4,4,66,543,3192,"Don't Fight It · Luz V · 172"],
["Don't Fight It · Segunda Luz","Segunda_Luz_172.vdawpack",172,4,4,57,360,1926,"Don't Fight It · Segunda luz · 172"],
["Feeling Stronger","Feeling_Stronger_V6.vdawpack",175,4,4,30,74,835,"Feeling Stronger · V6 · MIDI y voz"],
["Stronger","Stronger_175_V3.vdawpack",175,4,4,23,21,994,"Stronger_175_V3"],
["Lost Metropolis","Lost_Metropolis_043-212_175_V10.vdawpack",175,4,4,76,279,1379,"Lost Metropolis X · Órbita / 175"],
["All You Need","All_You_Need_172_R20.vdawpack",172,4,4,95,290,1364,"All You Need · Circuito · R20 · 172"],
["Get Lost","Get_Lost_XIV.vdawpack",174,4,4,73,980,2951,"Get Lost · Prisma XIV · 174"],
["Bangarang","Bangarang_110_V8.vdawpack",110,4,4,65,593,1934,"Bangarang · Prisma VIII · 110"],
["Breakn’ a Sweat","Electric_Pulse_VIII_140.vdawpack",140,4,4,72,256,1889,"Electric Pulse VIII · 140 · 00.13–02.00"],
["Turn Around","Carbon_Teeth_XV_146_Compatible.vdawpack",146,4,4,115,387,1933,"Carbon Teeth XV - 146"],
["Beat It","Beat_It_V10.vdawpack",138.71228759680963,4,4,34,520,3647,"Beat It · Cuerdas y válvulas · V10"],
["Faint","Faint_V5.vdawpack",135.02679437950968,4,4,44,626,4902,"Faint · Final · V5"],
["Chica Atractiva","Chica_Atractiva_V2.vdawpack",100,4,4,20,202,2205,"Chica Atractiva · 100 · V2"],
["Hola Beba","Hola_Beba_V7.vdawpack",87,4,4,35,420,1783,"Hola Beba · 87 · V7"],
["Flow Natural","Flow_Natural_V6.vdawpack",101,4,4,26,580,5381,"Flow Natural · V6 · Voz femenina al final"],
["Lagrimitay Cervecitay","Lagrimitay_V4.vdawpack",109,4,4,29,226,2113,"Lagrimitay Cervecitay · V4 · 109"]];
const tools=window.vdStudyTools,academy=window.vdAcademyTools;
const host=document.createElement('aside'),root=host.attachShadow({mode:'open'});
host.id='vdStudy';host.hidden=true;host.setAttribute('aria-label','Modo Estudio');
document.body.append(host);
root.innerHTML=`<style>
:host{position:fixed;right:8px;top:min(58px,6vh);width:min(440px,calc(100vw - 16px));z-index:2147483602;font:13px/1.5 system-ui;color:var(--vd-text,#ecf5ff);--a:var(--vd-accent,#68e6c3);--bg:var(--vd-panel,#172231);--line:color-mix(in srgb,currentColor 22%,transparent)}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box;min-width:0}section,#back{background:var(--bg);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 50px #0007;overflow:hidden}
header,div,footer{display:flex;align-items:center;gap:6px}header,footer{padding:9px 12px}header{border-bottom:1px solid var(--line)}footer{border-top:1px solid var(--line);font-size:12px;overflow-wrap:anywhere}
main{overflow:auto;overscroll-behavior:contain;padding:12px;user-select:text}section{display:flex;flex-direction:column;max-height:90dvh}
b,strong,summary{color:color-mix(in srgb,var(--a),currentColor 41%)}header b,div>*,label,footer span{flex:1}
h3{font-size:11px;letter-spacing:.12em;text-transform:uppercase;margin:15px 0 7px}
button,select,textarea,input{border:1px solid var(--line);border-radius:7px;color:inherit;background:color-mix(in srgb,var(--bg),black 12%);min-height:36px;font:inherit;padding:5px 7px}
button,summary{cursor:pointer;font-weight:650}button:hover,:focus-visible{outline:2px solid var(--a);outline-offset:-2px}button:disabled{opacity:.45;cursor:default}
button.hot{background:color-mix(in srgb,var(--a),white 42%);color:#07141b}select,input:not([type=checkbox]),textarea,svg{width:100%;display:block}input[type=checkbox]{min-height:0}
p{margin:6px 0;overflow-wrap:anywhere}small{font-size:12px;opacity:.87}div,details,textarea{margin-top:7px}summary{padding:6px 0}
svg{background:#0c1724;border-radius:8px;margin-top:8px;touch-action:pan-y}svg rect[data-n]{cursor:pointer}svg rect.active{fill:#ffca64}
#back{float:right;padding:10px;color:var(--a)}:host(.away){pointer-events:none}#back{pointer-events:auto}
@media(pointer:coarse){button,input,select,summary{min-height:44px}}
#totals{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
#toggleOverview{width:100%;margin:6px 0}
#steps{display:grid;grid-template-columns:repeat(8,1fr);gap:3px}
#steps button{padding:0;font:600 13px system-ui}
#steps [aria-pressed=true]{background:color-mix(in srgb,var(--a),white 42%);color:#07141b}
#steps button:nth-child(odd){border-top:3px solid var(--a)}
</style>
<button id="back" hidden>← Volver al estudio</button>
<section>
<header><b>◫　Modo Estudio</b><button id="fold" aria-label="Plegar o desplegar">−</button><button id="exit" aria-label="Cerrar estudio">×</button></header>
<main>
<select id="catalog" aria-label="Producción"></select><p id="meta"></p>
<div><button id="browse">Abrir .vdawpack</button><button id="current">Usar sesión actual</button></div>
<input id="file" type="file" accept=".vdawpack" hidden>
<small>Solo lectura · Selecciona tu archivo local. Las pruebas se hacen en una copia temporal.</small>
<label>Ruta de estudio<select id="block">
<option value="0">Recorrido general</option>
<option value="6">06 · Armonía y composición</option>
<option value="7">07 · Diseño sonoro</option>
<option value="8">08 · Mezcla y mastering</option>
</select></label>
<button id="toggleOverview"  aria-controls="overview" aria-expanded="false">Mi avance · Catálogo</button>
<aside id="overview" hidden>
<small>Versiones superadas por nivel. Selecciona un nivel para continuar.</small>
<div id="totals"></div>
<aside id="pendingRow" hidden><b id="pendingLabel"></b>
<div><select id="pending" aria-label="Producción pendiente"></select><button id="openPending">Abrir pendiente</button></div>
</aside></aside>
<article hidden>
<aside id="caseBox" hidden>
<h3>Estudio de producción</h3>
<div><label><span id="score"></span><progress id="scoreBar" style="width:100%;accent-color:var(--a)"></progress></label>
<button id="nextCase">Continuar</button></div>
<select id="caseLevel"  aria-label="Caso guiado por nivel"></select>
<section id="caseWork" style="padding:10px;margin:8px 0;box-shadow:none;max-height:none" hidden>
<b id="caseClass"></b><small id="caseReading"></small><p id="caseText"></p>
<div><button id="part0"></button><button id="part1"></button></div>
<div><button id="casePlay">▶ Escuchar tramo</button><button id="caseLesson">Ver clase ↗</button></div>
<small id="evidence"></small>
<div id="labButtons"><button id="caseB">▶ B · Cambio</button><button id="adjust">Controles y medidas ↓</button></div>
<p id="caseQuestion"></p>
<div style="align-items:stretch;flex-direction:column"><select id="caseAnswer" aria-label="Respuesta del caso"></select><small id="chosenText"></small><button id="caseCheck">Comprobar</button></div>
<small id="caseFeedback" role="status"></small>
<small id="caseStats"></small>
<button id="caseRetry" hidden>Repetir sin pistas</button>
</section></aside>
<h3>01　Inspector · <span id="meter"></span></h3>
<select id="track" aria-label="Pista"></select>
<div><select id="clip" aria-label="Clip"></select><button id="locate">Ver en DAW</button></div>
<div><label>Compás<input id="bar" type="number" min="1" step="1"></label><label>Duración<select id="length"><option value="1">1 compás</option><option value="2" selected>2 compases</option><option value="4">4 compases</option></select></label><label><input id="loop" type="checkbox"> Loop</label></div>
<svg id="roll" viewBox="0 0 400 118" role="img" aria-label="Eventos de la pista"></svg>
<small id="info"></small>
<div id="zoom" hidden><button id="prev">← Compás</button><button id="fit">Ampliar</button><button id="next">Compás →</button></div>
<p id="guide"></p>
<div><select id="layer" aria-label="Escucha"><option value="solo">Solo</option><option value="mix">Mezcla</option><option value="mute">Mute de pista</option></select><select id="device" aria-label="Dispositivo"></select></div>
<h3>02　¿Qué pasa si…?</h3>
<select id="change" aria-label="Experimento"></select>
<label id="dial" hidden><output id="readout"></output><input id="amount" type="range" aria-label="Cantidad del cambio B"></label>
<div><button class="hot" id="a">▶ A · Original</button><button id="b">▶ B · Cambio</button></div>
<svg id="dynamics" viewBox="0 0 400 76" role="img" aria-label="Nivel medio y pico de muestra antes de igualar A y B" hidden></svg>
<p id="measures"  style="font-variant-numeric:tabular-nums;white-space:pre-line"></p>
<p><small id="match"></small></p>
<details><summary>Entrena el oído · X y corrección</summary>
<p>Compara A y B. Escucha X sin mirar el gráfico. ¿Cuál sonó?</p>
<div><button id="blind">▶ X</button><button id="guessA">Es A</button><button id="guessB">Es B</button></div>
<fieldset id="repair"><legend>Corrige el desfase</legend>
B retrasa la pista una semicorchea. Ajusta la compensación hasta alinear los ataques con A.
<div><select id="offset" aria-label="Compensación"><option value="0">Sin corregir</option><option value="-2">−2 pasos</option><option value="-1">−1 paso</option><option value="1">+1 paso</option></select><button id="check">Comprobar</button></div></fieldset>
</details>
<h3>03　¿Qué puedo aprender aquí?</h3>
<div><select id="route" aria-label="Práctica recomendada"><option value="">Elige una práctica guiada…</option><option value="0">Básico · Distinguir capas</option><option value="1">Intermedio · Contrastar secciones</option><option value="2">Avanzado · Seguir un motivo</option><option value="3">Senior · Diagnosticar la mezcla</option></select></div>
<p id="task"></p>
<div><select id="course" aria-label="Curso"></select><select id="level" aria-label="Nivel"></select></div>
<div><select id="lesson" aria-label="Clase"></select></div>
<p id="goal"></p>
<div><button id="jump">Ir a clase ↗</button><button id="review">Resumen ↗</button></div>
<textarea id="notes" maxlength="3000" rows="2" aria-label="Notas personales" placeholder="¿Qué escuchaste en esta pista?"></textarea>
<small id="progress"></small>
</article>
<details><summary>Práctica original · Pulso y contratiempo</summary>
<p id="exercise"></p>
<b>Hi-Hat · Compás 2</b>
<div id="steps" role="group" aria-label="Corcheas del segundo compás"></div>
<div><button id="resetSteps">Vaciar</button><button id="checkSteps">Comprobar patrón</button></div>
<p id="result" role="status"></p>
<div><button id="listen">▶ Escuchar</button><button id="insert" draggable="true">⠿ Arrastrar o insertar</button></div>
<small>Solo este ejercicio se añade al arreglo. Conserva el tempo de la sesión. Puedes deshacer la inserción.</small>
</details>
</main>
<footer><span id="status" role="status"></span><button id="stop">■ Parar</button></footer>
</section>`;
const $=id=>root.getElementById(id),main=root.querySelector('main'),panel=root.querySelector('section'),article=root.querySelector('article');
const say=t=>$('status').textContent=t;
const options=(id,entries,value)=>{
 const el=$(id);el.replaceChildren(...entries.map(([key,label])=>new Option(label,key)));
 if(entries.some(([key])=>String(key)===String(value)))el.value=value;
};
const rows=window.vdSearchRows.filter(r=>r.example==null&&r.c>=-1&&r.c<=12);
const names=['Teoría musical','Teoría · Talleres','Composición','Arreglo','Diseño sonoro','Producción','Mixing','Mastering','Remix','Identidad','Workflow','Dominio musical','Instrumentos','Por herramienta'];
const levels={B:'Básico',I:'Intermedio',A:'Avanzado',S:'Senior',T:'Trucos','':'Todas'};
options('course',names.map((v,i)=>[i-1,v]));
options('catalog',[['','Sesión actual · Estudiar'],...catalog.map(([name],i)=>[i,name]),['other','Otro proyecto local']]);
let project,file,track,clips,range,lesson,record,key,go,token,reading=0,initialFocus;
let ctx,source,job,frame,pair,dry,answer,heard=new Set();
const stop=()=>{
 job?.abort();job=null;source?.stop();source?.disconnect();source=null;cancelAnimationFrame(frame);
 $('roll').style.visibility='';$('cursor')?.remove();
 for(const el of $('roll').querySelectorAll('.active'))el.classList.remove('active');
};
function clear(keepDry=false){
 if(!keepDry)dry=null;
 stop();$('dynamics').setAttribute('hidden','');$('measures').textContent='';pair=null;answer=null;heard.clear();$('guessA').disabled=$('guessB').disabled=true;
}
const renders=new Map();
let renderQueue=Promise.resolve();
function audition(params,signal){
 const snapshot=project,input=file;
 const key=JSON.stringify(params);
 const run=async()=>{
  signal.throwIfAborted();
  const cached=renders.get(key);
  const buffer=cached||await tools.render(snapshot,input,params,signal);
  signal.throwIfAborted();
  renders.delete(key);
  const bytes=b=>b.length*b.numberOfChannels*4;
  renders.set(key,buffer);
  let size=0;
  for(const b of renders.values())size+=bytes(b);
  while(size>12*1024*1024||renders.size>8){
   const oldest=renders.keys().next().value;
   size-=bytes(renders.get(oldest));renders.delete(oldest)
  }
  return buffer
 };
 const pending=renderQueue.then(run);
 renderQueue=pending.then(()=>{},()=>{});
 return pending
}
function release(){
 renders.clear();
 clear();$('roll').onclick=null;ctx?.close().catch(()=>{});ctx=null;project=file=track=clips=range=token=null;
 guided=[];currentCase=null;article.hidden=true;$('file').value='';$('loop').checked=false;$('roll').replaceChildren();$('notes').value='';
 for(const id of ['track','clip','device'])$(id).replaceChildren();
}
function close(){
 pendingCase=null;showOverview(false);++reading;release();host.hidden=true;initialFocus?.focus?.();initialFocus=null;
}
$('exit').onclick=close;
$('fold').onclick=()=>{$('fold').textContent=(main.hidden=!main.hidden)?'+':'−'};
$('stop').onclick=()=>{stop();say('En pausa · Vuelve a elegir una versión.')};
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close()});
function resume(){
 window.vdPracticePause();host.hidden=false;host.classList.remove('away');$('back').hidden=true;panel.hidden=main.hidden=false;$('fold').textContent='−'
}
$('back').onclick=resume;
let pendingCase=null;
function showOverview(show){
 $('overview').hidden=!show;$('toggleOverview').setAttribute('aria-expanded',String(show));
 if(!show)return;
 const byLevel=new Map(Array.from('BIAS',level=>[level,new Set()]));
 const prefix=studyPrefix();
 try{
  for(let i=0;i<localStorage.length;i++){
   const key=localStorage.key(i);
   if(!key?.startsWith(prefix)||key.endsWith('.stats')||localStorage.getItem(key)!=='1')continue;
   let data;
   try{data=JSON.parse(key.slice(prefix.length))}catch{continue}
   if(!Array.isArray(data))continue;
   const [name,c,id]=data,index=catalog.findIndex(r=>r[8]===name);
   if(index<0)continue;
   const level=rows.find(r=>r.c===c&&r.i===id)?.level;
   byLevel.get(level)?.add(index)
  }
 }catch{say('El navegador no permite consultar el progreso.');return}
 const buttons=[];
 for(const [level,done] of byLevel){
  const b=document.createElement('button');b.type='button';b.dataset.level=level;
  b.textContent=levels[level]+' · '+done.size+'/'+catalog.length;
  b.onclick=()=>{
   const pending=catalog.flatMap(([name],i)=>done.has(i)?[]:[[i,name]]);
   options('pending',pending.length?pending:[['','Nivel completado']]);
   $('openPending').disabled=!pending.length;$('pending').dataset.level=level;
   $('pendingLabel').textContent='Pendientes · '+levels[level];
   $('pendingRow').hidden=false
  };
  buttons.push(b)
 }
 $('pendingRow').hidden=true;$('totals').replaceChildren(...buttons);
}
$('toggleOverview').onclick=()=>showOverview($('overview').hidden);
$('openPending').onclick=()=>{
 const index=Number($('pending').value),level=$('pending').dataset.level;
 showOverview(false);
 if(project?.name===catalog[index][8])return selectCase(level);
 $('catalog').value=String(index);catalogChange();
 pendingCase={index,level};
 $('browse').click()
};
function selectCase(level){
 const target=guided.findIndex(item=>item.row.level===level);
 if(target<0){say('Este archivo no contiene los clips esperados para el nivel.');return}
 $('caseLevel').value=String(target);openPart(0)
}
function catalogChange(){
 pendingCase=null;showOverview(false);
 ++reading;release();
 const row=catalog[$('catalog').value];
 $('meta').textContent=row?row[1]+' · '+Number(row[2].toFixed(2))+' BPM · '+row[3]+'/'+row[4]+' · '+row[5]+' pistas · '+row[6]+' clips':'Selecciona una producción o usa la sesión abierta.';
 say(row?'Abre el archivo indicado para explorar sus pistas.':'15 canciones · 16 versiones locales');
 exercise()
}
$('catalog').onchange=()=>{$('catalog').value===''?load():catalogChange()};
$('browse').onclick=()=>$('file').click();
$('file').onchange=()=>{const f=$('file').files[0];if(f)load(f)};
$('current').onclick=()=>load();
async function load(input,target={}){
 const requestedCase=input?pendingCase:null;pendingCase=null;showOverview(false);
 const id=++reading;release();say('Leyendo la estructura…');
 try{
  const p=await tools.snapshot(input);
  if(id!==reading)return;
  project=p;file=input;
  const index=catalog.findIndex(r=>r[8]===p.name);
  $('catalog').value=input?(index<0?'other':String(index)):'';
  $('meta').textContent=(input?'Archivo · ':'Sesión · ')+p.name+' · '+p.tracks.length+' pistas · '+p.clips.length+' clips';
  exercise();
  const active=new Set(p.clips.filter(c=>!c.sessionOnly).map(c=>c.track));
  const list=p.tracks.flatMap((t,i)=>active.has(i)?[[t.id,(i+1)+' · '+t.name]]:[]);
  if(!list.length){say('Sin clips en Arrangement. Abre una producción o prueba el ejercicio.');return}
  const drum=p.tracks.find(t=>t.kind==='drum');
  options('track',list,target.trackId??drum?.id);
  $('length').value='2';prepareCases(index);article.hidden=false;
  selectTrack(target.clipId,index===1&&!target.trackId?11:null);
  say(target.trackId&&!list.some(([v])=>v===target.trackId)?'Esta pista no contiene clips. Selecciona otra.':'Copia temporal lista · A y B usan el motor del DAW.');
  if(requestedCase){
   if(requestedCase.index===index)selectCase(requestedCase.level);
   else say('Abriste otra producción. Se muestran las prácticas del archivo elegido.')
  }
 }catch(e){if(id===reading){release();say(e.message)}}
}
// Bind lessons to real clip IDs. Never apply a guide to a similarly named track.
const paths=[
 [
  ['Pulso y ataques',-1,'base-3','df-c0','df-c1','Marca ocho pulsos por fragmento. Cuenta los pulsos con el pie aunque coincidan varios pads.', '¿Cuántos pulsos de negra hay en dos compases de 4/4?', ['4','8','69'],1,'Cada compás contiene cuatro pulsos. Los golpes de distintos pads pueden coincidir.'],
  ['Densidad de Drums',2,14,'df-c0','df-c4','Mantén la cuenta al pasar de la introducción al regreso de Drums. Observa cuántos ataques quedan entre los pulsos.', '¿Qué parte tiene menos ataques MIDI?', ['Introducción','Regreso','Son iguales'],1,'Hay 69 ataques en la introducción y 36 en el regreso. El tempo se mantiene.'],
  ['Variación del Bass',2,27,'four-c483','four-c486','Sigue el Bass durante la subida. Compara el primer gesto con la última respuesta antes del cambio.', '¿Cómo cambia el número de ataques?', ['Se duplica','Queda igual','Se reduce a la mitad'],2,'La respuesta conserva tres ataques de duración variable frente a seis al inicio.'],
  ['Prioridad de mezcla',5,40,'four-c483','four-c486','Escucha en Mezcla. B quita el Bass. Anota si se distingue mejor el Kick o si la base pierde apoyo. Repite en el cierre de la subida.', '¿Qué comparación aísla mejor el aporte del Bass?', ['Mismo tramo con y sin Bass','Dos secciones a distinto nivel','Solo subir el máster'],0,'Cambiar una sola capa en el mismo tramo ayuda a atribuir la diferencia.']
 ],
 [
  ['Snare y pulso',-1,'base-3','d2-n1-44-338','d2-n1-46-339','Busca el pad 46. Marca el pulso durante dos compases y sigue contando al pasar a Cortes.', '¿Cuántos golpes del pad 46 marcan los compases 12 y 13?', ['4','8','24'],1,'Los ocho golpes de ese pad son una parte de los 24 ataques del clip.'],
  ['Contraste hacia el drop',2,14,'d2-n1-46-339','four-c262','Compara Cortes con la entrada del drop. Escucha primero el Drum Rack solo y luego en contexto.', '¿Dónde hay más ataques de Drums?', ['Cortes','Hay los mismos','Drop'],2,'Pasas de 26 a 40 ataques en dos compases. La densidad aumenta a tempo constante.'],
  ['Desarrollo del pulso medio',2,27,'d2-n24-40-357','d2-n24-46-360','Escucha cómo se acorta el gesto del Bass entre Pedal y Cortes. Tararea el ritmo que queda antes del drop.', '¿Cuántos ataques quedan en Cortes?', ['3','6','12'],0,'La reducción de seis a tres ataques abre espacio antes del drop.'],
  ['Peso de la base',5,40,'d2-n24-40-357','d2-n24-46-360','Escucha A en Mezcla y B sin el pulso medio. Repite en Cortes y anota en qué tramo se percibe más el cambio.', '¿Qué controla la igualación RMS?', ['El timbre','El nivel medio de la señal','La cantidad de notas'],1,'Reduce el sesgo de nivel. Aún debes verificar a oído el equilibrio y la claridad.']
 ]
];
// Track identifiers and two zero-based bar anchors per layer. No note data is stored here.
const studies=[
 ['beats',44,45,'low',0,7,'Distingue el ataque del Break de la entrada de la fundamental.'],
 ['tr_drum',41,43,'tr_bass_pre',16,20,'Compara el crecimiento del Drum Rack con el espacio del Bass antes del coro.'],
 ['lm-pads',16,32,'lm-drop',23,18,'Escucha cómo el rebote grave deja huecos entre golpes.'],
 ['df-pads',3,15,'df-sub',3,4,'Separa el pulso de los adornos del Drum Rack.'],
 ['pads',11,55,'sub',5,12,'Compara la continuidad del Sub con los cortes de Drums.'],
 ['pads',21,28,'sub',13,14,'Cuenta desde el primer pulso del tramo. La entrada inicial del proyecto usa otra métrica.'],
 ['pads',27,28,'sub7',38,39,'Sigue el empuje del Sub cuando cambia la densidad de Drums.'],
 ['tr_id_uhpuzqg',11,18,'ct7-pulse',8,14,'Comprueba si oyes el pulso incluso cuando quedan pocos ataques.'],
 ['pads',1,82,'pluck',1,3,'Localiza el ataque de púa y compáralo con el golpe del Kick.'],
 ['pads',4,16,'pua',9,11,'Sigue la articulación del Bass por debajo de los golpes de Drums.'],
 ['pads',8,43,'sub',8,23,'Marca el dembow y escucha qué espacios ocupa el Sub.'],
 ['pads',10,36,'infra',10,14,'Prueba a seguir el groove con y sin el grave redondo.'],
 ['kit',1,40,'low',4,6,'Escucha el cambio del dembow y separa el Bass de la capa de cuerda.'],
 ['pads',4,8,'dedos',4,6,'Sigue el pulso de cumbia y el ataque del Bass tocado con el pulgar.']
];
function eventsIn(list,start,end){
 return list.flatMap(c=>{
  const steps=tools.meter(project,c.start).stepsPerBar;
  return (c.notes||[]).map(n=>({...n,x:c.start+n.s/steps}))
 }).filter(n=>n.x>=start&&n.x<end)
}
function guidedWindow(trackId,start){
 const ti=project.tracks.findIndex(t=>t.id===trackId);
 if(ti<0)return;
 const visible=project.clips.filter(c=>c.track===ti&&!c.sessionOnly&&c.start<start+1&&c.start+c.len>start);
 const clip=visible.find(c=>eventsIn([c],start,start+1).length);
 if(!clip)return;
 const events=eventsIn(visible,start,start+1);
 return {clip,start,count:events.length,width:Math.max(...events.map(n=>n.p))-Math.min(...events.map(n=>n.p)),
  voices:new Set(events.map(n=>n.p)).size}
}
const mixChecks=[
 ['Centro grave','¿Para qué igualar RMS al retirar la fundamental?',['Reducir el sesgo de volumen','Alinear el tempo','Reponer los graves'],0,'Ajustar el nivel medio facilita escuchar el cambio de peso sin confundirlo con una caída global de nivel.'],
 ['Espacio antes del coro','¿Cómo distinguir la duración del Bass de su nivel?',['Subir el máster','Escuchar Solo y volver a Mezcla','Cambiar el tempo'],1,'Solo permite seguir la cola. En Mezcla puedes escuchar si esa cola oculta el ataque siguiente.'],
 ['Ataque y rebote','¿Qué debes conservar para evaluar el rebote del Sub?',['El mismo tramo y nivel de escucha','Dos temas diferentes','Una velocidad distinta'],0,'Si cambia el patrón del Kick entre escuchas, ya no puedes atribuir el efecto únicamente al Sub.'],
 ['Base y adornos','Si el Kick destaca más en B, ¿qué investigarías primero?',['La afinación de la voz','El color de los clips','El solapamiento de Kick y Sub'],2,'Al quitar el Sub puede quedar espacio para el Kick. Es una hipótesis que conviene verificar escuchando los dos juntos.'],
 ['Huecos del groove','¿Qué aporta escuchar el mismo hueco en bucle?',['Cambiar su posición','Comparar su duración relativa','Normalizar la velocidad MIDI'],1,'La repetición ayuda a reconocer si el Sub sostiene el hueco o deja respirar la batería.'],
 ['Compás de entrada','¿Desde dónde compararías dos versiones del mismo tramo?',['El mismo pulso del compás','Dos puntos aleatorios','El final de cada archivo'],0,'La entrada corta del proyecto puede desorientar. Usa el mismo punto musical para alinear las escuchas.'],
 ['Continuidad del pedal','¿Qué seguirías al retirar el pedal?',['La posición del cursor','El título del clip','La continuidad entre golpes'],2,'Un pedal puede conectar los ataques. Escucha qué permanece entre golpes al silenciarlo.'],
 ['Perspectiva del Bass','¿Cuál es el límite de comparar solo en Solo?',['Pierdes el contexto de las demás capas','Pierdes el tempo','Cambias la afinación'],0,'La pista aislada revela el detalle. El balance exige volver a oír las demás capas.'],
 ['Ataque de púa','¿Qué indica que aún se oye grave tras quitar la púa?',['Se apagó el máster','Puede haber otra capa grave','El tempo se duplicó'],1,'B retira una pista. Antes de ecualizar, identifica qué otras fuentes ocupan ese registro.'],
 ['Definición del ataque','¿Qué prueba distingue mejor el Bass de Ataque del Kick?',['Cambiar la tonalidad','Alterar toda la batería','Comparar el mismo golpe con y sin Bass'],2,'Si el ataque cambia, escucha por separado cada fuente y comprueba el resultado en conjunto.'],
 ['Apoyo del dembow','¿Qué debes mantener fijo para juzgar el efecto del Sub?',['El patrón de Drums','El nombre de la pista','La cantidad de zoom'],0,'Mantener los golpes permite comparar el apoyo del Sub sobre la misma base rítmica.'],
 ['Peso del grave','Con RMS igualado, ¿qué puede seguir siendo distinto?',['El compás del proyecto','El balance espectral','La posición MIDI del Kick'],1,'Dos mezclas con nivel medio similar pueden repartir la energía de forma distinta entre graves y agudos.'],
 ['Dos capas de Bass','Al quitar Bass · Pulso, ¿qué pasa con Bass · Cuerda?',['Se elimina también','Se transpone','Sigue en la mezcla si estaba activa'],2,'El cambio afecta a la pista elegida. Sigue la articulación de la cuerda para comprobar su aporte.'],
 ['Pulgar y percusión','¿Cómo comprobar si la articulación del pulgar ayuda al groove?',['Escuchar el mismo patrón con y sin esa pista','Duplicar el tempo','Cambiar el instrumento y el ritmo'],0,'Mantén la percusión y compara la sensación de movimiento al retirar el Bass.']
];
function catalogCases(index){
 const recipe=studies[index-2];
 if(!recipe)return;
 const [drum,d1,d2,bass,b1,b2,context]=recipe;
 const percussion=[d1,d2].map(s=>guidedWindow(drum,s)),low=[b1,b2].map(s=>guidedWindow(bass,s));
 function add(windows,title,c,i,task,question,answers,correct,why){
  const row=rows.find(r=>r.c===c&&r.i===i);
  if(!row||windows.some(w=>!w))return;
  guided.push({title,row,parts:windows.map(w=>w.clip),starts:windows.map(w=>w.start),size:1,
   task:context+' '+task,question,answers,correct,why})
 }
 function compareWindows(windows,field,title,c,i,task,question,unit){
  if(windows.some(w=>!w))return;
  const [a,b]=windows.map(w=>w[field]);
  const bars=windows.map(w=>'C. '+(w.start+1));
  add(windows,title,c,i,task,question,[...bars,'Iguales'],a===b?2:a>b?0:1,
   bars[0]+' · '+a+' '+unit+'. '+bars[1]+' · '+b+' '+unit+'. '+(field==='width'?'Mide la distancia entre la nota más grave y la más aguda.':field==='voices'?'Cada fila activa representa una altura MIDI. Los golpes repetidos en la misma fila cuentan una vez.':'Cuenta cada ataque, incluso si otro pad coincide en el tiempo.'))
 }
 compareWindows(percussion,'voices','Capas del Drum Rack',-1,'base-9','Toca las filas para identificar los pads. Compara las filas activas.','¿Qué compás utiliza más alturas MIDI distintas?','filas');
 compareWindows(percussion,'count','Contraste de secciones',2,14,'Mantén el pulso y compara los ataques de los dos compases.','¿Qué compás tiene más ataques de Drums?','ataques');
 compareWindows(low,'width','Registro del Bass',2,35,'Busca los extremos del registro en cada compás. Una nota repetida mantiene el mismo registro.','¿Dónde hay mayor distancia entre los extremos del Bass?','semitonos');
 const [title,question,answers,correct,why]=mixChecks[index-2];
 add(low,title,5,44,'Compara A y B en cada compás al mismo volumen de salida. Anota qué cambia cuando desaparece la pista seleccionada.',question,answers,correct,why)
}
// Anchors are editorial selections, not embedded musical material.
const focusTracks=[
 ['df-veil',2,6],['df-spark',32,36],['bed',7,46],['tr_saw_chorus',40,41],
 ['lm-brass',3,7],['df-word',4,5],['reed',23,27],['fog',53,55],
 ['mist',17,19],['ct4-sky',6,11],['tines',13,21],['gr',63,67],
 ['arco',0,2],['violas',2,4],['bow',6,14],['rasgueo',7,9]
];
const comparisons={
 layer:'Cambio de capas',shift:'Retraso de una semicorchea',lowpass:'Filtro paso bajo',
 drive:'Saturación suave',delay:'Eco a corchea',presence:'Realce de presencia a 2 kHz',
 trim:'Pista a −6 dB',mono:'Suma mono (L + R) / 2',master:'Cadena del bus Master'
};
function windowFacts(clip,start){
 const events=eventsIn(project.clips.filter(c=>!c.sessionOnly&&c.track===clip.track&&c.start<start+1&&c.start+c.len>start),start,start+1);
 const pitches=events.map(n=>n.p),lo=Math.min(...pitches),hi=Math.max(...pitches);
 const active=new Map(),edges=[];
 for(const n of events){
  edges.push([n.x,1,n.p],[n.x+n.d/tools.meter(project,start).stepsPerBar,-1,n.p])
 }
 let peak=0;
 for(const [,delta,p] of edges.sort((a,b)=>a[0]-b[0]||a[1]-b[1])){
  const count=(active.get(p)||0)+delta;
  if(count>0)active.set(p,count);else active.delete(p);
  peak=Math.max(peak,active.size)
 }
 return {lo,hi,peak,width:hi-lo,count:events.length,distinct:new Set(pitches).size}
}
function buildLabs(index,block){
 const [id,left,right]=focusTracks[index];
 const focus=[left,right].map(s=>guidedWindow(id,s));
 const bassRecipe=index<2?['df-pulse4',...(index?[7,13]:[40,46])]:studies[index-2].slice(3,6);
 const bass=bassRecipe.slice(1).map(s=>guidedWindow(bassRecipe[0],s));
 function add(windows,level,course,lessonId,title,method,layer,task,question,answers,correct,why){
  const row=rows.find(r=>r.c===course&&r.level===level&&r.i===lessonId);
  if(!row||windows.some(w=>!w))return;
  const rotate=(index+'BIAS'.indexOf(level))%3;
  guided.push({block,title,row,method,layer,task,question,why,parts:windows.map(w=>w.clip),
   starts:windows.map(w=>w.start),size:1,answers:answers.slice(rotate).concat(answers.slice(0,rotate)),correct:(correct-rotate+3)%3})
 }
 if(block==='6'){
  if(focus.some(w=>!w))return;
  const [a,b]=focus.map(w=>windowFacts(w.clip,w.start));
  const labels=['C. '+(left+1),'C. '+(right+1),'Iguales'];
  const choice=field=>a[field]===b[field]?2:a[field]>b[field]?0:1;
  add(focus,'B',1,8,'Contorno y registro','layer','solo',
   'Escucha A en cada compás. Sigue el movimiento con la mano y busca los dos extremos de la pista. B devuelve el acompañamiento.',
   '¿Qué compás recorre más semitonos?',labels,choice('width'),
   'El registro abarca '+a.width+' y '+b.width+' semitonos respectivamente. Resta la altura mínima de la máxima.');
  add(focus,'I',1,28,'Línea y armonía','layer','solo',
   'Observa qué bloques del Piano Roll se superponen. Cuenta las alturas distintas que coinciden, sin sumar repeticiones de la misma tecla.',
   '¿Dónde se alcanza la mayor simultaneidad de alturas?',labels,choice('peak'),
   'El máximo es '+a.peak+' frente a '+b.peak+'. Contamos solo ataques iniciados dentro del compás. La superposición por sí sola no identifica la tonalidad.');
  add(focus,'A',1,69,'Distribución de voces','layer','solo',
   'Compara el número de alturas diferentes con el máximo simultáneo. También pueden aparecer notas sucesivas o arpegiadas. Escucha su función en B.',
   '¿Qué dato demuestra que hubo varias alturas a la vez?',['Más de una altura simultánea','Muchos ataques','Un registro amplio'],0,
   'Se usaron '+a.distinct+' y '+b.distinct+' alturas distintas. Los máximos simultáneos son '+a.peak+' y '+b.peak+'. Para analizar una disposición de voces necesitas conocer la coincidencia temporal.');
  add(bass,'S',1,77,'Función compositiva del Bass','layer','mix',
   'Escucha A y después B sin esta línea grave. Tararea lo que queda. Anota en qué compás el Bass orienta más la sensación de llegada.',
   '¿Cómo compruebas si el gesto grave sostiene la frase?',['Subiendo el tempo','Retirándolo sin cambiar las demás capas','Moviendo todas las notas'],1,
   'Una sola intervención permite escuchar qué aporta el Bass. La nota más grave no siempre es la fundamental del acorde.');
 }
 if(block==='7'){
  add(focus,'B',3,12,'Brillo y filtro','lowpass','solo',
   'B pasa la pista por un filtro paso bajo. Baja el corte, escucha y luego vuelve a abrirlo. Observa qué ocurre con el ataque.',
   'Al bajar el corte, ¿qué zona se atenúa primero?',['Agudos','Graves','Todas por igual'],0,'El filtro atenúa progresivamente las frecuencias superiores al corte. Las notas MIDI se conservan.');
  add(focus,'I',3,39,'Densidad y saturación','drive','solo',
   'Compara el mismo gesto con dos valores de Drive. Escucha los bordes de las notas y mira el factor de cresta antes de igualar niveles.',
   '¿Qué produce la curva no lineal?',['Solo cambia el panorama','Puede añadir armónicos','Cambia el tempo'],1,'La saturación redondea picos y puede crear armónicos. El nivel se iguala después de medir la señal.');
  add(focus,'A',3,67,'Delay sincronizado','delay','solo',
   'B añade una copia a distancia de corchea. Sigue el pulso y cambia la cantidad de eco. La escucha termina en el límite del compás.',
   '¿Cuánto tarda el eco si la negra marca el BPM?',['60000 / BPM ms','30000 / BPM ms','Siempre 250 ms'],1,
   'Una corchea dura media negra. Aquí son '+Math.round(30000/tools.meter(project,left).bpm)+' ms. Ajustar la mezcla del eco conserva ese intervalo.');
  add(focus,'S',3,76,'Referencia tímbrica','presence','solo',
   'Usa A como referencia. En B realza la presencia y comprueba con X si puedes distinguirla sin mirar. Describe el carácter en tus notas.',
   '¿Cómo aislar el efecto del realce?',['Cambiar también el instrumento','Comparar fragmentos distintos','Mismo fragmento y nivel medio igualado'],2,'El realce usa una campana en 2 kHz. La audibilidad depende del contenido de la pista, incluso a RMS comparable.');
 }
 if(block==='8'){
  add(focus,'B',5,2,'Balance estático','trim','mix',
   'En B baja solo esta pista 6 dB antes de mezclar. Escucha qué queda en primer plano. Compara el pico y el RMS del conjunto.',
   '¿El RMS de toda la mezcla baja necesariamente 6 dB?',['Sí','No, solo se ajusta una pista','Solo si hay Drums'],1,'El resto de la mezcla sigue activo. El balance depende de la suma de todas las señales.');
  add(bass,'I',5,14,'Kick y Bass','layer','mix',
   'Escucha el Kick con el Bass y sin él. Compara el comienzo de cada golpe y el espacio hasta el siguiente. Escribe una hipótesis antes de ecualizar.',
   'Si el Kick se distingue mejor en B, ¿qué revisarías?',['Solapamiento de tiempo y frecuencia','El zoom del arreglo','La velocidad del proyecto'],0,'La prueba permite detectar un posible enmascaramiento. Comprueba la duración y el espectro antes de decidir si intervenir.');
  add(focus,'A',6,37,'Traducción a mono','mono','mix',
   'B suma ambos canales y divide por dos. Compara el centro y los elementos laterales. Observa el RMS previo a la igualación.',
   '¿Qué componente puede cancelarse al sumar a mono?',['Una señal idéntica en L y R','Una señal presente solo en L','Una señal de polaridad opuesta en L y R'],2,'La suma conserva lo común y puede cancelar señales opuestas. La prueba no modifica el archivo.');
  add(focus,'S',6,47,'Auditoría del Master','master','mix',
   'A es el premáster. B activa el núcleo del bus Master del proyecto. Compara los picos y la cresta de este compás antes del ajuste RMS. Usa X si hay contraste.',
   '¿Qué puedes concluir de un solo compás?',['La dinámica local','Los LUFS integrados de toda la canción','El true peak de la exportación'],0,'El medidor informa pico de muestra y RMS locales. La entrega completa requiere medir la exportación entera, incluido su limitador final.');
 }
}
let guided=[],currentCase=null;
$('block').onchange=()=>{
 pendingCase=null;leaveCase();
 if(project&&!article.hidden){
  const index=catalog.findIndex(r=>r[8]===project.name);
  prepareCases(index);update();
  if(guided.length)$('nextCase').click();
  else say('Abre una de las versiones del catálogo para seguir esta ruta.')
 }
 if(!$('overview').hidden)showOverview(true)
};
function studyPrefix(){
 return $('block').value==='0'?'vd.study.case.v1.':'vd.study.lab.'+$('block').value+'.v1.'
}
function guidedKey(item){
 return studyPrefix()+JSON.stringify([project.name,item.row.c,item.row.i,...item.parts.map(c=>c.id)])
}
function completed(item){
 try{return localStorage.getItem(guidedKey(item))==='1'}catch{return false}
}
function caseStats(item){
 try{
  const data=JSON.parse(localStorage.getItem(guidedKey(item)+'.stats'));
  if(Number.isSafeInteger(data?.attempts)&&Number.isSafeInteger(data?.hits))return data
 }catch{}
 return {attempts:0,hits:0}
}
function updateScore(){
 const passed=guided.filter(completed).length;
 $('score').textContent=passed+' de '+guided.length+' niveles superados';
 $('scoreBar').max=guided.length||1;$('scoreBar').value=passed;
 $('nextCase').textContent=passed===guided.length?'Repasar':'Continuar';
 if(!currentCase)return;
 const stats=caseStats(currentCase);
 $('caseStats').textContent=stats.attempts?'Aciertos en este nivel · '+stats.hits+' de '+stats.attempts:'';
 $('caseRetry').hidden=!(stats.attempts||completed(currentCase))
}
$('nextCase').onclick=()=>{
 const pending=guided.findIndex(item=>!completed(item));
 const next=pending<0?(guided.indexOf(currentCase)+1)%guided.length:pending;
 $('caseLevel').value=String(next);openPart(0)
};
$('caseRetry').onclick=()=>{
 $('chosenText').textContent='';$('caseAnswer').value='';$('caseFeedback').textContent='';
 $('caseCheck').disabled=false;$('caseRetry').hidden=true
};
function caseLabel(item){
 return (completed(item)?'✓ ':'')+levels[item.row.level]+' · '+item.title
}
function prepareCases(index){
 currentCase=null;guided=[];
 const general=$('block').value==='0';
 if(general)catalogCases(index);
 else if(focusTracks[index])buildLabs(index,$('block').value);
 const definitions=general&&paths[index];
 if(definitions&&project.bpm===172&&project.tsNum===4&&project.tsDen===4){
  const expected=index?[[24,26],[26,40],[6,3],[6,3]]:[[69,69],[69,36],[6,3],[6,3]];
  const byId=new Map(project.clips.map(c=>[c.id,c]));
  definitions.forEach(([title,course,id,left,right,task,question,answers,correct,why],i)=>{
   const parts=[byId.get(left),byId.get(right)];
   const row=rows.find(r=>r.c===course&&r.i===id&&r.level==='BIAS'[i]);
   const anchors=index?[[11,13],[13,15],[7,13],[7,13]]:[[0,2],[0,16],[40,46],[40,46]];
   if(!row||parts.some((c,j)=>!c||c.start!==anchors[i][j]||c.sessionOnly||c.notes?.length!==expected[i][j]||
    project.tracks[c.track]?.id!==(i<2?'df-pads':'df-pulse4')))return;
   if(index===1&&i===0&&parts[0].notes.filter(n=>n.p===46).length!==8)return;
   guided.push({title,row,parts,task,question,answers,correct,why})
  })
 }
 updateScore();$('caseBox').hidden=!guided.length;$('caseWork').hidden=true;
 options('caseLevel',[['','Recorrido guiado · Elige un nivel'],...guided.map((v,i)=>[i,caseLabel(v)])]);
}
function leaveCase(){
 currentCase=null;$('caseWork').hidden=true;$('caseLevel').value=''
}
function openPart(part){
 const item=guided[$('caseLevel').value];
 if(!item)return leaveCase();
 currentCase=null;const c=item.parts[part],row=item.row;
 const start=item.starts?.[part]??c.start;
 $('track').value=project.tracks[c.track].id;$('length').value=String(item.size||2);
 selectTrack(c.id,start);
 $('layer').value=item.layer||(row.level==='S'?'mix':'solo');update();
 const method=item.method||'layer';
 if(method!=='layer')$('change').add(new Option(comparisons[method],method));
 $('change').value=method;experiment();
 $('labButtons').hidden=!item.block;
 $('evidence').textContent='';
 if(item.block){
  const facts=windowFacts(c,start);
  const description=method==='layer'?(item.layer==='mix'?'B retira esta pista':'B devuelve la mezcla'):comparisons[method];
  $('guide').textContent=item.block==='6'?'Toca una nota para ver su altura y pulso. Las filas muestran las alturas usadas en el compás.':item.block==='7'?'A conserva el timbre de la pista. B aplica el efecto de práctica sobre el mismo audio.':'Escucha A y B. Compara las barras antes de igualar el nivel de escucha.';
  $('evidence').textContent=description+' · '+facts.count+' ataques · '+pitch(facts.lo)+' a '+pitch(facts.hi)+' · Máximo simultáneo '+facts.peak;
 }
 $('course').value=String(row.c);selectCourse(row.i);$('level').value=row.level;selectLevel(row.i);
 currentCase=item;$('caseWork').hidden=false;
 $('caseText').textContent=item.task;
 $('caseReading').textContent=track.name+' · '+$('meter').textContent;
 $('casePlay').textContent=(item.block?'▶ A · C. ':'▶ Escuchar C. ')+(start+1);
 $('caseClass').textContent=levels[row.level]+' · '+names[row.c+1]+' · '+row.title;
 item.parts.forEach((clip,i)=>{
  const el=$('part'+i);
  el.textContent=item.starts?'C. '+(1+item.starts[i]):'C. '+(clip.start+1)+'–'+(clip.start+2);el.classList.toggle('hot',part===i);
  el.setAttribute('aria-pressed',String(part===i))
 });
 $('caseQuestion').textContent=item.question;
 $('chosenText').textContent='';
 options('caseAnswer',[['','Selecciona tu respuesta'],...item.answers.map((a,i)=>[i,a])]);
 $('caseCheck').disabled=completed(item);updateScore();
 $('caseFeedback').textContent=completed(item)?'✓ '+item.why:'';
 say(item.block?'Escucha A y B en el mismo compás.':'Pulsa A para escuchar el tramo seleccionado. B cambia las capas.')
}
$('casePlay').onclick=()=>play('a');
$('caseB').onclick=()=>play('b');
$('adjust').onclick=()=>{$('change').scrollIntoView({block:'center'});$('change').focus({preventScroll:true})};
$('caseLesson').onclick=()=>jump(false);
$('caseLevel').onchange=()=>openPart(0);
$('part0').onclick=()=>openPart(0);$('part1').onclick=()=>openPart(1);
$('caseAnswer').onchange=()=>{
 const el=$('caseAnswer');
 $('chosenText').textContent=el.value&&el.selectedOptions[0].text.length>32?el.selectedOptions[0].text:''
};
$('caseCheck').onclick=()=>{
 if(!currentCase)return;
 const value=$('caseAnswer').value;
 if(!value){$('caseFeedback').textContent='Revisa los dos tramos y elige una respuesta.';return}
 const hit=value===String(currentCase.correct),stats=caseStats(currentCase);
 stats.attempts++;if(hit)stats.hits++;
 $('caseFeedback').textContent=hit?'✓ '+currentCase.why:'Revisa los dos tramos. '+currentCase.task;
 $('caseCheck').disabled=hit;
 try{
  localStorage.setItem(guidedKey(currentCase)+'.stats',JSON.stringify(stats));
  if(hit)localStorage.setItem(guidedKey(currentCase),'1');
  $('caseLevel').selectedOptions[0].textContent=caseLabel(currentCase)
 }catch{say('No se pudo guardar el avance del caso.')}
 updateScore();if(!$('overview').hidden)showOverview(true)
};
for(const id of ['track','clip','bar','length','course','level','lesson','route','device','layer','change']){
 $(id).addEventListener('change',leaveCase)
}
function selectTrack(clipId,anchor){
 lesson=null;$('route').value='';$('task').textContent='';
 const i=project.tracks.findIndex(t=>String(t.id)===$('track').value);
 track=project.tracks[i];clips=project.clips.filter(c=>c.track===i&&!c.sessionOnly).sort((a,b)=>a.start-b.start);
 options('clip',clips.map(c=>[c.id,'C. '+(Math.floor(c.start)+1)+' · '+c.name]),clipId??clips.find(c=>c.start<=anchor&&c.start+c.len>anchor)?.id);
 options('device',[['','Insertos activos'],...(track.devices||[]).filter(d=>d.on&&d.id).map(d=>[d.id,d.name||d.type])]);
 $('locate').textContent=file?'Enfocar clip':'Ver en DAW';
 $('device').disabled=$('device').options.length===1;
 if($('device').disabled)$('device').options[0].text='Sin insertos activos';
 $('zoom').hidden=false;
 $('layer').value='solo';
 selectClip(anchor);
 $('course').value='-1';selectCourse(track.kind==='drum'?'base-3':'elige-capas')
}
function selectClip(anchor){
 const c=clips[$('clip').selectedIndex];
 $('bar').max=Math.ceil(Math.max(project.bars||1,...clips.map(c=>c.start+c.len)));
 $('bar').value=1+Math.floor(anchor??c.start);
 update()
}
$('track').onchange=()=>selectTrack();
$('clip').onchange=()=>selectClip();
$('prev').onclick=()=>{leaveCase();$('bar').stepDown();update()};
$('next').onclick=()=>{leaveCase();$('bar').stepUp();update()};
$('fit').onclick=()=>{leaveCase();
 const detail=$('length').value!=='1';
 $('length').value=detail?'1':'4';update()
};
$('locate').onclick=()=>{
 if(file){
  leaveCase();const c=clips[$('clip').selectedIndex];
  $('length').value=c.len<=1?'1':c.len<=2?'2':'4';selectClip();
  $('roll').scrollIntoView({block:'center'});say('Vista local · Abre la producción en el DAW para editarla.');return
 }
 try{tools.reveal(track.id,clips[$('clip').selectedIndex].id,range.start,$('device').value);$('fold').click()}
 catch(e){say(e.message)}
};
const pitch=n=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1);
function update(){
 clear();
 const start=Math.max(1,Math.min(+$('bar').max,Math.floor(+$('bar').value)))-1;
 $('bar').value=start+1;
 const requested=Math.min(+$('bar').max,start+Number($('length').value));
 const m=tools.meter(project,start),spb=m.stepsPerBar;
 // Keep one ruler and one cursor speed per audition.
 let end=start+1;
 while(end<requested){
  const next=tools.meter(project,end);
  if(next.bpm!==m.bpm||next.tsNum!==m.tsNum||next.tsDen!==m.tsDen)break;
  end++
 }
 $('prev').disabled=start===0;$('next').disabled=start+1>=+$('bar').max;
 $('fit').textContent=$('length').value==='1'?'Vista amplia':'Ampliar';
 range={start,end,track:project.tracks.indexOf(track),layer:$('layer').value};
 const visible=clips.filter(c=>c.start<end&&c.start+c.len>start);
 if(visible.length&&!visible.includes(clips[$('clip').selectedIndex]))$('clip').value=visible[0].id;
 const events=eventsIn(visible,start,end);
 const device=$('device').value;
 const choices=[];
 if(device&&range.layer!=='mute')choices.push(['fx','Desactivo el inserto elegido']);
 if(events.length&&range.layer!=='mute')choices.push(['shift','Retraso una semicorchea']);
 choices.push(['layer',range.layer==='mix'?'Quito esta pista':'Escucho la mezcla completa']);
 options('change',choices,choices[0][0]);
 $('offset').value='0';experiment();
 $('meter').textContent=Number(m.bpm.toFixed(2))+' BPM · '+m.tsNum+'/'+m.tsDen+' · C. '+(start+1)+(end>start+1?'–'+end:'')+(end<requested?' · Hasta el cambio de tempo o compás':'');
 const pads=project.drumRacks?.[track.id]||[];
 const roll=$('roll'),pitches=[...new Set(events.map(n=>n.p))].sort((a,b)=>b-a);
 const x=b=>42+(b-start)*356/(end-start);
 let lines='';
 for(let i=0;i<(end-start)*m.tsNum;i++){
  const pos=x(start+i/m.tsNum);
  lines+='<path d="M'+pos+' 16v102" stroke="'+(i%m.tsNum?'#23374d':'#617896')+'"/><text x="'+(pos+2)+'" y="12" fill="#becfe2" font-size="10">'+(i%m.tsNum? '':1+start+i/m.tsNum)+'</text>'
 }
 const h=99/Math.max(1,pitches.length);
 pitches.forEach((p,i)=>{
  if(i%Math.ceil(11/h)===0)lines+='<text x="5" y="'+(25+i*h)+'" font-size="10" fill="#bfeaff">'+pitch(p)+'</text>';
 });
 events.slice(0,650).forEach((n,i)=>{
  lines+='<rect data-n="'+i+'" x="'+x(n.x)+'" y="'+(17+pitches.indexOf(n.p)*h)+'" width="'+Math.max(2,Math.min(399-x(n.x),356*n.d/spb/(end-start)-1))+'" height="'+Math.min(17,h*.86)+'" rx="2" fill="#6ae6cb"/>';
 });
 if(!events.length)for(const c of visible){
  const left=x(Math.max(c.start,start));
  lines+='<rect x="'+left+'" width="'+(x(Math.min(end,c.start+c.len))-left)+'" y="42" height="40" fill="#5295d0"/>'
 }
 roll.innerHTML=lines;
 $('info').textContent=events.length?events.length+' ataques · '+pitch(pitches.at(-1))+' – '+pitch(pitches[0])+' · Toca una nota para inspeccionarla.'+(events.length>650?' Vista parcial.':''):visible.length?'Extensión de clips · Sin ataques MIDI en esta ventana.':'Sin clips en este tramo.';
 roll.onclick=e=>{
  const n=events[e.target.dataset.n];if(!n)return;
  roll.querySelector('.active')?.classList.remove('active');e.target.classList.add('active');
  const pad=pads.find(p=>p.note===n.p);
  $('info').textContent=(pad?pad.name+' · ':'')+pitch(n.p)+' · MIDI '+n.p+' · Compás '+(Math.floor(n.x)+1)+' · Pulso '+(1+n.x%1*m.tsNum).toFixed(2)+' · Velocidad '+n.v;
 };
 const hits=events.filter(n=>n.p===46);
 $('guide').textContent=project.name===catalog[1][8]&&start===11&&hits.length===8?
 'Segunda Luz · Sigue los ocho golpes del pad 46 en los compases 12 y 13. Cuenta cuatro pulsos por compás. Compara con el cambio del compás 16.':
 project.name===catalog[0][8]&&track.kind==='drum'&&start===0&&end===2&&events.length===69?
 'Don’t Fight It · En estos dos compases hay 69 ataques repartidos entre pads. Marca ocho pulsos y compara con los compases 3 y 4. ¿Qué patrón se repite?':
 track.kind==='drum'?'Marca el primer pulso. Alterna Solo y Mezcla para distinguir la subdivisión de los acentos.':
 'Escucha la pista sola. Pasa a Mezcla y compara con Mute. ¿Qué deja de sostener al resto cuando la quitas?';
 progress()
}
const dials={
 lowpass:[120,10000,10,1200,'Corte','Hz'],drive:[1,24,1,12,'Drive','dB'],
 delay:[5,90,5,40,'Eco','%'],presence:[1,12,1,5,'Presencia','dB']
};
function readDial(){
 const dial=dials[$('change').value];
 if(dial)$('readout').textContent=dial[4]+' · '+$('amount').value+' '+dial[5]
}
$('amount').oninput=()=>{
 clear(true);readDial();$('match').textContent='Vuelve a escuchar para medir el ajuste.'
};
function experiment(){
 const dial=dials[$('change').value];
 $('dial').hidden=!dial;
 if(dial){
  const [min,max,step,value]=dial;
  Object.assign($('amount'),{min,max,step,value});readDial()
 }
 clear();say('Listo para comparar.');
 const timed=$('change').value==='shift';
 $('repair').hidden=!timed;
 $('match').textContent=timed?'Cada paso equivale a una semicorchea. B incluye tu compensación.':'A y B se comparan al mismo RMS cuando ambas tienen señal.';
}
for(const id of ['bar','length','layer','device'])$(id).onchange=update;
$('change').onchange=$('offset').onchange=experiment;
$('loop').onchange=()=>{if(source)source.loop=$('loop').checked};
const routes=[
 [-1,'elige-capas','Cuenta el pulso mientras escuchas en Solo. Pasa a Mezcla y luego a Mute. Describe qué función pierde la pieza al quitar esta pista.'],
 [2,14,'Escucha dos compases en Mezcla. Avanza al siguiente clip de esta pista. Anota qué capa entra o desaparece y cómo cambia la energía.'],
 [2,27,'Elige una línea melódica. Localiza un gesto corto en Solo y busca su siguiente aparición. Compara el registro, la duración y el final.'],
 [5,40,'Escucha la mezcla a volumen constante. Quita una pista o desactiva un inserto en B. Escribe qué problema resuelve y qué se pierde. Verifica con X.']
];
$('route').onchange=()=>{
 if(!$('route').value){$('task').textContent='';return}
 const selected=$('route').value,[course,id,task]=routes[+selected];
 const r=rows.find(v=>v.c===course&&v.i===id);
 if(!r)return;
 $('course').value=String(course);selectCourse(id);$('level').value=r.level;selectLevel(id);
 $('route').value=selected;$('task').textContent=task;
};
function selectCourse(prefer){
 const list=rows.filter(r=>r.c===+$('course').value);
 options('level',[...new Set(list.map(r=>r.level))].map(l=>[l,levels[l]]),'B');
 selectLevel(prefer)
}
function selectLevel(prefer){
 const list=rows.filter(r=>r.c===+$('course').value&&r.level===$('level').value);
 options('lesson',list.map(r=>[r.i,(r.num?r.num+' · ':'')+r.title]),prefer);
 $('lesson').onchange=()=>{lesson=list[$('lesson').selectedIndex];answer=null;$('guessA').disabled=$('guessB').disabled=true;progress()};
 $('lesson').onchange()
}
$('course').onchange=()=>selectCourse();$('level').onchange=()=>selectLevel();
function progress(){
 if(!lesson||!track)return;
 if($('route').value){
  const [c,id]=routes[+$('route').value];
  if(c!==lesson.c||id!==lesson.i){$('route').value='';$('task').textContent=''}
 }
 key=($('block').value==='0'?'vd.study.v1.':'vd.study.notes.'+$('block').value+'.'+range.start+'.')+JSON.stringify([project.name,track.id,clips[$('clip').selectedIndex].id,$('device').value,lesson.c,lesson.family,lesson.i]);
 record={};
 try{record=JSON.parse(localStorage.getItem(key))||{}}catch{}
 $('notes').value=record.notes||'';
 $('goal').textContent=lesson.text.split(/(?<=\.)\s/)[0];
 $('review').hidden=!(lesson.c>=-1&&lesson.c<10);
 showProgress()
}
function showProgress(){
 $('progress').textContent='Esta clase y clip · '+(record.ear?'✓ Oído':'Oído pendiente')+' · '+(record.fix?'✓ Ritmo':'Ritmo pendiente');
}
function save(){
 showProgress();
 try{localStorage.setItem(key,JSON.stringify(record))}catch{say('Sin espacio para guardar el progreso local.')}
}
$('notes').oninput=()=>{record.notes=$('notes').value;save()};
async function jump(review){
 stop();panel.hidden=true;host.classList.add('away');$('back').hidden=false;
 const target=review&&lesson.c===-1?rows.find(r=>r.c===-1&&r.level===lesson.level&&r.i.startsWith('resumen-')):lesson;
 try{await go(target,review)}catch(e){resume();say(e.message)}
}
$('jump').onclick=()=>jump(false);$('review').onclick=()=>jump(true);
function measure(buf){
 let sum=0,peak=0;
 for(let c=0;c<buf.numberOfChannels;c++){
  const data=buf.getChannelData(c);
  for(let i=0;i<data.length;i++){sum+=data[i]*data[i];peak=Math.max(peak,Math.abs(data[i]))}
 }
 if(!Number.isFinite(sum))throw Error('Señal inválida. Prueba otro tramo.');
 return {rms:Math.sqrt(sum/(buf.length*buf.numberOfChannels)),peak}
}
// Apply teaching effects to the same render to keep the performance identical.
async function processCopy(input,method,amount,bpm){
 const oc=new OfflineAudioContext(2,input.length,input.sampleRate);
 const source=oc.createBufferSource();source.buffer=input;
 if(method==='mono'){
  const mono=oc.createGain();mono.channelCount=1;mono.channelCountMode='explicit';
  source.connect(mono).connect(oc.destination)
 }else if(method==='delay'){
  const echo=oc.createDelay(2),level=oc.createGain();
  echo.delayTime.value=30/bpm;level.gain.value=amount/100;
  source.connect(oc.destination);source.connect(echo).connect(level).connect(oc.destination)
 }else if(method==='drive'){
  const shaper=oc.createWaveShaper(),k=10**(amount/20);
  shaper.curve=Float32Array.from({length:8193},(_,i)=>Math.tanh(k*(i/4096-1)));
  shaper.oversample='4x';source.connect(shaper).connect(oc.destination)
 }else{
  const filter=oc.createBiquadFilter();
  filter.type=method==='lowpass'?'lowpass':'peaking';
  filter.frequency.value=method==='lowpass'?amount:2000;
  filter.Q.value=method==='lowpass'?-3:1;filter.gain.value=amount;
  source.connect(filter).connect(oc.destination)
 }
 source.start();return oc.startRendering()
}
function showDynamics(a,b){
 const meter=$('dynamics');
 const x=v=>38+Math.max(0,Math.min(66,60+20*Math.log10(Math.max(v,1e-6))))*5.2;
 let marks='';
 for(const db of [-60,-48,-36,-24,-12,0,6]){
  const pos=x(10**(db/20));
  marks+='<path d="M'+pos+' 15v56" stroke="#34485d"/><text x="'+pos+'" y="11" fill="#c6d5e0" font-size="10" text-anchor="middle">'+db+'</text>'
 }
 ;[a,b].forEach(({rms,peak},i)=>{
  const y=21+i*26;
  marks+='<text x="12" y="'+(y+12)+'" fill="#fff" font-size="13">'+(i?'B':'A')+'</text>'+
   '<rect x="38" y="'+y+'" width="'+(x(rms)-38)+'" height="14" rx="2" fill="'+(i?'#70dfc3':'#83befe')+'"/>'+
   '<rect x="'+x(peak)+'" y="'+(y-2)+'" height="18" width="2" fill="'+(peak>1?'#ff867d':'#ffce72')+'"/>'
 });
 meter.innerHTML=marks;meter.removeAttribute('hidden')
}
function measurement(label,{rms,peak}){
 const db=x=>x>0?(20*Math.log10(x)).toFixed(1):'−∞';
 return label+' · Pico '+db(peak)+' dBFS · RMS '+db(rms)+' dBFS · Cresta '+(rms?db(peak/rms)+' dB':'—')
}
async function compare(signal){
 const b={...range};
 const info=$('change').value,amount=Number($('amount').value);
 const corrected=info==='shift'&&Number($('offset').value)===-1;
 if($('change').value==='shift')b.shift=1+Number($('offset').value);
 else if($('change').value==='fx')b.device=$('device').value;
 else if(info==='trim')b.trim=true;
 else if(info==='master')b.master=true;
 else if(info==='layer')b.layer=range.layer==='mix'?'mute':'mix';
 const aBuf=dry||await audition(range,signal);
 signal.throwIfAborted();
 if(dials[info])dry=aBuf;
 const bBuf=corrected?aBuf:(dials[info]||info==='mono')?
  await processCopy(aBuf,info,amount,tools.meter(project,range.start).bpm):await audition(b,signal);
 signal.throwIfAborted();
 const a=measure(aBuf),v=measure(bBuf);
 if(Math.max(a.rms,v.rms)<1e-6)throw Error('Sin señal. Elige un tramo con sonido.');
 showDynamics(a,v);
 $('measures').textContent='Antes de igualar · Barra RMS · Marca de pico\n'+measurement('A',a)+'\n'+measurement('B',v);
 const level=Math.min(a.rms,v.rms),gain=.89/Math.max(1,a.peak,v.peak);
 const ga=gain*(level>1e-6?level/a.rms:1),gb=gain*(level>1e-6?level/v.rms:1);
 let diff=0;
 for(let c=0;c<2;c++){
  const x=aBuf.getChannelData(c),y=bBuf.getChannelData(c);
  for(let i=0;i<x.length;i++)diff+=(ga*x[i]-gb*y[i])**2;
 }
 const different=level>1e-6&&Math.sqrt(diff/(2*aBuf.length))>level*gain*.001;
 $('match').textContent=level<=1e-6?'Una versión está en silencio. Sin igualación ni prueba X.':different?(info==='master'?'Nivel RMS igualado · Premáster frente a bus Master.':'Nivel RMS igualado · Mezcla antes del máster.'):'Sin diferencia apreciable en la señal. Cambia el experimento.';
 return {a:[aBuf,ga],b:[bBuf,gb],different}
}
async function play(which){
 stop();
 const task=job=new AbortController(),signal=task.signal;
 try{
  ctx??=new AudioContext();await ctx.resume();signal.throwIfAborted();
  let buf,gain=1;
  if(which==='exercise'){
   answer=null;$('guessA').disabled=$('guessB').disabled=true;
   const channels=await academy.previewTheory(exercise());signal.throwIfAborted();
   buf=ctx.createBuffer(2,channels[0].length,44100);channels.forEach((data,i)=>buf.copyToChannel(data,i))
  }else{
   if(!pair){say('Preparando A y B…');const result=await compare(signal);signal.throwIfAborted();pair=result}
   if(which==='x'){
    if(!pair.different||heard.size<2){say('Escucha primero dos versiones distintas con señal.');return}
    answer=Math.random()<.5?'a':'b';$('roll').style.visibility='hidden';
    $('guessA').disabled=$('guessB').disabled=false
   }else{heard.add(which);answer=null;$('guessA').disabled=$('guessB').disabled=true}
   [buf,gain]=pair[answer||which]
  }
  const src=source=ctx.createBufferSource(),out=ctx.createGain();
  src.buffer=buf;out.gain.value=gain;src.connect(out).connect(ctx.destination);
  src.loop=$('loop').checked&&which!=='exercise';
  const begin=ctx.currentTime;
  src.onended=()=>{if(source===src){stop();say('Fin de la escucha.')}};
  src.start();say(which==='exercise'?'Ejercicio original':which.toUpperCase()+' · '+buf.duration.toFixed(2)+' s');
  if(which==='a'||which==='b'){
   $('roll').insertAdjacentHTML('beforeend','<path id="cursor" stroke="white" stroke-width="2" d="M0 0v118"/>');
   const muted=which==='b'&&$('change').value==='layer'?range.layer==='mix':range.layer==='mute';
   const notes=(muted?[]:[...$('roll').querySelectorAll('[data-n]')]).map(el=>[el,+el.getAttribute('x'),+el.getAttribute('width')]);
   const delay=which==='b'&&$('change').value==='shift'?(1+Number($('offset').value))*356/((range.end-range.start)*tools.meter(project,range.start).stepsPerBar):0;
   const tick=()=>{
    const pos=(ctx.currentTime-begin)%buf.duration/buf.duration;
    const head=42+356*pos-delay;
    for(const [el,x,w] of notes){
     const on=head>=x&&head<x+w;
     if(el.classList.contains('active')!==on)el.classList.toggle('active',on)
    }
    $('cursor').setAttribute('transform','translate('+(42+356*pos)+' 0)');
    frame=requestAnimationFrame(tick)
   };tick()
  }
 }catch(e){if(!signal.aborted)say(e.message)}
}
for(const id of ['a','b','blind','listen'])$(id).onclick=()=>play(({blind:'x',listen:'exercise'})[id]||id);
for(const v of ['a','b'])$('guess'+v.toUpperCase()).onclick=()=>{
 if(!answer)return;
 stop();const ok=answer===v;answer=null;$('guessA').disabled=$('guessB').disabled=true;
 say(ok?'Correcto. Reconociste la versión.':'Vuelve a comparar los ataques y las capas.');
 if(ok){record.ear=true;save()}
};
$('check').onclick=()=>{
 if(1+Number($('offset').value)!==0)return say('Todavía hay desfase. Compensa el paso añadido.');
 say('Correcto. Los ataques vuelven a su posición.');record.fix=true;save()
};
const steps=Array.from({length:8},(_,i)=>{
 const button=document.createElement('button');
 button.textContent=i%2?'y':String(1+i/2);
 button.setAttribute('aria-label','Pulso '+(1+Math.floor(i/2))+(i%2?' y':''));
 button.setAttribute('aria-pressed',String(i%2===1));
 button.onclick=()=>{
  stop();button.setAttribute('aria-pressed',String(button.getAttribute('aria-pressed')!=='true'));
  $('result').textContent='Escucha tu cambio antes de comprobarlo.'
 };
 $('steps').append(button);return button
});
$('resetSteps').onclick=()=>{
 stop();for(const b of steps)b.setAttribute('aria-pressed','false');
 $('result').textContent='Coloca un golpe en cada «y» y deja libres los números.'
};
$('checkSteps').onclick=()=>{
 const hats=exercise().tracks[0].notes.filter(n=>n.p===42);
 const wrong=hats.find(n=>n.s%4===0);
 const missing=[18,22,26,30].find(s=>!hats.some(n=>n.s===s));
 $('result').textContent=wrong?'Quita el golpe sobre el pulso '+(1+(wrong.s-16)/4)+'.':missing?'Falta la «y» después del pulso '+(1+(missing-18)/4)+'.':'Correcto. Los cuatro golpes caen a mitad de cada pulso.'
};
function exercise(){
 const bpm=Math.max(40,Math.min(220,Math.round(project?.bpm||100)));
 $('exercise').textContent='4/4 · '+bpm+' BPM. Marca cuatro pulsos por compás. Pulsa Vaciar y coloca el Hi-Hat en cada «y». Escucha el patrón y arrastra tu versión.';
 const notes=[];
 for(let beat=0;beat<8;beat++){
  notes.push({p:beat%2?38:36,s:beat*4,d:1,v:100});
  if(beat>=4)for(let j=0;j<2;j++){
   if(steps[(beat-4)*2+j].getAttribute('aria-pressed')==='true')notes.push({p:42,s:beat*4+2*j,d:1,v:76})
  }
 }
 return {title:'Estudio · Pulso y contratiempo',exercise:true,bars:2,bpm,tracks:[{kind:'drum',name:'Drums',notes}]}
}
function insert(bar){
 stop();
 try{academy.insertTheory(exercise(),bar);say('Ejercicio añadido. Deshacer revierte la inserción.')}catch(e){say(e.message)}
}
$('insert').onclick=()=>insert(0);
$('insert').ondragstart=e=>{
 token=crypto.randomUUID();e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-vigilio-lesson',token)
};
$('insert').ondragend=()=>{token=null;academy.endTheoryDrag()};
window.vdStudy={
 async open(target,navigate){
  initialFocus=document.activeElement;go=navigate;resume();main.scrollTop=0;await load(null,target)
 },
 resume,close,
 drop(id,bar){if(!token||token!==id||host.hidden||panel.hidden)return false;token=null;insert(bar);return true}
};
})();