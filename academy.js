/* Academy v325 */
(()=>{
'use strict';
const launch=document.getElementById('vdAcademy'), tools=window.vdAcademyTools;
const host=document.createElement('aside');
host.id='vdLearn';host.hidden=true;host.setAttribute('aria-label','Vigilio Academy');
document.body.append(host);
function lessonMenu(event,frame){
 if(!window.__vdShowContextMenu||event.defaultPrevented||event.shiftKey||event.target.isContentEditable||event.target.closest('input,textarea,select,a[href]'))return;
 if(event.target.ownerDocument.getSelection()?.toString().trim())return;
 event.preventDefault();event.stopPropagation();
 const rect=frame?.getBoundingClientRect();
 const pointer=frame?{target:host,clientX:rect.left+event.clientX,clientY:rect.top+event.clientY,preventDefault(){}}:event;
 const items=[['prev','Clase anterior'],['next','Clase siguiente'],['save',$('save').textContent],['prefs','Panel y opacidad'],['mini',host.classList.contains('small')?'Restaurar Academy':'Minimizar Academy'],['close','Cerrar Academy']];
 window.__vdShowContextMenu(pointer,items.filter(([id])=>$(id).getClientRects().length).map(([id,label])=>({
  label,disabled:$(id).disabled,run:()=>$(id).click()
 })),{label:'Vigilio Academy',origin:frame||root.activeElement||launch,valid:()=>!host.hidden&&(!frame||frame===routeFrame)});
}
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id);
root.addEventListener('contextmenu',e=>lessonMenu(e));
root.innerHTML=`<style>
:host{position:fixed;z-index:2147483600;right:10px;top:60px;width:min(366px,96vw);height:min(690px,86dvh);min-width:min(285px,96vw);min-height:min(210px,90dvh);max-width:98vw;max-height:96dvh;display:flex;flex-direction:column;font:13px/1.52 system-ui;color:var(--vd-text,#edf5ff);background:var(--vd-panel,#171c26);border:1px solid #59758b;border-radius:13px;box-shadow:0 12px 42px #0007;overflow:hidden;color-scheme:dark}
.classIntro{overflow-wrap:anywhere;line-height:1.55}.classIntro summary{color:#97ede0}.classIntro h4,.classIntro b{color:#b3d9ff}.classIntro h4{font-size:1em;margin:10px 0 4px}.classIntro dl{display:grid;grid-template-columns:minmax(0,32%) 1fr;gap:1px;margin:8px 0}.classIntro dt,.classIntro dd{padding:6px;background:#17293b;margin:0}.classIntro dt{font-weight:700;color:#99ede0}.classIntro ol{margin:5px 0 10px;padding-left:21px}.classIntro li{margin-bottom:5px}.classIntro li::marker{color:#8cd9fc;font-weight:700}.classIntro .memory{background:#14342f;padding:8px;border-left:3px solid #7ae6cc;color:#edfdf9}
:host([hidden]),[hidden]{display:none!important}
:host(.small){height:auto!important;min-height:0}
:host(.small) main,:host(.small) footer,:host(.small) #grip{display:none}
:host(.through){pointer-events:none;opacity:.48!important}
:host(.through) header{pointer-events:auto}
*{box-sizing:border-box}header,footer,.row,nav{display:flex;align-items:center;gap:6px}
header,footer{padding:9px 10px;background:#172431;color:#ecf6ff}
main :is(button,select,[draggable="true"],canvas){-webkit-user-select:none;user-select:none}
header{cursor:move;touch-action:none;user-select:none}header strong{color:#84ecd7}
button,select{font:600 12px system-ui;min-width:0;max-width:100%;padding:7px;border:1px solid #536477;border-radius:7px;background:#202c3c;color:#f4f9ff;cursor:pointer}
button:hover,select:hover,button:focus-visible{border-color:#57caff}button:disabled{opacity:.5;cursor:default}
button[aria-pressed=true],.go{background:#135749;color:#d2fff5;border-color:#45c8a8}
main{-webkit-user-select:text;user-select:text;padding:12px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.row,nav,p,details{margin:0 0 10px}nav>* , .fill{flex:1}select{width:100%;text-overflow:ellipsis}
#title{margin:7px 0 4px;font-size:16px;line-height:1.3}small{font-size:11px}#pitch{white-space:nowrap;min-width:36px;text-align:center}#layer{flex:1}#confirm{width:100%}progress{width:100%;height:6px;accent-color:#42dcb7}
#opening{overflow-wrap:anywhere;line-height:1.55}
#opening h3{margin:0 0 3px;font-size:12px;color:#99edda}
#opening p{margin:0}
#opening .case{margin:10px 0;padding:9px 11px;border-radius:6px;background:#192f43;color:#e9f5ff;border-left:3px solid #80c8ff}
#opening .case h3{color:#aedaff}
#opening #outcome{padding-bottom:10px}
#opening button{width:100%;margin-bottom:9px}
#theory:focus-visible{outline:2px solid #82dfcf;outline-offset:2px}
#stage[hidden],#stage:empty{display:none}
#stage{display:flex;gap:6px;align-items:center;margin-bottom:8px}#stage b{border-radius:50%;height:22px;width:22px;text-align:center;background:#364459;color:white}#stage .past{background:#126457}#stage .now{background:#ffca70;color:#201700}
#prompt{padding:10px;background:#132c3b;color:#e4f6ff;border-left:3px solid #59cafa;border-radius:6px;margin-bottom:10px}
details{border:1px solid #72859b66;border-radius:8px;padding:9px}summary{cursor:pointer;font-weight:650}summary+*{margin-top:8px}p:last-child{margin-bottom:0}
#roll{display:block;width:100%;height:112px;background:#0d1723;border-radius:6px;margin:7px 0;touch-action:manipulation}
#answers button{width:100%;margin:3px 0;text-align:left}
#grip{position:absolute;right:0;bottom:0;cursor:nwse-resize;width:19px;height:18px;touch-action:none;background:repeating-linear-gradient(135deg,transparent 0 3px,#8caac3 3px 4px);clip-path:polygon(100% 0,100% 100%,0 100%)}
footer{padding-right:20px}input{min-width:0;accent-color:#53dabb}a{color:inherit}iframe{border:0;width:100%;aspect-ratio:16/9}
#routeHost iframe{display:block;width:100%;height:1px;aspect-ratio:auto;border:0}
#routeLabel{font-weight:650;color:#9aecd9;text-align:center;font-size:12px}
.route #score{font-variant-numeric:tabular-nums}
#catalog{container-type:inline-size;--tone:color-mix(in srgb,var(--vd-accent,#66e0ca) 65%,#90e6dc)}
.navTitle{display:flex;align-items:center;gap:10px;margin:1px 0 8px;font-size:10px;letter-spacing:1.25px;text-transform:uppercase;color:#afc2d6;font-weight:700}
.navTitle:after{content:"";flex:1;height:1px;background:#354455}
#catalog nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-bottom:14px}
#catalog button{display:flex;align-items:center;gap:8px;width:100%;min-height:40px;height:100%;padding:6px 9px;text-align:left;line-height:1.25;background:#172433;border-color:#2c4054;color:#e5edf7;font-weight:550}
#catalog svg{flex:none;width:18px;height:18px;color:var(--tone)}
#labs svg{color:#c6afff}
#catalog .num{color:#9cb1c8;font:600 10px ui-monospace,monospace}
#catalog button:hover{background:#22354a;border-color:#57748f}
#catalog button[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 16%,#0d1b28);border-color:var(--tone);color:white}
#catalog button[aria-pressed=true] .num{color:var(--tone)}
#catalog button:focus-visible{outline:2px solid var(--tone);outline-offset:1px}
@container (max-width:590px){#catalog nav{grid-template-columns:repeat(2,minmax(0,1fr))}#catalog button{padding:6px;gap:5px}}
@container (max-width:390px){#catalog button{font-size:11px;overflow-wrap:anywhere}#catalog svg{width:16px;height:16px}#catalog .num{font-size:9px}}
@container (max-width:305px){#catalog .num{display:none}}
@media(pointer:coarse){#catalog button{min-height:44px}}
#studyJump{margin:6px 0;color:#aee9f6}
#theoryTabs{padding-top:9px;border-top:1px solid #72859b66}
#theoryTabs button{padding-inline:3px}
#routeStatus{padding:9px;border:1px solid #705238;border-radius:7px}
#routeStatus button{width:100%;margin-top:6px}
#finder{display:flex;align-items:center;gap:6px;border:1px solid var(--vd-border-hi,#536477);background:var(--vd-input-bg,#101924);margin:9px 12px 0;padding:4px 6px;border-radius:9px;color:var(--vd-text,#edf5ff)}
#finder:focus-within{border-color:var(--vd-hl,#57caff)}
#finder svg{flex:none;color:var(--vd-hl,#57caff)}
#findTopic{flex:1;min-width:0;width:0;color:inherit;background:none;border:0;outline:none;font:13px system-ui;padding:6px 0}
#findTopic::placeholder{color:inherit;opacity:.72}
#findResults{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:10px 12px;scrollbar-width:thin}
:host(.searching) main,:host(.searching) footer,:host(.small) #finder,:host(.small) #findResults{display:none}
#findFilters,#findRecent{display:flex;gap:5px;flex-wrap:wrap;margin:6px 0}
#findFilters{display:grid;grid-template-columns:1fr 1fr}
#findFilters select{width:100%}
#findTopic::-webkit-search-cancel-button{display:none}
#findBack{white-space:nowrap}
#findRecent:empty{display:none}
@container(min-width:520px){#findFilters{grid-template-columns:1fr 1.5fr 1fr auto}}
::highlight(vd-academy-match){color:#102d25;background:#86f9cf}
#findCount{display:block;margin:8px 0;font-size:12px}
.findCard{display:grid;grid-template-columns:1fr auto;align-items:start;gap:4px;margin-bottom:6px}
.findCard button:first-child{display:grid;gap:4px;text-align:left;line-height:1.4;padding:10px;width:100%;overflow-wrap:anywhere}
.findCard button:last-child{font-size:19px;padding:5px 8px}
.findCard small{color:#86ceff}.findCard span{font-weight:400;opacity:.92}
.findCard mark{border-radius:2px;color:#adffeb;background:#195650}
#findMore{width:100%}
@media(pointer:coarse){#finder button,#findResults :is(button,select){min-height:44px}}
</style>
<header><strong class="fill">⠿ Vigilio Academy</strong><button id="prefs" title="Panel y opacidad">◐</button><button id="mini" title="Minimizar">−</button><button id="close" title="Cerrar">×</button></header>
<div id="finder">
 <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
 <input id="findTopic" type="search" autocomplete="off" maxlength="100" placeholder="Buscar clases, plugins o técnicas…" aria-keyshortcuts="Control+k Meta+k" aria-label="Buscar en Academy" aria-controls="findResults" aria-expanded="false" title="Buscar en Academy · Ctrl + K">
 <button id="findBack" hidden>← Resultados</button><button id="findClose" hidden aria-label="Cerrar resultados">✕</button>
</div>
<div id="findResults" hidden>
 <strong>¿Qué quieres aprender hoy?</strong>
 <div id="findRecent"></div>
 <div id="findFilters">
  <select id="findKind" aria-label="Contenido"><option value="">Todo</option><option value="lesson">Clases</option><option value="lab">Talleres</option><option value="plugin">Plugins</option><option value="project">Proyectos</option><option value="star">★ Favoritos</option></select>
  <select id="findCourse" aria-label="Curso de búsqueda"><option value="">Curso</option></select>
  <select id="findLevel" aria-label="Nivel de búsqueda"><option value="">Nivel</option></select>
  <button id="findReset">Limpiar</button>
 </div>
 <output id="findCount" aria-live="polite"></output><div id="findList"></div><button id="findMore" hidden>Mostrar 20 más</button>
</div>
<main>
<section id="settings" hidden>
<nav id="sizes"><button>Compacto</button><button>Normal</button><button>Ampliado</button></nav>
<label class="row">Opacidad<input id="alpha" type="range" min="40" max="100" class="fill"><output id="pct"></output></label>
<nav><button id="pin">Fijar</button><button id="pass">Tocar a través</button><button id="reset">Centrar</button></nav>
</section>
<div id="catalog">
<button id="studyMode" style="width:100%;margin-bottom:10px;color:var(--tone)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 9v6m5-10v14M12 2v20m5-16v12m5-9v6"/></svg> Modo Estudio · Producciones</button>
<div class="navTitle">Ruta de aprendizaje</div>
<nav id="paths" aria-label="Cursos"></nav>
<div class="navTitle">Talleres por especialidad</div>
<nav id="labs" aria-label="Talleres por especialidad"></nav>
</div><section id="masteryHost" hidden></section><div id="standardCourse">
<nav id="theoryTabs" aria-label="Teoría musical" hidden><button id="routeCourse">Curso · 168</button><button id="routeWorkshops">Talleres · 24</button></nav>
<div class="row"><select id="level" aria-label="Nivel"></select><select id="mode" aria-label="Modo"><option>Practicar</option><option>Aprender</option><option>Desafío</option><option>Repasar</option><option>Explorar</option></select></div>
<select id="lesson" aria-label="Clase"></select>
<select id="studyJump" hidden aria-label="Talleres prácticos"></select>
<div class="row"><progress class="fill" id="progress"></progress><small id="score"></small></div>
<div id="reviews"></div><div id="routeHost"></div>
<div id="routeStatus" role="status" hidden>No se pudo cargar el curso. Comprueba la conexión o actualiza la aplicación.<button id="routeRetry">Reintentar</button></div>
<section id="content">
<button id="backReview" hidden>← Volver al resumen</button><small id="duration" hidden></small><h2 id="title"></h2>
<section id="opening" aria-labelledby="title">
<h3 id="meaning" hidden>¿De qué trata?</h3><p id="why"></p>
<div id="illustration" class="case" hidden><h3>Ejemplo</h3><p id="scene"></p></div>
<div id="outcome" hidden><h3>Qué aprenderás</h3></div>
<details id="foundation" hidden><summary>Antes de practicar</summary><p id="recall"></p><div id="links" class="row" style="flex-wrap:wrap"></div></details>
<button type="button" id="toWorkshop" hidden>Ir al taller ↓</button>
</section>
<details class="classIntro" id="primer"><summary>Qué vas a aprender · paso a paso</summary>
<p id="objective"></p><dl id="vocabulary"></dl><h4 id="firstTitle"></h4><ol id="firstSteps"></ol><p id="extraExample"></p><div class="memory"><b>Recuerda</b> <span id="takeaway"></span></div></details>
<div id="stage"></div><section id="theory" tabindex="-1" aria-label="Taller de la clase" hidden></section><div id="classPath"><div id="prompt" role="status"></div>
<div id="answers"></div>
<section id="lab">
<nav><button id="a">▶ A</button><button id="b">▶ B</button><button id="stop">■ Parar</button></nav>
<b id="label"></b><svg id="roll" viewBox="0 0 320 112" preserveAspectRatio="none" role="img" aria-label="Piano Roll del ejemplo"></svg>
<div id="audioLab" hidden>
<section id="measurements" hidden>
<label class="row"><input id="match" type="checkbox"> Igualar RMS de A y B</label>
<details><summary>Niveles de entrada · A y B</summary><div id="results"></div><small>Medidas del fragmento completo antes del ajuste del monitor. El pico es de muestra. RMS indica el nivel cuadrático medio. Al igualar RMS se atenúa la versión más fuerte. Una correlación negativa indica posible cancelación al sumar en mono.</small></details></section>
<div id="spectrum" hidden><small>Onda original arriba · espectro de salida abajo</small><svg viewBox="0 0 320 48" style="display:block;width:100%;background:#0d1723;border-radius:5px" role="img" aria-label="Espectro de la escucha"><path id="bars" stroke="#73d9cb" stroke-width="3"/></svg><small class="row" style="justify-content:space-between"><span>20 Hz</span><span>200 Hz</span><span>2 kHz</span><span>20 kHz</span></small></div>
<select id="slice" aria-label="Escuchar segmento"><option value="0">Completo</option><option value="1">Primer cuarto</option><option value="2">Segundo cuarto</option><option value="3">Tercer cuarto</option><option value="4">Último cuarto</option></select>
<label id="dial" class="row"><span id="dialLabel"></span><input class="fill" id="amount" type="range" min="0" max="100"><small id="amountValue"></small></label>
<p id="hint"></p><nav><button id="neutral">↻ Original</button><button id="locate">◎ Mostrar dónde</button></nav><p id="location"></p>
<details><summary>Práctica en tres pasos</summary><p id="practiceText" style="white-space:pre-line"></p><small>Las instrucciones sobre stems, consolas, Ableton, Serum y otros plugins pertenecen al curso original. El panel reproduce las demostraciones y permite experimentar con ellas. Realiza los ajustes específicos en el dispositivo compatible.</small></details>
</div>
<div id="midi"><div class="row"><select id="layer" aria-label="Capa"></select><button id="down" title="Un semitono abajo">−</button><small id="pitch"></small><button id="up" title="Un semitono arriba">+</button></div>

<details><summary>Leer el dibujo · comparar A y B</summary>
<p>El tiempo avanza hacia la derecha. Una barra más alta suena más aguda y una más larga dura más. Las notas alineadas verticalmente empiezan juntas.</p>
<p>Cada color representa una capa. Escucha una sola y vuelve a activar todas para descubrir qué aporta. Los botones − y + cambian la altura de ambos ejemplos por semitonos.</p>
<p id="delta"></p>
<p>Do = C, Re = D, Mi = E, Fa = F, Sol = G, La = A, Si = B. Un sostenido (♯) sube una tecla y un bemol (♭) baja una. Cuenta también las negras.</p></details></div><p id="readout"></p>
</section>
<button id="confirm" class="go" hidden></button>
<p id="feedback" role="status"></p>
<details id="explain"><summary>Cómo funciona · ejemplo y criterio</summary><p id="detail" style="white-space:pre-line"></p><p id="listen"></p></details>
<details id="project"><summary>Practicar en mi Piano Roll</summary><p id="task"></p><p>Insertar crea una pista Synth con una copia MIDI de la capa elegida desde el compás 1. Usa el tempo y sonido del proyecto. Puedes deshacerlo.</p><nav><button id="insert">+ Insertar copia</button><button id="find">◎ Ubicar</button></nav><p id="check" role="status"></p></details>
<details><summary>Reto libre · usa tu propia música</summary><p id="challenge"></p></details>
</div><details id="video"><summary id="videoTitle"></summary><div id="player"></div></details>
</section></div></main>
<footer><button id="prev" title="Clase anterior">‹</button><span class="fill" id="routeLabel" hidden>Teoría musical</span><button id="again">↻ Reiniciar</button><button id="save" class="fill">☆ Repasar</button><button id="next" title="Clase siguiente">›</button></footer>
<div id="grip"></div>`;
// Icons are local, inherit the theme and keep the existing navigation IDs.
function tiles(group,items){
 for(const [id,number,label,path,full=label] of items){
  const b=document.createElement('button');
  b.id=id;b.title=(number?number+' · ':'')+full;b.setAttribute('aria-label',b.title);
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  if(number){
   const n=document.createElement('span');n.className='num';n.textContent=number;b.append(n)
  }
  const text=document.createElement('span');text.textContent=label;b.append(text);
  $(group).append(b)
 }
}
tiles('paths',[
 ['one','01','Teoría musical','M9 18V5l12-3v13M9 9l12-3M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0'],
 ['two','02','Composición','m4 16 13-13 4 4-13 13-5 1zM14 6l4 4M14 20h7'],
 ['arr','03','Arreglo','M3 4h10v4H3zM8 10h13v4H8zM3 16h14v4H3z'],
 ['sound','03.5','Diseño sonoro','M2 12h3l3-9 5 18 3-13 2 4h4'],
 ['production','04','Producción','M3 18V6m6 12V6m6 12V6m6 12V6M1 9h4m2 5h4m2-4h4m2 5h4'],
 ['mixing','05','Mixing','M5 3v5m0 5v8M3 8h4v5H3zM12 3v10m0 5v3m-2-8h4v5h-4zM19 3v2m0 5v11M17 5h4v5h-4z'],
 ['mastering','06','Mastering','M3 18a10 10 0 1 1 18 0H3zm9-4 5-6M6 12h1m5-6v1'],
 ['remixing','07','Remix','M2 6h4c5 0 7 12 12 12h4m-3-3 3 3-3 3M2 18h4l3-3m6-6 3-3h4m-3-3 3 3-3 3'],
 ['identity','08','Identidad','M3 12a9 9 0 0 1 18 0v2M7 19V12a5 5 0 0 1 10 0v6M11 21l1-9m9 5-1 2M3 16v1'],
 ['workflow','09','Workflow','M3 5l2 2 4-4m3 3h9M3 12l2 2 4-4m3 3h9M3 19l2 2 4-4m3 3h9','Workflow y finalización'],
 ['mastery','10','Dominio musical','M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-4 0h8'],
 ['openLab','','Por herramienta','M8 3h8m-6 0v6L3 20q0 1 2 1h14q2 0 2-1L14 9V3M7 14h10','Aprender por herramienta · Laboratorio 03.5']
]);
tiles('labs',[
 ['mixWorkshop','05','Mezcla','M3 18v-6h3v6zm7 0V4h3v14zm7 0V8h3v10z'],
 ['masterWorkshop','06','Mastering','M12 2a10 10 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0M5 12a7 7 0 0 1 7-7'],
 ['instWorkshop','11','Instrumentos','M2 5h20v14H2zM6 5v8m2 0V5m-1 8v6m8-14v8m2 0V5m-1 8v6m-4-14v14','Instrumentos virtuales'],
 ['modWorkshop','12','Automatización y modulación','M2 12q5-16 10 0t10 0M2 18h5m10-12h5','Automatización y modulación'],
 ['remixWorkshop','13','Producción y remix','M4 10V4h6m10 6V4h-6M4 14v6h6m10-6v6h-6M10 9l5 3-5 3z','Producción y remixing'],
 ['scienceWorkshop','14','Ingeniería y voz','M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8','Ingeniería de audio y producción vocal']
]);
const prefKey='vigilio.academy.1';
let prefs={done:{},stars:{},steps:{},last:[0,0],alpha:100};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefKey)))}catch{}
const save=()=>{try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{$('score').textContent='Sin guardado local'}};
const pending=new Map(),courses=[],levels=['Básico','Intermedio','Avanzado','Senior'];
let course=prefs.course||0,index=0,row,key,step=0,variant=0,shift=0,layer=-1,mode=0,clip=null,outlined;
let missing=-1,ctx,bus,frame,nodes=[],ticket=0;
const text=(id,v)=>$(id).textContent=v;
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',on);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function fit(){
 const r=host.getBoundingClientRect();
 host.style.left=clamp(prefs.x??innerWidth-r.width-12,0,innerWidth-r.width)+'px';
 host.style.top=clamp(prefs.y??60,0,innerHeight-r.height)+'px'
}
function size(){
 host.style.width=prefs.w?prefs.w+'px':'';host.style.height=prefs.h?prefs.h+'px':'';fit()
}
[360,480,720].forEach((width,i)=>$('sizes').children[i].onclick=()=>{prefs.w=width;size();save()});
function drag(el,resize){
 el.onpointerdown=e=>{
  if(prefs.pin||e.target.closest('button')||e.button)return;
  el.setPointerCapture(e.pointerId);
  const r=host.getBoundingClientRect();
  el.onpointermove=m=>{
   const x=m.clientX-e.clientX,y=m.clientY-e.clientY;
   if(resize){prefs.w=clamp(r.width+x,285,innerWidth);prefs.h=clamp(r.height+y,210,innerHeight);size()}
   else{prefs.x=r.left+x;prefs.y=r.top+y;fit()}
  };
  el.onlostpointercapture=()=>{el.onpointermove=null;save()}
 }
}
drag(root.querySelector('header'),false);drag($('grip'),true);
window.addEventListener('resize',()=>{if(!host.hidden)fit()});
$('alpha').value=prefs.alpha;
function alpha(){host.style.opacity=prefs.alpha/100;text('pct',prefs.alpha+'%')}
alpha();$('alpha').oninput=()=>{prefs.alpha=+$('alpha').value;alpha()};$('alpha').onchange=save;
$('reset').onclick=()=>{for(const k of ['w','h','x','y'])delete prefs[k];size();prefs.x=(innerWidth-host.offsetWidth)/2;prefs.y=(innerHeight-host.offsetHeight)/2;fit();save()};
pressed('pin',!!prefs.pin);
$('pin').onclick=()=>{prefs.pin=!prefs.pin;pressed('pin',prefs.pin);save()};
$('pass').onclick=()=>{host.classList.add('through');$('settings').hidden=true};
$('prefs').onclick=()=>{host.classList.remove('through');$('settings').hidden=!$('settings').hidden};
$('mini').onclick=()=>{const small=host.classList.toggle('small');if(small)stop();text('mini',small?'+':'−');$('video').open=false;fit()};
let theory,decisionLab;
function stop(){
 decisionLab?.stop();
 routeCommand('stop');theory?.stop();
 filter=wet=dry=dsp=analyser=fft=null;$('spectrum').hidden=true;
 ticket++;cancelAnimationFrame(frame);
 for(const n of nodes){try{n.stop()}catch{}}
 nodes=[];bus?.disconnect();bus=null;
 $('head')?.remove()
}
const active=()=>row.pair[variant];
const notes=()=>active().notes.filter(n=>layer<0||n[0]===layer);
const note=p=>tools.name(p);
const time=(s,r)=>s+(Math.floor(s)%2?r.swing/100:0);
function roll(){
 const r=active(),list=notes(),p=list.map(n=>n[1]),min=Math.min(...p),max=Math.max(...p);
 let svg='';
 for(let i=0;i<r.length;i+=4)svg+='<path stroke="'+(i%16?'#253747':'#516073')+'" d="M'+(320*i/r.length)+' 0v112"/>';
 list.forEach(([l,p,s,d,v],i)=>{
  const gap=variant===1&&r.notes.indexOf(list[i])===missing;
  svg+='<rect data-i="'+i+'" x="'+320*time(s,r)/r.length+'" y="'+(4+94*(max-p)/Math.max(1,max-min))+'" width="'+Math.max(2,320*d/r.length-1)+'" height="9" rx="2" opacity="'+(.45+.55*v/127)+'" fill="'+(gap?'#fff':['#62cfff','#62e5b9','#ffa65b','#e694fb','#f6db71'][l])+'" '+(gap?'stroke="#ff953d" stroke-width="3"':'')+'/>'
 });
 $('roll').innerHTML=svg;text('label',r.label+' · '+r.bpm+' BPM');
 text('readout',list.length?list.length+' notas · Toca una barra para ver su nota y duración.':'Lienzo vacío · compara el silencio con B.');
 text('pitch',(shift>0?'+':'')+shift+' st');
 pressed('a',variant===0);pressed('b',variant===1)
}
function select(v){
 stop();variant=v;const set=new Set(active().notes.map(n=>n[0]));
 if(!set.has(layer))layer=-1;
 $('layer').replaceChildren(new Option('Todas las capas','-1'),...[...set].sort().map(l=>new Option('Capa '+(l+1),l)));
 $('layer').value=layer;roll()
}
$('roll').onclick=e=>{
 if(course>=2)return;
 const n=notes()[e.target.dataset.i];if(!n||variant===1&&active().notes[missing]===n)return;
 text('readout',note(n[1]+shift)+' · MIDI '+(n[1]+shift)+' · paso '+(n[2]+1)+' · '+n[3]+' × 1/16 · velocidad '+n[4])
};
$('layer').onchange=()=>{stop();layer=+$('layer').value;roll()};
for(const [id,d] of [['up',1],['down',-1]])$(id).onclick=()=>{stop();shift=clamp(shift+d,-12,12);roll()};
async function play(v){
 if(course>=2)return recorded(v);
 select(v);const id=ticket,r=active(),list=notes();
 if(list.length){
  ctx??=new AudioContext();await ctx.resume();if(ticket!==id)return;
  bus=ctx.createGain();bus.gain.value=.068;bus.connect(ctx.destination);
  const unit=15/r.bpm,start=ctx.currentTime+.04;
  for(const event of list){
   if(v===1&&r.notes[missing]===event)continue;
   const [l,p,s,d,velocity]=event;
   const osc=ctx.createOscillator(),amp=ctx.createGain(),m=r.mix?.[l];
   osc.type=m?.[3]||['sine','triangle','triangle'][l];
   osc.frequency.value=440*2**((p+shift-69)/12);
   const at=start+time(s,r)*unit,end=at+Math.max(.035,d*unit);
   amp.gain.value=0;amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(velocity/127*(m?m[0]/65:1),at+.009);
   amp.gain.setTargetAtTime(0,end-.019,.009);
   osc.connect(amp).connect(bus);osc.start(at);osc.stop(end+.036);nodes.push(osc)
  }
  $('roll').insertAdjacentHTML('beforeend','<path id="head" stroke="white" d="M0 0v112"/>');
  const draw=()=>{
   const f=(ctx.currentTime-start)/(r.length*unit);
   if(f>=1){$('head')?.remove();nodes=[];return}
   $('head')?.setAttribute('transform','translate('+Math.max(0,f*320)+' 0)');frame=requestAnimationFrame(draw)
  };draw()
 }
 if((mode===0||mode===3)&&step===v)advance()
}
for(const [id,v] of [['a',0],['b',1]])$(id).onclick=()=>play(v).catch(()=>text('feedback','No se pudo iniciar el audio. Vuelve a pulsar para intentar de nuevo.'));
$('stop').onclick=stop;
// Course recordings are only requested on first listen. Keep only the current lesson's A/B pair.
const codes=['01','02','03','03.5','04','05','06','07','08','09'],tabs=['one','two','arr','sound','production','mixing','mastering','remixing','identity','workflow','mastery'];
let pack,blind,heard=false,decoded=[],cut=0,filter,wet,dry;
const pairRequests=new Map();
window.vdCourseAudio=(code,i,clips)=>{
 const request=pairRequests.get(code+'/'+(i+1));
 if(request?.script===document.currentScript&&clips.length===2)request.clips=clips;
};
function fetchPair(code,i){
 const id=code+'/'+(i+1);
 if(pack?.id===id)return Promise.resolve(pack.clips);
 if(pairRequests.has(id))return pairRequests.get(id).promise;
 const script=document.createElement('script'),request={script};
 script.src='./academy-audio/'+id+'.js';
 request.promise=new Promise((resolve,reject)=>{
  script.onload=script.onerror=()=>{
   pairRequests.delete(id);script.remove();
   if(!request.clips){reject(Error('Audio no disponible. Comprueba la conexión y pulsa de nuevo.'));return}
   if(!host.hidden&&codes[course]===code&&index===i)pack={id,clips:request.clips};
   resolve(request.clips);
  };
 });
 pairRequests.set(id,request);document.head.append(script);return request.promise
}
function exercise(){
 return course>=2&&(mode===0||mode===3)
}
// These processors modify only the recorded example, never the project graph.
let kind,analyser,fft,dsp,segment;
// Full excerpt statistics. No measurements include the protective monitor gain.
let stats=[];
function measure(buffer,r){
 const l=buffer.getChannelData(0),right=buffer.getChannelData(buffer.numberOfChannels>1?1:0);
 const a=Math.round(buffer.sampleRate*r.offset),b=Math.min(buffer.length,a+Math.round(buffer.sampleRate*r.duration));
 let ll=0,rr=0,lr=0,peak=0;
 for(let i=a;i<b;i++){
  const x=l[i],y=right[i];
  ll+=x*x;rr+=y*y;lr+=x*y;peak=Math.max(peak,Math.abs(x),Math.abs(y))
 }
 const rms=Math.sqrt((ll+rr)/(2*(b-a)));
 const db=x=>20*Math.log10(Math.max(1e-8,x));
 return {rms,level:db(rms),peak:db(peak),crest:db(peak)-db(rms),corr:ll*rr>0?lr/Math.sqrt(ll*rr):null}
}
function meter(secret){
 const box=$('results');box.replaceChildren();
 if(secret)return;
 stats.forEach((s,i)=>{
  if(!s)return;
  const line=document.createElement('p');
  line.textContent=(i?'B':'A')+' · Pico '+s.peak.toFixed(1)+' dBFS · RMS '+s.level.toFixed(1)+' dBFS · Cresta '+s.crest.toFixed(1)+' dB · Correlación '+(s.corr===null?'—':s.corr.toFixed(2));
  box.append(line)
 })
}
$('match').onchange=()=>{if(!exercise()||step!==3)recorded(variant)};
function advancedLab(){
 const v=row.vis;
 if(course===7){
  if(/pitch|tempo|warp|formant|house_dnb|samplebass|harmony/.test(v))return 'pitch';
  if(/chop|glitch|drums|granular|half|micro|variation|dialogue|neuro/.test(v))return 'chop';
  if(/clean|bleed|mix/.test(v))return 'high';
  if(/bass/.test(v))return 'low';
  if(/trans|resample|double/.test(v))return 'echo';
  if(/spectral/.test(v))return 'notch';
  segment=1+index%4;return 'section'
 }
 if(/stereo|phase|mid_side|mas_ms/.test(v))return 'width';
 if(/comp|parallel|limiter|crest|chain/.test(v))return 'compress';
 if(/sat|clip|oversample|order/.test(v))return 'drive';
 if(/eq|mask|spectrum|mud/.test(v))return 'bell';
 if(/hp_/.test(v))return 'high';
 if(/sub|multi|band|df_focus/.test(v))return 'low';
 if(/sidechain|gate/.test(v))return 'chop';
 if(/reverb|delay|auto_fx/.test(v))return 'echo';
 if(/transient/.test(v))return 'attack';
 return 'gain'
}
function selectLab(){
 if(course>=4&&course<=9)return 'mix';
 if(course>=5)return advancedLab();
 if(course===2){
  segment=/intro|entradas|anticipaci/i.test(row.title)?1:/salida|outro|fill|final|impact|cierre|transici/i.test(row.title)?4:/drop|contraste|respuesta/i.test(row.title)?3:2;
  return 'section'
 }
 const groups=course===3?{
  pitch:[3,4,5,11,39,72,75,87,91],
  gain:[6,18,38,95],attack:[16,23,50,51,64,82,88,89,92],tail:[17,19,43,69],
  high:[15,21,63],low:[20,24,65,84],notch:[59,80],
  echo:[42,67,68],motion:[22,28,29,34,35,47,56,57,83,90],
  drive:[32,40,66,79,81],tone:[1,2,9,13,14,25,33,44,48,60,78]
 }:{
  gain:[3,37,38],low:[4,5,15,35],attack:[7,36],pitch:[8,20,28],tail:[9,26],
  echo:[25],motion:[18,23,24,32],notch:[17,21],tone:[2,12,29,30]
 };
 return Object.keys(groups).find(k=>groups[k].includes(index+1))||(course===3?'tone':'drive')
}
const experiments={
 mix:['B → C','30–50 %','Acerca la propuesta al ajuste extremo. El recorrido porcentual interpola el parámetro de esta clase.'],
 // name, target, audible objective, display
 tone:['Paso bajo','270–1860 Hz','Baja el corte y escucha cuándo se apagan los armónicos agudos.',x=>x===100?'Directo':Math.round(70*240**(x/100))+' Hz'],
 high:['Paso alto','30–50 %','Retira el grave para distinguir ruido y ataque.'],
 low:['Aislar graves','30–50 %','Aísla el cuerpo grave con un paso bajo entre 100 y 140 Hz.'],
 notch:['Muesca','30–50 %','Desplaza una banda de rechazo por los medios. Busca dónde pierde carácter la nota.'],
 gain:['Nivel','30–50 %','Atenúa entre 6 y 10 dB. Distingue un cambio de intensidad de un cambio de timbre.',x=>'−'+(x/5).toFixed(1)+' dB'],
 pitch:['Afinación','+3 a +5 st','Sube la velocidad de lectura. La nota sube y el fragmento se acorta. No conserva la duración.',x=>'+'+(x/10).toFixed(1)+' st'],
 attack:['Entrada','150–250 ms','Suaviza el inicio de la grabación. Compara el primer ataque con el original.',x=>x*5+' ms'],
 tail:['Salida','30–50 %','Apaga la última parte del fragmento progresivamente y comprueba cuánto espacio queda.'],
 motion:['Trémolo','3–5 Hz','Modula el volumen con un LFO. Cuenta las pulsaciones sin cambiar la nota.',x=>(x/10).toFixed(1)+' Hz'],
 echo:['Eco','180–300 ms','Añade una repetición del sonido y comprueba si tapa el siguiente ataque.',x=>x*6+' ms'],
 width:['Reducir ancho','30–50 %','Acerca ambos canales al centro. A 100 % escucha la suma mono. Comprueba qué elementos pierden presencia.'],
 compress:['Umbral','−30 a −18 dB','Suelta para escuchar la compresión 4:1. Compara el ataque y el cuerpo con la señal original.',x=>x?'−'+(x*.6).toFixed(1)+' dB':'Directo'],
 chop:['Corte rítmico','30–50 %','Divide el fragmento en 16 pulsos iguales y atenúa la segunda mitad de cada uno. Suelta para oír los cambios.'],
 bell:['EQ · 300 Hz','−5 a −3 dB','Recorta los medios graves. Compara claridad y cuerpo antes de decidir cuánto retirar.',x=>'−'+(x/10).toFixed(1)+' dB'],
 drive:['Saturación','20–45 %','Añade saturación en paralelo. Compara el ataque y vigila el nivel.']
};
function control(){
 const x=+$('amount').value;
 const fmt=experiments[kind]?.[3];
 text('amountValue',fmt?fmt(x):x+' %');
 if(!dsp||!ctx)return;
 const now=ctx.currentTime;
 const smooth=(param,v)=>param.setTargetAtTime(v,now,.008);
 if(filter){
  const hz={tone:70*240**(x/100),high:40*35**(x/100),low:40+x*2,notch:120*40**(x/100)}[kind];
  smooth(filter.frequency,hz);
  const on=kind==='tone'?x!==100:x!==0;
  smooth(wet.gain,+on);smooth(dry.gain,+!on)
 }else if(kind==='bell')smooth(dsp.gain,-x/10);
 else if(kind==='drive'||kind==='width'){
  smooth(wet.gain,x/100);smooth(dry.gain,1-x/100)
 }else if(kind==='gain')smooth(dsp.gain,10**(-x/100));
 else if(kind==='echo'){smooth(dsp.delayTime,x*.006);smooth(wet.gain,x?.36:0)}
 else if(kind==='motion'){smooth(dsp.frequency,x/10);smooth(wet.gain,x?.38:0);smooth(dry.gain,x?.62:1)}
}
function applied(){
 const x=+$('amount').value;
 return kind==='section'?cut===segment:kind==='tone'?Math.round(70*240**(x/100))>=270&&Math.round(70*240**(x/100))<=1860:
 kind==='drive'?x>=20&&x<=45:x>=30&&x<=50
}
$('amount').oninput=control;
$('amount').onchange=()=>{
 control();
 if((kind==='mix'&&(!exercise()||step===4))||(exercise()&&step===4&&applied())||(['pitch','attack','tail','compress','chop'].includes(kind)&&bus))recorded(exercise()&&step===4?1:variant)
};
$('locate').onclick=()=>{
 clearMark();
 const remixPath=()=>{
  const n=index+1;
  if([3,5,7,15,27].includes(n))return ['vdAeWarpBtn','Abre un clip de audio y busca Warp. Ajusta el BPM de origen antes de mover anclas.'];
  if([6,9,13,14,29,34].includes(n))return ['vdAeSliceDetectBtn','Abre un clip de audio. Detecta ataques y revisa cada corte antes de enviarlo a pads.'];
  if([4,8,17,18,25,36,46].includes(n))return ['vdTabDevRoll','Piano Roll · abre el clip MIDI y comprueba el motivo contra los acordes.'];
  if([11,21,28,30,31,32,33,35,42,47].includes(n))return ['vdTabDevSerum','Vigilio Synth · selecciona una pista de sintetizador y compara el timbre en contexto.'];
  if([24,37,38,40].includes(n))return ['vdAutoToggleBtn','Automatización · compara la respuesta del segundo drop con la primera.'];
  if([16,26,39,45].includes(n))return ['vdViewMixBtn','Mixer · aísla la pareja de pistas y devuelve el resto para comparar.'];
  if([44,49,50].includes(n))return ['vdExportDdBtn','Exportar · comprueba rango, formato y stems antes de entregar.'];
  return ['vdViewArrBtn','Arrangement · duplica una frase y cambia la segunda sin borrar el original.']
 };
 const path=course===9?([26,37,46,47,49,50].includes(index+1)?['vdExportDdBtn','Exportar · confirma rango y medios antes de entregar.']:[4,17,31,32,35,45].includes(index+1)?['vdViewMixBtn','Mixer · compara la ruta y el estado de las pistas.']:['vdViewArrBtn','Arrangement · comprueba entradas, huecos y cierres.']):course===8?(['hats','drum','groove','rhythm','motif'].includes(row.vis)?['vdTabDevRoll','Piano Roll · abre un clip y conserva el inicio de la frase.']:index>=37?['vdViewArrBtn','Arrangement · compara dos frases y deja una decisión fija.']:['vdTabDevSerum','Vigilio Synth · selecciona una pista Synth para comparar articulación y movimiento.']):course===5?['vdViewMixBtn','Mixer · localiza el canal y compara su nivel con el bus de salida.']:course===6?['vdViewUtilBtn','Master · Utility y SPAN. Compara el nivel con los efectos activados y en bypass.']:course===7?remixPath():course===2?(/session|escenas/i.test(row.title)?['vdViewSessBtn','Session · trabaja con escenas y clips.']:['vdViewArrBtn','Arrangement · compara cuándo entran y salen las capas.']):course===3?['vdTabDevSerum','Selecciona una pista Vigilio Synth y abre su pestaña inferior. Compara una nota sostenida con y sin el ajuste.']:['vdTabDockChain','Selecciona una pista y abre Device Chain. Alterna el efecto en bypass antes de tocar el siguiente.'];
 let el=document.getElementById(path[0]);
 if(!el?.getClientRects().length)el=document.getElementById(course>=7?'vdViewArrBtn':course===3?'vdAddSerumBtn':'vdQuickFxBtn');
 text('location',path[1]);
 if(!el?.getClientRects().length)return;
 el.scrollIntoView({block:'nearest',inline:'nearest'});outlined=el;el.dataset.acOld=el.style.outline;el.style.outline='3px solid #ffa948';
 setTimeout(()=>{if(outlined===el)clearMark()},5000)
};
function wire(src,clean,start,length){
 filter=wet=dry=dsp=null;
 if(clean||kind==='mix'||kind==='section'){src.connect(bus);return}
 const x=+$('amount').value;
 if(['pitch','attack','tail','gain'].includes(kind)){
  dsp=ctx.createGain();src.connect(dsp).connect(bus);
  if(kind==='pitch')src.playbackRate.value=2**(x/120);
  if(kind==='attack'&&x){dsp.gain.setValueAtTime(0,start);dsp.gain.linearRampToValueAtTime(1,start+x*.005)}
  if(kind==='tail'&&x){dsp.gain.setValueAtTime(1,start+length*(1-x/100));dsp.gain.linearRampToValueAtTime(0,start+length)}
  control();return
 }
 wet=ctx.createGain();dry=ctx.createGain();
 src.connect(dry).connect(bus);
 if(kind==='chop'){
  dry.gain.value=0;
  dsp=ctx.createGain();src.connect(dsp).connect(bus);
  const pulse=length/16;
  for(let i=0;i<16;i++){
   const at=start+i*pulse,end=at+pulse;
   dsp.gain.setValueAtTime(1,at);
   dsp.gain.setValueAtTime(1,at+pulse*.48);
   dsp.gain.linearRampToValueAtTime(1-x/100,at+pulse*.52);
   dsp.gain.setValueAtTime(1-x/100,end-.003);dsp.gain.linearRampToValueAtTime(1,end)
  }
  return
 }
 if(kind==='width'){
  // Mono downmix as the wet branch, preserving dry stereo at zero.
  dsp=ctx.createGain();dsp.channelCountMode='explicit';dsp.channelCount=1;
  src.connect(dsp).connect(wet).connect(bus);control();return
 }
 if(kind==='compress'){
  if(!x)return;
  dsp=ctx.createDynamicsCompressor();dsp.threshold.value=-x*.6;dsp.knee.value=4;dsp.ratio.value=4;dsp.attack.value=.008;dsp.release.value=.15;
  dry.gain.value=0;src.connect(dsp).connect(bus);return
 }
 if(kind==='bell'){
  dsp=ctx.createBiquadFilter();dsp.type='peaking';dsp.frequency.value=300;dsp.Q.value=1;
  dry.gain.value=0;wet.gain.value=1;src.connect(dsp).connect(wet).connect(bus);control();return
 }
 if(kind==='motion'){
  dsp=ctx.createOscillator();dsp.connect(wet).connect(dry.gain);dsp.start(start);dsp.stop(start+length);nodes.push(dsp)
 }else{
  wet.connect(bus);wet.gain.value=0;
  if(kind==='drive'){
   dsp=ctx.createWaveShaper();dsp.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i-1024)/128)*.26)
  }else if(kind==='echo')dsp=ctx.createDelay(1);
  else{
   dsp=filter=ctx.createBiquadFilter();filter.type=kind==='notch'?'notch':kind==='high'?'highpass':'lowpass';
   filter.Q.value=kind==='notch'?1.2:-3
  }
  src.connect(dsp).connect(wet)
 }
 control()
}
function spectrum(){
 if(!analyser)return;
 analyser.getByteFrequencyData(fft);
 let path='';
 for(let i=0;i<64;i++){
  const bin=Math.floor(20*1000**(i/64)*analyser.fftSize/ctx.sampleRate);
  const end=Math.min(fft.length,Math.ceil(20*1000**((i+1)/64)*analyser.fftSize/ctx.sampleRate));
  let y=0;for(let k=bin;k<end;k++)y=Math.max(y,fft[k]);
  path+='M'+(i*5+2)+' 46v-'+Math.round(44*y/255)
 }
 $('bars').setAttribute('d',path)
}
function plot(data,offset,length){
 const samples=data.getChannelData(0),a=Math.floor(offset*data.sampleRate),stride=length*data.sampleRate/160;
 let path='';
 for(let i=0;i<160;i++){
  let peak=0;
  for(let j=a+Math.floor(i*stride);j<Math.min(samples.length,a+(i+1)*stride);j++)peak=Math.max(peak,Math.abs(samples[j]));
  const h=Math.min(52,Math.max(.6,Math.sqrt(peak)*55));
  path+='M'+(i*2+1)+' '+(56-h)+'v'+2*h
 }
 $('roll').innerHTML='<path stroke="'+(variant?'#fabc73':'#69dfce')+'" stroke-width="1.6" d="'+path+'"/><path id="head" stroke="white" d="M0 0v112"/>'
}
// In these lessons the difference is the level itself. Matching erases the clue.
const levelPair=()=>course===5&&[2,46,48,50].includes(index+1)||course===6&&[2,5,16,36].includes(index+1);
function monitorGain(v,match,both){
 if(kind!=='mix')return .65;
 // Attenuate the louder example to match. Leave the same peak headroom on both.
 const target=match?Math.min(stats[0].rms,stats[1].rms):0;
 const scale=s=>match?target/Math.max(1e-8,s.rms):1;
 const peak=s=>scale(s)*10**(s.peak/20);
 const highest=both?Math.max(peak(stats[0]),peak(stats[1])):peak(stats[v]);
 return Math.min(.35,.7/Math.max(1e-8,highest))*scale(stats[v])
}
async function recorded(v,secret=false){
 stop();const id=ticket,r=row.pair[v],code=codes[course];
 const audio=ctx??=new AudioContext();
 text('readout','Preparando escucha…');
 try{
  await audio.resume();if(id!==ticket)return;
  const match=course>=4&&$('match').checked&&(!levelPair()||!$('match').disabled);
  const both=match||levelPair();
  for(const slot of both?[0,1]:[v]){
   if(course>=4&&course<=9){
    const data=await theory.example(slot,!secret&&slot?+$('amount').value:0);
    if(id!==ticket)return;
    decoded[slot]=data;stats[slot]=measure(data,{offset:0,duration:data.duration});continue
   }
   if(decoded[slot])continue;
   const clips=await fetchPair(code,index);if(id!==ticket)return;
   const bytes=Uint8Array.from(atob(clips[slot]),c=>c.charCodeAt(0));
   const data=await audio.decodeAudioData(bytes.buffer);
   if(id!==ticket)return;
   decoded[slot]=data;
   if(course>=5)stats[slot]=measure(data,row.pair[slot])
  }
  if(course>=4)meter(secret||exercise()&&step===3);
  const monitor=monitorGain(v,match,both);
  const data=decoded[v],partial=!secret&&kind==='section'&&cut>0;
  const trial=exercise()&&step===4&&v===1&&applied()&&!secret;
  const span=kind==='mix'?data.duration:r.duration/(partial?4:1),offset=kind==='mix'?0:r.offset+(partial?(cut-1)*span:0);
  const length=span/(!secret&&kind==='pitch'?2**(+$('amount').value/120):1);
  const src=audio.createBufferSource();src.buffer=data;nodes.push(src);
  const start=audio.currentTime+.025;
  bus=audio.createGain();bus.connect(audio.destination);
  bus.gain.value=0;bus.gain.setValueAtTime(0,start);bus.gain.linearRampToValueAtTime(monitor,start+.008);
  bus.gain.setValueAtTime(monitor,start+length-.01);bus.gain.linearRampToValueAtTime(0,start+length);
  wire(src,secret,start,length);
  if(!secret){
   analyser=audio.createAnalyser();analyser.fftSize=4096;analyser.smoothingTimeConstant=.62;
   fft=new Uint8Array(analyser.frequencyBinCount);bus.connect(analyser);$('spectrum').hidden=false
  }
  $('roll').innerHTML='';
  if(!secret){variant=v;plot(data,offset,span)}
  text('label',secret?'Escucha a ciegas':r.label);
  pressed('a',!secret&&!v);pressed('b',!secret&&!!v);
  text('readout',secret?'Identifica la versión sin mirar la forma de onda.':length.toFixed(1)+' s · '+(partial?'Fragmento '+cut+' / 4':'Ejemplo completo'));
  src.onended=()=>{
   if(id!==ticket)return;
   $('head')?.remove();nodes=[];bus.disconnect();bus=filter=wet=dry=dsp=analyser=fft=null;
   if((course===2||course===3)&&!secret)theory?.reference?.();
   if(!exercise())return;
   if(secret){heard=true;guide()}
   else if(trial&&step===4&&applied())advance();
   else if(!partial&&step===v)advance();
   else if(partial&&step<2)text('readout','Vuelve a Completo para validar la escucha.')
  };
  src.start(start,offset,span);
  if(!secret){
   const draw=()=>{
    if(id!==ticket)return;
    const f=(audio.currentTime-start)/length;if(!host.classList.contains('small'))spectrum();
    $('head')?.setAttribute('transform','translate('+Math.max(0,f*320)+' 0)');
    if(f<1)frame=requestAnimationFrame(draw)
   };draw()
  }
 }catch(e){if(id===ticket)text('readout',e.message)}
}
function resetLab(){
 stop();cut=0;$('slice').selectedIndex=0;$('amount').value=kind==='tone'?100:0;control()
}
$('slice').onchange=()=>{cut=+$('slice').value;recorded(exercise()&&step===4?1:variant)};
$('neutral').onclick=()=>{
 $('match').checked=false;resetLab();text('readout','Escucha original restablecida. Pulsa A o B para comparar.');
 if(exercise()&&step===5)advance()
};
function setupLab(){
 kind=course>=2?selectLab():null;
 text('location','');decoded=[];blind=null;heard=false;resetLab();variant=exercise()&&step===4?1:0;
 const real=course>=2;
 for(const id of ['midi','project'])$(id).hidden=real;
 $('audioLab').hidden=!real;
 $('roll').setAttribute('aria-label',real?'Onda de audio':'Piano Roll del ejemplo');
 if(!real)return;
 pressed('a',false);pressed('b',false);
 $('slice').hidden=kind!=='section';$('dial').hidden=kind==='section';
 stats=[];$('results').replaceChildren();$('measurements').hidden=course<4;$('match').checked=false;
 text('dialLabel',experiments[kind]?.[0]||'');
 text('hint',kind==='section'?'Aísla un cuarto de la grabación. Cada corte representa tiempo, no un número fijo de compases.':experiments[kind][2]+' El ajuste afecta solo a la escucha.');
 $('roll').innerHTML='';text('label','A · Referencia / B · Cambio');
 if(levelPair())text('hint','Escucha el cambio de nivel. En la prueba A/B/X se conserva la diferencia de volumen. Al igualar RMS puede desaparecer.');
 if(course===3&&index===6)text('hint','Al invertir la fase de una de las ondas, la suma casi desaparece. Mantén el volumen de escucha al comparar.');
 text('readout','Escucha en el panel sin modificar el proyecto.');
 text('task',row.steps.join(' '));text('practiceText',row.steps.map((s,i)=>(i+1)+'. '+s).join('\n\n'))
}
function earTest(prefix){
 if(blind===null)blind=Math.random()<.5?0:1;
 text('prompt',prefix+'Escucha sin pistas visuales. ¿Es la versión A o B?');
 const button=document.createElement('button');button.textContent='▶ Escuchar X · sin efectos de prueba';button.onclick=()=>recorded(blind,true);$('answers').append(button);
 for(const i of [0,1]){
  const b=document.createElement('button');b.textContent='Creo que es '+(i?'B':'A');b.disabled=!heard;
  b.onclick=()=>{
   if(i===blind){variant=1;text('label',row.pair[1].label);text('readout','Prueba el ajuste sobre B.');advance();text('feedback','✓ '+row.pair[i].label)}
   else{heard=false;guide();text('feedback','Escucha otra vez. '+row.listen)}
  };$('answers').append(b)
 }
}
function score(){
 if(course===1){
  const all=courses[1],level=$('level').value;
  const done=all.filter((_,i)=>prefs.done['1-'+i]);
  const match=r=>level==='saved'?prefs.stars['1-'+all.indexOf(r)]:!level||r.level===level;
  const n=done.filter(match).length,total=all.filter(match).length;
  $('progress').max=total;$('progress').value=n;
  text('score',(level?n+' / '+total+(level==='saved'?' guardadas · ':' del nivel · '):'')+done.length+' / '+all.length+' en total');return
 }
 const total=courses[course].length,count=courses[course].filter((_,i)=>prefs.done[course+'-'+i]).length;
 $('progress').max=total;$('progress').value=count;text('score',count+' / '+total+(course===9?' cuestionarios · '+Object.values(prefs.workflow?.progress||{}).filter(v=>v.free).length+' talleres':course===8?' cuestionarios · '+Object.values(prefs.identity||{}).filter(v=>v.free).length+' talleres':course===7?' cuestionarios · '+Object.values(prefs.remixing||{}).filter(v=>v.free).length+' talleres':course===6?' cuestionarios · '+Object.values(prefs.mastering||{}).filter(v=>v.free).length+' talleres':course===4?' cuestionarios · '+Object.values(prefs.production||{}).filter(v=>v.free).length+' talleres':course===5?' cuestionarios · '+Object.values(prefs.mix||{}).filter(v=>v.free).length+' talleres':course===3?' cuestionarios · '+Object.values(prefs.sound||{}).filter(w=>w.ear&&w.built&&w.free).length+' talleres':course===2?' rutas · '+Object.values(prefs.arrange||{}).filter(w=>w.free).length+' talleres':course===1?' cuestionarios · '+Object.values(prefs.compose||{}).filter(w=>w.ear&&w.wins?.every(Boolean)).length+' talleres':course?' clases':' cuestionarios · '+Object.values(prefs.workshop||{}).filter(w=>w.ear&&w.wins?.every(Boolean)).length+' talleres'))
}
function compositionStars(){
 if(course!==1)return;
 const level=$('level'),count=courses[1].filter((_,i)=>prefs.stars['1-'+i]).length;
 let saved=level.querySelector('option[value="saved"]');
 if(count){
  if(!saved){saved=new Option('','saved');level.add(saved)}
  saved.textContent='★ Guardadas · '+count
 }else saved?.remove()
}
function markStar(){
 compositionStars();
 pressed('save',!!prefs.stars[key]);text('save',prefs.stars[key]?'★ Guardada':'☆ Repasar')
}
function advance(){
 step++;prefs.steps[key]=step;
 if(step===row.quiz.length+(course>=2?8:4)){prefs.done[key]=true;score()}
 save();guide()
}
// Compare the actual musical events, independent of their storage order.
function compareExercise(a,b){
 const quiz=(question,right,x,y,reason)=>[question,[right,x,y],reason];
 if(a.swing!==b.swing)return quiz('¿Qué cambia en los contratiempos de B?',b.swing>a.swing?'Se retrasan':'Se adelantan','Se mantienen rectos',b.swing>a.swing?'Se adelantan':'Se retrasan','El swing desplaza las subdivisiones alternas sin cambiar el tempo.');
 for(const [i,m] of (b.mix||[]).entries()){
  if(!b.notes.some(n=>n[0]===i))continue;
  const old=a.mix[i];
  if(old[3]!==m[3])return quiz('Aísla la capa '+(i+1)+' y compara A con B. ¿Qué cambia?','El timbre','La altura','La rejilla','El oscilador pasa de una onda triangular a una senoidal. Las notas se mantienen.');
  if(old[0]!==m[0])return quiz('Escucha la capa '+(i+1)+' en B. ¿Qué ocurre con su nivel?',m[0]<old[0]?'Baja':'Sube','Se mantiene',m[0]<old[0]?'Sube':'Baja','El nivel pasa de '+old[0]+' a '+m[0]+'. Comprueba cómo afecta al protagonismo del motivo.');
 }
 const count=r=>r.notes.length;
 if(count(a)!==count(b)){
  const diff=count(b)-count(a);
  return quiz('Compara las dos versiones completas. ¿Cómo cambia el número de notas en B?',diff>0?'Hay más notas':'Hay menos notas','Es idéntico',diff>0?'Hay menos notas':'Hay más notas','A contiene '+count(a)+' notas y B contiene '+count(b)+'. Escucha qué espacio queda entre ataques.')
 }
 const pool=a.notes.slice(),extra=[];
 for(const n of b.notes){
  const i=pool.findIndex(m=>m.every((v,k)=>v===n[k]));
  if(i<0)extra.push(n);else pool.splice(i,1)
 }
 for(const k of [2,3,4,1,0]){
  for(const n of extra){
   const m=pool.find(m=>m.every((v,i)=>i===k||v===n[i]));
   if(!m)continue;
   const at='Capa '+(n[0]+1)+' · '+note(n[1])+' · paso '+(+(n[2]+1).toFixed(2))+'. ';
   if(k===2)return quiz('Busca '+note(n[1])+' en la capa '+(n[0]+1)+'. El ataque de A en el paso '+(m[2]+1)+' se mueve. ¿Hacia dónde?',n[2]>m[2]?'Más tarde':'Más temprano','No cambia',n[2]>m[2]?'Más temprano':'Más tarde','Pasa del paso '+(m[2]+1)+' al '+(n[2]+1)+'. Cada paso equivale a una semicorchea.');
   if(k===3||k===4)return quiz(at+'¿Qué pasa con '+(k===3?'la duración':'la velocidad MIDI')+' en B?',n[k]>m[k]?'Aumenta':'Disminuye','Se mantiene',n[k]>m[k]?'Disminuye':'Aumenta','Pasa de '+m[k]+' a '+n[k]+(k===3?' semicorcheas.':' de velocidad MIDI.'));
   if(k===1)return null
  }
 }
 return null
}
function guide(){
 if(course>=2){
  $('amount').disabled=$('slice').disabled=exercise()&&step===3;
  const keepLevel=levelPair()&&exercise()&&step<=3;
  if(keepLevel)$('match').checked=false;
  $('match').disabled=$('amount').disabled||keepLevel||course===5&&[1,3,12,26,35,41,42,49].includes(index+1);
  for(const id of ['amount','slice','neutral'])$(id).style.outline='';
  if(exercise()&&step===3)resetLab()
 }
 const last=row.quiz.length+(course>=2?7:3),done=step>last;
 $('confirm').hidden=true;$('answers').replaceChildren();
 $('stage').replaceChildren();text('feedback','');
 $('a').style.outline=$('b').style.outline='';
 if(mode===4){text('prompt','Enfoca o apunta a una herramienta de la mesa para leer su ayuda aquí.');return}
 if(mode===1){text('prompt','Compara A y B. '+row.listen);return}
 if(mode===2){text('prompt',row.challenge);return}
 for(let i=0;i<=last;i++){
  const b=document.createElement('b');b.className=i<step?'past':i===step?'now':'';
  b.textContent=i<step?'✓':i+1;$('stage').append(b)
 }
 const action=(caption,fn)=>{$('confirm').hidden=false;text('confirm',caption);$('confirm').onclick=fn};
 if(done){
  text('prompt',theory&&!theory.complete()?'✓ Ruta de preguntas completada. Sigue con los retos del taller.':'✓ Clase completada. Repite sin mirar las pistas o sigue con la próxima clase.');
  if(!$('next').disabled)action('Siguiente clase ›',()=>$('next').click());
  else if(mode===3)action('Volver a practicar',()=>{$('mode').selectedIndex=0;$('mode').onchange()});
  else if($('level').value)action('Ver ruta completa',()=>{$('level').value='';list(index)});
  else action(course===codes.length-1?'10 · Dominio musical ›':'Siguiente curso ›',()=>switchCourse(course+1));
  return
 }
 const prefix='Paso '+(step+1)+' · ';
 if(step<2){
  const v=row.pair[step];
  if(course>=2){
   text('prompt',prefix+'Escucha '+(step?'B':'A')+' completo. '+v.label);
   $(step?'b':'a').style.outline='2px solid #ffc16d';return
  }
  text('prompt',prefix+(!v.notes.length?'Pulsa A para explorar el lienzo vacío.':step?'Pulsa B y compara. '+row.listen:'Pulsa A. '+v.label+' · Sigue la línea blanca de izquierda a derecha.'));
  $(step?'b':'a').style.outline='2px solid #ffc16d';return
 }
 if(course>=2&&step>=3){
  if(step===3){$('results').replaceChildren();earTest(prefix);return}
  if(step===4){
   if(course>=4)meter(false);
   const field=kind==='section'?'slice':'amount';
   $(field).style.outline='2px solid #ffc16d';
   text('prompt',prefix+(kind==='section'?'Elige «'+$('slice').options[segment].text+'» bajo la onda y escucha B hasta el final.':'Ajusta «'+experiments[kind][0]+'» a '+experiments[kind][1]+'. Suelta y escucha B hasta el final.'));
   $(field).scrollIntoView({block:'nearest'});return
  }
  if(step===5){$('neutral').style.outline='2px solid #ffc16d';text('prompt',prefix+'Pulsa ↻ Original para retirar el ajuste de prueba.');return}
  text('prompt',prefix+'Práctica libre en el estudio · '+row.steps[step-6]);
  action(step===last?'Evalué mi resultado ✓':'Lo practiqué ✓',advance);return
 }
 if(step===last){
  text('prompt',prefix+'Tu turno. '+row.task.split('Deja fijo:')[0]+' Abre «Practicar en mi Piano Roll» para usar una copia. Evalúa de oído el resultado.');
  if(theory&&!theory.complete())text('prompt',prefix+'Cuestionario listo. El taller guarda por separado dos retos y una prueba de oído.');
  action(theory?'Finalizar cuestionario ✓':'Lo practiqué y lo comprobé ✓',advance);return
 }
 const comparison=step===last-1?compareExercise(...row.pair):null;
 if(step===last-1&&!comparison){
  // Rebuild one event from B without editing the user's project.
  const r=row.pair[1];
  missing=r.notes.findIndex(n=>!row.pair[0].notes.some(a=>a[0]===n[0]&&a[1]===n[1]&&a[2]===n[2]));
  if(missing<0)missing=Math.floor(r.notes.length/2);
  layer=-1;shift=0;select(1);
  const [l,p,s,d,v]=r.notes[missing],offset=[-2,-1,1,2][index%4];
  const prior=row.pair[0].notes.find(n=>n[0]===l&&n[2]===s&&n[1]!==p&&!r.notes.some(m=>m[0]===l&&m[2]===s&&m[1]===n[1]));
  const from=prior?prior[1]:p-offset,delta=p-from;
  const target='Compás '+(1+Math.floor(s/16))+' · capa '+(l+1);
  text('prompt',prefix+target+'. Reconstruye la nota blanca. Desde '+note(from)+' (MIDI '+from+') '+(delta>0?'sube ':'baja ')+Math.abs(delta)+(Math.abs(delta)===1?' semitono.':' semitonos.')+' Cada tecla cuenta, también las negras.');
  for(const pitch of [p-1,p,p+1].sort((a,b)=>(a+index)%3-(b+index)%3)){
   const button=document.createElement('button');button.textContent=note(pitch)+' · MIDI '+pitch;
   button.onclick=()=>{
    if(pitch!==p){button.disabled=true;text('feedback','Prueba '+(pitch<p?'una tecla más arriba.':'una tecla más abajo.')+' El número MIDI cambia en uno por semitono.');return}
    missing=-1;shift=0;layer=-1;select(1);advance();text('feedback','✓ '+note(p)+' · duración '+d+' × 1/16 · velocidad '+v+'. Escucha B con la nota recuperada.')
   };
   $('answers').append(button)
  }
  return
 }
 const [question,answers,reason]=comparison||row.quiz[step-2];
 text('prompt',prefix+question);
 const order=answers.map((_,i)=>i);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 for(const i of order){
  const b=document.createElement('button');b.textContent=answers[i];
  b.onclick=()=>{
   if(i===0){advance();text('feedback','✓ '+reason)}
   else{b.disabled=true;prefs.stars[key]=true;save();markStar();text('feedback','Vuelve a escuchar. '+reason+' · Guardada para repasar.')}
  };$('answers').append(b)
 }
}
function guideVideo(){
 if(row.refs)return row.refs[0];
 const rhythm=/ritmo|síncopa|pulso|swing|polirrit|acentos|rítmic/i.test(row.title);
 return rhythm?['9B3NdCgdIiM',110,'Pulso y síncopa · 1:50']:course===0&&index<13||/armon|acorde|cadencia|voicing|modal|tercera/i.test(row.title)?['GUEUlw3rDEc',0,'Armonía y acordes']:['6VVUsBzGdVs',49,'Ejercicio melódico · 0:49']
}
function showVideo(selected=0){
 const player=$('player');player.replaceChildren();
 if(!$('video').open||host.hidden)return;
 const refs=specialRefs||row.refs||[guideVideo()];
 if(refs.length>1){
  const nav=document.createElement('nav');
  refs.forEach((_,i)=>{
   const btn=document.createElement('button');
   btn.textContent=course>=4&&course<=9?['Tutorial','Material original','Escucha musical'][i]||'Referencia '+(i+1):'Referencia '+(i+1);btn.setAttribute('aria-pressed',String(i===selected));
   btn.onclick=()=>{showVideo(i);player.querySelectorAll('button')[i].focus({preventScroll:true})};
   nav.append(btn)
  });
  player.append(nav)
 }
 const [id,start,label,listen,end]=refs[selected];
 const stamp=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 const title=document.createElement('strong');title.textContent=label+(Number.isFinite(end)?' · '+stamp(start)+' – '+stamp(end):'');player.append(title);
 if(listen){const tip=document.createElement('p');tip.textContent=((course===3||course>=4&&course<=9)&&!end?(start?'Minuto sugerido sin verificar. ':'Escucha desde el inicio. '):'')+listen;player.append(tip)}
 if(location.protocol!=='file:'&&navigator.onLine){
  const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?hl=es&start='+start;
  if(Number.isFinite(end))f.src+='&end='+end;
  f.title=label;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';player.append(f)
 }
 const a=document.createElement('a');
 a.textContent='Abrir en YouTube'+(start?' · '+Math.floor(start/60)+':'+String(start%60).padStart(2,'0'):'')+' ↗';
 a.href='https://www.youtube.com/watch?v='+id+'&t='+start+'s';a.target='_blank';a.rel='noopener';player.append(a)
}
$('video').ontoggle=()=>{if($('video').open)stop();showVideo()};
function explore(e){
 if(host.hidden||mode!==4||e.target===host)return;
 const el=e.target.closest?.('[data-tip],[title],[aria-label]');
 const info=el?.dataset.tip||el?.title||el?.getAttribute('aria-label');
 if(typeof info==='string'&&info)text('prompt',info)
}
for(const event of ['pointerover','focusin'])document.addEventListener(event,explore);
function clearMark(){
 if(outlined){outlined.style.outline=outlined.dataset.acOld||'';delete outlined.dataset.acOld;outlined=null}
}
$('find').onclick=()=>{
 clearMark();const el=document.getElementById('vdRollCanvas');
 if(!el?.getClientRects().length){text('check','Selecciona un clip MIDI y abre Piano Roll en la barra inferior.');return}
 outlined=el;el.dataset.acOld=el.style.outline;el.style.outline='3px solid #ffb643';
 el.scrollIntoView({block:'nearest'});text('check',clip?.message||'Piano Roll · lienzo resaltado en naranja. Doble clic para añadir una nota. Alt + P reproduce el clip.');
 if(!prefs.pin){
  host.style.top='4px';host.style.left='4px';
  const area=el.getBoundingClientRect();
  if(area.top>245&&host.offsetHeight>area.top-8)host.style.height=area.top-8+'px'
 }
 setTimeout(()=>{if(outlined===el)clearMark()},4500)
};
// Optional second exercise uses the actual edited clip, independent of transport.
function challengeFor(notes){
 const sorted=notes.slice().sort((a,b)=>a.s-b.s||b.p-a.p);
 const title=row.title.toLowerCase();
 const metric=/veloc|human|acent|articul|energía|jerarqu|capa|protagon|firma/.test(title)?'v':
 /pulso|[sS]wing|síncopa|desplaza|ritm|rítm|tresillo|groove|compás|chop|contratiempo/.test(title)?'s':
 /silencio|espacio|duraci|aumenta|fragmenta|economía|negativo/.test(title)?'d':'p';
 const target=sorted.find(n=>metric==='s'?n.s+1+n.d<=active().length:metric==='d'?n.d>=.5:true)||sorted[0];
 const k=metric==='s'&&target.s+1+target.d>active().length?'v':metric;
 const oct=/invers|octava|registro|voicing|conducción/.test(title);
 const diff=(oct?12:1)*(target.p+(oct?12:1)>96?-1:1);
 const delta=k==='s'?1:k==='p'?diff:k==='d'?-target.d*.5:target.v<=105?15:-15;
 const near=n=>Math.abs(n.p-target.p)<.01&&Math.abs(n.s-target.s)<.03;
 const matches=n=>k==='v'?near(n)&&(n.v-target.v)*Math.sign(delta)>=15:
  k==='d'?near(n)&&n.d<=target.d*.5+.02:
  k==='s'?n.p===target.p&&Math.abs(n.s-target.s-1)<.05:
  n.p===target.p+diff&&Math.abs(n.s-target.s)<.03;
 const count=(list,fn)=>list.filter(fn).length;
 const message='Compás '+(1+Math.floor(target.s/16))+' · paso '+(+(target.s%16+1).toFixed(2))+' · '+note(target.p)+' (MIDI '+target.p+'). '+
  ({p:(diff>0?'Sube ':'Baja ')+(oct?'una octava':'un semitono')+' hasta '+note(target.p+diff)+' sin cambiar el inicio.',
    s:'Con rejilla 1/16, desplázala una celda a la derecha.',
    v:(delta>0?'Sube':'Baja')+' la velocidad al menos 15 puntos desde '+target.v+'.',
    d:'Acórtala a la mitad o menos. Desactiva el ajuste a rejilla si hace falta.'})[k];
 return {target:notes.indexOf(target),message,passed:list=>count(list,matches)>count(notes,matches)&&(!['p','s'].includes(k)||count(list,near)<count(notes,near))}
}

