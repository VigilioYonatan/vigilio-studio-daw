/* Academy v163 */
// All positions in the workshop are zero-based bars of 4/4. Display starts at 1.
window.vdArrange=function({box,row,index,prefs,key,tools,save,stop,context,finish,markStar}){

 const id=index+1,root=box.getRootNode(),$=s=>box.querySelector('#ar-'+s);
 const names=['Kick','Snare','Ghost','Hats','Breaks','Perc','Sub','Reese A','Growl B','Respuesta','Lead','Acordes','Pad','Contra','Voz guía','Chops','Atmósfera','Riser','Impact','Bajada'];
 const colors=names.map((_,k)=>k<6?'#89b4ff':k<10?'#c6a2ff':k<14?'#74dfbd':k<16?'#ff9cb8':'#f9c36e');
 const genres=['Dancefloor','Neurofunk','Halftime'],clone=structuredClone,range=n=>Array.from({length:n},(_,i)=>i);
 const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),storage='vd.arr.1.'+id;
 const bars=id>=47?128:[26,27,39,40].includes(id)?64:32;
 const initial=[42,48].includes(id)?1:[43,49].includes(id)?2:0;
 const sections=bars===32?['Intro','Build','Drop','Variación']:['Intro','Build','Drop 1','Break','Build 2','Drop 2','Outro'];
 const marks=bars===32?[0,8,16,24]:[0,16,32,64,80,88,120].map(x=>x*bars/128);
 const cut=marks[2],back=marks.at(-2),end=marks.at(-1);
 const labs=['Línea de tiempo','Fraseo','Capas','Tensión','Energía','Automatización','Transición','Ritmo','Diálogo','Referencia','Transformación','DJ','Inspector','Proyecto','Forma'];
 const lab=[0,0,1,14,2,3,3,2,14,2,12,13,4,3,4,2,5,6,7,6,3,1,8,8,9,13,1,10,6,3,7,2,6,5,10,10,8,13,11,14,8,8,7,12,12,12,13,13,13,13][index];
 function template(genre){
  const clips=[],add=(k,s,d,v=0)=>clips.push({k,s,d,v});
  for(let i=0;i<marks.length;i++){
   const s=marks[i],d=(marks[i+1]??bars)-s;
   const ks=[
    [10,12,16],[0,3,10,12,17],[0,1,3,6,genre===0?10:7,18],
    bars===32?[0,1,3,6,7,13]:[11,12,16],[1,3,11,17],[0,1,3,6,genre===0?10:8,9,18],[0,3,16,19]
   ][i];
   for(const k of ks){
    if(id===2&&k===10&&i>0)continue;
    if(id===7&&i===2&&k===6){add(6,s+.25,d-.25);continue}
    if(id===7&&i===2&&k===0){add(0,s,d,1);continue}
    if(id===38&&![0,1,6,10].includes(k))continue;
    if([23,37,42,48].includes(id)&&i===2&&k===7)continue;
    add(k,s,k>=18?1:d,i===5?1:0)
   }
  }
  return {bpm:174,bars,genre,clips,markers:marks.map((bar,i)=>({bar,name:sections[i]})),mute:[],vol:names.map(()=>75),gap:0,roll:0,filter:[100,100,100,100],swing:0,fill:[],cross:50,oct:0,log:'',ref:[],low:0}
 }
 let c=template(initial),undo=[],redo=[],solo=-1,zoom=1,pos=0,loop=false,pick=0,drag,job=0,timer,frame,out,ref,refOut,recorded,temporary;
 const status=(prefs.arrange??={})[key]??={};
 try{const saved=JSON.parse(localStorage.getItem(storage));if(saved?.clips?.length&&saved.markers&&saved.bars===bars)c=saved}catch{}
 const selected=()=>c.clips[pick],at=(k,s)=>c.clips.find(n=>n.k===k&&n.s<=s&&n.s+n.d>s);
 const put=(k,s,d,v=0)=>{if(s<0||s>=bars||d<=0)return;const n={k,s,d:Math.min(d,bars-s),v};c.clips.push(n);pick=c.clips.length-1;return n};
 function clear(k,a,b){
  c.clips=c.clips.flatMap(n=>{
   if(n.k!==k||n.s>=b||n.s+n.d<=a)return [n];
   const pieces=[];
   if(n.s<a)pieces.push({...n,d:a-n.s});
   if(n.s+n.d>b)pieces.push({...n,s:b,d:n.s+n.d-b,offset:(n.offset||0)+b-n.s});
   return pieces
  })
 }
 function set(k,s,d,v=0){clear(k,s,s+d);return put(k,s,d,v)}
 const remove=(...ks)=>ks.forEach(k=>clear(k,0,bars));
 const alter=(k,s)=>{const n=at(k,s);if(n)n.v=(n.v+1)%3;else put(k,s,2,1)};
 const silence=(a,b)=>names.forEach((_,k)=>clear(k,a,b));
 const swap=()=>c.clips.forEach(n=>{if(n.k===7)n.k=8;else if(n.k===8)n.k=7});
 const lead=()=>set(10,cut,8),groove=()=>{c.genre=2},ramp=()=>{c.filter=[8,25,65,100]};
 const roll=()=>{c.roll=8},gap=()=>{c.gap=.25},fill=()=>{c.fill=[8,11,13,14,15]};
 const vary=()=>set(7,bars===32?24:back,8,1);
 const question=()=>set(7,cut,1),answer=()=>set(8,cut+1,1,1);
 const marker=(bar,name)=>{c.markers=c.markers.filter(m=>m.bar!==bar);c.markers.push({bar,name});c.markers.sort((a,b)=>a.bar-b.bar)};
 const late=()=>{clear(10,cut,cut+2);set(10,cut+2,4)};
 const thin=()=>{clear(3,cut,cut+8);clear(10,cut,cut+8)};
 const pad=()=>set(12,cut-2,4),impact=()=>set(18,cut,1);
 const progressions=[
  ['Reservar el hook',()=>clear(10,0,8),'Presentarlo en el drop',lead,'¿Qué gana la melodía al esperar?'],
  ['Mover Lead a 9',()=>{remove(10);put(10,8,8)},'Duplicar en 17',()=>set(10,16,8),'Divide la copia en 21. Escucha antes y después del corte.'],
  ['Contar con clic',()=>c.click=true,'Entrada en 9',()=>set(3,8,8,1),'Cuenta dos grupos de cuatro antes del cambio.'],
  ['Marcar el build',()=>marker(8,'Tensión'),'Señalar la llegada',()=>marker(16,'Drop 1'),'Describe la función de cada bloque sin mirar los nombres.'],
  ['Anticipar el hook',()=>{clear(10,0,8);put(10,6,2)},'Añadir hats',()=>set(3,4,4),'Guarda el sub para la llegada.'],
  ['Abrir filtro',ramp,'Acelerar caja',roll,'Compara la subida con un silencio justo antes del drop.'],
  ['Alinear golpe y sub',()=>{set(0,cut,8,1);set(6,cut,8)},'Vaciar un pulso',gap,'Compara el ataque con y sin pausa.'],
  ['Retirar batería',()=>[0,1,3].forEach(k=>clear(k,24,32)),'Sostener acordes',()=>set(11,24,8),'¿Se reconoce el tema sin el pulso?'],
  ['Variar Reese',vary,'Desmontar el final',()=>silence(31,32),'Deja un elemento que facilite la salida.'],
  ['Sumar hats',()=>set(3,4,4),'Alternar lead',()=>clear(10,4,8),'Introduce una capa sin ocultar la melodía.'],
  ['Quitar hats',()=>remove(3),'Retirar textura',()=>remove(16),'Decide qué capa recuperarías primero.'],
  ['Ampliar el motivo',()=>set(13,8,8),'Cerrar 32 compases',()=>set(19,30,2),'Diseña cuatro bloques con una diferencia audible.'],
  ['Aligerar el break',()=>silence(12,15),'Reforzar regreso',()=>set(11,16,8),'Compara densidad y energía percibida.'],
  ['Abrir filtro',ramp,'Cortar el roll',()=>{c.roll=4;c.gap=.5},'Busca el instante de máxima tensión.'],
  ['Reducir capas',thin,'Cambiar a Halftime',groove,'Mantén los BPM y sigue la caja a medio tiempo.'],
  ['Destacar lead',()=>c.vol[10]=95,'Bajar acompañamiento',()=>c.vol[12]=35,'Elige un protagonista por sección.'],
  ['Rampa lineal',()=>c.filter=[10,40,70,100],'Curva tardía',ramp,'Escucha cuándo aparecen los agudos.'],
  ['Cruzar con pad',pad,'Acortar cola',()=>set(19,cut,.5),'Une dos frases sin tapar la entrada del bajo.'],
  ['Fill corto',fill,'Fill de 1 compás',()=>c.fill=[0,3,6,8,11,12,13,14,15],'Deja claro el primer pulso siguiente.'],
  ['Riser + impacto',()=>{set(17,14,2);impact()},'Añadir caída',()=>set(19,16,2),'Baja el nivel del FX si oculta al kick.'],
  ['Pausa de 1/4',gap,'Pausa de 1/2',()=>c.gap=.5,'¿Qué duración conserva el pulso mental?'],
  ['Cambios en 5 y 9',()=>{set(5,4,1);set(2,8,1)},'Fill antes de 17',fill,'Conserva el motivo mientras cambian detalles.'],
  ['Pregunta y respuesta',()=>{question();answer()},'Intercambiar roles',swap,'Evita que ambas voces ocupen el mismo hueco.'],
  ['Repetir el hook',()=>set(10,24,8),'Cambiar el bajo',vary,'Identifica qué se conservó entre los dos drops.'],
  ['Marcar pregunta',()=>marker(0,'Pregunta'),'Marcar respuesta',()=>marker(8,'Respuesta'),'Recrea una función de tu referencia con notas propias.'],
  ['Preparar transición',ramp,'Variar el regreso',vary,'Comprueba los 64 compases por secciones.'],
  ['Retrasar entrada',late,'Comparar 32 y 48',()=>marker(48,'Respuesta'),'Explica en qué punto cambia la frase larga.'],
  ['Fragmentar',()=>clear(10,2,6),'Responder al final',()=>set(10,4,2,1),'Conserva el principio reconocible.'],
  ['Anticipar un pulso',()=>set(10,15.75,.25),'Contestar en 17',()=>set(13,16,1),'Escucha el pickup contra el primer tiempo.'],
  ['Falsa llegada',()=>silence(16,18),'Caída real en 19',()=>{set(6,18,4);set(18,18,1);marker(18,'Real')},'Distingue sorpresa de pérdida de pulso.'],
  ['Cambiar caja',()=>set(1,24,8,1),'Alternar kick',()=>set(0,24,8,1),'Sigue el bajo mientras cambia la batería.'],
  ['Retirar respuesta',()=>remove(13),'Reducir final',()=>clear(7,28,32),'Haz espacio para el siguiente tema.'],
  ['Extender pad',pad,'Cruzar atmósfera',()=>set(16,12,12),'Evita cortar ambas texturas a la vez.'],
  ['Crear meseta',()=>c.filter=[15,80,80,100],'Volver al origen',()=>c.filter=[15,80,80,15],'Escucha el reinicio al repetir.'],
  ['Invertir motivo',()=>{set(10,14,2).reverse=true},'Cortar y responder',()=>{clear(10,15.75,16);impact()},'Prueba también invertir el audio renderizado.'],
  ['Subir lead',()=>c.oct=1,'Responder abajo',()=>set(13,24,8,1),'Escucha el mismo sub con dos registros.'],
  ['Contrastar timbres',()=>{set(7,16,2);answer()},'Separar ataques',()=>clear(7,17,18),'Compara las colas en la frontera.'],
  ['Frase de bajo',()=>set(6,8,4),'Relevo del hook',()=>set(10,24,4),'Anota dos decisiones sin superar cuatro pistas.'],
  ['Dar paso a B',()=>c.cross=75,'Recortar graves A',()=>c.low=1,'Prueba el relevo al inicio de una frase.'],
  ['Versión radio',()=>{c.radio=true},'Conservar el hook',()=>set(10,cut,8,1),'Compara la duración con la mezcla de club.'],
  ['Presentar hook',lead,'Añadir respuesta',()=>set(13,22,2,1),'Que el segundo plano deje cantar al lead.'],
  ['Responder con Growl',answer,'Segunda familia',()=>set(9,19,1,2),'Alterna bajos sin duplicar el sub.'],
  ['Abrir espacio',()=>remove(3),'Alargar sub',()=>set(6,16,8,2),'Menos ataques pueden dar más peso.'],
  ['Reducir antes',()=>silence(14,15),'Realzar contraste',gap,'Conserva fijo el master.'],
  ['Retirar lead',()=>remove(10),'Reducir hats',()=>remove(3),'Comprueba la diferencia de densidad.'],
  ['Variar 4 y 8',()=>{set(2,4,1);set(5,8,1)},'Variación a 16',()=>set(9,16,2),'Escucha los cambios a tres escalas.'],
  ['Hook en dos drops',()=>{lead();set(10,back,8,1)},'Unir con filtro',ramp,'Distingue la segunda llegada sin perder el hook.'],
  ['Dos respuestas',()=>{answer();set(9,cut+3,1,2)},'Cambiar groove',()=>set(1,back,8,1),'Mantén el sub estable durante el cambio.'],
  ['Puentear el break',()=>set(12,64,16,1),'Regreso del sub',()=>set(6,88,16,2),'Compara el espacio antes y después de 89.'],
  ['Variar segundo drop',vary,'Preparar transición',()=>{roll();ramp();gap()},'Explica qué conservaste, qué cambiaste y qué descartaste.']
 ];
 const [first,action,second,action2,memory]=progressions[index];


 // Keep listening examples separate from the chapter-based instructional material.
 const chapters=[
  ['q0sb5Mku0L0',38,269,'Analizar la forma de otra canción'],
  ['q0sb5Mku0L0',269,353,'Arquitectura DnB'],
  ['q0sb5Mku0L0',353,432,'Instrumentación del drop'],
  ['q0sb5Mku0L0',432,537,'Construir la intro'],
  ['q0sb5Mku0L0',537,662,'Preparar la llegada'],
  ['q0sb5Mku0L0',662,739,'Desarrollo del segundo bloque'],
  ['q0sb5Mku0L0',739,876,'Distribuir las demás secciones'],
  ['q0sb5Mku0L0',876,923,'Pregunta y respuesta'],
  ['vPUsAlI1uAU',160,215,'Grilla y cambios de energía · ES'],
  ['MOI3ts4pem0',94,192,'Batería Liquid DnB · ES'],
  ['7CIZj78z6u8',686,862,'Render y edición del bajo'],
  ['7CIZj78z6u8',197,342,'Silencio y patrones'],
  ['Wc7XdqB-9bs',1126,1410,'Timbre de bajo Halftime'],
  ['WFXEE4klKIQ',129,273,'Desarrollo de motivos'],
  ['jzSpCF_NaDU',771,882,'Neurofunk y bajo Bacteria'],
  ['YlI2373HmK4',486,550,'Esqueleto de una frase · ES'],
  ['Zy3iBDjjrTg',244,364,'Estructura e introducción · ES']
 ];
 const mapping=[
  1,8,8,1,3,4,2,6,5,2,2,1,8,4,11,2,4,6,9,4,11,9,7,5,0,
  1,8,13,15,11,9,6,6,4,10,15,7,2,8,16,15,14,12,4,2,13,5,14,12,1
 ];
 if(!row.refs[0][4]){
  const [code,t,end,title]=chapters[mapping[index]];
  row.refs=row.refs.map(([id,t,name,why])=>[id,t,name,'Referencia previa · tiempo sin verificar. '+why]);
  row.refs.unshift([code,t,title+(title.endsWith('ES')?'':' · EN'),memory,end])
 }
 const opts=a=>a.map((n,i)=>`<option value="${i}">${n}</option>`).join('');
 const targets=[0,0,0,0,0,8,15,23,23,0,15,0,12,12,15,0,12,14,15,14,15,14,16,23,0,15,15,0,15,15,23,23,14,12,14,15,16,7,0,0,16,16,16,14,16,4,31,31,31,31];
 pos=targets[index];pick=Math.max(0,c.clips.findIndex(n=>n.k===10));
 box.innerHTML=`<style>
 #ar-panel{background:#101d28;color:#eef5ff;border:1px solid #3a576b;padding:9px;border-radius:10px;overflow-wrap:anywhere}
 #ar-panel nav{flex-wrap:wrap;gap:4px;margin:6px 0}
 #ar-panel button,#ar-panel select{min-height:32px;flex:1 1 auto;padding:5px}
 #ar-panel small,#ar-panel label{display:block;color:#c0d4e6}
 #ar-panel summary,#ar-panel b{color:#83edce}
 #ar-panel details{margin:7px 0;padding:7px;background:#162735}
 #ar-panel input,#ar-panel textarea,#ar-panel canvas{width:100%;min-width:0;max-width:100%;accent-color:#6adfc2}
 #ar-panel textarea{padding:6px}#ar-panel .pair{display:grid;grid-template-columns:1fr 1fr;gap:6px}
 #ar-time{overflow:auto;max-height:268px;scrollbar-width:thin;border-radius:6px;background:#08131d}
 #ar-grid{position:relative;min-height:104px;font:11px system-ui}
 #ar-grid .lane{position:relative;height:28px;border-bottom:1px solid #294153;background:repeating-linear-gradient(90deg,#293e50 0 1px,transparent 1px var(--unit))}
 #ar-grid button{position:absolute;top:2px;height:23px;min-height:0;padding:0;border-radius:4px;border:0;font-size:10px;white-space:nowrap;overflow:hidden;touch-action:none;color:#102330}
 #ar-grid .ruler{position:sticky;top:0;z-index:3;background:#172d3c;height:29px}
 #ar-grid .track{position:sticky;left:0;z-index:2;color:white;width:60px;background:#1d3241}
 #ar-grid .active{outline:2px solid white;outline-offset:-2px}
 #ar-line{position:absolute;top:0;bottom:0;background:white;width:2px;pointer-events:none;z-index:1}
 #ar-msg{color:#ffd17e}#ar-step{border-left:3px solid #69dbbe;padding:5px 7px;background:#17323e}
 #ar-panel .pads{display:grid;grid-template-columns:repeat(8,1fr);gap:2px}
 #ar-panel .pads button{padding:0}
 #ar-panel .matrix{display:grid;gap:3px;align-items:center;font-size:10px}
 #ar-panel .matrix button{padding:0;min-height:25px}
 #ar-panel .matrix button[aria-pressed=true]{background:var(--color);color:#0b1824}
 </style><div id="ar-panel">
 <b>03 / ${String(id).padStart(2,'0')} · ${labs[lab]}</b><p>${memory}</p>
 <div id="ar-step"></div><nav><button id="ar-guide" class="go"></button><button id="ar-help">Pista</button><button id="ar-show">Ubicar</button></nav>
 <nav><button id="ar-a">▶ A</button><button id="ar-b">▶ B</button><button id="ar-play" class="go">▶ Mi C</button><button id="ar-stop">■ Parar</button><button id="ar-loop" aria-pressed="false">↻</button></nav>
 <small>A/B · ejemplos grabados. C · tu maqueta desde la línea blanca.</small>
 <div id="ar-clock"></div><div id="ar-time"><div id="ar-grid"></div></div>
 <nav><button id="ar-home">Inicio</button><button id="ar-zoom">＋</button><button id="ar-fit">Fit</button><button id="ar-undo">↶</button><button id="ar-redo">↷</button></nav>
 <small id="ar-info"></small><div id="ar-msg" role="status"></div>
 <details id="ar-edit"><summary>Editar clips y marcadores</summary>
 <small>Arrastra un bloque o elige su inicio. Toca la pista vacía para situar el cursor. Dividir conserva la frase. Consolidar agrupa los eventos MIDI y Bounce genera audio.</small>
 <button id="ar-borrow">Copiar MIDI seleccionado → Lead</button>
 <select id="ar-clip" aria-label="Clip"></select>
 <div class="pair"><label>Inicio<input id="ar-start" type="number" min="1"></label><label>Compases<input id="ar-len" type="number" min=".03125"></label>
 <label>Cursor<input id="ar-pos" type="number" min="1"></label><label>Grid<select id="ar-snap">${opts(['8 compases','4 compases','1 compás','1/2','1/4','1/8','1/16','1/32'])}</select></label></div>
 <nav><button id="ar-dup">Duplicar</button><button id="ar-split">Dividir</button><button id="ar-join">Consolidar</button><button id="ar-reverse">Invertir</button><button id="ar-del">Retirar</button></nav>
 <small>En este editor usa Ctrl+D, Ctrl+E y Ctrl+Shift+J. Para recortar, reduce Compases.</small>
 <nav><select id="ar-track" aria-label="Pista">${opts(names)}</select><button id="ar-add">+ Clip</button></nav>
 <nav><input id="ar-title" placeholder="Nombre de sección" maxlength="32"><button id="ar-mark">+ Marcador en cursor</button><button id="ar-unmark">Eliminar marca</button></nav></details>
 <details id="ar-math"><summary>Duración y cuadrícula · 4/4</summary><small>Una negra ocupa un pulso. 1/8 divide ese pulso en dos y 1/16 en cuatro. Cambiar el grid modifica el ajuste del cursor, no la velocidad del audio.</small><nav><input type="number" min=".03125" max="512" step=".03125" value="8" id="ar-count" aria-label="Compases"><button id="ar-calc">Calcular</button></nav><div id="ar-seconds"></div></details>
 <details id="ar-shape"><summary>Energía e inspector</summary><div id="ar-curve"></div><div id="ar-analysis"></div><div id="ar-report"></div></details>
 <details id="ar-scene"><summary>Session · matriz de capas</summary><small>Toca una celda para activar o retirar una capa. Lanza una columna para escuchar solo su sección. Arrangement recorre todas en orden.</small><div id="ar-matrix" class="matrix"></div></details>
 <details id="ar-mix"><summary>Mezcla y estilo</summary><select id="ar-style" aria-label="Estilo">${opts(genres)}</select><nav><button id="ar-template">Cargar plantilla</button><button id="ar-model">Solución → C</button></nav>
 <nav><button id="ar-mute">Mute</button><button id="ar-solo">Solo</button><button id="ar-alt">Variar clip</button><button id="ar-mono">Mono</button></nav>
 <label id="ar-channel"></label><input type="range" id="ar-vol" aria-label="Nivel de pista">
 <div class="pair"><label>BPM<input id="ar-bpm" type="number" min="60" max="220"></label><label>Octava lead<input id="ar-oct" type="number" min="-2" max="2"></label></div>
 <nav><button id="ar-click">Metrónomo</button><button id="ar-radio">Radio edit</button></nav></details>
 <details id="ar-fx"><summary>Build · filtro, redoble y pausa</summary><div id="ar-filter"></div><div class="pair">${range(4).map(i=>`<label>Filtro ${i+1}<input type="range" id="ar-f${i}"></label>`).join('')}
 <label>Golpes finales<select id="ar-roll">${opts([0,2,4,8,16,32])}</select></label><label>Pausa<select id="ar-gap">${opts(['Sin corte','1/16','1/8','1/4','1/2','1 compás'])}</select></label></div>
 <small>Filtro de los 8 compases previos al primer drop. La pausa recorta los ataques antes de su entrada.</small>
 <p>Fill · último compás del build</p><div class="pads" id="ar-fill"></div></details>
 <details id="ar-dj"><summary>Práctica DJ · outro A e intro B</summary>
 <div style="padding:5px;background:linear-gradient(90deg,#365788,transparent)">A · salida</div><div style="padding:5px;text-align:right;background:linear-gradient(90deg,transparent,#136454)">B · entrada</div>
 <label>Crossfader A ↔ B<input type="range" id="ar-cross"></label><nav><select id="ar-span" aria-label="Compases DJ">${opts([8,16,32])}</select><button id="ar-low">Graves A</button><button id="ar-blend">▶ Mezcla</button></nav></details>
 <details id="ar-ref"><summary>Referencia local y reciclaje</summary>
 <input id="ar-file" type="file" accept="audio/*" aria-label="Audio local">
 <nav><button id="ar-bounce">Bounce 2 compases</button><button id="ar-flip">Reverse audio</button></nav>
 <canvas id="ar-wave" width="600" height="110" hidden></canvas><small id="ar-est">Audio temporal. No se sube ni se guarda en el proyecto.</small>
 <div class="pair"><label>Inicio (s)<input id="ar-from" type="number" min="0" value="0" step=".01"></label><label>Duración (s)<input id="ar-to" type="number" min=".1" step=".1" value="8"></label></div>
 <nav><button id="ar-listen">▶ Rango</button><button id="ar-map">Proponer marcas</button><button id="ar-reuse">Usar corte como FX</button></nav></details>
 <details id="ar-final"><summary>Reto creativo · entrega</summary><p id="ar-creative"></p>
 <textarea id="ar-log" maxlength="1200" placeholder="Qué cambié, por qué y qué descarté" aria-label="Bitácora"></textarea>
 <nav><button id="ar-agent">Copiar para IA</button><button id="ar-audit">Comprobar</button></nav>
 <small>WAV reproduce la maqueta. MIDI y VDAWPACK llevan notas editables. Los timbres pueden cambiar. Las voces son guías sintetizadas y el audio local queda fuera del paquete.</small>
 <nav id="ar-files"><button>WAV</button><button>MIDI</button><button>VDAWPACK</button><button>JSON</button></nav>
 <small id="ar-check"></small></details>
 <details><summary>No olvidar</summary><p id="ar-memo"></p><nav><button id="ar-star">★ Repasar</button><button id="ar-next">Siguiente →</button></nav></details>
 </div>`;
 const say=t=>{if($('msg'))$('msg').textContent=t},on=(s,f)=>$(s).onclick=f;
 const element=(p,tag,txt='')=>{const e=document.createElement(tag);e.textContent=txt;p.append(e);return e};
 function btn(p,t,f){const e=element(p,'button',t);e.onclick=f;return e}
 const pressed=(e,v)=>e.setAttribute('aria-pressed',String(!!v));
 const active=()=>[...new Set(c.clips.map(n=>n.k))].sort((a,b)=>a-b);
 const snap=()=>[8,4,1,.5,.25,.125,.0625,.03125][+$('snap').value];
 const quant=x=>Math.round(x/snap())*snap();
 const stages=['edit','edit','mix','scene','scene','fx','fx','scene','scene','scene','shape','final','shape','fx','mix','mix','fx','edit','fx','edit','fx','fx','scene','mix','ref','final','edit','edit','edit','edit','mix','scene','edit','fx','ref','mix','mix','final','dj','mix','mix','mix','mix','shape','shape','shape','final','final','final','final'];
 const panel=$(stages[index]);panel.open=true;
 $('math').open=id===3;
 $('dj').hidden=id!==39;
 $('ref').hidden=![25,35,39,47,48,49,50].includes(id);
 $('snap').value=2;
 $('memo').textContent=row.goal+' '+memory+' '+row.listen;
 $('creative').textContent=row.challenge+' '+memory+' Haz un cambio propio después de la guía. Escucha C y justifica tu elección.';
 $('loop').title='Repetir rango';$('zoom').title='Acercar';$('undo').title='Deshacer';$('redo').title='Rehacer';
 const sec=b=>240*b/c.bpm;
 const start=()=>c.radio?8:0,limit=()=>c.radio?bars-8:bars;
 function persist(){
  try{localStorage.setItem(storage,JSON.stringify(c))}catch{say('No hay espacio local. Descarga JSON para conservar tu versión.')}
  save();finish()
 }
 const exists=(k,s,d)=>c.clips.some(n=>n.k===k&&n.s===s&&n.d===d);
 function phase(){
  if(id!==2)return status.stage||0;
  if(!exists(10,8,8))return 0;
  if(exists(10,16,4)&&exists(10,20,4))return 3;
  return exists(10,16,8)?2:1
 }
 function progress(){
  const [met,rule]=constraint();
  $('creative').textContent=(met?'✓ ':'○ ')+rule+' '+memory+' Haz una variante propia, escucha C y explica por qué.';
  const p=phase(),todo=id===2?[first,second,'Dividir en 21']:[first,second];
  $('step').textContent=status.guide?'✓ Guía · '+(status.free?'✓ Reto creativo':'Ahora crea una variante propia.'):p<todo.length?`${p+1} / ${todo.length} · ${todo[p]}`:'Escucha C durante un compás para comprobar el cambio.';
  $('guide').textContent=status.guide?'Abrir reto':todo[p]||'▶ Comprobar';
  $('check').textContent=['WAV','MIDI','VDAWPACK','JSON'].map(k=>(status[k]?'✓ ':'○ ')+k).join(' · ')
 }
 // Checks belong to the edit that was heard, not to the entire undo stack.
 const checks=()=>({guide:!!status.guide,personal:!!status.personal,mono:!!status.mono});
 function invalidate(){
  status.listened=false;
  for(const k of ['WAV','MIDI','VDAWPACK','JSON'])delete status[k]
 }
 function change(f,guide=false,monitor=false,reset=false){
  stop();const prev=clone(c),stage=phase(),before=checks();f();
  if(!c.clips.length||c.clips.length>600||id===38&&active().length>4||c.markers.length>18){
   c=prev;say('Usa 1–600 clips y hasta 18 marcadores.'+(id===38?' Aquí solo se permiten cuatro pistas.':''));pick=0;draw();return
  }
  const changed=JSON.stringify(prev)!==JSON.stringify(c);
  if(!changed&&!guide&&!reset){draw();return}
  if(!monitor&&!reset&&id!==2&&!guide&&!status.guide&&stage<2&&changed){
   // Recognise an equivalent manual edit independently of selection and clip order.
   const actual=c,chosen=pick;
   const signature=model=>JSON.stringify({...model,clips:[...model.clips].sort((a,b)=>a.k-b.k||a.s-b.s)});
   c=clone(prev);try{[action,action2][stage]();guide=signature(c)===signature(actual)}
   finally{c=actual;pick=chosen}
  }
  undo.push({prev,stage,before});if(undo.length>32)undo.shift();redo=[];
  if(guide)status.stage=stage+1;
  invalidate();
  if(reset)status.guide=status.personal=false;
  if(!monitor)status.mono=false;
  if(status.guide&&!guide&&!monitor&&changed)status.personal=true;
  pick=clamp(pick,0,c.clips.length-1);
  persist();draw()
 }
 function travel(from,to){
  if(!from.length)return;stop();to.push({prev:c,stage:phase(),before:checks()});
  const item=from.pop(),log=c.log;c=item.prev;c.log=log;
  Object.assign(status,item.before,{stage:item.stage});pick=0;invalidate();persist();draw()
 }
 on('undo',()=>travel(undo,redo));on('redo',()=>travel(redo,undo));
 on('guide',()=>{
  if(status.guide){$('final').open=true;$('final').scrollIntoView({block:'nearest'});return}
  const f=[action,action2,...(id===2?[()=>split(20,at(10,16))]:[])][phase()];
  if(f){change(f,true);pos=id===2?[0,8,16,20][phase()]:targets[index];clock()}
  else play()
 });
 on('help',()=>say(id===2?'Lead empieza en '+(c.clips.find(n=>n.k===10)?.s+1||'—')+'. Inicio 9, duración 8. Duplica y sitúa el cursor en 21.':row.listen+' '+row.steps.join(' → ')));
 on('show',()=>{panel.open=true;panel.scrollIntoView({block:'nearest'});panel.animate([{outline:'2px solid orange'},{outline:'2px solid transparent'}],2200);root.getElementById('locate').click()});
 function split(t,n=selected()){
  if(!n||t<=n.s||t>=n.s+n.d)return say('Pon el cursor dentro del clip.');
  const d=t-n.s;c.clips.push({...n,s:t,d:n.d-d,offset:(n.offset||0)+d});n.d=d;pick=c.clips.length-1
 }
 on('dup',()=>change(()=>{const n=selected();if(n.s+2*n.d>bars)return say('La copia no cabe al final.');c.clips.push({...n,s:n.s+n.d});pick=c.clips.length-1}));
 on('split',()=>change(()=>split(pos)));
 on('join',()=>change(()=>{
  const n=selected(),b=c.clips.find(m=>m.k===n.k&&m.s===n.s+n.d);
  if(!b)return say('Selecciona el primero de dos clips contiguos.');
  n.frozen=[...pattern(n),...pattern(b).map(([s,...rest])=>[s+n.d,...rest])];n.d+=b.d;n.offset=0;n.reverse=false;c.clips.splice(c.clips.indexOf(b),1);pick=c.clips.indexOf(n)
 }));
 on('reverse',()=>change(()=>selected().reverse=!selected().reverse));
 on('del',()=>change(()=>c.clips.splice(pick,1)));
 on('add',()=>change(()=>put(+$('track').value,pos,Math.max(1,snap()))));
 on('mark',()=>change(()=>marker(pos,$('title').value.trim()||'Sección '+(pos+1))));
 on('unmark',()=>change(()=>{if(pos)c.markers=c.markers.filter(m=>m.bar!==pos)}));
 $('panel').addEventListener('keydown',e=>{
  if(!e.ctrlKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  const k={KeyD:'dup',KeyE:'split',KeyJ:e.shiftKey?'join':null}[e.code];if(k){e.preventDefault();$(k).click()}
 });

 function clock(){
  $('clock').textContent=`${c.bpm} BPM · ${1+Math.floor(pos)}.${1+Math.floor(pos%1*4)} / ${bars} · ${sec(limit()-start()).toFixed(2)} s`;
  $('pos').value=1+pos;
  if($('line'))$('line').style.left=`calc(60px + (100% - 60px) * ${pos/bars})`
 }
 function seek(x){stop();pos=clamp(x,0,bars-.03125);clock()}
 function move(s){change(()=>selected().s=clamp(s,0,bars-selected().d))}
 $('clip').onchange=()=>{pick=+$('clip').value;seek(selected().s);draw()};
 $('start').onchange=()=>move(+$('start').value-1);
 $('len').onchange=()=>change(()=>selected().d=clamp(+$('len').value,.03125,bars-selected().s));
 $('pos').onchange=()=>seek(+$('pos').value-1);
 $('snap').onchange=draw;
 on('home',()=>seek(start()));on('zoom',()=>{zoom=Math.min(32,zoom*2);draw();$('time').scrollLeft=pos/bars*$('grid').scrollWidth});
 on('fit',()=>{zoom=1;draw()});
 function timeline(){
  const grid=$('grid');grid.replaceChildren();grid.style.width=zoom*100+'%';
  const ruler=element(grid,'div');ruler.className='ruler';
  function place(row,s,d,text,color,fn){
   const b=btn(row,text,fn);b.style.cssText=`left:calc(60px + (100% - 60px) * ${s/bars});width:max(4px,calc((100% - 60px) * ${d/bars} - 2px));background:${color}`;
   b.title=text+' · '+(s+1);return b
  }
  c.markers.forEach(({name,bar},i)=>place(ruler,bar,(c.markers[i+1]?.bar??bars)-bar,(bar+1)+' '+name,colors[[0,7,10,16][i%4]],()=>seek(bar)));
  const list=active();
  for(const k of list){
   const lane=element(grid,'div');lane.className='lane';lane.style.setProperty('--unit',`calc((100% - 60px) * ${Math.max(snap(),bars/(32*zoom))/bars})`);lane.style.backgroundPositionX='60px';
   lane.onclick=e=>{if(e.target===lane)seek(quant((e.clientX-lane.getBoundingClientRect().left-60)*bars/(lane.clientWidth-60)))};
   c.clips.forEach((n,i)=>{
    if(n.k!==k)return;
    const b=place(lane,n.s,n.d,(n.reverse?'↤ ':'')+names[k]+(n.v?' '+n.v:''),colors[k],e=>{if(e.detail===0){pick=i;seek(n.s);draw()}});
    b.style.opacity=c.mute.includes(k)||solo>=0&&solo!==k?.25:1;
    b.classList.toggle('active',i===pick);
    b.onpointerdown=e=>{stop();drag=e.clientX;b.setPointerCapture(e.pointerId)};
    b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))b.style.transform=`translateX(${e.clientX-drag}px)`};
    b.onpointercancel=()=>b.style.transform='';
    b.onpointerup=e=>{
     b.style.transform='';pick=i;
     if(Math.abs(e.clientX-drag)>3)move(quant(n.s+(e.clientX-drag)*bars/(lane.clientWidth-60)));
     seek(n.s);draw()
    }
   });
   const label=btn(lane,names[k],()=>{pick=c.clips.findIndex(n=>n.k===k);draw()});label.className='track';label.style.color=colors[k]
  }
  element(grid,'div').id='ar-line';clock()
 }

 function compare(){
  const box=$('report');box.replaceChildren();
  const list=events(0,bars),used=new Set(list.map(e=>e.k)),pitches=list.filter(e=>e.k>=6&&e.k<16).map(e=>e.p);
  const block=s=>list.filter(e=>e.t>=s&&e.t<s+8);
  const same=(a,b)=>JSON.stringify(block(a).map(e=>[e.k,e.p,e.t-a,e.d,e.v]))===JSON.stringify(block(b).map(e=>[e.k,e.p,e.t-b,e.d,e.v]));
  const second=bars===32?24:back;
  const sameBars=range(bars/8-1).filter(i=>same(i*8,(i+1)*8));
  const clashes=range(bars).filter(i=>at(10,i)&&[7,8,9].some(k=>at(k,i)&&!c.mute.includes(k))&&!c.mute.includes(10));
  const detail=(t)=>element(box,'p',t);
  detail(`${used.size} pistas con ataques · ${names.length-used.size} sin ataques audibles · ${c.mute.length} silenciadas. ${pitches.length?'Registro tonal MIDI '+Math.min(...pitches)+'–'+Math.max(...pitches)+'.':''}`);
  detail(`Lead y bajos medios coinciden al empezar ${clashes.length} compases. ${sameBars.length} pares de bloques contiguos de ocho compases repiten los mismos eventos.`);
  if(sameBars.length)btn(box,'▶ Primera repetición',()=>play(sameBars[0]*8,sameBars[0]*8+16));
  detail(`Dos entradas de 8 compases · ${same(cut,second)?'mismos eventos':'eventos distintos'}. Compara la frase antes de decidir qué quitar.`);
  const nav=element(box,'nav');
  for(const t of [cut,second])btn(nav,`▶ ${t+1} · ${block(t).length} ataques`,()=>play(t,t+8));
  c.markers.forEach((m,i)=>{
   const d=(c.markers[i+1]?.bar??bars)-m.bar;
   element(box,'small',`${m.name} · ${d} compases · ${sec(d).toFixed(2)} s`)
  })
 }
 $('shape').ontoggle=()=>{if($('shape')?.open)compare()};
 on('calc',()=>{
  const input=$('count');input.value=clamp(+input.value,.03125,512);
  $('seconds').textContent=`${input.value} compases × 4 pulsos × 60 / ${c.bpm} BPM = ${sec(+input.value).toFixed(2)} s`
 });
 const chosen=()=>tools.current?.();
 on('borrow',()=>{
  const clip=chosen();if(clip?.kind!=='midi'||!clip.notes?.length)return say('Selecciona en el DAW un clip MIDI con notas.');
  if(clip.tsNum&&clip.tsNum!==4||clip.tsDen&&clip.tsDen!==4)return say('Usa un clip de práctica en 4/4.');
  const src=clip.notes.filter(n=>!n.muted&&Number.isFinite(n.p+n.s+n.d+n.v)&&n.s>=0&&n.s<128&&n.d>0);
  if(!src.length||src.length>512)return say('Usa un clip de hasta 512 notas en los primeros 8 compases.');
  change(()=>{
   const d=Math.min(8,bars-pos,clip.len||8),n=set(10,pos,d);
   n.frozen=src.map(note=>[note.s/16,note.p,note.d/16,note.v])
  });say('Notas copiadas en Lead. Tu clip original sigue intacto.')
 });
 function inspect(){
  if($('shape').open)compare();$('calc').click();
  const counts=range(bars).map(i=>active().filter(k=>at(k,i)&&!c.mute.includes(k)).length);
  const peak=Math.max(...counts);
  const svg=(ys,max)=>`<svg viewBox="0 0 320 64" style="width:100%" role="img" aria-label="Evolución por compases"><path fill="#76efca26" stroke="#77ebd2" stroke-width="2" d="M0 63 ${ys.map((v,i)=>`L${i*318/(ys.length-1)} ${61-v/max*56}`).join(' ')} L319 63"/></svg>`;
  $('curve').innerHTML=svg(counts,peak||1);$('filter').innerHTML=svg(c.filter,100);
  const collisions=c.clips.filter((n,i)=>c.clips.some((m,j)=>j<i&&m.k===n.k&&m.s<n.s+n.d&&n.s<m.s+m.d)).length;
  const phrases=range(bars/4).map(i=>c.clips.filter(n=>n.s<4*i+4&&n.s+n.d>4*i).map(n=>n.k+'-'+n.v).sort().join(','));
  const repeats=phrases.filter((x,i)=>i&&x===phrases[i-1]).length;
  $('analysis').textContent=`Capas al inicio de cada compás · máximo ${peak}. ${collisions} clips solapados en la misma pista. ${repeats} bloques de cuatro con la misma combinación que el anterior. ${counts.filter(n=>!n).length} inicios vacíos. La actividad no mide LUFS ni decide si tu música funciona.`;
  const grid=$('matrix');grid.replaceChildren();
  const cols=marks.length;grid.style.gridTemplateColumns=`54px repeat(${cols},minmax(0,1fr))`;
  element(grid,'small','Compás');
  marks.forEach((s,i)=>btn(grid,s+1,()=>play(s,marks[i+1]??bars)));
  for(const k of names.keys()){
   element(grid,'span',names[k]);
   marks.forEach((s,i)=>{
    const d=(marks[i+1]??bars)-s,has=at(k,s);
    const b=btn(grid,has?'✓':'+',()=>change(()=>has?clear(k,s,s+d):set(k,s,d)));
    b.style.setProperty('--color',colors[k]);pressed(b,has);b.title=names[k]+' · '+sections[i];b.setAttribute('aria-label',b.title)
   })
  }
 }
 const rolls=[0,2,4,8,16,32],gaps=[0,.0625,.125,.25,.5,1];
 function draw(){
  const n=selected();$('clip').replaceChildren(...c.clips.map((a,i)=>new Option(names[a.k]+' · '+(a.s+1)+' → '+(a.s+a.d+1),i)));
  $('clip').value=pick;$('start').value=n.s+1;$('len').value=n.d;$('track').value=n.k;
  $('info').textContent=`${names[n.k]} · inicio ${n.s+1} · ${n.d} compases · ${sec(n.d).toFixed(2)} s`;
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
  for(const k of ['start','pos','len'])$(k).step=snap();
  for(const k of ['bpm','oct','cross','log'])$(k).value=c[k];
  for(const k of ['mono','radio','click','low'])pressed($(k),c[k]);
  $('style').value=c.genre;$('channel').textContent=names[n.k]+' · nivel '+c.vol[n.k]+'%';$('vol').value=c.vol[n.k];
  pressed($('mute'),c.mute.includes(n.k));pressed($('solo'),solo===n.k);
  $('roll').value=rolls.indexOf(c.roll);$('gap').value=gaps.indexOf(c.gap);
  c.filter.forEach((v,i)=>$('f'+i).value=v);
  $('fill').replaceChildren();range(16).forEach(i=>pressed(btn($('fill'),i+1,()=>change(()=>toggle(c.fill,i))),c.fill.includes(i)));
  timeline();inspect();progress()
 }
 function toggle(a,k){if(a.includes(k))a.splice(a.indexOf(k),1);else a.push(k)}
 for(const k of ['mono','radio','click','low'])on(k,()=>change(()=>c[k]=+!c[k],false,k==='mono'||k==='click'));
 on('mute',()=>change(()=>toggle(c.mute,selected().k)));
 on('solo',()=>{stop();solo=solo===selected().k?-1:selected().k;draw()});
 on('alt',()=>change(()=>{const n=selected();n.v=(n.v+1)%3;delete n.frozen}));
 for(const k of ['bpm','oct'])$(k).onchange=()=>change(()=>c[k]=clamp(Math.round(+$(k).value),+$(k).min,+$(k).max));
 $('vol').onchange=()=>change(()=>c.vol[selected().k]=+$('vol').value);
 $('style').onchange=()=>change(()=>c.genre=+$('style').value);
 $('roll').onchange=()=>change(()=>c.roll=rolls[+$('roll').value]);
 $('gap').onchange=()=>change(()=>c.gap=gaps[+$('gap').value]);
 range(4).forEach(i=>$('f'+i).onchange=()=>change(()=>c.filter[i]=+$('f'+i).value));
 $('log').oninput=()=>{c.log=$('log').value;persist()};
 on('template',()=>change(()=>{const log=c.log;c=template(c.genre);c.log=log;status.stage=0;pick=0},false,false,true));
 on('model',()=>change(()=>{const log=c.log;c=template(c.genre);c.log=log;action();action2();if(id===2)split(20,at(10,16));status.stage=2;pick=0},false,false,true));
 on('star',()=>{prefs.stars[key]=true;save();markStar();$('star').textContent='✓ Guardada'});
 $('next').disabled=root.getElementById('next').disabled;
 on('next',()=>root.getElementById('next').click());
 on('agent',async()=>{
  const text=JSON.stringify({clase:row.title,objetivo:row.goal,marcas:c.markers,clip:selected(),inspector:$('analysis').textContent,peticion:'Dame una pista sin resolver la práctica.'});
  try{await navigator.clipboard.writeText(text);say('Resumen copiado. Pégalo en tu agente.')}catch{say(text)}
 });

 // Local patterns use bars. Splits retain source offsets, including sustained notes.
 function pattern(n){
  const {k,v,d}=n,a=n.offset||0,notes=[];
  const add=(t,p,len,vel=90)=>{
   const s=Math.max(t,a),duration=Math.min(a+d,t+len)-s;
   if(duration>0)notes.push([s-a,p,duration,vel])
  };
  if(n.frozen)n.frozen.forEach(args=>add(...args));
  else for(let i=Math.floor(a);i<a+d;i++){
   const half=c.genre===2,root=[29,25,32,27][Math.floor(i/2)%4],low=half?1:0;
   const hits=(steps,p,len,vel)=>steps.forEach(t=>add(i+t/16,p,len/16,vel));
   if(k<6){
    const rhythm=[v?[0,7,10]:half?[0,11]:[0,10],half||v?[8]:[4,12],[3,11],half?[2,10]:[0,2,4,6,8,10,12,14],[1,5,9,13],[3,7,14]][k];
    hits(rhythm,[36,38,40,42,46,48][k],k===0?2:1,[104,101,42,56,52,70][k])
   }else if(k===6)hits(v===2||half?[0]:[0,10],root,v===2?15:half?11:5,95);
   else if(k<=9)hits([[0,5,9],[2,10,13],[7,14]][k-7].slice(0,low?1:3),root+12+v*5,half?4:2);
   else if(k===11)[0,3,7].forEach(j=>add(i,root+24+j,.96,52));
   else if(k===12||k===16)add(i,root+(k===12?36:48),.99,45);
   else if(k>=17){
    if(k===17)range(8).forEach(j=>add(i+j/8,50+Math.round(29*(i+j/8)/Math.max(1,a+d)),.12,52+j*4));
    else if(!i)add(0,k===18?36:80,.95,82)
   }else [0,3,7,v?10:5].forEach((p,j)=>{
    if((k===10||j%2)&&(c.genre!==2||j!==1))add(i+j/4,65+p+(k===10?12*c.oct:k===13?-12:0),k===15?.075:.18,k===10?82:55)
   })
  }
  if(n.reverse)notes.forEach(e=>e[0]=n.d-e[0]-e[2]);
  return notes
 }
 function events(a,b,monitor=false){
  const list=[];
  function add(k,t,p,d,v){
   if(c.mute.includes(k)||monitor&&solo>=0&&k!==solo)return;
   const from=Math.max(a,t),until=Math.min(b,t+d,t<cut?cut-c.gap:b);
   if(until>from&&v>0&&c.vol[k]>0)list.push({k,t:from,p,d:until-from,v:Math.round(v*c.vol[k]/100)})
  }
  for(const n of c.clips)if(n.s<b&&n.s+n.d>a)for(const [s,p,d,v] of pattern(n))add(n.k,n.s+s,p,d,v);
  for(const i of c.fill)add(1,cut-1+i/16,38,.05,95);
  for(let i=0;i<c.roll;i++)add(1,cut-1+i/c.roll,38,.75/c.roll,50+Math.round(60*i/c.roll));
  if(monitor&&c.click)for(let t=Math.ceil(a*4)/4;t<b;t+=.25)list.push({k:20,t,p:t%1?84:91,d:.02,v:50});
  return list.sort((x,y)=>x.t-y.t)
 }
 function graph(ctx,dest,a,b,when){
  const bus=ctx.createGain(),filter=ctx.createBiquadFilter();
  bus.gain.value=.56;bus.connect(filter);filter.connect(dest);
  const freq=t=>{
   if(t<cut-8||t>=cut)return 19000;
   const f=(t-cut+8)*3/8,i=Math.floor(f);
   return 120*160**((c.filter[i]+(c.filter[i+1]-c.filter[i])*(f-i))/100)
  };
  filter.frequency.setValueAtTime(freq(a),when);
  for(let t=Math.max(a,cut-8);t<Math.min(b,cut);t+=.125)filter.frequency.linearRampToValueAtTime(freq(t),when+sec(t-a));
  if(a<cut&&b>=cut)filter.frequency.setValueAtTime(19000,when+sec(cut-a));
  return bus
 }
 function sound(ctx,dest,{k,p,d,v,t},time){
  const dur=Math.max(.025,sec(d)),amp=ctx.createGain();
  const pan=ctx.createStereoPanner();pan.pan.value=c.mono||k<3||k===6?0:k%2?.24:-.24;
  amp.connect(pan);pan.connect(dest);
  const level=v/127*(k===0?.5:k<3?.27:k===6?.27:k>=17?.16:.117);
  amp.gain.value=0;amp.gain.setValueAtTime(0,time);amp.gain.linearRampToValueAtTime(level,time+.003);
  amp.gain.exponentialRampToValueAtTime(.0001,time+dur);
  if(k===19&&temporary){
   const src=ctx.createBufferSource();src.buffer=temporary;src.connect(amp);src.start(time,0,dur);return
  }
  const o=ctx.createOscillator(),hz=440*2**((p-69)/12);
  o.type=k===7||k===17?'sawtooth':k===8||k===15?'square':k===0||k===6||k===18?'sine':'triangle';
  o.frequency.setValueAtTime(k===0?160:k<6?190:k===19?1800:hz,time);
  if(!k||k===18||k===19)o.frequency.exponentialRampToValueAtTime(k===19?160:45,time+dur*.7);
  if(k>0&&k<6||k>=18){
   const noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*Math.min(dur,.35)),ctx.sampleRate);
   const data=noise.getChannelData(0);let seed=481+k;
   for(let j=0;j<data.length;j++)data[j]=(seed=seed*16807%2147483647)/1073741824-1;
   const src=ctx.createBufferSource(),hp=ctx.createBiquadFilter();src.buffer=noise;hp.type='highpass';hp.frequency.value=k>=3?5200:900;
   src.connect(hp);hp.connect(amp);src.start(time);
   if(k>=3&&k<6)return
  }
  o.connect(amp);o.start(time);o.stop(time+dur+.005)
 }
 let dj;
 function halt(){
  job++;clearTimeout(timer);cancelAnimationFrame(frame);out?.disconnect();out=null;dj=null;
  try{refOut?.stop()}catch{}refOut=null
 }
 function mix(){
  if(!dj)return;
  const t=c.cross/100*Math.PI/2;
  dj[0].gain.setTargetAtTime(Math.cos(t),dj[0].context.currentTime,.012);dj[1].gain.setTargetAtTime(Math.sin(t),dj[1].context.currentTime,.012)
 }
 $('cross').oninput=()=>{c.cross=+$('cross').value;mix()};$('cross').onchange=persist;
 async function play(a=pos,b=limit(),blend=false){
  stop();const token=job;
  if(a<start()||a>=b)a=start();
  try{
   const ctx=context();await ctx.resume();if(job!==token)return;
   out=ctx.createDynamicsCompressor();out.connect(ctx.destination);
   const when=ctx.currentTime+.055,bus=graph(ctx,out,a,b,when);
   let list=events(a,b,true);
   if(blend){
    dj=[ctx.createGain(),ctx.createGain()];dj.forEach(g=>g.connect(bus));mix();
    list=[...events(bars-b,bars).filter(e=>!c.low||e.k!==6).map(e=>({...e,t:e.t-bars+b,side:0})),...events(0,b).map(e=>({...e,side:1}))].sort((x,y)=>x.t-y.t)
   }
   let i=0,checked=false;
   function tick(){
    if(job!==token)return;
    try{
     const t=ctx.currentTime-when;
     while(i<list.length&&sec(list[i].t-a)<t+.14){
      const e=list[i++];sound(ctx,blend?dj[e.side]:bus,e,when+sec(e.t-a))
     }
     if(!checked&&solo<0&&b-a>=1&&t>=sec(1)&&list.length&&t>=sec(list[0].t-a)){
      checked=true;status.listened=true;if(c.mono)status.mono=true;
      if(phase()>=(id===2?3:2))status.guide=true;
      persist();progress()
     }
     if(t>=sec(b-a)){halt();pos=a;clock();if(loop)play(a,b,blend);return}
     timer=setTimeout(tick,35)
    }catch(e){halt();say(e.message)}
   }
   let last=0;
   function drawFrame(now){
    if(token!==job)return;
    if(now-last>45){last=now;pos=clamp(a+(ctx.currentTime-when)/sec(1),a,b);clock()}
    frame=requestAnimationFrame(drawFrame)
   }
   tick();frame=requestAnimationFrame(drawFrame)
  }catch(e){halt();say(e.message)}
 }
 on('play',()=>play());on('stop',stop);on('loop',()=>{loop=!loop;pressed($('loop'),loop)});
 on('a',()=>root.getElementById('a').click());on('b',()=>root.getElementById('b').click());
 on('low',()=>{c.low=+!c.low;pressed($('low'),c.low);persist();if(dj)$('blend').click()});
 on('blend',()=>play(0,[8,16,32][+$('span').value],true));
 async function bounce(a,b){
  const rate=44100,frames=Math.ceil(sec(b-a)*rate);
  if(frames>rate*270)throw Error('Exporta un tramo más corto o aumenta el tempo. Máximo de la guía WAV: 270 s.');
  const ctx=new OfflineAudioContext(2,frames,rate),guard=ctx.createDynamicsCompressor();guard.connect(ctx.destination);
  const bus=graph(ctx,guard,a,b,0);
  // Schedule a bounded lookahead. Suspensions leave tails, filter and dynamics continuous.
  const list=events(a,b);let i=0;
  const queue=end=>{while(i<list.length&&list[i].t<end){const e=list[i++];sound(ctx,bus,e,sec(e.t-a))}};
  queue(a+8);
  for(let t=a+4;t+4<b;t+=4){
   ctx.suspend(sec(t-a)).then(()=>{try{queue(t+8)}finally{ctx.resume()}})
  }
  return ctx.startRendering()
 }
 function wave(){
  if(!ref)return;
  const canvas=$('wave'),g=canvas.getContext('2d'),data=ref.getChannelData(0);
  canvas.hidden=false;g.clearRect(0,0,600,110);
  const a=clamp(+$('from').value,0,ref.duration),d=Math.min(ref.duration-a,Math.max(.1,+$('to').value));
  for(let i=0;i<600;i++){
   let peak=0;const l=(a+d*i/600)*ref.sampleRate,r=l+d*ref.sampleRate/600;
   for(let j=Math.floor(l);j<r;j+=Math.max(1,Math.floor((r-l)/64)))peak=Math.max(peak,Math.abs(data[j]||0));
   g.fillStyle=i%150?'#73e3cd':'#ffc156';g.fillRect(i,54-peak*54,1,peak*108+1)
  }
 }
 function analyze(buf){
  ref=buf;const x=buf.getChannelData(0),hop=Math.round(buf.sampleRate*.01),env=[];
  for(let t=0;t+hop<x.length;t+=hop){
   let v=0;for(let i=t;i<t+hop;i+=8)v+=x[i]*x[i];env.push(Math.sqrt(v*8/hop))
  }
  const hits=env.map((v,i)=>Math.max(0,v-(env[i-1]||0))),peak=Math.max(...hits);
  let best=0,lag=0;
  for(let n=30;n<=100;n++){
   let score=0;for(let j=n;j<hits.length;j++)score+=hits[j]*hits[j-n];
   if(score>best){best=score;lag=n}
  }
  if(lag){undo.push({prev:clone(c),stage:phase()});redo=[];c.bpm=Math.round(6000/lag)}
  const first=Math.max(0,hits.findIndex(h=>h>peak*.45));$('from').value=first/100;
  const energy=range(Math.ceil(buf.duration/sec(4))).map(i=>{
   const a=env.slice(Math.round(i*sec(4)*100),Math.round((i+1)*sec(4)*100));return a.reduce((s,v)=>s+v,0)/a.length
  });
  c.ref=energy.map((v,i)=>[i*4,Math.abs(v-(energy[i-1]??v))]).filter(([s,v])=>s&&s<bars&&v>.005).sort((x,y)=>y[1]-x[1]).slice(0,7).map(([s])=>s).sort((x,y)=>x-y);
  $('est').textContent=(lag?'≈ '+c.bpm+' BPM · revisa doble/mitad':'Sin pulso claro')+' · '+(buf.duration/sec(1)).toFixed(1)+' compases · '+hits.filter(h=>h>peak*.3).length+' ataques estimados · '+(c.ref.length?'cambios en '+c.ref.map(s=>s+1).join(', '):'sin cambios claros');
  wave();persist();draw()
 }
 $('file').onchange=async()=>{
  const file=$('file').files[0];if(!file)return;
  stop();const token=job;
  try{
   if(file.size>70000000)throw Error('Usa una referencia de menos de 70 MB.');
   const buf=await context().decodeAudioData(await file.arrayBuffer());
   if(token!==job)return;
   if(buf.duration>480)throw Error('Selecciona hasta ocho minutos.');analyze(buf)
  }catch(e){say(e.message)}
 };
 $('from').onchange=$('to').onchange=wave;
 on('bounce',async()=>{
  stop();const token=job;
  try{const buf=await bounce(pos,Math.min(bars,pos+2));if(job===token){ref=buf;$('from').value=0;$('to').value=buf.duration;wave();say('Dos compases en memoria. Prueba Reverse.')}}catch(e){say(e.message)}
 });
 on('map',()=>change(()=>c.ref.forEach(s=>marker(s,'Cambio '+(s+1)))));
 on('flip',()=>{if(!ref)return say('Importa o renderiza audio.');stop();for(let k=0;k<ref.numberOfChannels;k++)ref.getChannelData(k).reverse();wave()});
 on('listen',async()=>{
  if(!ref)return say('Importa o renderiza audio.');
  stop();const token=job,ctx=context();await ctx.resume();if(job!==token)return;
  refOut=ctx.createBufferSource();refOut.buffer=ref;const amp=ctx.createGain();amp.gain.value=.32;refOut.connect(amp);amp.connect(ctx.destination);
  refOut.start(0,clamp(+$('from').value,0,ref.duration),Math.max(.1,+$('to').value))
 });
 on('reuse',()=>{
  if(!ref)return say('Primero importa o renderiza audio.');
  const sr=ref.sampleRate,a=Math.floor(clamp(+$('from').value,0,ref.duration)*sr),len=Math.min(ref.length-a,Math.ceil(sr*sec(2)),Math.ceil(sr*+$('to').value));
  if(len<=0)return say('Revisa el rango.');
  temporary=context().createBuffer(1,len,sr);temporary.copyToChannel(ref.getChannelData(0).subarray(a,a+len),0);
  change(()=>set(19,cut-1,1),'');say('Corte temporal en la pista Bajada. Se libera al salir de clase.')
 });


 // Creative checks are structural. Listening and artistic judgement belong to the learner.
 function constraint(){
  const has=k=>c.clips.some(n=>n.k===k&&!c.mute.includes(k));
  const atDrop=k=>at(k,cut)&&has(k);
  const stages=[
   [!at(10,0)&&has(10),'Reserva el Lead para después del primer compás.'],
   [phase()===3&&[0,8,16,24].every(s=>c.markers.some(m=>m.bar===s)),'Conserva las cuatro marcas y el corte del 21.'],
   [c.clips.some(n=>n.s===8),'Alinea una entrada al compás 9.'],
   [c.markers.length>=4,'Mantén cuatro secciones identificadas.'],
   [!at(6,0)&&at(10,6),'Anticipa el hook en 7 sin sub al inicio.'],
   [c.roll&&c.filter[0]<c.filter[3],'Haz crecer el filtro y añade redoble.'],
   [atDrop(0)&&atDrop(6)&&c.gap,'Reserva una pausa antes del kick y el sub.'],
   [!at(0,24)&&at(11,24),'Deja acordes sin kick al empezar el break.'],
   [!at(7,31)&&at(7,24),'Deja que el bajo respire al final.'],
   [at(3,4)&&!at(10,4),'Da espacio a los hats en el compás 5.'],
   [!has(3)&&!has(16),'Compara el arreglo sin hats ni atmósfera.'],
   [c.clips.some(n=>n.s+n.d===32),'Conserva una salida hasta el final del 32.'],
   [!at(10,13)&&atDrop(11),'Retira el lead en 14 y recupera acordes en 17.'],
   [c.filter[0]<c.filter[3]&&c.gap,'Deja una pausa después de la subida.'],
   [c.genre===2,'Prueba la misma frase en Halftime.'],
   [c.vol[10]>c.vol[12],'Deja el lead por encima del pad.'],
   [new Set(c.filter).size>=3,'Dibuja tres valores distintos de filtro.'],
   [at(12,cut-1)&&at(12,cut),'Mantén el pad a ambos lados del corte.'],
   [c.fill.length>=3,'Marca tres golpes como mínimo en Fill.'],
   [has(17)&&has(18)&&has(19),'Usa subida, impacto y caída.'],
   [c.gap>0,'Reserva un espacio antes del drop.'],
   [at(5,4)&&at(2,8)&&c.fill.length,'Combina dos cambios con el fill.'],
   [at(7,17)&&at(8,16),'Alterna las dos voces en 17 y 18.'],
   [at(10,24)&&at(7,24)?.v,'Conserva el hook con una variante del bajo.'],
   [c.markers.length>=3,'Marca tres funciones de la referencia.'],
   [at(7,back)?.v&&c.filter[0]<c.filter[3],'Modifica el regreso y prepara una subida.'],
   [!atDrop(10)&&at(10,cut+2),'Retrasa el lead dos compases.'],
   [!at(10,3)&&at(10,4),'Separa el motivo con un hueco.'],
   [c.clips.some(n=>n.s>15&&n.s<16),'Anticipa un ataque dentro del compás 16.'],
   [!atDrop(6)&&at(6,18),'Retrasa el bajo hasta el 19.'],
   [at(1,24)?.v&&at(0,24)?.v,'Varía caja y kick en el último bloque.'],
   [!at(7,29)&&!at(13,29),'Retira el riff y la respuesta en la salida.'],
   [at(16,cut)&&at(12,cut),'Tiende dos texturas sobre el límite.'],
   [c.filter[0]===c.filter[3]&&c.filter[1]!==c.filter[0],'Vuelve al valor inicial del filtro.'],
   [c.clips.some(n=>n.reverse)||temporary,'Invierte un motivo o reutiliza un corte.'],
   [c.oct&&has(6),'Cambia de octava conservando el sub.'],
   [at(8,17)&&!at(7,17),'Evita que las respuestas se pisen.'],
   [active().length<=4,'Usa hasta cuatro pistas.'],
   [c.low&&c.cross>50,'Reduce los graves A y favorece B.'],
   [c.radio&&has(10),'Conserva el hook en la edición corta.'],
   [atDrop(10)&&at(13,22),'Responde al lead en el compás 23.'],
   [at(8,17)&&at(9,19),'Coloca respuestas en 18 y 20.'],
   [!has(3)&&atDrop(6),'Abre espacio para el sub.'],
   [c.gap>0&&!at(10,14),'Crea contraste justo antes de la entrada.'],
   [!has(10)&&!has(3),'Compara la mezcla sin lead ni hats.'],
   [at(2,4)&&at(5,8)&&at(9,16),'Distribuye gestos en 5, 9 y 17.'],
   [atDrop(10)&&at(10,back)?.v,'Repite el hook con una variación.'],
   [has(8)&&has(9)&&at(1,back)?.v,'Conserva dos respuestas y un cambio de caja.'],
   [at(12,64)&&at(6,88),'Une el break y la vuelta al bajo.'],
   [!c.radio&&at(7,back)?.v&&c.gap&&at(12,64),'Completa los 128 compases con pausa, break y segundo bajo distinto.']
  ];
  return stages[index]
 }
 function audit(){
  const [met,rule]=constraint();
  const issues=[];
  if(!met)issues.push(rule);
  if(!status.guide)issues.push('Termina la guía y escucha la versión C.');
  if(!status.personal)issues.push('Edita una capa después de la guía.');
  if(!status.listened)issues.push('Escucha un compás completo de la edición actual con Solo desactivado.');
  if(c.log.trim().length<12)issues.push('Explica una decisión en la bitácora.');
  if(id===2&&(![0,8,16,24].every(s=>c.markers.some(m=>m.bar===s))||phase()!==3))issues.push('Revisa las cuatro marcas y los cortes del Lead.');
  if(id===38&&active().length>4)issues.push('Reduce a cuatro pistas.');
  if(id>=47){
   if(![0,cut,back,end].every(s=>c.markers.some(m=>m.bar===s)))issues.push('Marca intro, dos drops y salida.');
   if(!at(6,cut)||!at(6,back))issues.push('Revisa las dos entradas del sub.');
   if(!c.clips.some(n=>n.s+n.d===bars))issues.push('Completa la salida hasta el compás 128.');
   if(id===50){
    if(!status.mono)issues.push('Escucha la maqueta en mono.');
    if(!status.ref)issues.push('Compara con A o B.');
    for(const format of ['WAV','MIDI','VDAWPACK'])if(!status[format])issues.push('Genera '+format+'.')
   }
  }
  if(!issues.length){status.free=true;persist();progress()}
  $('check').textContent=issues.join(' ')||'✓ Práctica completada. Evalúa de oído si la transición funciona.'
 }
 on('audit',audit);
 async function exportFile(kind){
  const filename='Vigilio-03-'+id+'-'+genres[c.genre];
  const a=start(),b=limit();
  const data={name:filename,bpm:c.bpm,bars:b-a,locators:c.markers.filter(m=>m.bar>=a&&m.bar<b).map(m=>({...m,bar:m.bar-a})),names,colors,events:events(a,b).map(e=>({...e,t:e.t-a})),filter:c.filter,cut:cut-a};
  const token=job,origin=$('panel');let blob;
  if(kind==='JSON')blob=new Blob([JSON.stringify({lesson:id,arrangement:c},null,2)]);
  else if(kind==='WAV')blob=tools.arrWav(await bounce(a,b));
  else blob=await tools.arrProject(data,kind);
  if(job!==token||!origin.isConnected)return;
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=filename+'.'+(kind==='MIDI'?'mid':kind.toLowerCase());link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  status[kind]=true;save();progress();say(kind+' generado. '+(kind==='VDAWPACK'?'Ábrelo desde Archivo para continuar en Arrangement.':''))
 }
 $('files').onclick=async e=>{
  if(e.target.tagName!=='BUTTON')return;
  stop();const buttons=Array.from($('files').children);
  buttons.forEach(b=>b.disabled=true);say('Preparando '+e.target.textContent+'…');
  try{await exportFile(e.target.textContent)}catch(err){say(err.message)}finally{buttons.forEach(b=>b.disabled=false)}
 };
 draw();
 return {stop:halt,reference(){status.ref=true;save()},complete:()=>status.free,check(){}}
};
window.vdPrimer?.('03', `Componer es elegir qué tocar. Arreglar es decidir en qué momento entra, cambia o descansa cada parte.|Con el mismo motivo, deja el bajo fuera de la primera vuelta.
Arrangement muestra el tiempo de izquierda a derecha. Cada fila es una pista y cada bloque es un clip.|Sigue el cursor y señala el compás en que entra por primera vez el bajo.
Un compás agrupa pulsos. Varios compases forman una frase cuando juntos expresan una idea.|Cuenta cuatro pulsos por compás en 4/4 y escucha dónde termina la frase.
Una sección tiene una tarea en la canción. En DnB, el build suele crear expectativa y el drop presenta la base principal.|Marca dónde cambia la función aunque siga el mismo tempo.
La intro da las primeras pistas del pulso y del carácter del tema.|Guarda una capa importante para más adelante y comprueba si aún reconoces el tema.
El buildup prepara una llegada. Puedes apretar el ritmo o abrir un filtro poco a poco.|Escucha los últimos dos compases antes del golpe principal.
El drop es la entrada de la idea fuerte tras una preparación.|Compara el último pulso del build con el primero del drop a igual volumen de escucha.
El breakdown reduce la actividad para que vuelva a destacar una emoción o melodía.|Quita la batería y busca qué elemento mantiene la continuidad.
El segundo drop recupera el punto fuerte con alguna novedad. El outro prepara la salida.|Conserva el gancho y cambia la respuesta antes de retirar capas.
La entrada de un instrumento atrae atención. Su salida deja libre un espacio.|Prueba retirar el fondo justo al entrar la voz.
La densidad depende de cuántas cosas compiten al mismo tiempo y en el mismo registro.|Cuenta los ataques que coinciden con la melodía.
Un loop es una idea circular. Se convierte en recorrido al cambiar qué partes escuchas en cada vuelta.|Duplica el bloque y reserva el bajo para la segunda mitad.
Una curva de energía representa la intensidad que percibes a lo largo del tema.|Dibuja dónde sientes reposo y dónde impulso aunque el volumen no cambie.
La tensión crea ganas de llegar a algún sitio. La liberación llega cuando la música cumple esa expectativa.|Retrasa un golpe esperado y escucha su regreso.
El contraste hace que una sección se distinga de la anterior.|Cambia solo el ritmo del acompañamiento y conserva la melodía.
La jerarquía indica qué instrumento debe seguir tu oído primero.|Tararea lo que sobresale y comprueba si coincide con tu protagonista.
Automatizar es programar cómo cambia un control a lo largo del tiempo.|Abre gradualmente el filtro en la subida y escucha cuándo aparece el brillo.
Una transición conecta dos secciones para que entiendas por qué viene la siguiente.|Deja que una cola de la primera sección cruce el cambio.
Un fill es una pequeña respuesta de batería que anuncia un límite.|Cambia solo el último pulso y vuelve al patrón principal.
Un riser crea subida, un impacto marca la llegada y un barrido descendente deja caer la energía.|Escucha cada gesto en relación con el primer golpe del bloque nuevo.
El pre-drop es el instante anterior a la entrada fuerte. Un hueco breve puede dirigir toda la atención al regreso.|Compara dejar sonar el último golpe con dejarlo vacío.
Una microvariación renueva una repetición sin borrar el patrón.|Prueba un adorno a los cuatro compases y una respuesta distinta al final de ocho.
Una capa pregunta cuando deja una idea abierta y otra responde al ocupar su hueco.|Haz que el lead termine antes de que conteste el bajo.
Desarrollar el segundo drop significa reconocer el primero y descubrir algo nuevo.|Mantén el ritmo principal y cambia solo la terminación.
Reconstruir una referencia es deducir la función y duración de sus bloques.|Anota entradas y salidas y prueba ese mapa con sonidos propios.
Un arreglo completo de DnB lleva el mismo pulso por distintos niveles de actividad.|Sigue batería, bajo y gancho desde la primera pista hasta la salida.
Una frase larga puede contener varias frases cortas con pequeñas llegadas internas.|Señala qué se repite a los 16 compases y qué se resuelve a los 32.
Un motivo se desarrolla al aparecer en contextos distintos conservando algún rasgo reconocible.|Repite su ritmo primero con un pad y después con el lead.
Una anacrusa o pickup son notas que empiezan antes del pulso fuerte al que conducen.|Canta la entrada incluyendo el último pulso del compás anterior.
Un falso drop insinúa una llegada y la aplaza para crear sorpresa.|Escucha qué pista sigue marcando el tiempo durante el engaño.
Un cambio de groove modifica cómo se reparten los acentos sobre un tempo estable.|Mantén el metrónomo y cambia la colocación de la caja.
El roll-out prolonga el impulso del drop mientras prepara su salida.|Deja el pulso y retira una respuesta del bajo.
Una capa larga puede unir secciones aunque cambie la percusión.|Sigue una nota sostenida a través del cambio de bloque.
Automatizar por etapas es dividir un movimiento largo en preparación, cambio y llegada.|Escucha el mismo parámetro al principio, a mitad y al final.
Reciclar un sonido crea un puente relacionado con la propia canción.|Invierte una copia del último acorde para anticipar su regreso.
El registro es la zona grave, media o aguda de una parte.|Mueve una frase una octava y comprueba si la nueva sección se distingue.
Una respuesta tímbrica cambia el carácter del sonido que contesta sin exigir otra melodía.|Responde a una frase brillante con la misma figura apagada.
Las restricciones obligan a crear variedad con el orden y los silencios disponibles.|Organiza cuatro bloques de ocho compases con las mismas tres capas.
Una entrada o salida para DJ ofrece puntos previsibles para combinar dos temas.|Cuenta frases y busca un tramo de pulso claro sin dos melodías compitiendo.
La edición corta adelanta lo esencial. La versión de club puede dejar más espacio para mezclar.|Marca qué compases quitarías conservando la preparación del gancho.
En este arreglo Dancefloor la melodía memorable dirige los cambios de energía.|Escucha en qué momento el resto deja sitio al gancho.
En este ejemplo Neurofunk los bajos se alternan como voces de una conversación.|Identifica qué ataque abre la frase y cuál le contesta.
En Halftime los acentos espaciados pueden hacer sentir un pulso más lento con el mismo BPM.|Cuenta el pulso de fondo mientras sigues la caja.
Un drop pierde impacto si el bloque anterior ya ocupa todo su espacio.|Reduce una capa antes de la entrada y compara sin subir el master.
Un arreglo saturado exige seguir demasiadas ideas a la vez.|Silencia una capa y escucha si ahora entiendes mejor la frase.
La monotonía aparece cuando ya sabes exactamente qué va a ocurrir en cada repetición.|Cambia una sola respuesta al final de la frase.
Un proyecto Dancefloor puede construir expectativa revelando el gancho poco a poco.|Presenta un fragmento y reserva la versión entera para la llegada.
Un proyecto Neurofunk puede sostenerse en el diálogo entre ritmo, pausas y colores de bajo.|Marca el final de cada llamada antes de añadir la respuesta.
Un proyecto Halftime da peso a cada golpe controlando lo que ocurre entre ataques.|Escucha hasta dónde llega la cola antes del siguiente acento.
Un mapa de 128 compases permite revisar el recorrido de una canción de principio a fin.|Divide el tiempo en ocho bloques de 16 y explica qué cambia en cada uno.`);
window.vdCourse([{"title":"Composición vs. arreglo","level":"B","goal":"Distinguir una idea de su distribución en el tiempo.","why":"La composición decide el material; el arreglo decide cuándo aparece. Conserva el hook y reorganiza las capas.","listen":"Componer es crear los clips; Arreglar es decidir CUÁNDO entra y sale cada clip en Arrangement o Session.","detail":"En Arrangement View las pistas (Kick, Snare, Sub, Midbass, Lead, Pad) no cambian de notas: cambian de posición en el tiempo. En B, Pads arrancan solos en compás 1 y Bajo/Drums entran después. Evita este error clásico: Cambiar la melodía para solucionar un problema de estructura. Consejo práctico. Arregla primero usando mute y duplicación.","quiz":[["Tu canción tiene buena melodía y buen bajo, pero suena cansada porque todo entra desde el compás 1. ¿Qué necesitas cambiar?",["El arreglo: retirar y escalonar clips por secciones antes de tocar ninguna nota.","Borrar toda la melodía porque la composición está mal.","Subir el fader del Master 6 dB."],"El material musical (composición) ya funciona; solo falta organizarlo temporalmente (arreglo)."]],"pair":[{"label":"Loop con todas las capas desde el inicio.","offset":0.2979586666666655,"duration":4.387916000000004},{"label":"La misma idea se revela en etapas.","offset":0.30149966666667105,"duration":4.3879169999999945}],"steps":["Escucha A y B sin editar notas","Mueve el clip del lead dos compases","Recupera el hook al entrar el bajo"],"task":"Escucha A y B sin editar notas","challenge":"Recupera el hook al entrar el bajo","refs":[["RJAAUkVrEQ0",38,"Icicle — Loop to Drop (Zoom y estructura · 0:38)","Observa cómo Icicle juzga primero cuándo entra cada pista en el timeline antes de reescribir notas."],["tKi9Z-f6qX4",0,"deadmau5 — Strobe","Ejemplo maestro mundial: una sola progresión de acordes evoluciona casi 10 minutos por puro arreglo de entradas y salidas."]]},{"title":"Arrangement View y línea de tiempo","level":"B","goal":"Leer, mover y organizar clips.","why":"El eje horizontal representa compases; el vertical, pistas. Los locators nombran funciones, no producen audio.","listen":"Horizontal = Tiempo (compases). Vertical = Pistas simultáneas. Locators arriba = tus señales de tráfico.","detail":"Los compases avanzan de izquierda a derecha. Las pistas suenan a la vez cuando sus bloques coinciden. Pulsa Inicio y luego Mi C. En Session puedes escuchar una sección aislada. Usa Fit para ver el conjunto y + para afinar un corte. Mover cambia el momento de entrada y conserva el tono.","quiz":[["¿Para qué sirven exactamente los Locators en la regla superior de Arrangement View en Vigilio Studio?",["Marcan secciones (Intro, Drop, Break) y permiten saltar rápido sin producir sonido ni alterar notas.","Aplican compresión multibanda al subgrave automáticamente.","Transponen el tono MIDI de los clips situados debajo."],"Los Locators son marcadores visuales y de navegación temporal en la línea de tiempo."]],"pair":[{"label":"Clips concentrados al comienzo.","offset":0.3051246666666706,"duration":4.3879169999999945},{"label":"Clips distribuidos en una línea temporal.","offset":0.2972496666666721,"duration":4.3879169999999945}],"steps":["Selecciona un clip y muévelo","Duplica con Ctrl+D y divide en el cursor","Crea un locator y reproduce desde allí"],"task":"Selecciona un clip y muévelo","challenge":"Crea un locator y reproduce desde allí","refs":[["RJAAUkVrEQ0",38,"Icicle — Loop to Drop (Zoom y estructura · 0:38)","Minuto 0:38: aleja el zoom para ver todo el arreglo como un mapa antes de editar un solo golpe."],["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Minuto 1:46: observa cómo los marcadores en el DAW ordenan todo el track de un vistazo."]]},{"title":"Compases, frases y bloques","level":"B","goal":"Reconocer límites de 4, 8 y 16 compases.","why":"Cuatro pulsos por compás; agrupa frases para que el oyente anticipe cambios. Los bloques son guías, no obligaciones.","listen":"Cuenta en grupos de 4 y 8 compases (múltiplos de 4): el oyente espera cada giro grande justo al terminar un bloque.","detail":"Las líneas verticales más claras marcan bloques de 4 y 8 compases. En A los cambios caen en compases aleatorios (descuadre); en B caen clavados en la frontera del compás 5. Evita este error clásico: Contar segundos en lugar de compases mientras cambias BPM. Consejo práctico. Marca 1, 5, 9 y 17 antes de editar.","quiz":[["Si aceleras o bajas el tempo en BPM en Vigilio Studio, ¿qué referencia debes seguir para ubicar el inicio del Drop?",["Contar compases y bloques (ej. 8 o 16 compases), no segundos en el reloj.","Esperar a que el clip de batería se corte a la mitad del pulso.","Usar exactamente 15.0 segundos fijos sin importar el BPM."],"Al cambiar BPM cambian los segundos por compás, pero los múltiplos musicales de 4/8/16 compases mantienen el fraseo."]],"pair":[{"label":"Cambios irregulares en un loop.","offset":0.2879586666666675,"duration":4.387915999999997},{"label":"Cambios al final de bloques de cuatro.","offset":0.2938746666666666,"duration":4.387917000000002}],"steps":["Activa el metrónomo","Cuenta cuatro compases","Mueve una entrada al límite del bloque"],"task":"Activa el metrónomo","challenge":"Mueve una entrada al límite del bloque","refs":[["RJAAUkVrEQ0",81,"Icicle — Loop to Drop (Bloques de 16 · 1:21)","Minuto 1:21: mira cómo asigna un rol claro a cada bloque de 16 compases."],["iRA82xLsb_w",0,"Eric Prydz — Opus","Clásico electrónico de precisión matemática en frases de 4/8 compases mientras sube gradualmente."]]},{"title":"Anatomía de una canción DnB","level":"B","goal":"Reconocer la función de las secciones.","why":"Intro presenta, build prepara, drop entrega, break descansa y outro despide. Las duraciones pueden variar.","listen":"Asigna un verbo a cada bloque: Intro presenta · Build prepara · Drop entrega · Break descansa · Outro despide.","detail":"El timeline completo de 16/64 compases muestra los locators Intro → Drop 1 → Break → Drop 2 → Outro, alternando bloques densos de bajos/drums con respiros limpios. Evita este error clásico: Confundir una plantilla con una regla universal. Consejo práctico. Asigna un verbo a cada sección: presentar, preparar, entregar, descansar.","quiz":[["¿Qué papel cumple el Breakdown entre el primer Drop y el segundo Drop?",["Descansar retirando peso rítmico y preparar energía fresca mientras conserva la identidad melódica o de textura.","Introducir una canción totalmente distinta sin relación con el tema.","Subir todos los faders +3 dB para que el segundo drop suene igual."],"Sin contraste ni descanso en el Breakdown, el segundo Drop pierde sorpresa y pegada."]],"pair":[{"label":"Material de drop continuo.","offset":0.30758366666666526,"duration":5.767249999999997},{"label":"Mini canción con secciones diferenciadas.","offset":0.2947916666666678,"duration":5.767249999999997}],"steps":["Localiza intro y drop","Solo escucha el breakdown","Dibuja tu propia secuencia de marcadores"],"task":"Localiza intro y drop","challenge":"Dibuja tu propia secuencia de marcadores","refs":[["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Recorrido por las secciones reales de 'All Systems' viendo el peso de cada bloque."],["tEPB7uzKuh4",0,"Pendulum — Watercolour","Estructura himno DnB perfecta: intro épica, build ascendente, drop explosivo y breakdown vocal inolvidable."]]},{"title":"Intro","level":"B","goal":"Presentar identidad sin gastar todo el impacto.","why":"Reserva el sub y el hook completo; usa una pista reconocible y pistas de ritmo.","listen":"Una gran Intro insinúa sin regalarlo todo: guarda el Sub y el Drop completo para el compás de llegada.","detail":"En los primeros 4–8 compases (Intro), las filas de Kick, Snare, Sub y Midbass permanecen vacías (huecos oscuros) reservando el impacto mientras Pad y un fragmento del Lead anticipan la historia. Evita este error clásico: Una intro que ya tiene toda la energía del drop. Consejo práctico. Presenta un fragmento del protagonista, no todo.","quiz":[["¿Por qué conviene dejar el Subgrave apagado o fuera durante casi toda la Intro antes del Drop?",["Para reservar la máxima presión física grave y hacer que su entrada en el Drop se sienta gigante.","Porque en Drum and Bass las intros nunca llevan ni hats ni pads.","Para ahorrar memoria RAM en Vigilio Studio."],"Si el oyente ya escuchó todo el subgrave durante 32 compases de Intro, el Drop no aporta peso nuevo."]],"pair":[{"label":"Intro con todo el drop.","offset":0.28658366666666446,"duration":4.387916000000004},{"label":"Pad y lead parcial antes de incorporar drums.","offset":0.2929166666666695,"duration":4.387917000000002}],"steps":["Quita el sub de los primeros compases","Deja un fragmento de hook","Añade hats al final de la intro"],"task":"Quita el sub de los primeros compases","challenge":"Añade hats al final de la intro","refs":[["bsV9euj98ZU",0,"Sub Focus — Solar System","Intro limpia y cinemática guardando la explosión total de sub y batería hasta el golpe del Drop."],["nfFnU0FUGno",0,"Pendulum — Hold Your Colour","Intro progresiva icónica que presenta atmósfera y motivo antes de soltar el peso rítmico."]]},{"title":"Buildup","level":"B","goal":"Preparar una llegada mediante acumulación.","why":"El build puede crecer por densidad, filtro y subdivisión. No necesita una subida de volumen extremo.","listen":"Buildup clásico sin subir volumen master: acelera ritmo (rolls) + abre filtro + corta graves justo antes de caer.","detail":"Antes del locator Drop (compases 3–4), ves tres señales visuales juntas: Roll de Snare creciente abajo, clip amarillo Riser en la pista FX, y una línea de automatización Cutoff abriéndose arriba. Evita este error clásico: Dejar el riser sonando sobre todo el drop. Consejo práctico. Retira el sub justo antes de la llegada y evalúa el contraste.","quiz":[["¿Qué error clásico arruina el impacto de llegada tras un Buildup muy intenso?",["Dejar el subgrave y el Riser sonando encima del drop en lugar de cortarlos justo antes de la caída.","Acelerar el snare roll de corcheas a semicorcheas.","Abrir una rampa de cutoff en el lead antes del compás de llegada."],"El contraste al caer exige retirar lo agudo ascendente y devolver el peso limpio justo en el compás 1 del drop."]],"pair":[{"label":"Groove constante antes del drop.","offset":0.3022496666666675,"duration":4.387917000000002},{"label":"Roll creciente y apertura del filtro.","offset":0.28987466666666883,"duration":4.387917000000002}],"steps":["Añade un roll al final","Dibuja una rampa de cutoff","Detén la subida en el drop"],"task":"Añade un roll al final","challenge":"Detén la subida en el drop","refs":[["Yi21xXVUGL0",271,"Molecular — Snare Roll & Corcheas/Semicorcheas (4:31)","Minuto 4:31 viendo cómo pasar un roll de corcheas a semicorcheas construye expectativa exacta."],["y6120QOlsfU",0,"Darude — Sandstorm","Buildup icónico por acumulación rítmica y tensión pura antes de volver al gancho principal."]]},{"title":"Drop","level":"B","goal":"Hacer que el protagonista entre con claridad.","why":"El drop es una respuesta a lo que se preparó. Un hook y una base coherente pueden bastar.","listen":"En el primer compás del Drop no puede haber dudas: el oyente debe oír al instante el peso y quién manda (hook).","detail":"En el compás de llegada (Drop), alineas en la misma línea vertical el primer Kick, el Sub grave, el Midbass y el Lead protagonista: en B todo despeja el paso hasta ese downbeat exacto. Evita este error clásico: Sumar pistas sin crear contraste. Consejo práctico. Haz que el primer compás diga claramente cuál es el hook.","quiz":[["¿Qué define que un Drop 'caiga' con enorme claridad frente a lo anterior?",["El contraste respecto a la preparación previa y el arranque simultáneo de base grave y hook protagonista.","Tener 15 capas de risers sonando al mismo tiempo todo el bloque.","Subir el volumen maestro +8 dB en el compás 5."],"Un Drop funciona por contraste con el previo y nitidez del protagonista, no por apilar ruido infinito."]],"pair":[{"label":"El bajo y lead ya sonaban antes.","offset":0.3081246666666707,"duration":4.387917000000002},{"label":"Bajo y hook se revelan en el drop.","offset":0.29245866666666764,"duration":4.387916000000004}],"steps":["Reserva el midbass para el drop","Alinea kick y entrada del hook","Prueba una pausa antes"],"task":"Reserva el midbass para el drop","challenge":"Prueba una pausa antes","refs":[["i2lju2x2g_Y",4499,"EDMProd — Sub Focus/Metrik Drop Arrangement (1:14:59)","Minuto 1:14:59: desglose directo del momento en que arranca el Drop en bloque estilo Dancefloor."],["8GEObTEFEeo",0,"Chase & Status — Baddadan (ft. IRAH, Flowdan)","Golpe frontal indiscutible en el compás 1 del drop: limpieza total para kick, sub y gancho vocal."]]},{"title":"Breakdown","level":"B","goal":"Recuperar espacio y preparar el siguiente bloque.","why":"Reduce la base rítmica o el bajo y deja un elemento que conecte con el resto del track.","listen":"Un buen Breakdown descansa los graves sin volverse una canción ajena: guarda siempre un hilo del tema.","detail":"En los compases centrales (Breakdown), Kick, Snare y Bajos desaparecen en el Timeline dejando espacio limpio al Pad morado y ecos de Lead para recargar tensión. Evita este error clásico: Borrar toda la identidad del track en el break. Consejo práctico. Reutiliza el hook con menos capas.","quiz":[["¿Cómo evitas que tu Breakdown parezca una canción completamente ajena al resto del track?",["Conservando un fragmento del motivo melódico o una textura del propio drop con menos pistas alrededor.","Borrando todas las pistas y poniendo un piano aleatorio en otra tonalidad.","Dejando toda la batería y el sub igual de fuertes que en el drop."],"Mantener un elemento firma (pad del acorde, eco del lead) conecta emocionalmente las dos mitades."]],"pair":[{"label":"No hay descanso.","offset":0.2972916666666655,"duration":5.767250000000001},{"label":"Se retiran drums y bass, permanece pad y motivo.","offset":0.28912466666666525,"duration":5.767250000000004}],"steps":["Quita drums del centro","Conserva un pad","Devuelve hats antes del siguiente bloque"],"task":"Quita drums del centro","challenge":"Devuelve hats antes del siguiente bloque","refs":[["8BgoqACLHcw",426,"DC Breaks — Sunshine (Pad del Breakdown · 7:06)","Minuto 7:06: cómo reservar o transformar un pad del tema para que brille en el breakdown."],["I9QGpHScGug",0,"Wilkinson — Afterglow","Breakdown emocionante de himno Dancefloor que respira antes de lanzar la segunda subida."]]},{"title":"Segundo drop y outro","level":"B","goal":"Dar continuidad y cerrar.","why":"El segundo drop puede recuperar el primero con una modificación; el outro elimina elementos progresivamente.","listen":"Drop 2 = conserva la identidad + cambia una variable clave (ritmo, respuesta o registro). Outro = apaga capas paso a paso.","detail":"Comparando Drop 1 vs Drop 2 (compases 9–12), notas que B preserva la firma del Drop 1 pero varía notas del Midbass o entra al estilo Halftime antes de ir vaciando capas en el Outro. Evita este error clásico: Crear un segundo drop sin relación con el primero. Consejo práctico. Conserva una firma y cambia una variable.","quiz":[["¿Cuál es la fórmula Senior más segura para que el Segundo Drop emocione tanto o más que el primero?",["Mantener el hilo reconocible del Drop 1 e introducir una variación clara de respuesta o groove.","Escribir una canción completamente distinta sin conexión en el minuto 2:30.","Copiar y pegar exactamente idéntico todo sin tocar ni un golpe ni un hat."],"Familiaridad + sorpresa: el oyente reconoce tu track mientras disfruta una vuelta inesperada."]],"pair":[{"label":"Segundo drop igual y final abrupto.","offset":0.28695866666666625,"duration":4.387916000000001},{"label":"Segundo drop con respuesta nueva y salida gradual.","offset":0.30124966666666275,"duration":4.387917000000002}],"steps":["Duplica el primer drop","Cambia la respuesta del bajo","Retira capas durante el outro"],"task":"Duplica el primer drop","challenge":"Retira capas durante el outro","refs":[["8BgoqACLHcw",186,"DC Breaks — Sunshine (Estructura segundo bloque · 3:06)","Minuto 3:06: decisión exacta al volver al segundo drop y cómo sostener su energía."],["LQ1RNv8YYtU",0,"Sub Focus — Rock It","Evolución constante y giros en el segundo bloque manteniendo el ADN inconfundible del riff."]]},{"title":"Entradas y salidas","level":"B","goal":"Controlar el foco mediante aparición y retirada.","why":"No todas las capas deben ocupar el mismo tiempo. La ausencia permite que una entrada se perciba.","listen":"Si una entrada suena débil, antes de añadir otra pista prueba ¡QUITAR una pista durante 4 compases primero!","detail":"En Session View (escenas verticales) ves las filas encenderse y apagarse bloque a bloque; en Arrangement, en lugar de dejar todos los clips de izquierda a derecha, ves huecos estratégicos escalonados. Evita este error clásico: Agregar sin retirar nada. Consejo práctico. Si no sabes qué agregar, prueba quitar.","quiz":[["Quieres destacar el regreso del Lead en el último bloque de 4 compases sin subirle el volumen. ¿Qué haces en Arrangement?",["Retiras el clip del Lead en el bloque anterior para que su regreso vuelva a captar toda la atención.","Subes los hi-hats +6 dB.","Duplicas la pista de Lead tres veces encima con la misma melodía."],"El oído responde a los cambios: la ausencia breve hace que la reaparición suene fresca y protagonista."]],"pair":[{"label":"Todas las capas activas.","offset":0.3069586666666658,"duration":4.387916000000001},{"label":"Entradas escalonadas y retirada del lead.","offset":0.2969586666666607,"duration":4.387916000000004}],"steps":["Mueve hats al segundo bloque","Retira lead en un bloque","Recupera lead al final"],"task":"Mueve hats al segundo bloque","challenge":"Recupera lead al final","refs":[["RJAAUkVrEQ0",190,"Icicle — Loop to Drop (Reserva de capas · 3:10)","Minuto 3:10: observa cómo guarda capas para lanzarlas después en vez de quemarlo todo al comienzo."],["4NRXx6U8ABQ",0,"The Weeknd — Blinding Lights","Arreglo pop impecable por entradas y salidas limpias de sinte, bajo y palmas verso a estribillo."]]},{"title":"Densidad y espacio","level":"B","goal":"Distinguir cantidad de actividad de volumen.","why":"Densidad es cuántas capas y ataques compiten en un intervalo. Más pistas no equivale a más energía.","listen":"Densidad ≠ Volumen. Menos capas al mismo tiempo permiten que cada golpe suene mucho más grande.","detail":"Fíjate en cuántas filas tienen clips simultáneos en cada compás: A llena las 7 pistas todo el rato (pared densa); B apaga Midbass o Pad por bloques, disparando la claridad abajo en la curva de actividad. Evita este error clásico: Confundir densidad con dB. Consejo práctico. Mantén el volumen y escucha el espacio.","quiz":[["Tu Drop suena confuso y pequeño aunque todos los faders están altos. Según el criterio de densidad y espacio, ¿cuál es el primer paso?",["Mutear capas rivales por turnos al mismo volumen para detectar qué elemento está tapando al protagonista.","Poner un limitador más agresivo en la salida Master.","Añadir otra capa de pad y un segundo bajo grueso."],"Limpiar densidad competitiva descubre espacio natural y devuelve pegada al instante."]],"pair":[{"label":"Muchas capas durante toda la frase.","offset":0.28887466666666406,"duration":4.387917000000002},{"label":"Se alternan capas para despejar el hook.","offset":0.2885836666666669,"duration":4.387915999999997}],"steps":["Solo el hook y base","Devuelve una capa cada vez","Compara sin subir el master"],"task":"Solo el hook y base","challenge":"Compara sin subir el master","refs":[["8BgoqACLHcw",383,"DC Breaks — Sunshine (Limpiar capas vs Lead · 6:23)","Minuto 6:23: escucha el antes y después al silenciar capas redundantes para liberar al Lead."],["DyDfgMOUjCI",0,"Billie Eilish — bad guy","Lección mundial de minimalismo: con 3 o 4 elementos espaciados golpea más duro que producciones de 80 pistas."]]},{"title":"Del loop al primer arreglo","level":"B","goal":"Terminar un boceto lineal.","why":"Parte de un loop útil, ubica el drop y construye intro, transición y salida reutilizando material.","listen":"Loop atrapado → ¡Multiplícalo x4, pon Locators y empieza a BORRAR clips de la Intro y el Break!","detail":"El gran salto: pasas de tener clips amontonados en 8 compases a extender 16 compases completos con Locators Intro → Drop 1 → Break → Drop 2 → Outro restando clips por sección. Evita este error clásico: Pulir el loop eternamente. Consejo práctico. Primero estructura; después detalles.","quiz":[["¿Cuál es la técnica más rápida en Vigilio Studio para convertir un buen loop de 8 compases en un arreglo completo sin bloquearte?",["Duplicar el loop a 16–32 compases, poner locators y empezar a restar capas por sección antes de mezclar.","Ecualizar milimétricamente el hi-hat durante dos horas dentro del loop.","Inventar cuatro melodías totalmente nuevas desde cero antes de ordenar nada."],"Construir el esqueleto completo restando primero te da visión global en minutos."]],"pair":[{"label":"Loop de ocho compases repetido.","offset":0.3024996666666687,"duration":4.3879169999999945},{"label":"Boceto de 16 compases con cambios de función.","offset":0.3088336666666641,"duration":4.387915999999997}],"steps":["Duplica tu loop","Dibuja locators","Elimina capas por sección y exporta MIDI"],"task":"Duplica tu loop","challenge":"Elimina capas por sección y exporta MIDI","refs":[["37MQzEN-jAI",0,"DNB Academy — Deja de sobrecomplicar tu Arreglo","Consejo directo de DNB Academy para salir del loop rápido y cerrar arreglos reales."],["RJAAUkVrEQ0",38,"Icicle — Loop to Drop (Zoom y estructura · 0:38)","Del loop de estudio al esqueleto completo moviendo bloques en el Timeline."]]},{"title":"Curva de energía","level":"I","goal":"Diseñar un recorrido con subidas y descansos.","why":"La energía es una percepción de densidad, ritmo, brillo y peso, no una medida de RMS.","listen":"La curva de energía nace de quitar y sumar capas, graves y ritmo — ¡nunca empujando el fader del Master!","detail":"Mira el gráfico inferior de Energía: A es una línea recta horizontal (misma energía de principio a fin). B dibuja valles y picos (Subida → Drop → Descanso → Subida → Clímax), automatizando densidad sin tocar el Master. Evita este error clásico: Igualar energía con volumen del master. Consejo práctico. Dibuja el arco antes de añadir efectos.","quiz":[["Si dibujas tu curva objetivo de energía y ves una montaña plana de compás 1 a 16, ¿cómo creas un valle real en el Break?",["Retirando batería y subgrave/midbass de esos compases y dejando un motivo suave sin bajar el fader Master.","Poniendo más distorsión en el bajo.","Bajando el volumen maestro 4 dB y dejando todas las pistas encendidas."],"La energía percibida depende de peso, ritmo y densidad espectral, no de subir o bajar el volumen maestro."]],"pair":[{"label":"Energía casi constante.","offset":0.29220866666666645,"duration":4.387915999999997},{"label":"Energía variable por sección.","offset":0.2972086666666619,"duration":4.387916000000004}],"steps":["Observa la curva de actividad","Reduce dos capas en el break","Compara el regreso del drop"],"task":"Observa la curva de actividad","challenge":"Compara el regreso del drop","refs":[["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Analiza el arco completo del track y dónde descansan los oídos antes de la segunda subida."],["iRA82xLsb_w",0,"Eric Prydz — Opus","Arco energético ascendente único construido desde mínima tensión hasta la máxima explosión."]]},{"title":"Tensión y liberación","level":"I","goal":"Crear expectativa y resolverla.","why":"Acumula cambios antes de una llegada y suelta esa tensión con el regreso del groove.","listen":"Cuanto más claras acumules 2 o 3 señales de tensión antes de la frontera, más grande sonará la liberación del compás 1.","detail":"En el compás previo al cambio (compás 4), coinciden rampa ascendente en Cutoff del Lead, redoble acelerado en Snare y subida en pista FX Riser, soltándose todo al entrar el Drop en el compás 5. Evita este error clásico: Tensión permanente sin descanso. Consejo práctico. No necesitas un riser nuevo: transforma un sonido del drop.","quiz":[["¿Qué combinación produce liberación más limpia e impactante al cruzar al compás del Drop?",["Acumular roll/filtro/riser hasta justo antes del downbeat y soltar esas subidas al devolver el subgrave pleno.","No anunciar ningún cambio en absoluto durante todo el track.","Dejar la tensión plana todo el compás 5 con el riser todavía subiendo."],"Soltar la acumulación agudizada justo en el instante en que regresa el grave genera alivio y pegada inmediata."]],"pair":[{"label":"Sin preparación.","offset":0.2903746666666712,"duration":4.3879169999999945},{"label":"Filtro, roll y llegada clara.","offset":0.29149966666666594,"duration":4.3879169999999945}],"steps":["Automatiza filtro del lead","Añade roll en el último compás","Retira roll al aterrizar"],"task":"Automatiza filtro del lead","challenge":"Retira roll al aterrizar","refs":[["Yi21xXVUGL0",398,"Molecular — Resampling para Transición (6:38)","Minuto 6:38: cómo reciclar tu propio bajo en señal de tensión previa al golpe."],["p_HnxvdeK0U",0,"Pendulum — Slam","Tensión cinematográfica inconfundible soltándose de golpe en el riff más duro de Pendulum."]]},{"title":"Contraste entre secciones","level":"I","goal":"Diferenciar bloques sin perder identidad.","why":"Cambia una dimensión principal: densidad, groove, registro o instrumentación. Conserva un elemento común.","listen":"Cambia UNA gran dimensión entre secciones (ritmo, densidad o registro) y mantén UN ancla común reconocible.","detail":"El bloque B del compás 5–8 mantiene el mismo acorde base que 1–4, pero cambia drásticamente una dimensión (ej. menos densidad o cambio de batería DnB a ritmo Halftime en la mitad derecha). Evita este error clásico: Cambiarlo todo y perder identidad. Consejo práctico. Mantén un ancla reconocible entre bloques.","quiz":[["¿Cómo logras alto contraste entre dos secciones sin que el oyente sienta que cambió de canción?",["Cambiando ritmo o densidad (ej. Halftime o retirar capas) mientras conservas el motivo o base tonal común.","Haciendo dos bloques exactamente idénticos.","Cambiando el BPM de 174 a 95 y la tonalidad a la vez."],"Conservar un ancla reconocible te permite radicalizar la batería o densidad manteniendo la unidad del track."]],"pair":[{"label":"Dos bloques idénticos.","offset":0.28870866666667105,"duration":5.767249999999997},{"label":"Segundo bloque con menos capas y ritmo diferente.","offset":0.2970416666666643,"duration":5.767250000000004}],"steps":["Duplica una frase","Quita midbass en la copia","Prueba el ritmo halftime sin cambiar BPM"],"task":"Duplica una frase","challenge":"Prueba el ritmo halftime sin cambiar BPM","refs":[["8BgoqACLHcw",186,"DC Breaks — Sunshine (Estructura segundo bloque · 3:06)","Observa cómo equilibran contraste fresco con continuidad inmediata en el arreglo."],["mdJYhv-Te_s",0,"Bunting — Halftime Arrangement & Espacio","Cómo pasar de un pulso fluido al espacio denso del Halftime sin cambiar de tempo."]]},{"title":"Jerarquía instrumental","level":"I","goal":"Elegir quién protagoniza cada momento.","why":"El hook puede ser bajo, voz o lead. El resto apoya; alternar foco libera espacio.","listen":"Solo puede mandar UN protagonista por instante. Hazte la pregunta: ¿qué debería estar tarareando ahora quien escucha?","detail":"En los compases 1–4 A superpone Midbass + Lead chocando todo el tiempo. En B, la pista Midbass manda primero (1–4) y el Lead toma el relevo después (5–8) dejando limpio el espectro central. Evita este error clásico: Todos los elementos buscan protagonismo. Consejo práctico. Una pregunta: ¿qué debería tararear el oyente?","quiz":[["Tu Lead y tu Midbass ocupan las mismas frecuencias medias y tocan al mismo tiempo en todo el drop. ¿Qué arregla el problema de raíz?",["Establecer jerarquía alternando sus clips en bloques o por pregunta-respuesta para que nunca compitan a la vez.","Duplicar la pista de pads en medio.","Subir el volumen de ambos +4 dB para ver cuál gana."],"Alternar el protagonismo en el Arrangement libera las frecuencias medias sin tener que destrozar ninguno con EQ extrema."]],"pair":[{"label":"Lead y midbass compiten continuamente.","offset":0.2877916666666628,"duration":4.387917000000002},{"label":"Se turnan como protagonistas.","offset":0.29495866666666537,"duration":4.387915999999997}],"steps":["Solo lead","Solo midbass","Alterna los clips para que dialoguen"],"task":"Solo lead","challenge":"Alterna los clips para que dialoguen","refs":[["RJAAUkVrEQ0",645,"Icicle — Loop to Drop (Call & Response · 10:45)","Minuto 10:45: cada voz de bajo y lead tiene su hueco sin atropellarse."],["ogMNV33AhCY",0,"Pendulum — Witchcraft","La voz/lead siempre manda claramente arriba mientras el bajo entra y apoya en los huecos exactos."]]},{"title":"Automatizaciones de arreglo","level":"I","goal":"Cambiar parámetros a lo largo del tiempo.","why":"La automatización mueve valores aunque no toques el control. Una rampa de cutoff o gain hace evolucionar un clip.","listen":"Antes de editar notas o agregar otra pista, abre la automatización (A en Vigilio Studio) y dibuja una curva de Cutoff o Gain.","detail":"En Build mueve los cuatro puntos del filtro de izquierda a derecha. Prueba una apertura gradual y otra que concentre el cambio al final. El brillo cambia sin mover las notas. Prueba un parámetro por vez.","quiz":[["¿En qué se diferencia automatizar Cutoff en un clip respecto a editar notas en el Piano Roll?",["La automatización hace evolucionar brillo o volumen en el tiempo conservando idénticas las notas MIDI.","Automatizar borra los locators del Arrangement.","Cambia automáticamente la escala de Fa menor a Do mayor."],"La automatización de pistas transforma el color y movimiento temporal sin alterar la composición de notas."]],"pair":[{"label":"Cutoff fijo.","offset":0.2983336666666637,"duration":4.387916000000004},{"label":"Rampa de cutoff en el lead.","offset":0.2877916666666699,"duration":4.3879169999999945}],"steps":["Selecciona lead y abre Automation","Dibuja una rampa de cutoff","Escucha y cambia sus puntos"],"task":"Selecciona lead y abre Automation","challenge":"Escucha y cambia sus puntos","refs":[["RJAAUkVrEQ0",38,"Icicle — Loop to Drop (Zoom y estructura · 0:38)","Escucha el filtro abriendo y cerrando sobre un mismo patrón repetitivo para darle dirección."],["K0HSD_i2DvA",0,"Daft Punk — Around The World","Clásico monumental cuyo hipnotismo nace de automatizar filtros y capas repetitivas minuto tras minuto."]]},{"title":"Transiciones y continuidad","level":"I","goal":"Conectar dos secciones sin cortes arbitrarios.","why":"Un elemento compartido, un fill o una cola puede anunciar el próximo bloque. A veces un corte es precisamente lo correcto.","listen":"Para unir secciones suavemente deja un elemento puente (pad/eco) o anuncia el cambio justo antes de la frontera.","detail":"Justo en el cruce del compás 4→5 ves el clip de Pad sirviendo de puente entre ambos bloques + un corto Riser entrando al compás 5 sin cortar seco entre mundos aislados. Evita este error clásico: Usar FX para ocultar una mala estructura. Consejo práctico. Prueba la transición seca antes de adornarla.","quiz":[["¿Cuál es la mejor prueba para saber si una transición depende demasiado de explosiones o risers artificiales?",["Silenciar temporalmente la pista FX y comprobar si el cruce entre bloques sigue teniendo sentido musical.","Quitar toda la batería durante los 8 compases siguientes.","Subir el Riser +6 dB sobre el drop."],"Si el cambio funciona limpio en seco sin FX, añadir un toque sutil de transición lo llevará al nivel pro."]],"pair":[{"label":"Cambio abrupto sin señal.","offset":0.299374666666668,"duration":5.767250000000001},{"label":"FX antes de la frontera y pad común.","offset":0.3036666666666711,"duration":5.767249999999997}],"steps":["Coloca un riser antes del cambio","Mantén pad entre bloques","Acorta el FX si tapa el golpe"],"task":"Coloca un riser antes del cambio","challenge":"Acorta el FX si tapa el golpe","refs":[["Yi21xXVUGL0",124,"Molecular — Build-up & Echo Transition (2:04)","Minuto 2:04: automatizar un eco breve al borde de sección para anunciar limpiamente lo siguiente."],["cG7cRDcPY3k",0,"Netsky — Memory Lane","Transiciones líquidas impecables donde colas de piano y pad cosen la entrada del ritmo sin saltos."]]},{"title":"Fills y variaciones de batería","level":"I","goal":"Marcar límites sin destruir el groove.","why":"Un fill es una variación corta que anuncia un cierre o una nueva frase.","listen":"Reserva los fills de batería únicamente para el último pulso o último compás de un bloque de 4 u 8.","detail":"Al final de cada cuarto compás (compás 4 y 8), la pista Snare reemplaza el patrón regular de 4 y 12 por cuatro ataques crecientes finales (fill), avisando el cierre de frase. Evita este error clásico: Hacer un fill en cada pulso. Consejo práctico. Reserva un gesto de batería para el límite de frase.","quiz":[["¿Qué ocurre si metes fills complejos de caja y tom al final de TODOS y cada uno de los compases?",["El oyente pierde el pulso continuo (groove) y el cierre real de cada bloque de 4/8 pierde significado.","El subgrave deja de sonar afinado.","Aumenta automáticamente el BPM a 180."],"Los fills funcionan como signos de puntuación al final de una frase, no en cada palabra."]],"pair":[{"label":"Batería idéntica en cada compás.","offset":0.2880836666666645,"duration":5.767250000000004},{"label":"Fill al final de cada cuatro compases.","offset":0.30687466666667185,"duration":5.767249999999997}],"steps":["Edita las notas del snare","Añade dos ataques antes del cambio","Compara con el groove original"],"task":"Edita las notas del snare","challenge":"Compara con el groove original","refs":[["RJAAUkVrEQ0",151,"Icicle — Loop to Drop (Recorte final · 2:31)","Minuto 2:31: recorte breve de audio en batería justo al final de bloque marcando giro de frase."],["ya8vgAMplL8",24,"D. Kay & Epsilon — Platinum","Fills clásicos de caja y breaks marcando cada vuelta de 8 compases sobre el bajo sólido."]]},{"title":"Risers, impacts y downlifters","level":"I","goal":"Usar señales de dirección y llegada.","why":"Riser anuncia, impact marca, downlifter libera. No son necesarios en cada transición.","listen":"Riser anuncia (termina justo antes del golpe), Impact marca el downbeat exacto, Downlifter relaja la cola.","detail":"Mira la pista inferior FX / Transición: Riser ocupa justo los compases previos hasta el borde del compás 5; Impact cae clavado en el inicio del 5 y Downlifter respira los dos siguientes mientras entran drums. Evita este error clásico: Un riser que termina tarde. Consejo práctico. Alinea el final del riser con el inicio del drop.","quiz":[["¿Dónde debes alinear el punto de máxima intensidad (final) de un Riser en el Arrangement?",["Justo en el límite del compás donde arranca el Drop, sin derramarse encima del primer golpe fuerte.","A mitad del Breakdown lejos de cualquier cambio.","Un compás después de haber comenzado el Drop."],"Si el Riser sigue sonando pasado el golpe de caída, emborrona el ataque del primer kick y del bajo."]],"pair":[{"label":"Sin señales FX.","offset":0.2961666666666637,"duration":5.767250000000004},{"label":"Riser antes y golpe al llegar.","offset":0.29149966666666594,"duration":5.767249999999997}],"steps":["Mueve el riser para terminar en el límite","Coloca impact en el inicio","Reduce el nivel del FX"],"task":"Mueve el riser para terminar en el límite","challenge":"Reduce el nivel del FX","refs":[["Yi21xXVUGL0",398,"Molecular — Resampling para Transición (6:38)","Minuto 6:38: cómo crear FX propios con material del propio tema alineados al grid exacto."],["gCYcHz2k5x0",0,"Martin Garrix — Animals","Uso famosísimo de Riser ascendente → impacto limpio marcando con regla milimétrica la caída."]]},{"title":"Pre-drop y silencio estratégico","level":"I","goal":"Crear impacto mediante ausencia.","why":"Quitar un ataque o una fracción de compás genera espacio perceptivo. No confundas pausa con error de edición.","listen":"No tengas miedo de un hueco de 1/2 compás antes de caer: el silencio es el amplificador gratis más potente del estudio.","detail":"Compara el compás 4 en A vs B: en B borras los últimos 2 pulsos (o el compás 4 completo en C) justo antes del locator Drop en compás 5 — ese hueco visual vacío dispara brutalmente el golpe siguiente. Evita este error clásico: Silencio demasiado largo para el flujo buscado. Consejo práctico. Empieza con medio compás y ajusta por oído.","quiz":[["¿Por qué dejar 2 pulsos (medio compás) en silencio justo antes de entrar el Drop aumenta tanto su pegada sin subir dB?",["Porque el oído contrasta el silencio absoluto frente al regreso simultáneo del kick, sub y hook.","Porque Vigilio Studio aumenta automáticamente +6 dB después de un hueco vacío.","Porque así se alarga el tempo 10 BPM."],"La percepción humana juzga el impacto por contraste relativo inmediato: de cero sonido a impacto pleno."]],"pair":[{"label":"Entrada sin hueco.","offset":0.28937466666666645,"duration":5.767249999999997},{"label":"Medio compás sin base antes del drop.","offset":0.2995836666666626,"duration":5.767250000000004}],"steps":["Divide clips en la frontera","Quita el último medio compás de base","Compara con un compás vacío"],"task":"Divide clips en la frontera","challenge":"Compara con un compás vacío","refs":[["Yi21xXVUGL0",723,"Molecular — Silencio pre-drop (12:03)","Minuto 12:03: ese breve hueco estratégico antes del regreso de la batería que multiplica el golpe."],["8GEObTEFEeo",0,"Chase & Status — Baddadan (ft. IRAH, Flowdan)","Micro-cortes antes de caer que hacen explotar cada entrada de graves y voz en la pista de baile."]]},{"title":"Microvariaciones cada 4, 8 y 16","level":"I","goal":"Mantener interés sin perder el patrón.","why":"Cambia detalles pequeños en límites de frase: respuesta, ataque, percusión o una nota final.","listen":"Mantén 90 % idéntico para crear memoria; cambia solo ese 10 % al final del compás 4 u 8 para que no aburra.","detail":"Los clips 1–3 son casi idénticos, pero en el 4º y 8º compás un pequeño gesto en el Midbass (+7 semitonos en la última nota) y un doble fill de Snare refrescan el ciclo entero. Evita este error clásico: Reescribir el hook en cada repetición. Consejo práctico. Modifica una cosa y conserva el resto.","quiz":[["Tu bucle de 4 compases es muy pegadizo, pero tras 16 compases empieza a cansar. ¿Qué conviene modificar?",["Introducir una variación breve (fill o nota final distinta) en el 4.º/8.º compás conservando intacto el inicio.","Reescribir una melodía distinta en todos los compases.","Poner todos los instrumentos en silencio."],"Variar únicamente el cierre de frase mantiene enganchado al oyente mientras recuerda tu motivo principal."]],"pair":[{"label":"Repetición idéntica.","offset":0.28937466666666645,"duration":5.767249999999997},{"label":"Variaciones breves cada cuatro compases.","offset":0.2939586666666606,"duration":5.767250000000004}],"steps":["Duplica un clip","Edita solo la última nota","Añade un fill al final de ocho"],"task":"Duplica un clip","challenge":"Añade un fill al final de ocho","refs":[["RJAAUkVrEQ0",151,"Icicle — Loop to Drop (Recorte final · 2:31)","Pequeños cortes finales manteniendo sólido todo el cuerpo del groove DnB."],["FYH8DsU2WCk",0,"New Order — Blue Monday","Patrón hipnótico famoso que evoluciona por pequeñas variaciones exactas al cierre de cada vuelta."]]},{"title":"Call and response entre capas","level":"I","goal":"Organizar pregunta y respuesta.","why":"Dos elementos se complementan alternando ataques, registros o frases.","listen":"Dibuja primero el HUECO en el bajo (primera o segunda mitad) y pon ahí la respuesta del Lead: conversación limpia.","detail":"Mira Midbass (fila 5) frente a Lead (fila 6) en los clips B: Midbass solo tiene notas en los pasos 1–8 de cada compás y Lead contesta en 9–16! ¡Sus bloques visuales dejan de chocarse! Evita este error clásico: Dos capas tocando siempre juntas. Consejo práctico. Dibuja el hueco antes de escribir la respuesta.","quiz":[["¿Qué ocurre en la mezcla y claridad del Drop cuando Midbass habla en la primera mitad del compás y Lead responde en la segunda?",["Ganas mucha más claridad y pegada percibida porque cada instrumento ocupa su turno sin enmascarar al otro.","Se reduce la velocidad del proyecto a la mitad.","Desaparece por completo el subgrave de la mezcla."],"El diálogo pregunta-respuesta despeja el rango medio permitiendo escuchar con nitidez ambas texturas."]],"pair":[{"label":"Dos frases simultáneas.","offset":0.2972086666666619,"duration":4.387916000000004},{"label":"Bajo y lead se alternan por medio compás.","offset":0.28937466666666645,"duration":4.387917000000002}],"steps":["Recorta el bajo en la segunda mitad","Coloca lead en el hueco","Intercambia la respuesta de orden"],"task":"Recorta el bajo en la segunda mitad","challenge":"Intercambia la respuesta de orden","refs":[["RJAAUkVrEQ0",645,"Icicle — Loop to Drop (Call & Response · 10:45)","Minuto 10:45: diálogo directo de pregunta y respuesta entre capas de bajo en Ableton Live."],["HJ6nVVikwGo",0,"Camo & Krooked — Ember","Intercambio quirúrgico de gestos rítmicos y melódicos modernos donde ninguna capa tapa a otra."]]},{"title":"Desarrollo del segundo drop","level":"I","goal":"Reintroducir identidad con evolución.","why":"Reutiliza el motivo y cambia respuesta, groove o capa protagonista; el contraste debe servir a la estructura.","listen":"En Drop 2 el oyente quiere 'lo mismo pero evolucionado': cambia groove (Halftime/switch) o una respuesta nueva sobre tu firma.","detail":"En este mapa de 16 compases (Drop 1 → Break → Drop 2 → Outro), Drop 2 (compases 9–12) muta cambiando las respuestas del bajo (B) o cambiando el groove de batería a Halftime espaciado (C). Evita este error clásico: Buscar un segundo drop más fuerte a cualquier precio. Consejo práctico. Cambia el carácter, no necesariamente el nivel.","quiz":[["¿Qué diferencia hace que el Segundo Drop funcione mejor que simplemente duplicar el Drop 1 idéntico?",["Conservar el motivo identificador mientras cambias el ritmo de batería (p. ej. toque Halftime) o la respuesta del bajo.","Subir todos los faders +3 dB por encima del primer drop.","Quitar por completo el subgrave y el bombo."],"Sorprender en el Drop 2 manteniendo un elemento familiar renueva la emoción en el segundo acto."]],"pair":[{"label":"Dos drops iguales.","offset":0.29658366666666247,"duration":5.767249999999997},{"label":"Segundo drop con variación del midbass y hats.","offset":0.3080416666666671,"duration":5.767249999999997}],"steps":["Duplica el drop","Cambia su patrón de respuesta","Mantén una firma común"],"task":"Duplica el drop","challenge":"Mantén una firma común","refs":[["RJAAUkVrEQ0",329,"Icicle — Loop to Drop (Segundo bloque intenso · 5:29)","Minuto 5:29: reserva una capa o variación agresiva específicamente para el bloque de regreso."],["te6WsEdSHaY",1281,"Arc Nade — Estructurar un Drop estilo Pendulum / Noisia","Cómo reestructurar y potenciar el Drop en DnB con lógica profesional."]]},{"title":"Análisis y reconstrucción de referencias","level":"I","goal":"Leer una estructura profesional sin copiar música.","why":"Escucha la referencia, anota límites, capas y señales. Reconstruye su lógica con material propio.","listen":"No copies notas ni presets: calca en Locators de Vigilio Studio dónde entra cada sección de un hit que amas y llena ese mapa con tus ideas.","detail":"Aquí ves una plantilla de referencia mapeada con locators reales (Presentación → Drop A → Descanso → Drop B → Cierre) + automatizaciones: tú copias la ARQUITECTURA temporal con música 100 % tuya. Evita este error clásico: Copiar una melodía en vez de estudiar el arreglo. Consejo práctico. Analiza primero con los ojos cerrados y después con la línea de tiempo.","quiz":[["Al analizar una pista profesional como referencia dentro de Vigilio Studio, ¿qué debes trasladar a tu propio proyecto?",["Los compases exactos de cada sección, cambios de densidad y entradas/salidas en Locators, usando sonidos y notas originales.","Las mismas notas exactas de la melodía para usarlas tal cual.","El archivo MP3 pegado debajo sin mutearlo al exportar."],"Copiar la estructura de bloques y contraste acelera el aprendizaje conservando tu música 100 % original."]],"pair":[{"label":"Loop sin mapa.","offset":0.30987466666666486,"duration":4.3879169999999945},{"label":"Mapa de secciones con entradas diferenciadas.","offset":0.30295866666666804,"duration":4.387915999999997}],"steps":["Abre la referencia de Molecular","Anota tres cambios con tiempo","Replica la lógica con tus clips"],"task":"Abre la referencia de Molecular","challenge":"Replica la lógica con tus clips","refs":[["x4zT3N_1FW0",115,"Hybrid DnB 2026 (Dimension / Mefjus · Referencia · 1:55)","Minuto 1:55: cómo tomar una referencia real para guiar tu arreglo desde cero."],["niM9u2Ndh6E",0,"Technimatic — Help You Stay","Track excelente para trazar con reloj/compases cuándo entra voz, pad, beat ligero y bajo completo."]]},{"title":"Proyecto completo DnB","level":"I","goal":"Integrar estructura, transiciones y foco en una canción propia.","why":"Elige un estilo, conserva una firma y construye una versión exportable. Evalúa la escucha completa antes de pulir.","listen":"Escucha completa SIN parar de 1 a 64: anota 3 fallos reales antes de retocar nada. ¡Hecho y exportado > perfecto eterno!","detail":"Proyecto integral de 64 compases con todas las piezas encajadas: Intro (1–8) → Build (9–16) → Drop 1 (17–32) → Breakdown (33–40) → Build 2 (41–48) → Drop 2 (49–60) → Outro (61–64) + FX + Energía completa. Evita este error clásico: Mezclar cada clip antes de terminar la estructura. Consejo práctico. Exporta un boceto y escucha fuera del DAW.","quiz":[["Al completar un boceto entero de 64 compases en tu DAW, ¿cuál es el orden Senior antes de darlo por cerrado?",["Escuchar de principio a fin sin parar, anotar puntos flojos de estructura, corregir entradas/contrastes y luego pulir mezcla.","Pasar horas ecualizando un hi-hat en el compás 2 sin haber creado ni el segundo drop.","Exportar en mono sin escuchar nunca la transición del breakdown."],"Corregir primero el arreglo global de principio a fin ahorra horas de mezcla sobre pistas que ni siquiera deberían sonar ahí."]],"pair":[{"label":"Loop repetido de principio a fin.","offset":0.29824966666666264,"duration":5.767249999999997},{"label":"Canción original de 64 compases con dos drops.","offset":0.3061666666666688,"duration":5.767249999999997}],"steps":["Elige Dancefloor, Neurofunk o Halftime","Edita una transición y un segundo drop","Exporta WAV, MIDI y guarda JSON"],"task":"Elige Dancefloor, Neurofunk o Halftime","challenge":"Exporta WAV, MIDI y guarda JSON","refs":[["8BgoqACLHcw",650,"DC Breaks — Sunshine (Reutilizar material · 10:50)","Minuto 10:50: reutilizar materiales y automatizaciones para cerrar el arreglo entero con rapidez."],["JM07HYSGVho",0,"Pendulum — Blood Sugar","Estructura larga completa equilibrando tensión, riffs memorables y descansos hasta el cierre final."]]},{"title":"Arquitectura de frases de 16 y 32","level":"A","goal":"Organizar cambios de escala temporal.","why":"Separa el cambio pequeño de fin de frase del cambio estructural. Reserva una capa para el siguiente bloque de 16.","listen":"Reserva capas para el segundo bloque de 16 compases; así tu tema crece por arquitectura sin inflar volumen.","detail":"En Arrangement View compara dos proyectos de 32 compases: A activa las 8 pistas desde el compás 1 agotando todo demasiado pronto; B reserva la entrada de Lead al compás 9 y suma armonía extra al cerrar los compases 25–32. Secreto Senior: el oyente percibe 'progreso constante' cuando hay dos escalas al mismo tiempo: micro-rellenos cada 8 compases y giros estructurales mayores cada 16 o 32 compases. Si gastas todas tus cartas en el compás 1, en el compás 17 no queda ningún as bajo la manga. Evita este error clásico: Hacer todos los cambios a la vez. Consejo práctico. Planifica primero la escala grande y luego el detalle.","quiz":[["Tienes un bloque principal de 32 compases en tu Drop de DnB y notas que en el compás 17 pierde emoción. ¿Cómo lo resuelves en Arrangement?",["Reservar una capa melódica o percusión superior del arreglo para lanzarla justo al entrar en el compás 17 o 25.","Subir el fader master +3 dB a partir del compás 17.","Copiar exactamente las mismas 8 pistas activas del compás 1 al 32."],"Cambiar la densidad estructural cada 16 compases renueva la atención preservando intacto el pulso del drop."]],"pair":[{"label":"Todas las capas desde el inicio.","offset":0.3083746666666648,"duration":4.387917000000002},{"label":"Entrada de lead en el segundo bloque de 8 y capa armónica al final.","offset":0.28879166666666756,"duration":4.3879169999999945}],"steps":["Marca 1, 9 y 17","Retrasa la entrada del lead","Escucha dos bloques consecutivos"],"task":"Marca 1, 9 y 17","challenge":"Escucha dos bloques consecutivos","refs":[["RJAAUkVrEQ0",81,"Icicle — Loop to Drop (Bloques de 16 · 1:21)","Minuto 1:21: mira cómo estructura los bloques largos de 16 y 32 compases en Live con marcadores claros."],["tKi9Z-f6qX4",0,"deadmau5 — Strobe","deadmau5 — Strobe: lección eterna de arquitectura de frases largas que evolucionan sin prisa cada 16 compases."]]},{"title":"Desarrollo de un motivo a través de secciones","level":"A","goal":"Transformar una firma sin perder identidad.","why":"Presenta un fragmento del hook, luego la frase completa y una respuesta reconocible.","listen":"Siembra 2–3 notas del motivo al inicio y dispara la frase completa únicamente al llegar al momento protagonista.","detail":"Arriba (A), el motivo del Lead repite idéntico desde el compás 1; abajo (B), su inicio arranca con solo las primeras 3 notas en Intro, recupera el dibujo entero al abrir Drop y cierra con una cola de respuesta distinta. Secreto Senior: no necesitas escribir cinco melodías distintas para que una canción parezca elaborada. Fragmentar la firma principal en el Break (dejando solo el comienzo reconocible) hace que cuando suene la frase entera en el Drop el cerebro sienta recompensa instantánea. Evita este error clásico: Introducir un hook nuevo por cada sección. Consejo práctico. Conserva el ataque característico.","quiz":[["¿Cómo conectas el Breakdown con tu Drop principal sin componer una melodía completamente ajena?",["Presentando un fragmento corto del motivo principal antes de revelarlo entero en el Drop y variar su respuesta final.","Poniendo ruido blanco puro durante 16 compases eliminando toda nota tonal.","Cambiando la tonalidad al azar en cada sección sin usar notas en común."],"Dosificar las mismas notas motívicas crea unidad emocional y hace más adictivo el Drop."]],"pair":[{"label":"Hook completo repetido.","offset":0.30712466666666594,"duration":4.387917000000002},{"label":"Fragmento inicial y recuperación completa.","offset":0.30416666666666636,"duration":4.3879169999999945}],"steps":["Recorta las últimas notas del lead","Recupera la frase completa en el drop","Edita una respuesta sin perder el comienzo"],"task":"Recorta las últimas notas del lead","challenge":"Edita una respuesta sin perder el comienzo","refs":[["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Minuto 1:46: observa cómo reutiliza y muta la célula central de la canción entre secciones."],["LQ1RNv8YYtU",0,"Sub Focus — Rock It","Sub Focus — Rock It: motivo ultra memorable fragmentado en teases antes de estallar en el Drop."]]},{"title":"Anticipaciones y pickups","level":"A","goal":"Anunciar una llegada antes de la frontera.","why":"Un pickup es un gesto breve que se oye antes del siguiente compás; conduce al ataque principal.","listen":"Un gesto breve en el pulso previo (anacrusa o pickup) conecta dos bloques mucho mejor que un corte frío en barra exacta.","detail":"Fíjate justo antes del compás 8 (c.7): en A el cambio entra en seco sobre el tiempo 1 del nuevo compás; en B aparece un clip corto de anticipación (pickup) en el último pulso anunciando el próximo ataque del Hook. Secreto Senior: un buen pickup de 1 a 2 pulsos (una nota recogida hacia arriba del Lead, un reverse vocal o un redoble corto de caja antes del compás 9) borra la sensación robótica de copiar/pegar bloques MIDI y empuja el cuerpo del público directo hacia el downbeat. Evita este error clásico: Adelantar todo el drop. Consejo práctico. Anticipa solo una señal.","quiz":[["¿Qué función cumple una nota o breve gesto de pickup justo antes de entrar el compás 9 del Drop?",["Conduce la atención hacia el tiempo fuerte siguiente evitando que el cambio de bloque suene cuadrado o brusco.","Elimina automáticamente todas las frecuencias subgraves por debajo de 60 Hz.","Retrasa el inicio del Kick hasta el compás 11."],"La anticipación rítmica prepara al oído una fracción de compás antes y multiplica la naturalidad del golpe."]],"pair":[{"label":"Cambio sin anticipación.","offset":0.3052086666666717,"duration":5.767249999999997},{"label":"Fragmento del próximo hook en el último pulso.","offset":0.3059166666666676,"duration":5.767249999999997}],"steps":["Localiza el compás anterior","Añade una nota breve del hook","Compara con el inicio sin pickup"],"task":"Localiza el compás anterior","challenge":"Compara con el inicio sin pickup","refs":[["RJAAUkVrEQ0",151,"Icicle — Loop to Drop (Recorte final · 2:31)","Minuto 2:31: cortes finales y pequeños gestos antes de la frontera para enlazar frases en Ableton."],["gAjR4_CbPpQ",0,"Daft Punk — Harder, Better, Faster, Stronger (Paralelo & Punch)","Clásico Mundial: escucha cómo breves pickups vocales y percusivos lanzan cada cambio de bloque."]]},{"title":"Falsos drops y expectativa","level":"A","goal":"Crear una sorpresa sin romper la cuenta.","why":"El amago entrega una pequeña parte del drop y demora el groove completo; funciona cuando la expectativa ya existe.","listen":"Amago corto de 1 golpe o 1 barra sobre una frontera esperada dispara sorpresa máxima antes del Drop real.","detail":"En el foco del compás 8–10: A entra directo sin engaño; B dispara un solo golpe amagado de Kick y Midbass, abre un compás entero de tensión suspendida y deja caer el Groove completo al compás siguiente. Secreto Senior: un falso drop solo sorprende si el oído YA espera el drop real en esa frontera exacta (múltiplo de 8/16 con Buildup claro). Si pones dos falsos drops seguidos en el mismo build o alargas más de dos compases la espera, matas el baile en la pista. Evita este error clásico: Confundir al oyente sin intención. Consejo práctico. Mantén la referencia de pulso.","quiz":[["¿Por qué a veces un Falso Drop aburre o confunde al público en lugar de generar euforia?",["Cuando se repite demasiadas veces seguidas o no existía primero una construcción clara de 8–16 compases hacia esa frontera.","Porque hace falta poner siempre un compresor multibanda en el Master.","Porque en Drum and Bass no se pueden usar pauses antes de ningún drop."],"La sorpresa solo funciona rompiendo una expectativa sólida recién creada; abusa del truco y pierdes credibilidad."]],"pair":[{"label":"Entrada directa.","offset":0.29029166666666406,"duration":5.767250000000004},{"label":"Amago de kick y midbass, luego un compás de espera.","offset":0.2970416666666643,"duration":5.767250000000004}],"steps":["Marca la llegada esperada","Retira las capas tras el primer golpe","Recupera el groove en una frontera clara"],"task":"Marca la llegada esperada","challenge":"Recupera el groove en una frontera clara","refs":[["Yi21xXVUGL0",723,"Molecular — Silencio pre-drop (12:03)","Minuto 12:03: control quirúrgico de tensión, silencio pre-drop y llegada real en DnB."],["YJVmu6yttiw",0,"Skrillex — Bangarang (ft. Sirah)","Hit Electrónico: maestro de pausas inesperadas y fills breves justo antes de soltar toda la fuerza."]]},{"title":"Switch-up de groove","level":"A","goal":"Cambiar el pulso percibido dentro del drop.","why":"Conserva el tempo y la identidad del bajo. Cambia la distribución de kick, snare y hats. En halftime prueba un bloque double-time.","listen":"Cambia Kick/Snare/Hats en la segunda mitad manteniendo firma del bajo o Lead; el oyente siente evolución total sin perderse.","detail":"Al cruzar el compás 9 del Drop (B), el Sub y el carácter del bajo conservan su identidad intacta mientras Kick, Snare y Hats cambian a un nuevo patrón rítmico (doble golpe / halftime o break alterno) en la segunda mitad. Secreto Senior: cambiar al mismo tiempo de tempo, tonalidad y patrón de bajo destruye tu tema por la mitad; un switch-up legendario mantiene el MISMO bajo o firma melódica pero cambia el esqueleto de la batería (p. ej. pasar de 2-step rápido a Halftime o viceversa en la barra 17). Evita este error clásico: Cambiar BPM sin necesidad. Consejo práctico. Contrasta la caja antes de cambiar todo el patrón.","quiz":[["Al hacer un Switch-up de groove en el segundo bloque del Drop (barra 17), ¿qué elemento conviene mantener reconocible?",["El tempo maestro y la firma tonal del bajo o motivo Lead mientras cambias el patrón de Kick, Snare y Hats.","Dejar únicamente un drone ambiental sin ningún ritmo.","Cambiar absolutamente todas las notas, el tempo a 95 BPM y todos los sintetizadores."],"Mantener un ancla reconocible en el bajo o motivo permite cambiar drásticamente el groove sin desconectar al oyente."]],"pair":[{"label":"Groove uniforme.","offset":0.29149966666666594,"duration":5.767249999999997},{"label":"Segunda mitad con otro patrón de drums.","offset":0.3045416666666717,"duration":5.767249999999997}],"steps":["Duplica el drop","Edita kick y snare en la copia","Conserva el motivo del bajo"],"task":"Duplica el drop","challenge":"Conserva el motivo del bajo","refs":[["te6WsEdSHaY",1281,"Arc Nade — Estructurar un Drop estilo Pendulum / Noisia","Guía de Drop DnB: observa cómo introducir variaciones de batería y switch sin perder fuerza."],["p_HnxvdeK0U",0,"Pendulum — Slam","Pendulum — Slam: giro rítmico legendario entre secciones conservando una firma imponente."]]},{"title":"Roll-out y salida del drop","level":"A","goal":"Reducir energía sin cortar el movimiento.","why":"Tras el clímax retira el hook y conserva una base que pueda conducir al breakdown.","listen":"Para salir del Drop sin cortar energía de golpe, apaga Lead/Pads por etapas y deja rodar solo Beats y Sub.","detail":"En los últimos compases tras el clímax (c.9–16), A mantiene activas todas las capas hasta frenar en seco; B retira Lead primero, luego apaga Pads y conserva un roll-out elegante de Drums y Sub guiando hacia el siguiente bloque. Secreto Senior: en Drum and Bass profesional los temas rara vez frenan en seco tras 32 compases de drop. Despejar gradualmente las melodías altas durante los últimos 8–16 compases del drop ('rolling out') mantiene el movimiento en la pista y le sirve en bandeja al DJ la entrada del Breakdown o del siguiente track. Evita este error clásico: Terminar cada drop con un corte total. Consejo práctico. Prueba primero una salida por sustracción.","quiz":[["¿Cuál es la forma más musical y útil para un DJ de cerrar un Drop hacia el Breakdown sin un corte seco artificial?",["Hacer un Roll-out retirando Lead y capas altas en la última frase, dejando rodar Beats y Sub limpio antes del respiro.","Subir el Cutoff de todos los sintetizadores al máximo hasta cortar el audio bruscamente.","Apagar Kick y Sub primero dejando solo el Crash reverberando 16 compases."],"Retirar capas de arriba hacia abajo conserva el groove vivo mientras despeja tensión para entrar al breakdown."]],"pair":[{"label":"Final con todas las capas.","offset":0.2869586666666698,"duration":5.767249999999997},{"label":"Último bloque de beats y bajo.","offset":0.30587466666666707,"duration":5.767250000000004}],"steps":["Quita lead de la última frase","Retira pad","Decide dónde quitar el midbass"],"task":"Quita lead de la última frase","challenge":"Decide dónde quitar el midbass","refs":[["8BgoqACLHcw",186,"DC Breaks — Sunshine (Estructura segundo bloque · 3:06)","DC Breaks — Minuto 3:06: cómo evolucionar y desmontar un segundo bloque de drop de forma fluida."],["cG7cRDcPY3k",0,"Netsky — Memory Lane","Netsky — Memory Lane: salida ultra elegante que disuelve capas altas manteniendo el impulso vivo."]]},{"title":"Capas de larga duración y continuidad","level":"A","goal":"Unir frases con una textura sostenida.","why":"Una nota o textura larga puede cruzar límites de sección mientras los elementos rítmicos cambian.","listen":"Una capa sostenida cruzando la frontera cose dos secciones opuestas suavizando la caída o entrada del ritmo.","detail":"Compara el Pad (pista 7): en A se corta rígido al borde de cada bloque mientras las percusiones no paran; en B un clip largo sostenido de atmósfera cruza la frontera entre secciones suavizando la transición mientras cae el ritmo. Secreto Senior: las fronteras en Vigilio Studio suenan 'en bloques de LEGO' cuando todas las pistas nacen y mueren exactamente en la misma línea vertical del compás 17. Dejar que una nota de Pad, cuerda o textura ambiental cruce 2–4 compases por encima del cambio cose las secciones de forma orgánica. Evita este error clásico: Llenar todo con notas sostenidas. Consejo práctico. Conserva una sola capa puente.","quiz":[["Tu tema suena fragmentado en 'cajas cuadradas' porque cada instrumento empieza y termina clavado en los compases 17 y 33. ¿Cómo lo coses?",["Manteniendo una textura o Pad sostenido largo que cruce las líneas divisorias mientras cambian las pistas rítmicas.","Cuantizando todos los clips exactamente a 1 compás y dejando silencio completo de 50 ms entre bloques.","Apagando toda reverberación y cola de nota en el canal Master."],"Un hilo armónico continuo sobre la frontera sirve de pegamento natural para los cambios bruscos de energía."]],"pair":[{"label":"Pads interrumpidos y ritmo constante.","offset":0.3069166666666653,"duration":4.387917000000002},{"label":"Pad sostenido durante el cambio.","offset":0.304374666666667,"duration":4.387917000000002}],"steps":["Extiende el pad","Quita drums en la segunda mitad","Escucha el límite en solo y en contexto"],"task":"Extiende el pad","challenge":"Escucha el límite en solo y en contexto","refs":[["8BgoqACLHcw",426,"DC Breaks — Sunshine (Pad del Breakdown · 7:06)","DC Breaks — Minuto 7:06: uso del Pad y colas sostenidas cruzando hacia y desde el Breakdown."],["hbe3CQamF8k",0,"Massive Attack — Angel (Contraste Sub & Intro→Drop)","Massive Attack — Angel: tensión continua inolvidable construida por capas sostenidas que nunca sueltan al oyente."]]},{"title":"Automatización por etapas","level":"A","goal":"Diseñar un arco de timbre durante una frase.","why":"Combina tramos de estabilidad, rampa y regreso. Evita que el cutoff suba sin fin.","listen":"Diseña curvas con rampa, meseta y reinicio; abrir un Cutoff en línea recta eterna pierde sorpresa.","detail":"Observa las envolventes naranjas de Cutoff sobre los clips: en A el filtro está clavado estático; en B dibuja un arco real de tres etapas — apertura progresiva, meseta arriba en el clímax y regreso limpio — renovando el timbre sin tocar una nota MIDI. Secreto Senior: una automatización lineal recta de 0 a 100 % durante 8 compases cansa al oído a la mitad. Trabaja por etapas: mantén el filtro bajo los primeros 4 compases, abre hasta el 70 % con pequeña meseta en los compases 6–7, y cierra o dispara justo al caer el impacto. Evita este error clásico: Automatizar por decorar. Consejo práctico. Decide primero qué debe quedarse estable.","quiz":[["¿Qué ventaja tiene diseñar la automatización de filtro en etapas (tramo estable → rampa → meseta/reinicio) frente a una línea recta única?",["Mantiene tensión controlada y evita llegar al brillo máximo demasiado pronto antes del impacto.","Ahorra automáticamente memoria RAM en archivos WAV exportados.","Hace innecesario escribir clips MIDI de batería o bajo."],"Modular el ritmo del cambio crea respiraciones reales y concentra el máximo brillo justo en el punto dramático."]],"pair":[{"label":"Filtro fijo.","offset":0.2979586666666655,"duration":4.387916000000004},{"label":"Rampa y meseta con reinicio.","offset":0.28683366666666565,"duration":4.387916000000004}],"steps":["Dibuja tres puntos de cutoff","Añade una meseta","Reinicia el filtro al final"],"task":"Dibuja tres puntos de cutoff","challenge":"Reinicia el filtro al final","refs":[["Yi21xXVUGL0",71,"Molecular · Buildup & Filtro en DnB Drop","Minuto 1:11: automatización inteligente de filtro en Buildup conduciendo al Drop en Ableton."],["iRA82xLsb_w",0,"Eric Prydz — Opus","Eric Prydz — Opus: el ejemplo definitivo mundial de curva progresiva por etapas manteniendo magia por minutos."]]},{"title":"Transición con material reciclado","level":"A","goal":"Convertir una idea existente en señal de transición.","why":"Recorta el motivo y reduce su brillo o intensidad para anunciar el siguiente bloque. Aquí se simula con MIDI y filtro; en Vigilio Studio también puedes resamplear.","listen":"Recicla una célula del Lead o bajo filtrada antes del corte para unir secciones con firma propia en vez de risers genéricos.","detail":"Al final del bloque previo en B, verás una copia recortada y filtrada del mismo Lead protagonista actuando como transición hacia el nuevo compás, sin recurrir a samples genéricos ni efectos ajenos. Secreto Senior: los 'canned risers' sacados de packs suenan todos iguales y desconectan del alma de tu canción. Recorta la primera sílaba del propio Hook o un golpe del Reese, aplica un filtro cerrado o reverb invertida en bounce y úsalo como puente: cohesión instantánea de artista top. Evita este error clásico: Añadir FX que no pertenecen a la estética. Consejo práctico. Reutiliza el timbre del protagonista.","quiz":[["Quieres anunciar un cambio importante de sección sin sonar a librería genérica de risers de ruido blanco. ¿Qué es lo más elegante en Vigilio Studio?",["Duplicar un fragmento corto de tu propio Lead o bajo, acortarlo y automatizar un filtro cerrado antes del impacto.","Quitar toda la automatización y cortar la pista sin ningún aviso.","Superponer seis sweepers de packs distintos al mismo volumen que el Drop."],"El material temático reciclado crea puentes orgánicos con el ADN de tu propia pista."]],"pair":[{"label":"Cambio sin gesto de enlace.","offset":0.30491666666666994,"duration":5.767249999999997},{"label":"Fragmento del lead filtrado antes del cambio.","offset":0.2929586666666629,"duration":5.767249999999997}],"steps":["Duplica un fragmento","Acorta su duración","Automatiza el filtro y escucha"],"task":"Duplica un fragmento","challenge":"Automatiza el filtro y escucha","refs":[["Yi21xXVUGL0",398,"Molecular — Resampling para Transición (6:38)","Minuto 6:38: cómo resamplear y reciclar material de la propia sesión como transición limpia en Live."],["8BgoqACLHcw",650,"DC Breaks — Sunshine (Reutilizar material · 10:50)","Minuto 10:50: reutilizar motivos internos para construir puentes coherentes sin llenar pistas extra."]]},{"title":"Contraste de registro entre secciones","level":"A","goal":"Cambiar altura percibida para separar bloques.","why":"Una octava distinta puede renovar el hook sin reescribirlo. Mantén el sub en su registro.","listen":"Subir el Hook una octava arriba (+12) refresca la segunda vuelta; deja el Sub firme abajo para mantener club.","detail":"Observa las pistas altas y bajas al pasar al segundo bloque (B): el Lead sube exactamente una octava (+12 semitonos) aportando brillo eléctrico de estribillo, mientras el Sub permanece anclado en su octava grave natural sin perder peso club. Secreto Senior: subir el Lead +12 semitonos en la segunda vuelta del Drop o Breakdown te regala un impulso épico instantáneo SIN aumentar la densidad de pistas ni tocar un EQ. La clave innegociable: deja siempre el Sub quieto en 35–60 Hz para no vaciar el suelo. Evita este error clásico: Subir todas las pistas juntas. Consejo práctico. Mueve solo al protagonista.","quiz":[["Duplicas el clip MIDI del Hook para el segundo bloque y lo subes +12 semitonos (una octava arriba). ¿Qué ocurre si haces lo mismo por error al Sub?",["Pierdes por completo el rango subgrave físico (40–60 Hz) dejando el drop flaco y chillón en club.","Se reduce la velocidad del proyecto de 174 a 87 BPM.","El tema suena el doble de ancho en el Vectorscopio estéreo."],"El registro alto brilla en Leads/Arps, pero el Sub debe habitar su octava grave fundamental."]],"pair":[{"label":"Lead en el mismo registro.","offset":0.2884996666666658,"duration":5.767250000000004},{"label":"Lead una octava arriba en la segunda mitad.","offset":0.3012916666666704,"duration":5.767249999999997}],"steps":["Duplica clip del lead","Sube 12 semitonos","Comprueba que el sub no cambió"],"task":"Duplica clip del lead","challenge":"Comprueba que el sub no cambió","refs":[["I9QGpHScGug",0,"Wilkinson — Afterglow","Wilkinson — Afterglow: manejo brillante de octavas vocales y sintetizadores arriba sobre sub sólido inamovible."],["4NRXx6U8ABQ",0,"The Weeknd — Blinding Lights","Hit Mundial: cómo el salto de registro entre estrofa y estribillo eleva la energía al instante."]]},{"title":"Capas de respuesta tímbrica","level":"A","goal":"Alternar dos colores en un mismo motivo.","why":"El midbass puede asumir la primera mitad y otro instrumento la respuesta. Importa el espacio y la identidad.","listen":"Alterna pregunta y respuesta entre Midbass y Lead por huecos temporales en vez de apilarlos simultáneamente.","detail":"En A, Midbass y Lead suenan pegados encima todo el compás tapándose mutuamente; en B, alternan por bloques limpios (call & response cada dos compases o mitades) creando conversación espaciosa y precisa. Secreto Senior: el mejor arreglo suena gigante con volumen moderado porque dos timbres contrastados NUNCA hablan uno encima del otro. Cuando el Midbass lanza una frase agresiva de un compás, deja solo el espacio limpio para que el Lead o vocal conteste brillante en el compás siguiente. Evita este error clásico: Duplicar capas sin diálogo. Consejo práctico. Deja espacio para escuchar la respuesta.","quiz":[["Tu Midbass agresivo y tu Lead principal chocan constantemente cuando tocan juntos todo el bloque. ¿Qué arreglo soluciona ambos problemas a la vez?",["Hacer que alternen en formato Call & Response (bloques de 1–2 compases o mitades) sin solaparse.","Panea el Midbass 100 % izquierda y el Lead 100 % derecha en graves.","Subir los faders de ambos +6 dB y limitar más fuerte en el Master."],"Separar elementos rivales en el eje temporal elimina enmascaramiento antes de necesitar EQ o sidechain agresivo."]],"pair":[{"label":"Lead y bass se superponen.","offset":0.3018746666666622,"duration":4.387917000000002},{"label":"Alternan en bloques de dos compases.","offset":0.2992496666666603,"duration":4.387917000000002}],"steps":["Selecciona dos clips","Elimina superposición innecesaria","Prueba respuestas de distinta duración"],"task":"Selecciona dos clips","challenge":"Prueba respuestas de distinta duración","refs":[["RJAAUkVrEQ0",645,"Icicle — Loop to Drop (Call & Response · 10:45)","Minuto 10:45: demostración práctica en Live de Call & Response tímbrico sin solapamientos."],["mmi60Bd4jSs",0,"Daft Punk — Da Funk","Daft Punk — Da Funk: conversación legendaria de sinte ácido y riff principal sin pisarse jamás."]]},{"title":"Arreglo de 32 compases con restricciones","level":"A","goal":"Terminar una estructura con recursos limitados.","why":"Construye cuatro bloques de ocho usando un motivo y pocas pistas; evalúa la estructura antes de diseñar más sonidos.","listen":"Estructura clara + máximo 4 voces simultáneas vencen siempre a un proyecto saturado de 20 pistas en loop.","detail":"Cierre de Avanzado sobre 32 compases: A repite un loop denso de 56 clips todo el tiempo; B resuelve la arquitectura entera en 4 bloques funcionales con máximo 4 pistas simultáneas en escena (34 clips), probando que la estructura pesa más que acumular capas. Secreto Senior: imponerte un techo estricto de 'máximo 4 elementos protagonistas a la vez por compás' cura al 90 % de productores del síndrome del loop saturado. Si entran un Pad, un Lead, el Break y el Sub al tiempo, CUALQUIER quinta pista que metas debe obligarte a mutear otra. Evita este error clásico: Confundir terminar con mezclar. Consejo práctico. Limita el inventario para decidir más rápido.","quiz":[["¿Qué logras realmente al imponerte la regla creativa de construir un bloque completo de 32 compases con un máximo de 4 pistas activas por sección?",["Obligas a cada bloque a tener función clara y evitas apilar ruido irrelevante, validando la forma antes de añadir adornos.","Haces imposible exportar el tema en formato estéreo WAV.","Reduces automáticamente la calidad del proyecto a mono de 8 bits."],"La restricción creativa revela si la columna vertebral de la canción funciona por mérito estructural propio."]],"pair":[{"label":"32 compases de loop constante.","offset":0.2937086666666665,"duration":4.387915999999997},{"label":"Cuatro bloques con función y cambios.","offset":0.2932496666666672,"duration":4.387917000000002}],"steps":["Marca cuatro bloques","Usa máximo cuatro pistas por bloque","Exporta y anota dos mejoras"],"task":"Marca cuatro bloques","challenge":"Exporta y anota dos mejoras","refs":[["37MQzEN-jAI",0,"DNB Academy — Deja de sobrecomplicar tu Arreglo","DNB Academy: por qué dejar de sobrecomplicar el arreglo mejora de golpe tu claridad y acabado."],["llDikI2hTtk",0,"Nero — Promises (Loudness Masivo & Estéreo en Drop)","Hit Electrónico: fuerza descomunal lograda con pocos elementos protagonistas perfectamente alternados."]]},{"title":"Intro y outro para DJ","level":"S","goal":"Crear zonas de entrada y salida útiles.","why":"Reserva frases con pulso claro y menor competencia melódica para facilitar una mezcla entre tracks; adapta la duración a tu contexto.","listen":"Extremos DJ-friendly = pulso rítmico cristalino y múltiplos exactos de 16 sin hook protagonista ni bajos chocones.","detail":"En Arrangement View compara los compases 1–4 (Intro) y 13–16 (Outro): en A chocan Midbass y Lead desde el segundo uno; en B suenan Kick, Snare, Hats y Pads limpios creando zona perfecta de mezcla en DJ booth. Secreto Senior: los DJs pinchan en vivo usando EQ de 3 bandas durante 16 o 32 compases de entrada y salida; si colocas melodías protagonistas o subgraves pesados en los compases 1–16 o al final del outro, tu canción chocará armónicamente con el track saliente en club. Evita este error clásico: Forzar una intro larga en todo estilo. Consejo práctico. Elige longitud según la versión de tu track.","quiz":[["Preparas tu track de Drum and Bass para que un DJ pueda mezclarlo en club usando 16 compases de Intro y Outro. ¿Qué dejas fuera de esos extremos?",["El hook melódico protagonista y el bajo modulando agresivo; mantén batería nítida, atmósfera sutil y frases múltiplo de 16.","Todo silencio durante 30 segundos seguidos antes de que aparezca el pulso.","La caja y los hi-hats por completo dejando solo ruido blanco sin ritmo."],"El DJ necesita pulso claro y cero choques tonales/melódicos durante el cruce de 16 o 32 compases."]],"pair":[{"label":"Hook y bass desde el principio hasta el final.","offset":0.30904166666666477,"duration":4.387917000000002},{"label":"Intro y outro de drums y elementos discretos.","offset":0.29749966666666616,"duration":4.387917000000002}],"steps":["Aísla drums al inicio","Retira el lead del outro","Cuenta frases completas"],"task":"Aísla drums al inicio","challenge":"Cuenta frases completas","refs":[["RJAAUkVrEQ0",81,"Icicle — Loop to Drop (Bloques de 16 · 1:21)","Minuto 1:21: bloque inicial de 16 compases en Live con ritmo claro y función limpia pensada para DJ."],["bsV9euj98ZU",0,"Sub Focus — Solar System","Intro y Outro de percusionista impecables pensados para mezclar sin fricción melódica en sets de club."]]},{"title":"Edición corta vs. versión club","level":"S","goal":"Adaptar la longitud sin perder la historia.","why":"Una edición corta elimina repeticiones; una versión club puede preservar bloques de mezcla y desarrollo.","listen":"Corta vueltas repetidas y colas de DJ; NUNCA mutiles la preparación antes del clímax ni la historia de tus dos llegadas.","detail":"Arriba (64 comp.) A conserva bloques largos duplicados; abajo (48 comp.) B compacta Intro (1–4) y segundas repeticiones en los Drops, manteniendo íntegramente Build (c.5–8) → Drop 1 (c.9) → Break → Drop 2 → Outro. Secreto Senior: al recortar una versión Club de 5 minutos a una Radio/Streaming Edit de 2:30, jamás recorten el tiempo de subida del Buildup ni el respiro del Breakdown; corten la primera mitad de la intro DJ y la segunda vuelta redundante del primer drop. Evita este error clásico: Eliminar la preparación del clímax. Consejo práctico. Recorta repeticiones antes de recortar funciones.","quiz":[["Debes entregar una versión corta para plataformas desde tu Club Mix de 5 minutos sin destruir el impacto del Drop. ¿Qué recortas primero?",["Mitad de intro/outro DJ y bloques repetidos dentro de los drops, preservando íntegros Build, silencio pre-drop y llegadas.","Subir el proyecto de 174 BPM a 220 BPM hasta que dure dos minutos menos.","Eliminar todo el Breakdown y la subida para que el Drop 1 arranque sin preparación."],"Conservar la arquitectura emocional de subidas y descensos hace que una edición corta pegue igual o más fuerte que la extendida."]],"pair":[{"label":"Boceto extendido con repeticiones.","offset":0.28962466666666764,"duration":5.767249999999997},{"label":"Edición compacta con menos repeticiones.","offset":0.30737466666666713,"duration":5.767249999999997}],"steps":["Anota secciones indispensables","Elimina un bloque repetido","Compara los tiempos de llegada"],"task":"Anota secciones indispensables","challenge":"Compara los tiempos de llegada","refs":[["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Minuto 1:46: observa en los marcadores dónde puedes compactar bloques sin sacrificar la narrativa."],["1y6smkh6c-0",0,"Swedish House Mafia — Don't You Worry Child (Radio vs Club)","Caso famoso mundial donde el Radio Edit condensa el club mix conservando intacta cada llegada emocional y estribillo."]]},{"title":"Arreglo Dancefloor: hook protagonista","level":"S","goal":"Dar espacio a un hook melódico memorable.","why":"Presenta el motivo, reserva la versión plena y utiliza un bloque de respuesta para renovar el interés.","listen":"Un solo protagonista en escena: deja brillar el Hook melódico y mete el Midbass únicamente en sus silencios de cierre.","detail":"En B Lead (pista 6) canta todo el motivo en primer plano y Midbass (pista 5) solo entra al final de frase y huecos; en Session View alternan escenas sin pelear jamás en el mismo instante. Secreto Senior: en Dancefloor el Lead y el Midbass comparten entre 800 Hz y 4 kHz; antes de ecualizar hasta matar el carácter del bajo, borra o mutea los clips del Midbass justo debajo de las sílabas del hook vocal/melódico. Evita este error clásico: Tapar el hook con capas. Consejo práctico. Si puedes tararearlo, comprueba que sigue siendo audible.","quiz":[["En tu Drop Dancefloor el sinte melódico principal suena apagado debajo de los bajos aunque ya subiste su fader +4 dB. ¿Qué ajustas en Arrangement?",["Despejar o silenciar clips de Midbass durante la frase del Lead, reservando el bajo medio solo para los huecos de respuesta.","Apagar por completo el Kick, Snare y Sub para que solo quede el Lead solo.","Duplicar la pista del Lead en cuatro pistas idénticas al mismo volumen."],"Enmascaramiento frecuencial se vence primero en el tiempo de arreglo; al abrir hueco al Lead recupera protagonismo instantáneo."]],"pair":[{"label":"Lead y bass compiten.","offset":0.28829166666666517,"duration":4.3879169999999945},{"label":"Lead destacado con midbass en respuesta.","offset":0.3088336666666712,"duration":4.387915999999997}],"steps":["Solo lead y drums","Añade sub","Introduce midbass únicamente en huecos"],"task":"Solo lead y drums","challenge":"Introduce midbass únicamente en huecos","refs":[["8BgoqACLHcw",383,"DC Breaks — Sunshine (Limpiar capas vs Lead · 6:23)","Minuto 6:23: cómo mutear y despejar capas rivales en el DAW alrededor del Lead protagonista."],["tEPB7uzKuh4",0,"Pendulum — Watercolour","Referencia absoluta de Dancefloor DnB: hook melódico gigante en primer plano respaldado por bajos limpios entre frases."]]},{"title":"Arreglo Neurofunk: conversación de bajos","level":"S","goal":"Construir un drop alrededor de riffs y respuestas.","why":"Alterna articulaciones del midbass y respuestas cortas en otra capa. El sub y el groove sostienen la continuidad.","listen":"Sub = autopista estable abajo. Midbass = 2–3 timbres dialogando por turnos alrededor de Kick y Snare.","detail":"Proyecto en estilo Neurofunk: en B Sub (pista 4) sostiene la línea continua de peso abajo mientras Midbass (pista 5) alterna respuestas breves y deja aire alrededor de cada golpe de Snare. Secreto Senior: el truco de estudio Neurofunk consiste en dejar el Sub mono en su propia pista fija y recortar 2 o 3 variaciones de audio resampleado del Midbass alternándolas como sílabas de una conversación, dejando 20–40 ms limpios en la pegada de la caja. Evita este error clásico: Llenar todos los huecos. Consejo práctico. Deja que el sub sea el hilo conductor.","quiz":[["Tu bajo Neurofunk suena agresivo pero confuso y cansado tras cuatro compases. ¿Cómo creas conversación profesional manteniendo peso en club?",["Mantener una línea sólida de Sub abajo e intercalar por turnos respuestas cortas de distintos timbres de Midbass sin tapar la caja.","Activar tres bajos distorsionados al mismo tiempo durante los 16 pasos seguidos.","Quitar todas las frecuencias debajo de 120 Hz durante todo el Drop."],"Alternar texturas sobre un Sub continuo produce complejidad orgánica manteniendo la claridad física y pegada de la batería."]],"pair":[{"label":"Riff sin respuesta.","offset":0.3010416666666621,"duration":4.387917000000002},{"label":"Bajo y respuesta alternados.","offset":0.30312466666666815,"duration":4.387917000000002}],"steps":["Edita los huecos del midbass","Añade una respuesta en otra pista","Cambia el timbre del segundo bloque"],"task":"Edita los huecos del midbass","challenge":"Cambia el timbre del segundo bloque","refs":[["RJAAUkVrEQ0",645,"Icicle — Loop to Drop (Call & Response · 10:45)","Minuto 10:45: diálogo quirúrgico de pregunta y respuesta entre capas de bajo en Ableton."],["fZAhJkswLEE",0,"Noisia — Stigma [Vision Recordings] (Neurofunk Drop)","Referencia legendaria Neurofunk: múltiples timbres mecánicos respondiéndose sin solaparse sobre un groove implacable."]]},{"title":"Arreglo Halftime: espacio y peso","level":"S","goal":"Conservar el peso con pocos acontecimientos.","why":"Un groove halftime puede tener gran impacto sin densidad continua. Reserva silencios y pequeños detalles agudos.","listen":"En Halftime el silencio también golpea: recorta colas justo antes de la caja del pulso 3 para multiplicar el peso.","detail":"Proyecto Halftime: observa la caja espaciada al paso 9 del compás (pulso 3) y los huecos vacíos que abre B en Midbass y Sub justo antes de la caja para que cada impacto parezca gigantesco. Secreto Senior: en Halftime la percepción de peso gigante no nace de llenar cada semicorchea sino del vacío calculado previo al tiempo 3 (beat 3): corta las colas de sub y midbass medio tiempo antes de cada caja y añade solo un chispazo agudo lejano en el silencio. Evita este error clásico: Llenar los silencios por inseguridad. Consejo práctico. Escucha el vacío como parte del groove.","quiz":[["Tu Drop Halftime suena flojo y apretado aunque el Sub marca -5 dBFS en el medidor. ¿Qué cambio de arreglo le da peso físico real?",["Abrir pausas reales cortando colas de bajo antes de la caja y dejar pequeños detalles agudos respirando entre golpes.","Subir el limitador del Master hasta reducir 12 dB de rango dinámico.","Llenar el compás con hi-hats semicorcheas al 100 % y 4 capas de Midbass continuo."],"Menos sucesos por segundo permiten que el oído recupere referencia del silencio y sienta el impacto pleno del sub y la caja."]],"pair":[{"label":"Capas densas y continuo movimiento.","offset":0.29587466666666906,"duration":4.387917000000002},{"label":"Base halftime espaciada con respuestas breves.","offset":0.3030836666666651,"duration":4.387916000000004}],"steps":["Selecciona Halftime","Recorta el midbass antes de la caja","Añade un detalle agudo en un hueco"],"task":"Selecciona Halftime","challenge":"Añade un detalle agudo en un hueco","refs":[["Yi21xXVUGL0",723,"Molecular — Silencio pre-drop (12:03)","Minuto 12:03: muestra exacta de cómo el hueco vacío alrededor del ritmo multiplica la fuerza al volver."],["mdJYhv-Te_s",0,"Bunting — Halftime Arrangement & Espacio","Arquitectura Halftime: cómo espaciar batería, sub pesado y gestos mínimos para lograr un groove enorme."]]},{"title":"Diagnóstico: drop sin impacto","level":"S","goal":"Encontrar una causa de falta de contraste.","why":"Compara lo que ocurre antes y después del drop. Si todo ya estaba presente, reserva elementos y prueba un silencio.","listen":"¿Drop flojo? Arregla primero los 4 compases ANTES del Drop: saca Sub, filtra graves, reduce pistas y mete micro-silencio.","detail":"Zona comparada c.3–6: en A los compases 1–4 ya tienen todo sonando plano antes del Drop; en B los compases 1–4 despejan Kick, Sub y Midbass (Hats + Lead + Pad), soltando la llegada masiva justo en el compás 5. Secreto Senior: si un Drop 'no pega', en el 90 % de proyectos el fallo NO está en el Drop sino 4 compases ANTES; si dejas Sub, ancho estéreo al máximo o energía alta durante todo el Buildup, el Drop llega sin margen de sorpresa. Evita este error clásico: Intentar arreglarlo solo con limitador. Consejo práctico. Primero contraste, después mezcla.","quiz":[["El primer kick de tu Drop suena pequeño frente al Buildup aunque ambos rondan los mismos -1 dBFS de pico. ¿Cuál es el diagnóstico Senior?",["Falta contraste previo: el Sub y la densidad ya estaban encendidos antes del Drop; retíralos en el Build y abre un breve respiro previo.","La tonalidad menor del track hace imposible que un Drop tenga impacto.","Falta añadir dos limitadores seguidos en el canal Master."],"El impacto en música es diferencial: si bajas energía y graves antes del downbeat, la entrada del Drop parece el doble de grande."]],"pair":[{"label":"Drop sin diferencia con la preparación.","offset":0.2988336666666661,"duration":5.767249999999997},{"label":"Sub y midbass entran en la llegada.","offset":0.2883336666666657,"duration":5.767250000000004}],"steps":["Escucha A sin mirar","Retira sub antes del drop","Compara sin subir master"],"task":"Escucha A sin mirar","challenge":"Compara sin subir master","refs":[["Yi21xXVUGL0",71,"Molecular · Buildup & Filtro en DnB Drop","Minuto 1:11: filtraje y sustracción progresiva antes de soltar el golpe pleno."],["gCYcHz2k5x0",0,"Martin Garrix — Animals","Éxito mundial clásico de contraste extremo: tensión seca minimalista previa seguida de caída implacable."]]},{"title":"Diagnóstico: arreglo saturado","level":"S","goal":"Distinguir exceso de actividad de problema de mezcla.","why":"Prueba retirar capas por turnos antes de ecualizar; determina qué aporta realmente cada pista.","listen":"Prueba de sustracción con faders fijos: silencia capas rivales por turnos antes de abrir ningún ecualizador.","detail":"Compara B frente a A en c.1–4: A mantiene todas las pistas encendidas chocando en los medios; B recorta Midbass (pista 5) en turnos alternos cuando canta Lead y despeja el centro sin tocar volúmenes ni EQ. Secreto Senior: antes de perder dos horas con Sidechain dinámico y EQ quirúrgica en un Drop embarrado, haz la 'auditoría de Mute a ciegas': reproduce la sección y silencia una pista rival durante 4 compases; si todo respira mejor, esa pista sobraba en ese lugar. Evita este error clásico: Confundir más capas con mejor producción. Consejo práctico. Haz una prueba de sustracción con niveles fijos.","quiz":[["Tu sección principal suena embarrada porque sinte, midbass y pad chocan en el centro. ¿Qué verificas primero antes de ecualizar?",["Hacer prueba de sustracción silenciando pistas por turnos en Arrangement hasta identificar y retirar las capas redundantes.","Poner un corte agresivo -18 dB en todas las pistas sin escuchar cuál sobra.","Duplicar los pads dos octavas más graves para tapar el choque."],"Un arreglo congestionado rara vez se arregla con más mezcla; despejar el calendario de entradas devuelve nitidez al instante."]],"pair":[{"label":"Todas las capas activas.","offset":0.28837466666666167,"duration":5.767250000000004},{"label":"Se despeja el lead retirando midbass alterno.","offset":0.29791666666666494,"duration":5.767249999999997}],"steps":["Mute una capa","Alterna el protagonista","Recupera solo lo necesario"],"task":"Mute una capa","challenge":"Recupera solo lo necesario","refs":[["37MQzEN-jAI",0,"DNB Academy — Deja de sobrecomplicar tu Arreglo","Lección directa: por qué eliminar capas innecesarias hace que cada sonido suene el doble de profesional."],["DyDfgMOUjCI",0,"Billie Eilish — bad guy","Referencia mundial pop/electrónica de pegada descomunal conseguida con muy pocos elementos compitiendo a la vez."]]},{"title":"Diagnóstico: arreglo monótono","level":"S","goal":"Detectar dónde deja de evolucionar el track.","why":"Reserva cambios pequeños para finales de frase y uno mayor para el siguiente bloque. No cambies todo a la vez.","listen":"Marca a ciegas el punto exacto donde desconectas y coloca un fill o cambio sutil justo un compás antes sin cambiar el riff base.","detail":"Zona dorada c.3–6 (borde de frase 4): A clona bloques iguales sin respiro; B introduce un fill breve de batería y un relevo melódico exacto en el cierre de bloque para renovar interés justo antes del cansancio. Secreto Senior: reproduce tu tema entero con el monitor apagado o sin mirar clips y usa «+ Marcador en cursor» en el taller cada vez que sientas que tu mente desconecta; justo 1 compás ANTES de cada marca creada te hace falta un fill, una pausa o una capa reservada. Evita este error clásico: Añadir un sonido aleatorio en cada compás. Consejo práctico. Cambia en el momento de mayor necesidad.","quiz":[["Al escuchar tu Drop de 32 compases notas que a mitad de camino pierde magia y cansa el oído. ¿Cuál es la corrección exacta de arreglo?",["Insertar fills breves al cierre de bloques de 4/8 compases y reservar una capa o variación para el segundo bloque de 16.","Subir el volumen general +0.5 dB por cada compás que avanza.","Cambiar aleatoriamente la progresión y todos los presets en cada compás."],"Combinar la seguridad del motivo repetido con micro-recompensas estratégicas en las fronteras mantiene enganchado al oyente."]],"pair":[{"label":"Loop repetido.","offset":0.30466666666666875,"duration":5.767249999999997},{"label":"Fill y respuesta al final de cada bloque.","offset":0.2951246666666655,"duration":5.767250000000004}],"steps":["Marca el primer momento de aburrimiento","Introduce un fill","Cambia una capa ocho compases después"],"task":"Marca el primer momento de aburrimiento","challenge":"Cambia una capa ocho compases después","refs":[["RJAAUkVrEQ0",329,"Icicle — Loop to Drop (Segundo bloque intenso · 5:29)","Minuto 5:29: reserva una capa intensa extra pensada únicamente para el segundo bloque del Drop."],["FYH8DsU2WCk",0,"New Order — Blue Monday","Clásico histórico que sostiene atención durante más de siete minutos mediante relevos quirúrgicos exactos por bloque."]]},{"title":"Proyecto Senior: Dancefloor","level":"S","goal":"Completar un arreglo con hook y dos llegadas.","why":"Usa una estructura original, mantén una firma melódica y comprueba el protagonismo en cada sección.","listen":"64 compases Dancefloor = Lead cantable como columna central + Breakdown limpio + subida de octava/armonía guardada para Drop 2.","detail":"Proyecto completo Dancefloor de 64 compases (zona enfocada c.15–18, cruce Build → Drop 1): A repite un bucle de 64 compases sin arco; B despliega Intro, Build, Drop 1 protagonizado por Hook, Breakdown y Drop 2 con octava/armonía elevada. Secreto Senior: en un track Dancefloor de 64 compases resiste la tentación de encender la capa aguda del Lead (+12 semitonos o armonía doble) en el Drop 1; guárdala intacta para los compases 49–60 (Drop 2) tras el Breakdown y provocarás euforia instantánea en pista. Evita este error clásico: Buscar el preset perfecto antes de terminar. Consejo práctico. Escucha el bounce fuera del DAW.","quiz":[["Terminando tu proyecto Dancefloor de 64 compases, ¿qué decisión convierte el segundo drop (c.49–60) en el momento más grande del track?",["Conservar el hook identificable mientras revelas una armonía o layer de octava superior reservado tras el Breakdown.","Quitar por completo la melodía y dejar únicamente platillos hasta el final.","Clonar exactamente el bloque 17–32 en 49–64 sin variar ni una pista ni textura."],"El público Dancefloor premia reconocer su melodía favorita vuelta más épica en el segundo acto sin perder identidad."]],"pair":[{"label":"Loop de 64 compases.","offset":0.2937086666666665,"duration":5.767249999999997},{"label":"Track Dancefloor con dos drops diferenciados.","offset":0.2912916666666653,"duration":5.767250000000004}],"steps":["Edita intro y build","Cambia la respuesta del segundo drop","Exporta y escucha de principio a fin"],"task":"Edita intro y build","challenge":"Exporta y escucha de principio a fin","refs":[["8BgoqACLHcw",186,"DC Breaks — Sunshine (Estructura segundo bloque · 3:06)","Minuto 3:06: análisis real de estructura en el segundo bloque para mantener la energía arriba tras volver del descanso."],["I9QGpHScGug",0,"Wilkinson — Afterglow","Himno Dancefloor de estadio con manejo magistral entre Drop 1 melódico, descanso emotivo y Drop 2 glorioso."]]},{"title":"Proyecto Senior: Neurofunk","level":"S","goal":"Completar un arreglo centrado en bajos.","why":"Organiza pregunta, respuesta y switches de bass, reserva texturas para el segundo drop y no pierdas la base.","listen":"64 compases Neurofunk = ancla fija en Kick/Snare y Sub + evolución libre de timbres Midbass y switches de Drop 2.","detail":"Proyecto completo Neurofunk 64 compases (cruce c.15–18 hacia Drop 1): Sub traza el ancla constante en B mientras Midbass ejecuta pregunta/respuesta y switches tímbricos diferenciados entre Drop 1 (17–32) y Drop 2 (49–60). Secreto Senior: aunque Neurofunk adore mutar timbres cada cuatro compases en proyectos de 64 compases, conserva intacta la MISMA célula rítmica de bombo, caja y nota tónica del Sub en Drop 1 y Drop 2; sin ese ancla rítmica el público no sabe dónde moverse. Evita este error clásico: Cambiar todos los timbres sin ancla. Consejo práctico. Conserva la célula rítmica.","quiz":[["En tu proyecto Neurofunk de 64 compases cambias a timbres agresivos nuevos al entrar al Drop 2. ¿Qué elemento debes anclar para mantener coherencia?",["Conservar la célula rítmica esencial de batería (Kick/Snare) y la línea base del Sub mientras varían los timbres superiores.","Reemplazar todos los instrumentos por acordes de piano sin ritmo.","Cambiar el BPM en mitad del Drop 2 y eliminar el Subgrave."],"Un hilo rítmico y grave reconocible permite experimentar salvajemente con diseño sonoro encima sin que el tema pierda unidad."]],"pair":[{"label":"Riff constante de 64 compases.","offset":0.3095836666666677,"duration":5.767249999999997},{"label":"Track Neurofunk con turnos y switches.","offset":0.2881246666666605,"duration":5.767250000000004}],"steps":["Crea dos respuestas","Edita el switch del segundo drop","Exporta y evalúa continuidad"],"task":"Crea dos respuestas","challenge":"Exporta y evalúa continuidad","refs":[["pwDw3Dqr8h4",106,"Molecular — All Systems (Track Breakdown · 1:46)","Minuto 1:46: recorrido real sobre un proyecto Neurofunk terminado con switches limpios entre secciones."],["fZAhJkswLEE",0,"Noisia — Stigma [Vision Recordings] (Neurofunk Drop)","Referencia de arquitectura Neurofunk: agresión extrema sostenida por pulso y subgrave inquebrantables de inicio a cierre."]]},{"title":"Proyecto Senior: Halftime","level":"S","goal":"Completar un arreglo pesado y espacioso.","why":"Elige una base halftime, desarrolla texturas y utiliza pausas para dar peso a las llegadas.","listen":"64 compases Halftime = textura reservada para el Breakdown + pausas limpias pre-drop que devuelven peso colosal.","detail":"Proyecto Halftime de 64 compases (c.15–18 cruce hacia Drop 1): B combina base pesada espaciada, un Breakdown (33–40) con Pads reservados y un regreso masivo al Drop 2 precedido de silencio pre-drop. Secreto Senior: en un track Halftime de 64 compases reserva un Pad o atmósfera orgánica limpia que SOLO suene dentro del Breakdown (compases 33–40); cuando ese paisaje se corta de golpe antes de la caída pesada del Drop 2, el contraste emocional es abrumador. Evita este error clásico: Confundir espacio con falta de ideas. Consejo práctico. Haz que cada regreso tenga una razón.","quiz":[["¿Para qué utilizas el Breakdown (compases 33–40) en un proyecto Halftime completo de 64 compases?",["Para retirar los bajos y batería densos revelando un Pad o textura reservada, preparando un silencio pre-drop hacia Drop 2.","Para subir todos los bajos +6 dB encima del Drop 1 sin descanso.","Para rellenar cada hueco libre con hi-hats rápidos a 174 BPM."],"El descanso da respiro auditivo y renueva la escala épica al regresar al groove espaciado del segundo drop."]],"pair":[{"label":"Groove halftime repetido.","offset":0.30895866666666827,"duration":5.767249999999997},{"label":"Track con espacio, descanso y regreso.","offset":0.29212466666666537,"duration":5.767250000000004}],"steps":["Retira capas del breakdown","Crea un pre-drop con silencio","Exporta y evalúa el peso del regreso"],"task":"Retira capas del breakdown","challenge":"Exporta y evalúa el peso del regreso","refs":[["8BgoqACLHcw",426,"DC Breaks — Sunshine (Pad del Breakdown · 7:06)","Minuto 7:06: técnica real de reservar un Pad atmosférico exclusivo para elevar el Breakdown antes del retorno."],["ogMNV33AhCY",0,"Pendulum — Witchcraft","Manejo maestro de contraste atmosférico en descanso y regreso implacable al cuerpo principal del track."]]},{"title":"Examen final: arreglo de 128 compases","level":"S","goal":"Entregar y auditar una versión musical larga.","why":"Planifica una estructura completa; evalúa identidad, energía, fraseo, transiciones y cierre. La rúbrica evalúa decisiones, no loudness.","listen":"Auditoría final 128 compases: escucha el WAV entero fuera del DAW, anota fallos por minuto:segundo, corrige 3 puntos y exporta entrega limpia.","detail":"Examen panorámico de 128 compases (c.31–34, salto Build → Drop 1): Intro DJ (1–16), Build (17–32), Drop 1 (33–64), Break (65–80), Build 2 (81–88), Drop 2 (89–120) y Outro DJ (121–128). A repite plano; B orquesta toda la obra. Secreto Senior: el examen definitivo no se aprueba mirando el Timeline en silencio; exporta un bounce WAV de tus 128 compases, cierra el portátil, escúchalo entero en auriculares anotando solo el minuto:segundo de 3 fallos reales, y vuelve a Vigilio Studio únicamente a corregir esos puntos antes de entregar WAV, MIDI y JSON. Evita este error clásico: Dar por terminado el track sin escucharlo completo. Consejo práctico. Revisa primero estructura, luego sonido y mezcla.","quiz":[["Tienes listos los 128 compases de tu examen final y pasas a auditoría Senior. ¿Qué validación real realizas antes de exportar Stems/WAV definitivos?",["Escuchar el bounce completo de principio a fin fuera del DAW anotando tiempos flojos de estructura/contraste y corregirlos con intención.","Insertar tres plugins aleatorios en el Master esperando que arreglen una transición rota.","Medir únicamente los LUFS del compás 40 sin escuchar ni la intro ni la salida."],"Escuchar como oyente fuera de la línea de tiempo revela de inmediato caídas de energía, repeticiones cansadas o cortes torpes."]],"pair":[{"label":"128 compases de material repetido.","offset":0.29637466666667145,"duration":5.767249999999997},{"label":"128 compases con intro, builds, dos drops, break y outro.","offset":0.30670866666666463,"duration":5.767250000000004}],"steps":["Elige género y escribe el brief","Corrige tres problemas con clips y automatización","Exporta WAV y MIDI, guarda JSON y anota cambios"],"task":"Elige género y escribe el brief","challenge":"Exporta WAV y MIDI, guarda JSON y anota cambios","refs":[["i2lju2x2g_Y",4499,"EDMProd — Sub Focus/Metrik Drop Arrangement (1:14:59)","Minuto 1:14:59: análisis completo de arquitectura y toma de decisiones en arreglos DnB de duración completa."],["tKi9Z-f6qX4",0,"deadmau5 — Strobe","Examen maestro mundial de forma larga: cada bloque justifica su existencia manteniendo tensión y emoción de principio a fin."]]}]);
