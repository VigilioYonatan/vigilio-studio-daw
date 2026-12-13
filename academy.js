/* Academy v147 */
(()=>{
'use strict';
const launch=document.getElementById('vdAcademy'), tools=window.vdAcademyTools;
const compact=matchMedia('(max-width:1199px)');
function place(){
 const anchor=document.getElementById(compact.matches?'vdToggleSidebar':'vdProductionSkillBtn');
 anchor?.before(launch)
}
compact.addEventListener('change',place);place();
const host=document.createElement('aside');
host.id='vdLearn';host.hidden=true;host.setAttribute('aria-label','Vigilio Academy');
document.body.append(host);
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id);
root.innerHTML=`<style>
:host{position:fixed;z-index:2147483600;right:10px;top:60px;width:min(366px,96vw);height:min(690px,86dvh);min-width:min(285px,96vw);min-height:min(210px,90dvh);max-width:98vw;max-height:96dvh;display:flex;flex-direction:column;font:13px/1.52 system-ui;color:var(--vd-text,#edf5ff);background:var(--vd-panel,#171c26);border:1px solid #59758b;border-radius:13px;box-shadow:0 12px 42px #0007;overflow:hidden;color-scheme:dark}
:host([hidden]),[hidden]{display:none!important}
:host(.small){height:auto!important;min-height:0}
:host(.small) main,:host(.small) footer,:host(.small) #grip{display:none}
:host(.through){pointer-events:none;opacity:.48!important}
:host(.through) header{pointer-events:auto}
*{box-sizing:border-box}header,footer,.row,nav{display:flex;align-items:center;gap:6px}
header,footer{padding:9px 10px;background:#172431;color:#ecf6ff}
header{cursor:move;touch-action:none;user-select:none}header strong{color:#84ecd7}
button,select{font:600 12px system-ui;min-width:0;max-width:100%;padding:7px;border:1px solid #536477;border-radius:7px;background:#202c3c;color:#f4f9ff;cursor:pointer}
button:hover,select:hover,button:focus-visible{border-color:#57caff}button:disabled{opacity:.5;cursor:default}
button[aria-pressed=true],.go{background:#135749;color:#d2fff5;border-color:#45c8a8}
main{padding:12px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
.row,nav,p,details{margin:0 0 10px}nav>* , .fill{flex:1}select{width:100%;text-overflow:ellipsis}
#title{margin:7px 0 4px;font-size:16px;line-height:1.3}small{font-size:11px}#pitch{white-space:nowrap;min-width:36px;text-align:center}#layer{flex:1}#confirm{width:100%}progress{width:100%;height:6px;accent-color:#42dcb7}
#stage{display:flex;gap:6px;align-items:center;margin-bottom:8px}#stage b{border-radius:50%;height:22px;width:22px;text-align:center;background:#364459;color:white}#stage .past{background:#126457}#stage .now{background:#ffca70;color:#201700}
#prompt{padding:10px;background:#132c3b;color:#e4f6ff;border-left:3px solid #59cafa;border-radius:6px;margin-bottom:10px}
details{border:1px solid #72859b66;border-radius:8px;padding:9px}summary{cursor:pointer;font-weight:650}summary+*{margin-top:8px}p:last-child{margin-bottom:0}
#roll{display:block;width:100%;height:112px;background:#0d1723;border-radius:6px;margin:7px 0;touch-action:manipulation}
#answers button{width:100%;margin:3px 0;text-align:left}
#grip{position:absolute;right:0;bottom:0;cursor:nwse-resize;width:19px;height:18px;touch-action:none;background:repeating-linear-gradient(135deg,transparent 0 3px,#8caac3 3px 4px);clip-path:polygon(100% 0,100% 100%,0 100%)}
footer{padding-right:20px}input{min-width:0;accent-color:#53dabb}a{color:inherit}iframe{border:0;width:100%;aspect-ratio:16/9}
</style>
<header><strong class="fill">⠿ Vigilio Academy</strong><button id="prefs" title="Panel y opacidad">◐</button><button id="mini" title="Minimizar">−</button><button id="close" title="Cerrar">×</button></header>
<main>
<section id="settings" hidden>
<label class="row">Opacidad<input id="alpha" type="range" min="40" max="100" class="fill"><output id="pct"></output></label>
<nav><button id="pin">Fijar</button><button id="pass">Tocar a través</button><button id="reset">Centrar</button></nav>
</section>
<nav><button id="one">01 · Teoría</button><button id="two">02 · Composición</button></nav>
<nav><button id="arr">03 · Arreglo</button><button id="sound">03.5 · Diseño</button><button id="production">04 · Producción</button></nav>
<div class="row"><select id="level" aria-label="Nivel"></select><select id="mode" aria-label="Modo"><option>Practicar</option><option>Aprender</option><option>Desafío</option><option>Repasar</option><option>Explorar</option></select></div>
<select id="lesson" aria-label="Clase"></select>
<div class="row"><progress class="fill" id="progress"></progress><small id="score"></small></div>
<section id="content">
<div id="stage"></div><h2 id="title"></h2><p id="why"></p>
<div id="prompt" role="status"></div>
<div id="answers"></div>
<section id="lab">
<nav><button id="a">▶ A</button><button id="b">▶ B</button><button id="stop">■ Parar</button></nav>
<b id="label"></b><svg id="roll" viewBox="0 0 320 112" preserveAspectRatio="none" role="img" aria-label="Piano Roll del ejemplo"></svg>
<div id="audioLab" hidden>
<select id="slice" aria-label="Escuchar segmento"><option value="0">Completo</option><option value="1">Primer cuarto</option><option value="2">Segundo cuarto</option><option value="3">Tercer cuarto</option><option value="4">Último cuarto</option></select>
<label id="dial" class="row"><span id="dialLabel"></span><input class="fill" id="amount" type="range" min="0" max="100"><small id="amountValue"></small></label>
<p id="hint"></p><nav><button id="neutral">↻ Original</button><button id="locate">◎ Mostrar dónde</button></nav><p id="location"></p>
<details><summary>Práctica en tres pasos</summary><p id="practiceText" style="white-space:pre-line"></p><small>Las indicaciones de Ableton, Serum y otros plugins pertenecen al curso original. El panel reproduce las demostraciones y permite experimentar con ellas. Realiza los ajustes específicos en el dispositivo compatible.</small></details>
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
<details id="explain"><summary>Cómo funciona · ejemplo y criterio</summary><p id="detail"></p><p id="listen"></p></details>
<details id="project"><summary>Practicar en mi Piano Roll</summary><p id="task"></p><p>Insertar crea una pista Synth con una copia MIDI de la capa elegida desde el compás 1. Usa el tempo y sonido del proyecto. Puedes deshacerlo.</p><nav><button id="insert">+ Insertar copia</button><button id="find">◎ Ubicar</button></nav><p id="check" role="status"></p></details>
<details><summary>Reto libre · usa tu propia música</summary><p id="challenge"></p></details>
<details id="video"><summary id="videoTitle"></summary><div id="player"></div></details>
</section></main>
<footer><button id="prev" title="Clase anterior">‹</button><button id="again">↻ Reiniciar</button><button id="save" class="fill">☆ Repasar</button><button id="next" title="Clase siguiente">›</button></footer>
<div id="grip"></div>`;
const prefKey='vigilio.academy.1';
let prefs={done:{},stars:{},steps:{},last:[0,0],alpha:100};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(prefKey)))}catch{}
const save=()=>{try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{$('score').textContent='Sin guardado local'}};
const pending=new Set(),courses=[],levels=['Básico','Intermedio','Avanzado','Senior'];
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
$('mini').onclick=()=>{const small=host.classList.toggle('small');text('mini',small?'+':'−');$('video').open=false;fit()};
function stop(){
 filter=wet=dry=null;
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
   amp.gain.setValueAtTime(0,at);amp.gain.linearRampToValueAtTime(velocity/127*(m?m[0]/65:1),at+.009);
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
// Course recordings are only requested on first listen. Keep one pack in memory.
const codes=['01','02','03','03.5','04'],tabs=['one','two','arr','sound','production'];
let pack,loading,blind,heard=false,decoded=[],cut=0,filter,wet,dry;
window.vdExamples=(code,clips)=>{if(code===codes[course])pack=clips};
function fetchPack(code){
 if(pack)return Promise.resolve();
 if(loading?.code===code)return loading.promise;
 const script=document.createElement('script');
 script.src='./academy-'+code+'-audio.js';
 const promise=new Promise((resolve,reject)=>{
  const finish=()=>{script.remove();if(loading?.code===code)loading=null};
  script.onload=()=>{finish();resolve()};
  script.onerror=()=>{finish();reject(Error('Audio no disponible. Comprueba la conexión y pulsa de nuevo.'))};
 });
 loading={code,promise};document.head.append(script);return promise
}
function exercise(){
 return course>=2&&(mode===0||mode===3)
}
function control(){
 const x=+$('amount').value;
 text('amountValue',course===3?(x===100?'Directo':Math.round(70*240**(x/100))+' Hz'):x+' %');
 if(filter&&course===3)filter.frequency.setTargetAtTime(x===100?ctx.sampleRate*.49:70*240**(x/100),ctx.currentTime,.01);
 if(wet&&course===4){
  wet.gain.setTargetAtTime(x/100,ctx.currentTime,.01);
  dry.gain.setTargetAtTime(1-x/100,ctx.currentTime,.01)
 }
}
function applied(){
 const x=+$('amount').value;
 return course===2?cut===2:course===3?Math.round(70*240**(x/100))>=270&&Math.round(70*240**(x/100))<=1860:x>=20&&x<=45
}
$('amount').oninput=control;
$('amount').onchange=()=>{
 control();
 if(exercise()&&step===4&&applied())recorded(1)
};
$('locate').onclick=()=>{
 clearMark();
 const path=course===2?(/session|escenas/i.test(row.title)?['vdViewSessBtn','Session · trabaja con escenas y clips.']:['vdViewArrBtn','Arrangement · compara cuándo entran y salen las capas.']):course===3?['vdTabDevSerum','Selecciona una pista Vigilio Synth y abre su pestaña inferior. Compara una nota sostenida con y sin el ajuste.']:['vdTabDockChain','Selecciona una pista y abre Device Chain. Alterna el efecto en bypass antes de tocar el siguiente.'];
 let el=document.getElementById(path[0]);
 if(!el?.getClientRects().length)el=document.getElementById(course===3?'vdAddSerumBtn':'vdQuickFxBtn');
 text('location',path[1]);
 if(!el?.getClientRects().length)return;
 el.scrollIntoView({block:'nearest',inline:'nearest'});outlined=el;el.dataset.acOld=el.style.outline;el.style.outline='3px solid #ffa948';
 setTimeout(()=>{if(outlined===el)clearMark()},5000)
};
function wire(src,clean){
 filter=wet=dry=null;
 if(clean||course===2){src.connect(bus);return}
 if(course===3){
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=-3;
  src.connect(filter).connect(bus)
 }else{
  const shape=ctx.createWaveShaper();
  shape.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i-1024)/128)*.26);
  wet=ctx.createGain();dry=ctx.createGain();
  src.connect(shape).connect(wet).connect(bus);src.connect(dry).connect(bus)
 }
 control()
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
async function recorded(v,secret=false){
 stop();const id=ticket,r=row.pair[v],code=codes[course];
 const audio=ctx??=new AudioContext();
 text('readout','Preparando escucha…');
 try{
  await audio.resume();if(id!==ticket)return;
  if(!decoded[v]){
   await fetchPack(code);if(id!==ticket)return;
   const bytes=Uint8Array.from(atob(pack[index*2+v]),c=>c.charCodeAt(0));
   const data=await audio.decodeAudioData(bytes.buffer);
   if(id!==ticket)return;
   decoded[v]=data
  }
  const data=decoded[v],partial=!secret&&course===2&&cut>0;
  const trial=exercise()&&step===4&&applied()&&!secret;
  const length=r.duration/(partial?4:1),offset=r.offset+(partial?(cut-1)*length:0);
  const src=audio.createBufferSource();src.buffer=data;nodes.push(src);
  const start=audio.currentTime+.025;
  bus=audio.createGain();bus.connect(audio.destination);
  bus.gain.setValueAtTime(0,start);bus.gain.linearRampToValueAtTime(.65,start+.008);
  bus.gain.setValueAtTime(.65,start+length-.01);bus.gain.linearRampToValueAtTime(0,start+length);
  wire(src,secret);
  $('roll').innerHTML='';
  if(!secret){variant=v;plot(data,offset,length)}
  text('label',secret?'Escucha a ciegas':r.label);
  pressed('a',!secret&&!v);pressed('b',!secret&&!!v);
  text('readout',secret?'Identifica la versión sin mirar la forma de onda.':length.toFixed(1)+' s · '+(partial?'Fragmento '+cut+' / 4':'Ejemplo completo'));
  src.onended=()=>{
   if(id!==ticket)return;
   $('head')?.remove();nodes=[];bus.disconnect();bus=filter=wet=dry=null;
   if(!exercise())return;
   if(secret){heard=true;guide()}
   else if(trial&&step===4&&applied())advance();
   else if(!partial&&step===v)advance();
   else if(partial&&step<2)text('readout','Vuelve a Completo para validar la escucha.')
  };
  src.start(start,offset,length);
  if(!secret){
   const draw=()=>{
    if(id!==ticket)return;
    const f=(audio.currentTime-start)/length;
    $('head')?.setAttribute('transform','translate('+Math.max(0,f*320)+' 0)');
    if(f<1)frame=requestAnimationFrame(draw)
   };draw()
  }
 }catch(e){if(id===ticket)text('readout',e.message)}
}
function resetLab(){
 stop();cut=0;$('slice').selectedIndex=0;$('amount').value=course===3?100:0;control()
}
$('slice').onchange=()=>{cut=+$('slice').value;recorded(variant)};
$('neutral').onclick=()=>{
 resetLab();text('readout','Escucha original restablecida.');
 if(exercise()&&step===5)advance()
};
function setupLab(){
 text('location','');decoded=[];blind=null;heard=false;resetLab();variant=0;
 const real=course>=2;
 for(const id of ['midi','project'])$(id).hidden=real;
 $('audioLab').hidden=!real;
 $('roll').setAttribute('aria-label',real?'Onda de audio':'Piano Roll del ejemplo');
 if(!real)return;
 pressed('a',false);pressed('b',false);
 $('slice').hidden=course!==2;$('dial').hidden=course===2;
 text('dialLabel',course===3?'Filtro paso bajo':'Saturación');
 text('hint',[
 'Repite una cuarta parte del audio para localizar entradas y silencios. Los cortes son temporales, no delimitan compases.',
 'Baja el corte mientras suena. Escucha cómo desaparecen los agudos. Este filtro de prueba se aplica después del ejemplo.',
 'Sube la mezcla para añadir saturación en paralelo. Vuelve a 0 % para comparar con el audio de la clase.'
 ][course-2]);
 $('roll').innerHTML='';text('label','A · Referencia / B · Cambio');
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
   if(i===blind){variant=1;advance();text('feedback','✓ '+row.pair[i].label)}
   else{heard=false;guide();text('feedback','Escucha otra vez. '+row.listen)}
  };$('answers').append(b)
 }
}
function score(){
 const total=courses[course].length,count=courses[course].filter((_,i)=>prefs.done[course+'-'+i]).length;
 $('progress').max=total;$('progress').value=count;text('score',count+' / '+total+' clases')
}
function markStar(){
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
  text('prompt','✓ Clase completada. Repite sin mirar las pistas o sigue con la próxima clase.');
  if(!$('next').disabled)action('Siguiente clase ›',()=>$('next').click());
  else if(mode===3)action('Volver a practicar',()=>{$('mode').selectedIndex=0;$('mode').onchange()});
  else if($('level').value)action('Ver ruta completa',()=>{$('level').value='';list(index)});
  else action(course===4?'Volver a teoría':'Siguiente curso ›',()=>switchCourse((course+1)%codes.length));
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
  if(step===3){earTest(prefix);return}
  if(step===4){
   const field=course===2?'slice':'amount';
   $(field).style.outline='2px solid #ffc16d';
   text('prompt',prefix+['Aísla el segundo cuarto en el selector bajo la onda. Escucha hasta el final y localiza el elemento dominante.', 'Mueve el filtro entre 270 y 1860 Hz y suelta. Escucha B completo y fíjate en los agudos.', 'Ajusta la saturación entre 20 y 45 % y suelta. Escucha B hasta el final y compara el ataque.'][course-2]);
   $(field).scrollIntoView({block:'nearest'});return
  }
  if(step===5){$('neutral').style.outline='2px solid #ffc16d';text('prompt',prefix+'Pulsa ↻ Original para retirar el ajuste de prueba.');return}
  text('prompt',prefix+'Práctica libre · '+row.steps[step-6]);
  action(step===last?'Evalué mi resultado ✓':'Lo practiqué ✓',advance);return
 }
 if(step===last){
  text('prompt',prefix+'Tu turno. '+row.task.split('Deja fijo:')[0]+' Abre «Practicar en mi Piano Roll» para usar una copia. Evalúa de oído el resultado.');
  action('Lo practiqué y lo comprobé ✓',advance);return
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
$('video').ontoggle=()=>{
 $('player').replaceChildren();if(!$('video').open||host.hidden)return;
 const [id,start,label,listen]=guideVideo(),a=document.createElement('a');
 if(listen){const tip=document.createElement('p');tip.textContent=listen;$('player').append(tip)}
 if(location.protocol!=='file:'&&navigator.onLine){
  const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?hl=es&start='+start;
  f.title=label;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';$('player').append(f)
 }
 a.textContent='Abrir en YouTube ↗';a.href='https://www.youtube.com/watch?v='+id+'&t='+start+'s';a.target='_blank';a.rel='noopener';$('player').append(a);
 for(const [other,time,title,tip] of row.refs?.slice(1)||[]){const link=document.createElement('a');link.href='https://www.youtube.com/watch?v='+other+'&t='+time+'s';link.target='_blank';link.rel='noopener';link.textContent=title+' ↗';const para=document.createElement('p');para.append(link,document.createElement('br'),tip||'');$('player').append(para)}
};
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
 if(!clip||host.hidden)return;
 const c=tools.current();
 if(c?.id===clip.id&&clip.passed(c.notes)){
  text('check','✓ Ejercicio de edición superado. Compara tu clip con el ejemplo y decide si cumple el objetivo.');clip=null
 }
}
for(const event of ['pointerup','keyup','change'])document.addEventListener(event,e=>{
 if(clip&&!host.hidden&&e.target!==host)requestAnimationFrame(checkEdit)
},true);
function choose(i){
 missing=-1;index=i;size();row=courses[course][i];key=course+'-'+index;clip=null;
 prefs.last[course]=index;step=prefs.steps[key]||0;layer=-1;shift=0;
 $('lesson').value=index;const pos=$('lesson').selectedIndex;
 $('prev').disabled=pos===0;$('next').disabled=pos===$('lesson').length-1;
 for(const d of root.querySelectorAll('details'))d.open=false;
 root.querySelector('main').scrollTop=0;clearMark();text('check','');
 setupLab();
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
 text('title',row.goal);text('why',row.why);
 text('detail',row.detail);text('listen','Escucha · '+row.listen);
 text('task',row.task);text('challenge',row.challenge);
 text('videoTitle',(row.refs?'YouTube · Referencias · ':'YouTube · Refuerzo en español · ')+guideVideo()[2]);
 $('explain').open=mode===1;
 if(course<2)select(step?1:0);guide();score();markStar();save()
}
function list(preferred){
 const menu=$('lesson');menu.replaceChildren();
 courses[course].forEach((r,i)=>{
  if(mode===3?!prefs.stars[course+'-'+i]:$('level').value&&$('level').value!==r.level)return;
  menu.add(new Option((i+1)+' · '+r.title,i))
 });
 $('content').hidden=!menu.length;root.querySelector('footer').hidden=!menu.length;
 $('level').disabled=mode===3;
 if(!menu.length){clip=null;clearMark();$('video').open=false;menu.add(new Option('Usa ☆ Repasar para guardar una clase',''));stop();return}
 choose([...menu.options].some(o=>+o.value===preferred)?preferred:+menu.value)
}
function switchCourse(n){
 if(n!==course)pack=null;course=n;prefs.course=n;stop();$('video').open=false;
 tabs.forEach((id,i)=>pressed(id,n===i));
 $('level').replaceChildren(new Option(n?'Todos los niveles':'Teoría · Ruta completa',''));
 levels.forEach((l,i)=>$('level').add(new Option(l,'BIAS'[i])));
 $('level').hidden=false;
 if(courses[n]){list(prefs.last[n]);return}
 $('lesson').replaceChildren(new Option('Cargando…'));$('content').hidden=true;root.querySelector('footer').hidden=true;
 if(pending.has(n))return;pending.add(n);
 const script=document.createElement('script');script.src='./academy-'+codes[n]+'.js';
 script.onerror=()=>{pending.delete(n);if(course===n)$('lesson').replaceChildren(new Option('Error · vuelve a pulsar el curso'));script.remove()};
 document.head.append(script)
}
window.vdCourse=data=>{
 const n=codes.indexOf(document.currentScript.src.match(/academy-([0-9.]+)\.js/)[1]);
 pending.delete(n);
 if(n===0){
  const path='BBBIIIIAAIIAIBBIBIIAIASS';
  data.forEach((r,i)=>r.level=path[i])
 }
 courses[n]=data;if(n===course)list(prefs.last[n])
};
tabs.forEach((id,i)=>$(id).onclick=()=>switchCourse(i));
$('mode').onchange=()=>{mode=$('mode').selectedIndex;if(courses[course])list(index)};
$('level').onchange=()=>{if(courses[course])list()};
$('lesson').onchange=()=>{if($('lesson').value)choose(+$('lesson').value)};
$('prev').onclick=()=>choose(+$('lesson').options[$('lesson').selectedIndex-1].value);
$('next').onclick=()=>choose(+$('lesson').options[$('lesson').selectedIndex+1].value);
$('again').onclick=()=>{delete prefs.steps[key];choose(index)};
$('save').onclick=()=>{prefs.stars[key]=!prefs.stars[key];save();markStar();if(mode===3)list(index)};
function toggle(){
 host.hidden=!host.hidden;launch.setAttribute('aria-expanded',!host.hidden);
 if(host.hidden){stop();decoded=[];pack=null;ctx?.close().catch(()=>{});ctx=null;clearMark();$('video').open=false;host.classList.remove('through');return}
 size();switchCourse(course)
}
$('close').onclick=launch.onclick=toggle;
root.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')toggle()});
window.addEventListener('keydown',e=>{
 if(e.altKey&&e.code==='KeyU'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();toggle()}

},true)
})();