$('insert').onclick=()=>{
 const r=active(),list=notes();if(!list.length){text('check','Selecciona B para insertar notas.');return}
 if(list.some(n=>n[1]+shift<24||n[1]+shift>96)){text('check','Fuera del rango del editor (MIDI 24–96). Acerca la transposición a 0 st.');return}
 const data=list.map(([l,p,s,d,v])=>({p:p+shift,s:time(s,r),d,v}));
 try{
  stop();const practice=challengeFor(data);
  const id=tools.insert('Academy · '+row.title+' '+(variant?'B':'A'),data,Math.ceil(r.length/16),practice.target);
  clip={id,...practice};$('find').click();root.activeElement?.blur();
  text('check','✓ Copia creada. Nota seleccionada · '+clip.message+' Alt + P para escuchar.');$('check').scrollIntoView({block:'nearest'})
 }catch(e){text('check',e.message)}
};
function checkEdit(){
 if(host.hidden)return;theory?.check();if(!clip)return;
 const c=tools.current();
 if(c?.id===clip.id&&clip.passed(c.notes)){
  text('check','✓ Ejercicio de edición superado. Compara tu clip con el ejemplo y decide si cumple el objetivo.');clip=null
 }
}
for(const event of ['pointerup','keyup','change'])document.addEventListener(event,e=>{
 if((clip||theory?.watchEdit?.())&&!host.hidden&&e.target!==host)requestAnimationFrame(checkEdit)
},true);
// Each lazy course registers its explanations in the same order as its lessons.
const primers=new Map();
// Rows hold definition, optional exercise, worked example and learning outcome.
window.vdPrimer=(code,lines,glossaries=[],styles='')=>{
 const lessons=lines.split('\n').map(line=>line.split('|'));
 // Styles continue the numbered curriculum but have their own workshop selector.
 if(styles)for(const line of styles.split('\n')){
  const [definition,example,goal]=line.split('|');
  lessons.push([definition,'',example,goal])
 }
 for(const [numbers,terms] of glossaries)for(const n of numbers)lessons[n-1][4]=terms;
 primers.set(code,lessons)
};
const concepts=[
 [/lfo|wobble/i,'Rate · velocidad del ciclo, por segundo o en relación al tempo|Shape · cómo recorre el camino, suave o a saltos|Amount · cuánto se aleja el control de su valor inicial|Destino · el control que recibe el movimiento, por ejemplo Cutoff'],
 [/mono y portamento|glide/i,'Mono · una nota a la vez|Porta · tiempo de deslizamiento entre notas|Legato · enlace al solapar teclas'],
 [/flujo de señal|gain staging|headroom|ganancia/i,'Trim · nivel antes de procesar|Fader · aporte a la mezcla|Margen · cuánto falta para llegar al límite'],
 [/paralelo|dry.wet/i,'Dry · señal original|Wet · resultado procesado|Mezcla · proporción entre las dos'],
 [/wt pos|wavetable|morph/i,'Frame · forma de onda individual|WT POS · punto de lectura en la tabla|Recorrido · cambio de posición mientras tocas'],
 [/oscilador|seno|frecuencia y pitch|octava|cent[s]?\b|semiton/i,'Hz · ciclos por segundo|Semitono · distancia entre teclas vecinas|Octava · doce semitonos en el teclado'],
 [/export|entrega|archivo|premaster|stems/i,'Fuente · versión de la que partes|Formato · tipo de archivo y resolución|Verificación · vuelve a abrir y escucha el resultado'],
 [/automatiza|macro|matriz|modulación (inversa|combinada|expresiva)/i,'Fuente · quién produce el movimiento|Destino · parámetro que cambia|Cantidad · tamaño y sentido del cambio'],
 [/inversi|voicing|tríada|voice leading|conducción/i,'Bass · nota más grave que suena|Voz común · nota que permanece|Salto · distancia que recorre una voz'],
 [/escala|frigio|eólico|dórico|menor natural/i,'Tónica · nota de reposo|Grado · posición dentro de la escala|Semitono · un paso a la tecla vecina'],
 [/compres|umbral|ratio|threshold|limitador|limiter/i,'Umbral · a partir de qué nivel interviene|Reducción · cuánto baja la ganancia en ese instante|Release · cómo vuelve a su nivel al terminar la reducción'],
 [/delay|ecos/i,'Time · distancia entre repeticiones|Feedback · cuánto se vuelve a repetir|Wet · cuánto eco oyes'],
 [/reverb|retorno/i,'Pre-delay · espera antes del ambiente|Decay · cuánto dura la cola|Envío · cuánto sonido mandas al efecto'],
 [/filtro|resonancia|notch|eq\b|shelf/i,'Frecuencia · zona del espectro que vas a cambiar|Q · en una campana, más Q afecta una zona más estrecha|Corte · frontera gradual en un filtro de paso alto o bajo'],
 [/\bfm\b|modulación en anillo|warp: (am|rm)/i,'Portadora · señal que vas a transformar|Moduladora · señal que dirige el cambio|Profundidad · intensidad de la transformación'],
 [/unison|detune|supersaw|reese/i,'Voces · cuántas copias suenan|Detune · separación de afinación|Width · apertura lateral'],
 [/attack|sustain|release|decay|pluck|env 2/i,'Attack · tiempo de subida|Decay · tiempo de caída tras el pico|Sustain · nivel mientras sostienes|Release · salida al soltar'],
 [/true peak|pico|crest|lufs|loudness|normalización/i,'Pico de muestra · máximo digital registrado|True peak · estimación del máximo de la onda reconstruida|LUFS-I · sonoridad integrada del programa medido'],
 [/fase|polaridad|mono\b|estéreo|mid\/side/i,'L y R · canales izquierdo y derecho|Mono · escucha conjunta de los dos canales|Cancelación · partes que se debilitan al sumarlas'],
 [/satura|clipp|distorsión|drive/i,'Entrada · cuánto empujas el proceso|Salida · nivel después del cambio|Bypass · permite comparar con la señal sin esa etapa'],
 [/síncopa|ritmo|pulso|microtiming|groove|compases/i,'Pulso · latido regular que sigues con el pie|Subdivisión · partes iguales de un pulso|Acento · golpe que destaca'],
 [/acorde|armon|tercera|tonal|modal|escala|cadencia/i,'Tónica · nota que se siente como casa|Fundamental · nota que da nombre al acorde|Grado · lugar de una nota dentro de la escala'],
 [/audio.*midi|tarareo|transcripci|reconstrucción de memoria/i,'Referencia · frase que intentas recuperar|Contorno · dirección de cada salto|Entrada · momento en que empieza cada nota'],
 [/\bsub\b|low.end|grave/i,'Sub · base más profunda|Armónicos · pistas del tono en frecuencias superiores|Duración · cuánto espacio ocupa cada nota'],
 [/capas|layering|enmascaramiento|jerarquía/i,'Primer plano · parte que quieres seguir|Apoyo · capa que refuerza esa idea|Solape · instante y registro que comparten'],
 [/transien|transitorio|pegada|impacto/i,'Ataque · inicio reconocible del golpe|Cuerpo · energía que le da peso|Cola · lo que permanece después'],
 [/vocal|voz|acapella/i,'Sílaba · unidad de ritmo cantado|Vocal · parte donde suele percibirse la altura|Respiración · espacio entre frases'],
 [/midi|velocity|humaniza|articulación/i,'Inicio · posición del ataque|Duración · tiempo que mantienes la nota|Velocity · intensidad del toque'],
 [/pedal|contrapunto|imitación|contramelodía|call (?:&|and) response|pregunta/i,'Línea principal · idea que vas a seguir|Segunda voz · acompaña o responde|Punto de encuentro · instante donde coinciden'],
 [/motivo|motívic|hook|firma|identidad|invariante/i,'Ancla · rasgo que permite reconocer la idea|Variación · parte que decides cambiar|Prueba · qué recuerdas tras dos escuchas'],
 [/referencia|a\/b|revisión|escucha|diagnóstico/i,'Referencia · punto de partida|Variable · única decisión que vas a probar|Criterio · diferencia audible que buscas'],
 [/sample|slicing|resampling|recorte|granular/i,'Fuente · grabación o sonido de partida|Corte · punto donde separas el audio|Resultado · material que puedes reutilizar'],
 [/\bia\b|asistid/i,'Objetivo · cambio que quieres probar|Propuesta · alternativa que puedes rechazar|Control · versión original para comparar'],
 [/plantilla|templates|biblioteca|organización/i,'Origen · dónde recuperar el material|Etiqueta · nombre para encontrarlo|Uso · función que cumple al componer'],
 [/tempo|bpm|warping|timing/i,'BPM · pulsos por minuto|Ancla · evento que tomas como referencia|Desfase · distancia respecto al pulso esperado'],
 [/versiones|colabora|feedback|cliente/i,'Versión · copia identificable del trabajo|Cambio · diferencia respecto a la anterior|Aprobación · decisión de qué conservar'],
 [/hook|dinámica|energía|densidad/i,'Actividad · cuántas cosas pasan en un tramo|Contraste · cómo cambia el tramo siguiente|Reposo · hueco que prepara una entrada'],
 [/desarrollo|forma|secuenc|aumentación|retrogradación/i,'Original · gesto de referencia|Orden · qué aparece primero|Duración · cuánto ocupa cada parte'],
 [/arreglo|intro|drop|break|build|transici|secciones/i,'Frase · idea que se escucha como unidad|Entrada · primer instante de una capa|Contraste · qué cambia respecto al bloque anterior']
];
const basics=[
 'Altura · qué nota escuchas|Intervalo · distancia entre dos notas',
 'Motivo · idea corta que puedes reconocer|Variación · qué cambias sin perder la idea',
 'Fila · instrumento que estás siguiendo|Bloque · tramo de tiempo que ocupa|Hueco · momento en que deja espacio',
 'Fuente · de dónde sale el sonido|Proceso · qué lo transforma|Salida · resultado que llega a tu oído',
 'Fuente · material que vas a transformar|Cadena · orden en que lo procesas',
 'Pista · sonido individual que vas a equilibrar|Mezcla · resultado con los demás sonidos',
 'Premáster · mezcla que recibes|Máster · versión preparada para entregar',
 'Original · rasgo que permite reconocer el tema|Versión · decisión que le da otro sentido',
 'Firma · detalle que reconoces en varias obras|Variación · cambio que mantiene ese detalle',
 'Objetivo · resultado concreto para esta sesión|Criterio de cierre · prueba de que ya puedes avanzar'
];
// Keep the lesson visible independently of the optional guide or the saved exercise.
function revealLesson(el,offset=0){
 const main=root.querySelector('main');
 main.scrollTop+=el.getBoundingClientRect().top+offset-main.getBoundingClientRect().top-10;
}
$('toWorkshop').onclick=()=>{
 const workshop=$('theory');
 workshop.focus({preventScroll:true});
 revealLesson(workshop)
};
// A detour is optional. Keep the learner's location and do not preload the other courses.
const detours=[];
function studyLink(c,i,back=false){
 const previous=detours.at(-1);
 if(back&&previous){
  detours.pop();
  if(previous.destination!==previous.course)prefs.last[previous.destination]=previous.savedIndex
 }else if(!back)detours.push({course,index,mode,level:$('level').value,destination:c,savedIndex:prefs.last[c]??0});
 const target=back?previous:{course:c,index:i,mode:0,level:''};
 if(!target)return;
 mode=target.mode;$('mode').selectedIndex=mode;
 prefs.last[target.course]=target.index;
 switchCourse(target.course,true);
 if(target.level){$('level').value=target.level;if(courses[course])list(target.index)}
}
// Listening and performing an actual workflow action are separate milestones.
// Historical completions remain valid even when a lesson gains a new practical check.
function verifyPractice(box,mem,requirement){
 let output=box.querySelector('[data-proof]');
 if(!output){
  output=document.createElement('small');output.dataset.proof='';
  output.setAttribute('role','status');output.style.display='block';
  box.querySelector('[id$="-step"]').after(output)
 }
 const [met,hint]=requirement||[true,''];
 if(mem.rehearsed&&met)mem.free=true;
 const message=!hint?'':mem.free?'✓ Práctica registrada':met?'✓ Aplicación registrada · completa la escucha y la bitácora.':'Aplicación pendiente · '+hint;
 if(output.textContent!==message)output.textContent=message;
 output.hidden=!message;
}
function foundation(active){
 const group=$('foundation'),links=$('links'),back=detours.at(-1);
 links.replaceChildren();group.hidden=!active||(!row.prep&&!back);
 if(group.hidden)return;
 group.open=!!back;
 const link=(caption,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=caption;b.onclick=fn;links.append(b)};
 text('recall',row.prep?.note||'Puedes volver a la clase que estabas preparando.');
 if(back)link('↩ Volver a '+codes[back.course]+' · '+(back.index+1),()=>studyLink(0,0,true));
 for(const [code,n,name] of row.prep?.refs||[]){
  const c=codes.indexOf(code);
  link((prefs.done[c+'-'+(n-1)]?'✓ ':'Repasar ')+code+' · '+n+' · '+name,()=>studyLink(c,n-1));
 }
}
function primer(label='',tip='',target='',styleLesson){
 const panel=$('primer');
 const u=row.study&&vdDecisions.units.get(row.study);
 const [intro,example,scene,outcome,glossaryOverride]=u?[u.idea,u.task,u.task,'Identificar de oído el cambio entre '+u.options.map(o=>o.label).join(' y ')+'.']:primers.get(codes[course])?.[index]||[row.why];
 const style=label&&Number.isInteger(styleLesson)?primers.get(codes[course])?.[styleLesson-1]:null;
 const lesson=style?[style[0],style[2],style[3]]:Array.isArray(styleLesson)?styleLesson:!label&&scene?[intro,scene,outcome]:null;
 const opening=$('opening');
 foundation(!label&&mode!==2);
 for(const id of ['meaning','illustration','outcome','toWorkshop'])$(id).hidden=!lesson;
 opening.style.marginBottom=lesson?'':'10px';
 text('scene',lesson?.[1]||'');
 if(lesson)$('outcome').append($('objective'));
 else panel.querySelector('summary').after($('objective'));
 panel.querySelector('summary').textContent=lesson?'Conceptos clave y guía paso a paso':'Qué vas a aprender · paso a paso';
 panel.hidden=mode===2;
 $('stage').hidden=!!label;
 text('title',label||row.title);
 $('why').hidden=false;text('why',lesson?lesson[0]:label?tip:intro);
 if(lesson)text('objective',lesson[2]);
 if(panel.hidden)return;
 const title=label||row.title;
 const lfo=!label&&course===3&&[21,33,34].includes(index);
 const terms=(style?.[4]||!label&&glossaryOverride||concepts.find(([re])=>re.test(title))?.[1]||basics[course]).split('|');
 const make=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el};
 const glossary=$('vocabulary');
 glossary.replaceChildren();
 for(const item of terms){
  const [term,role]=item.split(' · ');
  glossary.append(make('dt',term),make('dd',role));
 }
 const demo=course===3;
 if(demo&&!label&&!lfo){
  for(const [control,description] of row.controlGuide||[]){
   glossary.append(make('dt',control),make('dd',description));
  }
 }
 const aims={21:'Hacer que una sola nota cambie de brillo a ritmo y distinguir ese movimiento de un cambio de volumen.',33:'Pasar de un cambio por pulso a dos sin aumentar la profundidad.',34:'Distinguir un barrido suave de un salto entre dos estados a la misma velocidad.'};
 const aim=label?target:demo&&aims[index]||([6,7].includes(course)?row.why:course===5?'Reconocer el efecto de este cambio en la mezcla. '+row.why:row.goal);
 if(!lesson)text('objective',aim);
 const steps=label?(demo?['Escucha Base en el taller de sonido.','En Mi C, usa Guía para ajustar '+target+'. '+tip]:['Escucha el punto de partida del taller antes de cambiar el ajuste.',...(style?[target,tip]:[]),'Compara las dos versiones y señala en qué momento notas la diferencia.']):
 lfo?['En una pista de prueba abre Vigilio Synth. Empieza en INIT y elige una sierra en OSC A.',
 'Enciende el filtro 1 en paso bajo y comprueba que recibe A. Baja Cutoff hasta que el sonido pierda brillo.',
 'Arrastra la pestaña LFO 1 a Cutoff. En Matrix comprueba la ruta y prueba una cantidad positiva, por ejemplo +30.',
 'Elige Sine, activa BPM y prueba Rate en 1/4 con T y el puntillo apagados. Mantén una nota durante cuatro pulsos.',
 'Cambia a 1/8 sin tocar la cantidad. Luego vuelve a 1/4 y reduce solo la cantidad. ¿Qué cambia en cada caso?']:
 demo?row.steps.slice(0,2):
 course>=6&&course<=9?row.steps:
 u?[u.task,...u.options.map(o=>o.label+' · '+o.bpm+' BPM'),u.question]:
 course<=2?[example,...row.pair.map((x,i)=>'Escucha '+(i?'B':'A')+' · '+x.label.replace(/^[AB] · /,'')),row.listen]:
 [...row.pair.map((x,i)=>'Escucha '+(i?'B':'A')+' · '+x.label.split(' · '+row.listen)[0].replace(/^[AB] · /,'')),...(course===4||course===9?['Describe el resultado con tus palabras y elige la versión que sirve mejor al objetivo.']:[row.steps[1]])];
 $('firstSteps').replaceChildren(...[...new Set(steps.filter(Boolean))].map(s=>make('li',s)));
 text('firstTitle',lfo?'Pruébalo en Vigilio Synth':demo?'En el taller de sonido':course<=2?'Prueba y compara A / B':'En el taller de esta clase');
 text('extraExample',!label&&demo&&example||'');$('extraExample').hidden=!$('extraExample').textContent;
 text('takeaway',style?tip:label?(demo?'Vuelve a Base para separar el gesto del timbre original.':'Repite el cambio de oído antes de mirar el ajuste.'):
 lfo?'Rate cambia la velocidad y Amount el recorrido. Sin destino o con cantidad cero, el LFO puede moverse en pantalla sin modificar el sonido.':
 demo?row.nativeTip:course<=2?row.why:row.listen);
 $('primer').open=mode===1;
}
let specialRefs=null;
function special(label,topic,target,styleLesson){
 specialRefs=null;
 if(label&&course!==3){
  const starts=course===6?[16568,11339,7789,2378,7218,5332,12533,7789,11339,10726,9412,3608]:course===4?[9287,1295,11339,14660,5332,9412,3948,15860,6506,16568,14024,4607]:[16568,11339,9412,10726,4607,1120,1295,7789,11070,5332,14024,14660];
  const start=starts[Number(label.slice(0,2))-(course===4?41:51)];
  if(start)specialRefs=[['twd4meS9mtI',start,'Técnica relacionada · TildeSounds (EN)','Capítulo de apoyo, independiente del género. '+topic,start+75]]
 }
 text('videoTitle',specialRefs?'YouTube · Técnica relacionada':'YouTube · '+row.refs.length+' referencias');
 $('classPath').hidden=!!label;
 $('why').hidden=!!label;
 $('video').open=false;$('player').replaceChildren();
 $('video').hidden=course===3&&!!label;
 primer(label,topic,target,styleLesson);
 if(theory&&course>=3&&course<=9)revealLesson($('title'));
 root.querySelector('footer').hidden=!!label;
}
let reviewLoad;
window.vdReviewAccess=(container,entries,stopAudio)=>{
 container.replaceChildren();
 const box=document.createElement('div');
 for(const entry of entries){
  const b=document.createElement('button');
  b.textContent=entry.title;b.className='reviewLesson';b.type='button';
  b.dataset.reviewId=entry.id;
  b.onclick=async event=>{
   const target=event?.card;
   stopAudio();
   if(target==null&&box.dataset.open===entry.id){box.replaceChildren();delete box.dataset.open;return}
   box.dataset.open=entry.id;box.textContent='Abriendo resumen…';
   try{
    if(!window.vdLevelReview)await (reviewLoad??=new Promise((resolve,reject)=>{
     const script=document.createElement('script');script.src='./academy10/recap.js';
     script.onload=resolve;script.onerror=reject;document.head.append(script)
    }));
    if(!box.isConnected||box.dataset.open!==entry.id)return;
    const view=window.vdLevelReview(box,entry);
    if(target!=null)view.focusCard(target);
    else box.scrollIntoView({block:'nearest'})
   }catch{reviewLoad=null;delete box.dataset.open;box.textContent='No se pudo abrir el resumen. Vuelve a intentarlo.'}
  };
  container.append(b)
 }
 container.append(box)
};
const finalTasks=[
 'Construye una frase y justifica su ritmo, su centro tonal y el cierre.',
 'Compón dos frases con el mismo motivo. Cambia una decisión armónica y compara los finales.',
 'Organiza una introducción, desarrollo y regreso. Retira una capa y comprueba si el cambio de sección se entiende.',
 'Diseña un timbre desde Init. Define la fuente, moldea el ataque, asigna movimiento y compara a igual volumen.',
 'Produce ocho compases. Revisa el recorrido de señal y guarda una versión antes de cada proceso.',
 'Mezcla Bass, batería y melodía. Ajusta niveles y dinámica, compara en mono y decide qué procesamiento conservar.',
 'Parte de un premáster. Compara el balance y los transitorios a igual volumen, mide los picos y verifica el archivo exportado.',
 'Transforma un motivo propio. Conserva una referencia reconocible, cambia el ritmo y comprueba las entradas.',
 'Crea dos versiones de una idea con timbres distintos. Señala qué rasgo permite reconocer tu firma.',
 'Termina una pieza breve. Guarda versiones, compara la mezcla, revisa el final y vuelve a abrir la entrega.'
];
// Navigation reuses the active editor and its audio instead of rendering another copy.
function compositionGuide(){
 const unit=row.study&&vdDecisions.units.get(row.study),media=!unit&&index<3;
 const items=courses[1].filter(r=>r.level===row.level),pos=items.indexOf(row)+1;
 const wrapper=document.createElement('section');
 wrapper.id='composeGuide';
 wrapper.innerHTML=`<style>
 #composeGuide{padding:10px;border:1px solid #547187;border-top:2px solid var(--vd-mint,#71eaca);border-radius:9px;margin-bottom:10px;overflow-wrap:anywhere}
 #composeGuide nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(85px,100%),1fr));gap:4px;margin:7px 0}
 #composeGuide button{min-height:35px;padding:4px}
 #composeGuide button[aria-pressed=true]{background:var(--vd-mint,#71eaca);color:#0a2230}
 #composeGuide .steps{display:grid;grid-template-columns:36px minmax(0,1fr) 36px;gap:4px}
 #composeGuide p{margin:8px 0}#composeGuide small{color:inherit}
 </style><small>SENIOR VISUAL · ${pos} / ${items.length} · ${levels['BIAS'.indexOf(row.level)]}</small>
 <nav aria-label="Secciones de composición"></nav>
 <div class="steps"><button aria-label="Anterior en la guía">←</button><select aria-label="Paso de la guía"></select><button aria-label="Siguiente en la guía">→</button></div>
 <p aria-live="polite"></p><div class="actions"></div>`;
 $('theory').prepend(wrapper);
 const q=s=>wrapper.querySelector(s),nav=q('nav'),actions=q('.actions'),select=q('select');
 const options=unit?unit.options:row.pair,labels=options.map(o=>o.label);
 const steps=[['Comprende el concepto',$('why').textContent],['Reconoce el ejemplo',$('scene').textContent],['Escucha y compara',labels.join(' · ')],['Pruébalo tú',row.task],['Comprueba el resultado',row.listen]];
 if(unit)steps[4]=['Pon a prueba tu oído',unit.question];
 if(media)steps.splice(1,3,...(index===2?[
  ['Explora Do5','Fija la altura y cambia la manera de tocar.',0],
  ['Compara cuatro gestos','Escucha los mismos tres ataques con ritmos distintos.',1],
  ['Crea una llamada','Repite el patrón con las manos y escucha su identidad.',2],
  ['Mide la duración','Compara cinco figuras y sus tiempos al cambiar de BPM.',3],
  ['Introduce una pausa','Escucha el espacio que dejan tres corcheas.',4],
  ['Cambia la velocity','Compara cuatro intensidades uniformes con dos acentos.',5],
  ['Pregunta y respuesta','Repite el inicio y alarga la última nota.',6],
  ['Prueba cuatro géneros','Aísla Melody y compárala con Drums y Bass.',7],
  ['Compón tu motivo','Coloca notas, ajusta duraciones y crea tu propia vuelta.',8],
  ['Desarrolla el motivo','Conserva el ritmo al cambiar dos alturas.',9],
  ['Reto a 110 BPM','Repite el motivo y modifica el final.',10]
 ]:index===0?[
  ['Define tu intención','Combina emoción, tempo y protagonista en una frase. Prueba otra elección y compara.',0],
  ['Escucha los timbres','Conserva las notas y el tempo mientras cambia el instrumento.',1],
  ['Organiza el arreglo','Sigue las entradas de las capas durante 48 compases.',2]
 ]:[
  ['Siente el pulso','Marca cada golpe con el pie y cambia los BPM.',0],
  ['Cuenta en 4/4','Escucha el acento y conserva el pulso durante el silencio.',1],
  ['Divide el tiempo','Compara negras, corcheas, semicorcheas y fusas con el mismo Kick.',2],
  ['Piano Roll y Snap','Mueve el segundo ataque en pasos de 1/16.',3],
  ['Contratiempo y síncopa','Escucha dónde empieza el piano y cuánto dura.',4],
  ['Pregunta y respuesta','Canta el motivo. Identifica el final en Sol y el regreso a Do.',5],
  ['Desarrolla 16 compases','Compara qué capas entran y salen en cada vuelta.',6],
  ['Crea un patrón','Prueba Simple, House y Trap sin cambiar el tempo.',7]
 ]));
 const button=(parent,t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;parent.append(b);return b};
 const jump=target=>{if(target){const d=target.closest('details');if(d)d.open=true;target.scrollIntoView({block:'nearest'})}};
 const action=(t,fn)=>button(actions,t,fn);
 const target=s=>unit?$('compositionDecisions').shadowRoot.querySelector(s):$(s);
 steps.forEach(([title],j)=>select.add(new Option((j+1)+' · '+title,j)));
 function render(tab){
  actions.replaceChildren();
  [...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',tab===j));
  q('.steps').hidden=tab!==0;
  const i=select.selectedIndex,[,desc,section]=steps[i];
  q('p').textContent=[desc,row.listen,unit?unit.question:'Escucha antes de responder. Comprueba qué cambió y por qué.',unit?unit.task:row.challenge][tab];
  if(!tab){
   q('.steps button').disabled=!i;q('.steps button:last-child').disabled=i===steps.length-1;
   if(section!=null)action('Practicar este paso ↓',()=>theory.section(section));
  }else if(tab===1){
   if(media)action(['Abrir los 7 ejemplos','Abrir las subdivisiones','Comparar cuatro gestos'][index],()=>theory.section([1,2,1][index]));
   labels.forEach((label,j)=>action('▶ '+label,()=>unit?decisionLab.playVariant(j):$('c-'+(j?'b':'a')).click()));
   action('■ Parar',stop);
  }else if(tab===2){
   if(media)action('Prueba de la guía',()=>theory.section([3,8,11][index]));
   action(unit?'Responder ↓':'Prueba de oído ↓',()=>jump(target(unit?'.answers':'c-blind')));
   if(!unit)action('Evaluación ↓',()=>jump($('classPath')))
  }else{
   if(media)action(['Definir mi proyecto','Crear mi ritmo','Crear mi motivo'][index],()=>theory.section([4,7,10][index]));
   action(unit?'Aplicar en el DAW ↓':'Editar mi versión ↓',()=>jump(target(unit?'.transport':'c-edit')));
   action('Ver resumen ↗',()=>showReview(index))
  }
 }
 ;['Guía',media?'Ejemplos':options.length+' ejemplos','Prueba','Reto'].forEach((t,i)=>button(nav,t,()=>{stop();render(i)}));
 select.onchange=()=>render(0);
 q('.steps button').onclick=()=>{select.selectedIndex--;render(0)};
 q('.steps button:last-child').onclick=()=>{select.selectedIndex++;render(0)};
 render(0)
}
function levelReviews(){
 const rows=courses[course],entries=[];
 if(mode!==3)for(const [i,l] of [...'BIAS'].entries()){
  if($('level').value&&$('level').value!==l)continue;
  const part=rows.map((r,j)=>({r,j})).filter(x=>x.r.level===l);
  if(!part.length)continue;
  entries.push({id:codes[course]+'.'+l,title:'Resumen integral · '+levels[i]+' · '+part.length+' clases',
   project:finalTasks[course]+' '+['Describe un cambio audible.','Compara dos variantes y explica cuál eliges.','Resuelve un problema y comprueba el resultado en contexto.','Entrega una versión final y documenta los compromisos.'][i],
   items:part.map(({r,j})=>{
    const u=window.vdDecisions?.units.get(studyKey(course,j+1));
    if(course===1)return {number:r.number,independent:true,study:u,title:r.title,goal:r.goal,example:r.listen,task:r.task,quiz:r.quiz[0]};
    return {number:j+1,study:u,title:r.title,goal:r.goal,example:r.listen||r.why,task:u?[r.task||r.challenge,'Taller · '+u.title,u.idea,u.task].join(' '):r.task||r.challenge,quiz:r.quiz?.[0]}
   }),
   open:k=>{
    const n=part[k].j;
    choose(n);
    const back=$('backReview');back.hidden=false;back.onclick=()=>showReview(n);
    revealLesson(back)
   },stop,
   workshop:k=>openStudy(part[k].j),
   play:(k,b)=>{
    if(index!==part[k].j)choose(part[k].j,true);
    if(part[k].r.study)return decisionLab.playVariant(Number(b));
    return play(Number(b))
   }})
 }
 window.vdReviewAccess($('reviews'),entries,stop)
}
function studyKey(c,num){
 return c===1?courses[1]?.[num-1]?.study:c>=2&&c<=6?['','','arr:','sound:','prod:','mix:','master:'][c]+num:null
}
function openStudy(i){
 if(i!==index||!decisionLab)choose(i);
 decisionLab?.reveal();
 const panel=$('compositionDecisions');
 if(panel)revealLesson(panel)
}
function showReview(i){
 if(mode===3||course===1&&$('level').value==='saved'){
  mode=0;$('mode').selectedIndex=0;$('level').value=row.level;list(i)
 }
 const catalog=courses[course],level=catalog[i].level;
 const card=catalog.slice(0,i).filter(r=>r.level===level).length;
 const summary=$('reviews').querySelector('[data-review-id="'+codes[course]+'.'+level+'"]');
 summary?.onclick({card})
}
function lessonTransfer(panel,i,feedback){
 const owner=course;
 const active=()=>panel.isConnected&&!host.hidden&&course===owner&&index===i;
 const finish=()=>{if(active()&&!host.classList.contains('small')&&!prefs.pin)$('mini').click()};
 const place=(score,bar=0)=>{if(active()){tools.insertTheory(score,bar);finish()}};
 return {place,create:score=>tools.newTheory(score,active,finish),
  drag:(e,score)=>{
   const token=crypto.randomUUID?.()||String(Date.now()+Math.random());
   e.dataTransfer.effectAllowed='copy';e.dataTransfer.setData('application/x-vigilio-lesson',token);
   courseDrag={token,score,place,feedback}
  },
  endDrag:()=>{courseDrag=null;tools.endTheoryDrag?.()}
 }
}
function mountStudy(i){
 const owner=course,id=studyKey(owner,i+1);
 if(!window.vdDecisions?.units.has(id))return;
 const panel=document.createElement('div');
 panel.id='compositionDecisions';$('theory').prepend(panel);
 decisionLab=window.vdDecisions.mount(panel,id,{
  number:row.number||i+1,title:row.title,courseLesson:!!row.study,
  answered:correct=>{if(correct&&owner===course&&i===index){prefs.done[key]=true;score()}},meter:tools,pads:new Map(tools.kitNames()),
  lesson:row.study?null:()=>{stop();revealLesson($('title'))},
  review:()=>showReview(i),
  state:(prefs.decisions??={})[id]??={},save,stop,context:()=>ctx??=new AudioContext(),
  audio:score=>tools.previewTheory(score),...lessonTransfer(panel,i,message=>decisionLab?.feedback(message))
 })
}
function choose(i,preview=false){
 $('backReview').hidden=true;$('backReview').onclick=null;
 if(!preview)levelReviews();
 specialRefs=null;$('video').hidden=false;
 $('classPath').hidden=false;$('why').hidden=false;root.querySelector('footer').hidden=false;
 theory?.dispose?.();stop();theory=null;decisionLab=null;$('theory').hidden=true;$('theory').replaceChildren();
 if(index!==i)pack=null;
 missing=-1;index=i;size();row=courses[course][i];key=course+'-'+index;clip=null;
 prefs.last[course]=index;step=prefs.steps[key]||0;layer=-1;shift=0;
 $('lesson').value=index;const pos=$('lesson').selectedIndex;
 $('prev').disabled=pos===0;$('next').disabled=pos===$('lesson').length-1;
 for(const d of root.querySelectorAll('details'))d.open=false;
 if(!preview)root.querySelector('main').scrollTop=0;clearMark();text('check','');
 setupLab();
 text('toWorkshop',course===1?'Ir a la práctica ↓':'Ir al taller ↓');
 $('theory').setAttribute('aria-label',course===1?'Práctica de composición':'Taller de la clase');
 if(row.study){
  $('stage').replaceChildren();$('foundation').hidden=true;$('theory').hidden=false;$('stage').hidden=true;$('classPath').hidden=true;$('video').hidden=true;
  $('duration').hidden=true;primer();mountStudy(i);compositionGuide();score();markStar();save();
  if(!preview)revealLesson($('lesson'));return
 }
 if(course<2){
 const [a,b]=row.pair;
 const diff=[];
 for(const [i,label] of ['capas','alturas','entradas','duraciones','velocidades'].entries()){
  const values=r=>r.notes.map(n=>n[i]).sort((a,b)=>a-b).join(',');
  if(values(a)!==values(b))diff.push(label)
 }
 if(a.swing!==b.swing)diff.push('swing');
 if(a.bpm!==b.bpm)diff.push('tempo');
 if(JSON.stringify(a.mix)!==JSON.stringify(b.mix))diff.push('mezcla o timbre');
 text('delta','A · '+a.notes.length+' notas. B · '+b.notes.length+' notas. '+(diff.length?'Compara '+diff.join(', ')+'.':'Fíjate en el orden de las notas.'));
 }
 $('duration').hidden=!row.time;text('duration',row.time?'Tiempo estimado · '+row.time:'');
 text('title',row.goal);text('why',row.why);
 text('detail',row.detail);text('listen','Escucha · '+row.listen);
 text('task',row.task);text('challenge',row.challenge);
 const workshop=course===0?window.vdTheory:course===1?window.vdCompose:course===2?window.vdArrange:course===3?window.vdSound:course===4?window.vdProduction:course===5?window.vdMix:course===6?window.vdMastering:course===7?window.vdRemix:course===8?window.vdIdentity:course===9?window.vdWorkflow:null;
 if(workshop){
  $('theory').hidden=false;
  // Give each workshop its own subtree so a delayed callback cannot update the next lesson.
  const box=document.createElement('div');$('theory').append(box);
  theory=workshop({box,row,special,index,prefs,key,tools,save,stop,markStar,verifyPractice,
   transfer:feedback=>lessonTransfer(box,i,feedback),
   context:()=>ctx??=new AudioContext(),find:()=>{$('project').open=true;$('find').click()},
   finish:()=>{
    if(host.hidden||!box.isConnected)return;
    score();
    if(theory&&!$('classPath').hidden&&prefs.done[key]&&mode===0)guide()
   },
   review:()=>{if(course===1){showReview(i);return}$('mode').selectedIndex=3;$('mode').onchange()}});
 }
 decisionLab=null;
 if(course>=1&&course<=6)mountStudy(i);
 if(course>=4&&course<=9&&theory){
  text('practiceText',row.steps.join('\n\n'));text('task',row.task);text('challenge',row.challenge);text('listen',row.listen);
  text('detail',course>=6?[row.prep?.note,row.listen,row.steps[2]].filter(Boolean).join('\n\n'):row.listen+'\n\nMaterial original para ampliar en tu propia sesión. Los valores y nombres de panel pueden variar.\n'+row.detail);
 }
 if(course===3&&theory){text('listen','Escucha · '+row.steps[2]);text('practiceText',row.steps.join('\n\n'));text('task',row.task);text('challenge',row.challenge);text('detail','En Vigilio Synth · '+row.nativeTip+([21,33,34].includes(index)?'':'\n\nContexto del material original · '+row.detail))}
 text('videoTitle',row.refs?'YouTube · '+row.refs.length+' referencias':'YouTube · Refuerzo en español · '+guideVideo()[2]);
 primer();$('explain').open=false;
 if(course<2)select(step?1:0);guide();score();markStar();save();
 if(course===1)compositionGuide();
 if(course<=9){
  const main=root.querySelector('main');
  if(main.scrollTop||$('outcome').getBoundingClientRect().bottom>main.getBoundingClientRect().bottom)
   revealLesson(main.clientHeight>=490?$('lesson'):$('title'))
 }
}
function studies(items=[]){
 const menu=$('studyJump');
 menu.hidden=!items.length;
 menu.replaceChildren(new Option('Talleres prácticos · '+items.length,''));
 const groups=new Map();
 for(const [id,title,group] of items){
  if(group&&!groups.has(group)){
   const section=document.createElement('optgroup');
   section.label=group;groups.set(group,section);menu.append(section)
  }
  (groups.get(group)||menu).append(new Option(title,id))
 }
}
$('studyJump').onchange=()=>{
 const value=$('studyJump').value;
 $('studyJump').value='';
 if(!value)return;
 if(routeFrame)return routeCommand('study',value);
 if(!window.vdDecisions?.units.has(studyKey(course,+value)))return;
 $('lesson').value=+value-1;
 openStudy(+value-1)
};
function list(preferred){
 $('reviews').replaceChildren();
 theory?.dispose?.();stop();theory=null;decisionLab=null;$('theory').hidden=true;$('theory').replaceChildren();
 const menu=$('lesson');menu.replaceChildren();
 const ordered=courses[course].map((r,i)=>({r,i}));
 if(course===1){
  compositionStars();
  ordered.sort((a,b)=>a.r.number-b.r.number);
  for(const o of $('level').options)if(o.value&&o.value!=='saved')o.textContent=levels['BIAS'.indexOf(o.value)]+' · '+ordered.filter(x=>x.r.level===o.value).length
 }
 ordered.forEach(({r,i})=>{
  if((mode===3||course===1&&$('level').value==='saved')?!prefs.stars[course+'-'+i]:$('level').value&&$('level').value!==r.level)return;
  const o=new Option((r.number||i+1)+' · '+r.title,i);if(r.study)o.dataset.study=r.study;menu.add(o)
 });
 if((course>=2&&course<=6)&&window.vdDecisions){
  const rows=[];
  for(const option of menu.options){
   const num=+option.value+1,u=vdDecisions.units.get(studyKey(course,num));
   if(u)rows.push([num,num+' · '+u.title,u.group||'Diseño de melodías y emociones'])
  }
  studies(rows)
 }
 $('content').hidden=!menu.length;root.querySelector('footer').hidden=!menu.length;
 $('level').disabled=mode===3;
 if(!menu.length){score();decoded=[];clip=null;clearMark();$('video').open=false;menu.add(new Option('Usa ☆ Repasar para guardar una clase',''));stop();return}
 choose([...menu.options].some(o=>+o.value===preferred)?preferred:+menu.value)
}
window.vdAcademyReference=async asset=>{
 if(!asset?.channels?.[0]?.length)throw Error('Audio no disponible');
 if(host.hidden){course=10;toggle()}
 if(host.classList.contains('small'))$('mini').click();
 host.classList.remove('through');
 if(course!==10||!$('masteryHost').firstElementChild)switchCourse(10);
 const frame=$('masteryHost').firstElementChild;
 try{
  if(!frame.contentWindow?.studyAsset)await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('No se pudo abrir el módulo 10')),10000);
   frame.addEventListener('load',()=>{clearTimeout(timer);ok()},{once:true})
  });
  if(frame.isConnected)await frame.contentWindow.studyAsset(asset);
 }catch(e){throw Error(location.protocol==='file:'?'Usa HTTPS o localhost para compartir audio entre editores.':e.message)}
};
function closeMastery(){
 const frame=$('masteryHost').firstElementChild;
 if(frame){try{frame.contentWindow.pausePractice?.()}catch{}frame.remove()}
}
// The full course owns audio, assessments and drafts. Keep only its navigation in the DAW.
let routeFrame=null,workshops=false;
const routeOrigin=location.protocol==='file:'?'*':location.origin;
function routeCommand(action,value){
 routeFrame?.contentWindow?.postMessage({type:'vdTheory',action,value},routeOrigin)
}
// Only accept a drag initiated by the active course frame. No project edits during preview.
let courseDrag=null;
function sendRollPalette(palette){
 decisionLab?.palette(palette);
 if(!routeFrame)return;
 const colors={};
 for(const key of ['prBlack','prWhite','ruler','textHi','accent','pianoBarLine','pianoBeatLine','pianoSubLine','note','playhead'])colors[key]=palette[key];
 routeCommand('rollStyle',{colors,pads:tools.kitNames()})
}
window.addEventListener('vd:roll-palette',e=>sendRollPalette(e.detail));
// One active render and only the latest pending selection, including rapid A/B changes.
let auditionBusy=false,pendingAudition=null;
async function queueAudition(score,port,frame){
 if(auditionBusy){
  pendingAudition?.port.close();
  pendingAudition={score,port,frame};
  port.onmessage=()=>{if(pendingAudition?.port===port){port.close();pendingAudition=null}};
  return
 }
 auditionBusy=true;
 try{
  const channels=await tools.previewTheory(score);
  if(frame===routeFrame)port.postMessage({channels},channels.map(c=>c.buffer))
 }catch(err){port.postMessage({error:err.message})}
 finally{
  port.close();auditionBusy=false;
  const next=pendingAudition;pendingAudition=null;
  if(next){
   if(next.frame===routeFrame&&!host.hidden)queueAudition(next.score,next.port,next.frame);
   else next.port.close()
  }
 }
}
function insertTheory(score,start){
 try{
  tools.insertTheory(score,start);
  routeCommand('stop');
  if(!host.classList.contains('small')&&!prefs.pin)$('mini').click();
 }catch(err){routeCommand('feedback',err.message)}
}
window.vdDropLesson=(token,bar)=>{
 if(window.vdStudy?.drop(token,bar))return;
 const pending=courseDrag;courseDrag=null;
 if(!pending||pending.token!==token||host.hidden)return;
 if(pending.place){
  try{pending.place(pending.score,bar)}catch(e){pending.feedback?.(e.message)}
 }else if(pending.frame===routeFrame)insertTheory(pending.score,bar)
};
function closeRoute(){
 if(courseDrag)tools.endTheoryDrag?.();
 courseDrag=null;
 if(!routeFrame)return;
 routeFrame.remove();routeFrame=null;
 $('routeStatus').hidden=true;
 $('lesson').disabled=$('level').disabled=false;
}
function openRoute(){
 const menu=$('lesson'),level=$('level');
 $('content').hidden=true;
 root.querySelector('footer').hidden=true;
 menu.disabled=level.disabled=true;
 level.replaceChildren(new Option('Teoría musical'));
 menu.replaceChildren(new Option('Cargando las clases…'));
 $('score').textContent='';$('progress').value=0;
 const frame=document.createElement('iframe');
 routeFrame=frame;
 frame.name='vdTheoryInline';frame.title='Teoría musical · Clase interactiva';
 frame.src='./theory.html'+(prefs.routeId?'#'+encodeURIComponent(prefs.routeId):'');
 frame.onload=()=>requestAnimationFrame(()=>{
  if(frame===routeFrame){
   if(menu.disabled)$('routeStatus').hidden=false;
   frame.contentDocument?.addEventListener('keydown',finder.keys,true);
   frame.contentDocument?.addEventListener('contextmenu',e=>lessonMenu(e,frame));
  }
 });
 $('routeHost').replaceChildren(frame);
 root.querySelector('main').scrollTop=0
}
window.addEventListener('message',e=>{
 if(!routeFrame||e.source!==routeFrame.contentWindow||e.origin!==(location.protocol==='file:'?'null':location.origin)||e.data?.type!=='vdTheory')return;
 const data=e.data;
 if(data.close){toggle();return}
 if(data.dragEnd){if(courseDrag)tools.endTheoryDrag?.();courseDrag=null;return}
 if(data.dragScore&&typeof data.token==='string'){
  courseDrag={token:data.token,score:data.dragScore,frame:routeFrame};return
 }
 if(data.audition&&e.ports[0]){
  queueAudition(data.audition,e.ports[0],routeFrame);
  return
 }
 if(data.newTheory){
  const frame=routeFrame;
  tools.newTheory(data.newTheory,()=>frame===routeFrame&&!host.hidden,()=>{
   routeCommand('stop');
   if(!host.classList.contains('small')&&!prefs.pin)$('mini').click()
  }).catch(err=>routeCommand('feedback',err.message));
  return
 }
 if(data.insertScore){insertTheory(data.insertScore,0);return}
 if(Number.isFinite(data.height)){
  routeFrame.style.height=Math.max(1,data.height)+'px';
  if(data.reviewLesson&&data.reviewLesson===routeFrame.dataset.current&&Number.isFinite(data.reviewTop))
   revealLesson(routeFrame,Math.max(0,Math.min(data.height,data.reviewTop)));
  return
 }
 if(!data.id)return;
 const initial=!routeFrame.dataset.current;
 if(initial)sendRollPalette(window.vdThemePalette());
 if(Number.isInteger(data.lessonCount))$('routeCourse').textContent='Curso · '+data.lessonCount;
 const changed=routeFrame.dataset.current!==data.id;
 routeFrame.dataset.current=data.id;
 $('routeStatus').hidden=true;
 const fill=(menu,options,value)=>{
  menu.disabled=false;
  menu.replaceChildren(...options.map(([id,label])=>new Option(label,id)));
  menu.value=value
 };
 fill($('level'),data.levels,data.level);fill($('lesson'),data.options,data.id);studies(data.studies);
 $('score').textContent=data.total;$('progress').max=data.max;$('progress').value=data.count;
 $('prev').disabled=data.first;$('next').disabled=data.last;
 root.querySelector('footer').hidden=false;
 if(changed){
  prefs.routeId=data.id;save();
  const main=root.querySelector('main');
  if(!initial||main.clientHeight<420)revealLesson(main.clientHeight<260?$('level'):$('theoryTabs'));
  else main.scrollTop=0
 }
});
$('routeCourse').onclick=()=>{if(!routeFrame||$('lesson').disabled)switchCourse(0)};
$('routeWorkshops').onclick=()=>{if(!workshops||!courses[0])switchCourse(0,true)};
$('routeRetry').onclick=()=>switchCourse(0);
function switchCourse(n,legacy=false,entry=''){
 $('reviews').replaceChildren();
 studies();closeRoute();
 workshops=n===0&&legacy;
 const route=n===0&&!workshops;
 $('theoryTabs').hidden=n!==0;
 pressed('routeCourse',route);pressed('routeWorkshops',workshops);
 if(n===1){mode=0;$('mode').selectedIndex=0}
 $('mode').hidden=route||n===1;$('again').hidden=route;$('save').hidden=route;$('routeLabel').hidden=!route;
 $('standardCourse').classList.toggle('route',route);
 if(n!==course||n===10||n===0){theory?.dispose?.();stop();theory=null;decisionLab=null;$('theory').replaceChildren();pack=null;decoded=[];clip=null;clearMark()}course=n;prefs.course=n;save();stop();$('video').open=false;
 tabs.forEach((id,i)=>pressed(id,n===i));
 $('standardCourse').hidden=n===10;$('masteryHost').hidden=n!==10;
 if(n===10){
  root.querySelector('footer').hidden=true;
  const frame=document.createElement('iframe');
  frame.title='10 · Dominio musical';frame.src='./academy10/course.html'+entry;
  frame.style.cssText='border:0;width:100%;height:max(320px,calc('+host.clientHeight+'px - 105px));display:block';
  frame.onload=()=>frame.contentDocument?.addEventListener('keydown',finder.keys,true);
  $('masteryHost').append(frame);
  const observer=new ResizeObserver(()=>frame.style.height=Math.max(320,host.clientHeight-105)+'px');
  observer.observe(host);
  theory={stop(){try{frame.contentWindow?.pausePractice?.()}catch{}},dispose(){observer.disconnect();closeMastery()}};
  root.querySelector('main').scrollTop=$('masteryHost').offsetTop-root.querySelector('main').offsetTop-43;
  return
 }
 if(route){openRoute();return}
 $('level').replaceChildren(new Option(n?'Todos los niveles':'Todos los talleres',''));
 levels.forEach((l,i)=>$('level').add(new Option(l,'BIAS'[i])));
 $('level').hidden=false;
 if(courses[n]){list(prefs.last[n]);return}
 $('lesson').replaceChildren(new Option('Cargando…'));$('content').hidden=true;root.querySelector('footer').hidden=true;
 requestCourse(n).catch(()=>{if(course===n&&!routeFrame)$('lesson').replaceChildren(new Option('Sin descarga · vuelve a pulsar el curso en línea',''))})
}
let decisionsReady;
function requestCourse(n){
 if((n>=1&&n<=6)&&!window.vdDecisions){
  decisionsReady??=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='./academy-decisions.js';
   script.onload=script.onerror=()=>{
    script.remove();
    if(window.vdDecisions)resolve();
    else{decisionsReady=null;reject(Error('No se pudieron abrir los talleres prácticos.'))}
   };
   document.head.append(script)
  });
  return decisionsReady.then(()=>requestCourse(n))
 }
 if(courses[n])return Promise.resolve();
 if(pending.has(n))return pending.get(n);
 const script=document.createElement('script');script.src='./academy-'+codes[n]+'.js';
 const ready=new Promise((resolve,reject)=>{
  script.onload=script.onerror=()=>{
   pending.delete(n);script.remove();
   if(courses[n])resolve();else reject(Error('No se pudo abrir el curso. Comprueba tu conexión e inténtalo de nuevo.'))
  };
 });
 pending.set(n,ready);document.head.append(script);return ready
}
window.vdAcademyEngine=async n=>{
 if(n!==5&&n!==6)throw Error('Curso no válido');
 await requestCourse(n);
 return (n===5?window.vdMix:window.vdMastering)({engineOnly:true})
};
window.vdCourse=data=>{
 const n=codes.indexOf(document.currentScript.src.match(/academy-([0-9.]+)\.js/)[1]);
 if(n===0){
  const path='BBBIIIIAAIIAIBBIBIIAIASS';
  data.forEach((r,i)=>r.level=path[i])
 }
 if(n===0)$('routeWorkshops').textContent='Talleres · '+data.length;
 if(n===1)data=vdDecisions.composition(data);
 courses[n]=data;if(n===course&&!host.hidden&&!routeFrame)list(prefs.last[n])
};
tabs.forEach((id,i)=>$(id).onclick=()=>{detours.length=0;switchCourse(i)});
$('mode').onchange=()=>{mode=$('mode').selectedIndex;if(courses[course])list(index)};
$('level').onchange=()=>{if(routeFrame)return routeCommand('level',$('level').value);if(courses[course])list()};
$('lesson').onchange=()=>{if(routeFrame)return routeCommand('lesson',$('lesson').value);if($('lesson').value)choose(+$('lesson').value)};
$('prev').onclick=()=>routeFrame?routeCommand('move',-1):choose(+$('lesson').options[$('lesson').selectedIndex-1].value);
$('next').onclick=()=>routeFrame?routeCommand('move',1):choose(+$('lesson').options[$('lesson').selectedIndex+1].value);
$('again').title='Reiniciar solo el cuestionario. Conserva tu taller y tus versiones.';
$('again').onclick=()=>{if(row.study)delete prefs.decisions[row.study].answer;delete prefs.steps[key];delete prefs.done[key];choose(index)};
$('save').onclick=()=>{
 const filtered=course===1&&$('level').value==='saved';
 prefs.stars[key]=!prefs.stars[key];save();markStar();
 if(mode===3||filtered)list(index)
};
window.vdSoundContext=()=>!host.hidden&&(course===3||course>=4&&course<=9)?theory?.agent?.():undefined;
// Search is isolated from course state. Load the index only on first use.
function academyProgressReader(){
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
  const route=read('vigilio.theory.route.1'),master=read('vigilio.mastery.1'),completed=read('vd.academy.lab.1').done;
  const lab=new Set(Array.isArray(completed)?completed:[]);
  return r=>{
   const {c,i}=r;return c===13||r.example!=null?null:c===12?lab.has(i):c===11?master.route?.[i]:c===10?master.done?.[i]:c===-1?route[i]?.ear&&route[i]?.edit&&(!r.requiresProject||route[i]?.project):prefs.done[c+'-'+i];
  };
}
function wireSearch(){
 const input=$('findTopic'),panel=$('findResults'),list=$('findList'),summary=$('findCount');
 const names={'01':'Teoría musical','02':'Composición','03':'Arreglo','03.5':'Diseño sonoro','04':'Producción','05':'Mixing','06':'Mastering','07':'Remix','08':'Identidad','09':'Workflow','10':'Dominio musical','11':'Instrumentos','12':'Automatización','13':'Producción y remix','14':'Ingeniería y voz',tools:'Herramientas'};
 const grades={B:'Básico',I:'Intermedio',A:'Avanzado',S:'Senior',T:'Trucos'};
 for(const [id,name] of Object.entries(names).sort(([a],[b])=>a.localeCompare(b)))$('findCourse').add(new Option((id==='tools'?'':id+' · ')+name,id));
 for(const [id,name] of Object.entries(grades))$('findLevel').add(new Option(name,id));
 const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
 const storage='vigilio.academy.search.1',saved=read(storage);
 let currentMatch=null;
 const stars=new Set(Array.isArray(saved.stars)?saved.stars:[]);
 let recent=Array.isArray(saved.recent)?saved.recent.filter(v=>typeof v==='string').slice(0,6):[];
 function store(){try{localStorage.setItem(storage,JSON.stringify({stars:[...stars],recent}))}catch{summary.textContent='Guardado solo durante esta sesión'}}
 let worker,lookup,loading,enterSeq=-1,seq=0,limit=20,timer,scroll=0,last='',returning=false;
 const script=src=>new Promise((ok,fail)=>{
  const el=document.createElement('script');el.src=src;
  el.onload=()=>{el.remove();ok()};el.onerror=()=>{el.remove();fail(Error(src))};document.head.append(el);
 });
 function failed(){
  worker?.terminate();worker=null;
  loading=null;
  summary.textContent='No se pudo abrir el índice. Vuelve a buscar para reintentar.';
 }
 function fallback(devices){
  worker?.terminate();worker=null;
  loading=Promise.all([window.vdSearchRows||script('./academy-search-data.js'),window.vdSearchIndex||script('./academy-search.js')])
   .then(()=>{lookup=window.vdSearchIndex(devices);if(!panel.hidden)search(true)}).catch(failed);
 }
 function init(){
  const devices=tools.devices().map(({id,name,desc})=>({id,name,desc}));
  if(location.protocol==='file:'||!window.Worker)return fallback(devices);
  try{
   worker=new Worker('./academy-search.js');
   worker.onmessage=e=>render(e.data);
   worker.onerror=e=>{if(e.target===worker){e.preventDefault();fallback(devices)}};
   worker.postMessage({devices});
  }catch{fallback(devices)}
 }
 function search(keep=false){
  clearTimeout(timer);timer=null;
  if(!keep){limit=20;scroll=0;returning=false}
  const data={seq:++seq,query:input.value.trim(),limit,course:$('findCourse').value,level:$('findLevel').value,kind:$('findKind').value,stars:[...stars]};
  summary.textContent='Buscando…';$('findMore').hidden=true;
  list.replaceChildren();
  if(!worker&&!lookup&&!loading)init();
  if(worker)worker.postMessage(data);
  else if(lookup)render(lookup(data));
 }
 const button=(label,run)=>{
  const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=run;return el;
 };
 function history(){
  const box=$('findRecent');box.replaceChildren();
  if(input.value.trim()||$('findKind').value==='star')return;
  const samples=recent.length?recent:['Música triste','Mi mezcla suena sucia','Growls','Círculo de quintas'];
  for(const q of samples)box.append(button(q,()=>{input.value=q;search()}));
  if(recent.length)box.append(button('Borrar historial',()=>{recent=[];store();history()}));
 }
 function remember(){
  const q=input.value.trim();
  if(q){recent=[q,...recent.filter(x=>x!==q)].slice(0,6);store()}
 }
 function marked(el,text,terms){
  // Only normalized, alphanumeric tokens come from the search engine.
  const parts=terms.filter(t=>/^[a-z0-9]+$/.test(t));
  if(!parts.length){el.textContent=text;return}
  const normalized=text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  let start=0;
  for(const m of normalized.matchAll(new RegExp(parts.join('|'),'g'))){
   const mark=document.createElement('mark');mark.textContent=text.slice(m.index,m.index+m[0].length);
   el.append(text.slice(start,m.index),mark);start=m.index+m[0].length;
  }
  el.append(text.slice(start));
 }
 function render({seq:id,items,total}){
  if(id!==seq||panel.hidden)return;
  history();
  const completedLesson=academyProgressReader();
  summary.textContent=total?items.length+' de '+total+' resultados':'Sin coincidencias. Prueba otra palabra o quita los filtros.';
  const frag=document.createDocumentFragment();
  for(const r of items){
   const {c,i}=r,done=completedLesson(r);
   const card=document.createElement('div'),go=button('',()=>open(r)),star=button('',()=>{
    if(stars.has(r.key))stars.delete(r.key);else stars.add(r.key);
    store();refresh();
    if($('findKind').value==='star'){scroll=panel.scrollTop;search(true)}
   });
   function refresh(){
    star.textContent=stars.has(r.key)?'★':'☆';
    star.setAttribute('aria-pressed',stars.has(r.key));star.setAttribute('aria-label','Favorito · '+r.title);
   }
   refresh();card.className='findCard';go.dataset.result=r.key;
   const title=document.createElement('strong'),meta=document.createElement('small'),snippet=document.createElement('span');
   marked(title,r.title,r.marks);marked(snippet,r.snippet,r.marks);
   meta.textContent=[names[r.course],grades[r.level],({lesson:'Clase',lab:'Taller',plugin:'Plugin',project:'Proyecto · clase'})[r.kind]+(r.num?' '+r.num:''),c===13||r.example!=null?'':done?'✓ Completada':'Pendiente'].filter(Boolean).join(' · ');
   go.append(title,meta,snippet);card.append(go,star);frag.append(card);
  }
  list.replaceChildren(frag);$('findMore').hidden=items.length>=total;
  panel.scrollTop=scroll;
  if(enterSeq===seq&&items.length){enterSeq=-1;open(items[0]);return}
  if(returning){
   returning=false;
   [...list.querySelectorAll('[data-result]')].find(b=>b.dataset.result===last)?.focus({preventScroll:true});
  }
 }
 function hide(){
  clearTimeout(timer);timer=null;seq++;panel.hidden=true;host.classList.remove('searching');
  $('findClose').hidden=true;input.setAttribute('aria-expanded','false');input.blur();
  $('findBack').hidden=!last;
 }
 function show(back=false){
  if(host.classList.contains('small'))$('mini').click();
  $('findBack').hidden=true;$('findClose').hidden=false;
  panel.hidden=false;host.classList.add('searching');input.setAttribute('aria-expanded','true');
  input.focus({preventScroll:true});returning=back;search(back);
 }
 function highlight(scope,r){
  const doc=scope.ownerDocument,view=doc.defaultView;
  if(!view.CSS?.highlights||!view.Highlight||!r.marks.length)return;
  const walk=doc.createTreeWalker(scope,NodeFilter.SHOW_TEXT);
  const terms=r.marks.filter(t=>/^[a-z0-9]+$/.test(t));
  if(!terms.length)return;
  const pattern=new RegExp(terms.join('|'),'g'),ranges=[];
  let first=null;
  while(walk.nextNode()&&ranges.length<35){
   const node=walk.currentNode,el=node.parentElement;
   if(!el||el.closest('button,nav,select,textarea,script,style,[hidden],svg,header,footer'))continue;
   const text=node.data.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
   for(const m of text.matchAll(pattern)){
    if(!el.getClientRects().length)break;
    const range=doc.createRange();
    range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);
    first??=el;ranges.push(range);
   }
  }
  if(!first)return;
  view.CSS.highlights.set('vd-academy-match',new view.Highlight(...ranges));
  currentMatch=view.CSS.highlights;
  if(scope===$('content'))revealLesson(first);
  else if(view.frameElement===routeFrame){
   const main=root.querySelector('main');
   main.scrollTop+=routeFrame.getBoundingClientRect().top+first.getBoundingClientRect().top-main.getBoundingClientRect().top-10;
  }else first.scrollIntoView({block:'nearest'});
 }
 function open(r){
  remember();last=r.key;scroll=panel.scrollTop;hide();
  if(r.c>=12){
   window.vdOpenPractice(r.family,r.c===12?r.i:null,()=>{
    if(host.hidden)toggle();
    show(true);
   });return;
  }
  currentMatch?.delete('vd-academy-match');currentMatch=null;
  window.vdPracticeJump(r.c,r.i);
  if(r.c===-1||r.c>=10){
   const target=routeFrame||$('masteryHost').querySelector('iframe');
   target?.addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!target.isConnected||!panel.hidden||last!==r.key||!target.contentDocument?.body)return;
    const doc=target.contentDocument;
    if(r.example!=null){
     doc.querySelector('[data-tv="tab1"]')?.click();
     doc.querySelector('[data-tv="project'+r.example+'"]')?.click();
     const visual=doc.getElementById('visualCourse');
     if(visual){
      const main=root.querySelector('main');
      main.scrollTop+=target.getBoundingClientRect().top+visual.getBoundingClientRect().top-main.getBoundingClientRect().top-10;
     }
    }else highlight(doc.body,r);
   })),{once:true});
  }
  if(r.c>=0&&r.c<10)requestCourse(r.c).then(()=>{
   if(course===r.c&&index===r.i&&panel.hidden){
    revealLesson($('lesson'));highlight($('content'),r);
   }
  }).catch(()=>{});
 }
 input.onfocus=()=>{if(panel.hidden)show()};
 input.oninput=()=>{
  seq++;clearTimeout(timer);list.replaceChildren();$('findMore').hidden=true;summary.textContent='Buscando…';
  timer=setTimeout(()=>search(),120);
 };
 $('findBack').onclick=()=>show(true);$('findClose').onclick=hide;
 for(const id of ['findKind','findCourse','findLevel'])$(id).onchange=()=>search();
 $('findReset').onclick=()=>{for(const el of [input,$('findKind'),$('findCourse'),$('findLevel')])el.value='';input.focus();search()};
 $('findMore').onclick=()=>{scroll=panel.scrollTop;limit+=20;search(true)};
 function keys(e){
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();e.stopImmediatePropagation();show();input.select();return;
  }
  if(panel.hidden)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();hide();host.focus({preventScroll:true});return}
  const buttons=[...list.querySelectorAll('[data-result]')],i=buttons.indexOf(root.activeElement);
  if(e.key==='Enter'&&root.activeElement===input){
   e.preventDefault();
   if(timer)search();
   if(buttons.length)buttons[0].click();
   else if(input.value.trim())enterSeq=seq;
  }
  if((i>=0||root.activeElement===input)&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();(buttons[i+(e.key==='ArrowDown'?1:-1)]||input).focus();
  }
 }
 host.addEventListener('keydown',keys,true);
 // Never take over the DAW shortcut when focus is outside Academy.
 host.addEventListener('pointerdown',e=>{
  if(e.target===host&&!e.composedPath().some(el=>el.matches?.('input,textarea,select,button,a,iframe,[contenteditable]')))host.focus({preventScroll:true});
 });
 host.tabIndex=-1;
 input.addEventListener('focus',()=>input.select());
 return {keys,hide,release(){
  currentMatch?.delete('vd-academy-match');currentMatch=null;
  worker?.terminate();worker=null;list.replaceChildren();
 }};
}
const finder=wireSearch();


function toggle(){
 if(!host.hidden){finder.hide();finder.release()}
 host.hidden=!host.hidden;launch.setAttribute('aria-expanded',!host.hidden);
 if(host.hidden){closeRoute();theory?.dispose?.();stop();theory=null;decisionLab=null;$('theory').replaceChildren();decoded=[];pack=null;ctx?.close().catch(()=>{});ctx=null;clearMark();$('video').open=false;host.classList.remove('through');return}
 size();switchCourse(course,workshops)
}
$('scienceWorkshop').onclick=()=>window.vdOpenPractice('science');
$('instWorkshop').onclick=()=>window.vdOpenPractice('instruments');
$('modWorkshop').onclick=()=>window.vdOpenPractice('movement');
$('remixWorkshop').onclick=()=>window.vdOpenPractice('remixing');
$('mixWorkshop').onclick=()=>window.vdOpenPractice('mixing');
$('masterWorkshop').onclick=()=>window.vdOpenPractice('mastering');
$('openLab').onclick=()=>window.vdOpenPractice('synth');
let studyReady;
window.vdStudyLaunch=async target=>{
 const load=name=>new Promise((ok,fail)=>{
  const el=document.createElement('script');el.src='./academy-'+name+'.js';
  el.onload=()=>{el.remove();ok()};
  el.onerror=()=>{el.remove();fail(Error('Conéctate para cargar el modo Estudio.'))};
  document.head.append(el)
 });
 studyReady??=Promise.resolve(window.vdSearchRows||load('search-data')).then(()=>Promise.all([window.vdStudyContext||load('context'),window.vdMusicalStudy||load('musical'),window.vdStudioLessons||load('production-study')]))
  .then(()=>window.vdStudy||load('study'))
  .catch(e=>{studyReady=null;throw e});
 await studyReady;
 window.vdStudy.progressReader=academyProgressReader;
 await window.vdStudy.open(target,async (r,review)=>{
  if(r.c===12)return window.vdOpenPractice(r.family,r.i,()=>window.vdStudy.resume());
  window.vdPracticeJump(r.c,r.i);
  if(review&&r.c>0&&r.c<10){
   await requestCourse(r.c);
   if(course===r.c&&!host.hidden)showReview(r.i)
  }
 })
};
$('studyMode').onclick=()=>window.vdOpenStudy();
window.vdPracticePause=()=>{if(!host.hidden)toggle()};
window.vdPracticeJump=(n,i)=>{
 if(host.hidden){host.hidden=false;launch.setAttribute('aria-expanded','true');size()}
 host.classList.remove('small','through');detours.length=0;mode=0;$('mode').selectedIndex=0;
 if(n===-1){prefs.routeId=i;switchCourse(0);return}
 if(n===10||n===11){switchCourse(10,false,(n===10?'#lesson-':'#route-')+i);return}
 prefs.last[n]=i;switchCourse(n,n===0)
};
$('close').onclick=launch.onclick=toggle;
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')toggle()});
window.addEventListener('keydown',e=>{
 if(e.altKey&&e.code==='KeyU'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(!document.getElementById('vdPractice'))toggle()}

},true)
})();
