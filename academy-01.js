/* Academy v169 */
/* Theory studio · times are sixteenth notes, pitches and velocity use MIDI units. */
window.vdTheory=function({box,row,index,prefs,key,tools,save,stop,context,find,markStar,finish,review}){
 const chapters=[
 ['7T7lZt9I1-g',244,440,'Construcción de tríadas'],
 ['4SsCS6LiJ5M',47,244,'Tensión y reposo'],
 ['neL_JfZi-dY',387,611,'Primera y segunda inversión'],
 ['Lpi6zIvJXmE',270,472,'Enlazar acordes con inversiones'],
 ['7T7lZt9I1-g',440,651,'Séptimas'],
 ['WjqoplXYv30',75,298,'Sus2 frente a add9'],
 ['2RXlq5cqbgo',37,155,'Drop 2 · EN'],
 ['WF-kTJmLQ14',921,1078,'Dominantes secundarias'],
 ['4SsCS6LiJ5M',481,740,'Menor y menor armónica'],
 ['vpRFMgTgPnE',770,997,'Eólico y dórico'],
 ['vpRFMgTgPnE',997,1150,'Frigio'],
 ['4SsCS6LiJ5M',740,929,'Intercambio modal'],
 ['YlI2373HmK4',54,190,'Notas estructurales y adornos'],
 ['WFXEE4klKIQ',129,273,'Desarrollo del motivo · EN'],
 ['YlI2373HmK4',486,550,'Esqueleto de una frase'],
 ['YlI2373HmK4',606,732,'Movimiento contrario'],
 ['9B3NdCgdIiM',227,392,'Acento en tiempo débil'],
 ['izwVPALf6b0',376,516,'Subdividir en tres · EN'],
 ['MEPP4nKqfcE',405,570,'Del pulso al shuffle · EN'],
 ['izwVPALf6b0',516,802,'Tres contra dos · EN'],
 ['MOI3ts4pem0',94,192,'Batería de Liquid DnB'],
 ['w9HaN3pGuAQ',1242,1485,'Kick y sub · DC Breaks · EN'],
 ['Zy3iBDjjrTg',244,364,'Secciones e introducción'],
 ['3BGJYik6jAQ',1305,1353,'Arreglo completo · EN']
 ];
 const lessons=[
 ['Do mayor|Do menor|Fa menor','Cambia Mi por Mi♭ y escucha cuánto cambia el color con una sola tecla.','En Liquid prueba séptimas sobre la misma base. Antes de sumar voces, identifica la tercera.','Mayor 0·4·7 / menor 0·3·7 / disminuido 0·3·6. Apila grados alternos.','Elige Fa y menor natural. Forma Fa–La♭–Do y escúchalo.','Añade Fm, D♭, A♭ y E♭ a cuatro compases en ese orden.'],
 ['Final en V|V → I|V → vi','El Si de Sol mayor queda a un paso de Do. Sigue esa voz hasta la llegada.','En el build deja V suspendido. Guarda la tónica para el drop.','V empuja hacia I. El vi puede desviar la llegada.','Resuelve Sol en Do mayor.','Sorprende llegando a La menor.'],
 ['Fundamental|Primera|Segunda','Mueve la nota más grave una octava arriba. Mira qué nota queda debajo.','En un pad conserva la armonía y cambia el camino del bajo. Evita saltos accidentales.','C, C/E y C/G tienen las mismas notas. El bajo define la inversión.','Pon Mi debajo de Sol y Do.','Deja Sol en el bajo del mismo acorde.'],
 ['Saltos|Cerca|Regreso','Sigue cada línea de Do a Fa. Mantén Do y acerca las otras voces.','En Liquid, compara un pad que salta con otro que se desplaza por pasos.','Conserva notas comunes y busca recorridos cortos.','Reduce el viaje de Do mayor a Fa mayor.','Vuelve a Do conservando la voz común.'],
 ['Fm|Fm7|Fm9','Extiende Fa–La♭–Do con Mi♭. Encima de esa séptima añade Sol.','En Colour Bass escucha primero sin sub para distinguir las extensiones.','Una novena sobre Fa es Sol en la octava siguiente. Fm9 incluye la séptima.','Añade la séptima menor.','Conserva Mi♭ y añade la novena.'],
 ['Csus2|Csus4|Cadd9','En sus, la segunda o cuarta ocupa el sitio de la tercera. En add9 vuelve Mi y se suma Re.','Prueba una suspensión antes del estribillo y resuelve Fa en Mi.','Sus sustituye la tercera. Add9 mantiene la tríada.','Sustituye Re por Fa.','Recupera la tercera y añade Re arriba.'],
 ['Cmaj7 cerrado|Drop 2|Drop 3','Cuenta desde arriba en Do–Mi–Sol–Si. Baja la segunda voz una octava.','Abre los acordes del pad sin duplicar innecesariamente el sub.','Drop 2 baja la segunda voz desde arriba. Conserva las clases de altura.','Baja Sol una octava.','Desde la posición cerrada baja Mi una octava.'],
 ['G7 → C|A7 → Dm|D7 → G','Busca la sensible que apunta al nuevo destino. Do♯ sube a Re y Fa♯ sube a Sol.','Anuncia un cambio de sección con una dominante breve. Comprueba la resolución.','Una dominante secundaria dirige el oído a un acorde local.','Apunta hacia Re menor.','Prepara la llegada de Sol mayor.'],
 ['Natural|Armónica|Melódica ↑','En Fa menor eleva Mi♭ a Mi. Después eleva también Re♭ a Re.','Prueba estas llegadas sobre un pedal de Fa. Distingue la dirección de la frase.','Armónica sube VII. Melódica ascendente sube VI y VII respecto a menor natural.','Eleva solo el séptimo grado.','Eleva sexto y séptimo.'],
 ['Eólico|Dórico|Pedal dórico','La sexta de Fa cambia de Re♭ a Re. Mantén Fa como centro mientras escuchas.','Dale movimiento al bajo con la sexta natural, sin cambiar también la tercera.','Dórico tiene sexta mayor y tercera menor.','Cambia Re♭ por Re natural.','Añade Fa grave al color dórico.'],
 ['Eólico|Frigio|Riff frigio','De Fa a Sol♭ hay un semitono. Acerca esa nota al centro para oír su tensión.','En Neurofunk deja huecos entre los ataques del riff.','El segundo grado menor distingue frigio de eólico.','Baja Sol un semitono.','Construye una llamada Fa–Sol♭ con regreso a Fa.'],
 ['F → C|Fm → C|C → Fm → C','La♭ aparece prestado de Do menor. Sigue su caída hasta Sol.','En un break cambia solo el acorde de preparación y conserva la tónica.','El iv menor prestado aporta ♭6 sin exigir cambio de centro.','Sustituye IV por iv.','Rodea el préstamo con dos tónicas.'],
 ['Do → Re|Paso ascendente|Paso descendente','Una nota intermedia conecta dos destinos por semitonos. Fíjate dónde descansa la frase.','En un bajo usa aproximaciones cortas antes del golpe principal.','El cromatismo funciona por su destino y su duración.','Coloca Do♯ entre Do y Re.','Invierte el trayecto usando Re♭.'],
 ['Motivo|Final nuevo|Secuencia','Repite la célula. Cambia el cierre o mueve el dibujo entero.','En Dancefloor conserva el ritmo del hook para que siga siendo reconocible.','Varía primero una dimensión. Compara ritmo, contorno y final.','Cambia solo la llegada del motivo.','Transporta toda la célula dos semitonos.'],
 ['Lead|Respuesta grave|Con sub','Deja un hueco tras la llamada y contéstala una octava abajo.','En Dubstep alterna lead y bajo. Comprueba si el sub refuerza o tapa.','El silencio separa la pregunta de la respuesta.','Completa los huecos con la voz grave.','Mantén el diálogo y añade un pedal.'],
 ['Melodía|Contravoz|Pedal','Una voz asciende mientras la segunda desciende. Añade después una base fija.','En Liquid reduce la intensidad de la segunda línea si roba el foco.','Contramelodía tiene dirección propia. Pedal mantiene una altura.','Añade movimiento contrario.','Sostén Do bajo las dos voces.'],
 ['Pulso|Anticipo|Síncopa','Adelanta un ataque y deja que atraviese el pulso fuerte.','En reguetón escucha el hueco que queda al desplazar la caja.','El acento débil y su prolongación alteran la expectativa del pulso.','Anticipa el segundo golpe de caja un paso.','Prolonga el anticipo sobre el pulso.'],
 ['Dos|Tres|Alternado','El pulso dura lo mismo. Cuenta uno-y y luego uno-la-li.','Usa tresillos en un fill sin acelerar el tempo.','Un tresillo reparte el mismo pulso en tres partes iguales.','Haz tres ataques por pulso.','Alterna dos y tres ataques.'],
 ['Recto|Swing|Con acentos','La segunda semicorchea se retrasa dentro de cada pareja. Los acentos cambian su fuerza.','En el hi-hat varía la intensidad antes de desplazar toda la batería.','50 % es recto. 62 % deja una pareja de 62 y 38.','Ajusta el swing al 62 %.','Conserva 62 % y suaviza al menos cuatro hats.'],
 ['3+3+2|3 contra 2|Solo dos','Primero agrupa ocho subdivisiones. Luego superpón tres y dos golpes en un ciclo de seis.','Prueba cada mano sola antes de unirlas. Vuelve al inicio común.','Agrupar es sucesivo. Una polirritmia superpone divisiones.','Superpón tres cajas y dos bombos.','Deja solo el pulso de dos.'],
 ['Dancefloor|Neurofunk|Halftime','Sigue la caja. Dos acentos en 2 y 4 pueden dar paso a uno en 3 sin mover los BPM.','Prueba los tres bocetos originales a 174 BPM. Hay muchas variantes de cada estilo.','Compara ubicación de caja, anticipos del kick y notas fantasma.','Añade la respuesta fantasma del patrón Neuro.','Lleva la caja principal al tiempo 3.'],
 ['Acordes|Sub|Midbass','Separa registros. Escucha la raíz grave y después la respuesta intermedia.','En DnB alterna entre capas y revisa el conjunto en mono en Master.','Localiza la fundamental y deja espacio entre sub y armonía.','Añade raíces graves a los acordes.','Agrega la respuesta de midbass.'],
 ['4 compases|8 compases|16 compases|32 compases','Marca pregunta, variación, descanso y regreso. Cada columna es una unidad de frase.','En Dancefloor retira una capa antes de la vuelta. La curva representa actividad, no volumen.','Agrupa en múltiplos de cuatro y señala qué cambia en cada límite.','Crea una frase de ocho compases.','Extiende a 16 o 32 y cambia un bloque.'],
 ['Base|Contraste|Desarrollo','Construye una idea con acordes, bajo y motivo. Elige qué elemento regresa después del descanso.','Haz una escucha completa. Comprueba si reconoces tu motivo sin el bajo.','Conserva un motivo y decide dónde cambia. Escucha las transiciones y guarda una versión.','Combina las tres capas y deja una pausa de bajo antes de su regreso.','Personaliza el motivo y cambia al menos dos bloques. Reproduce tu arreglo.']
 ];
 const [labels,why,apply,memo,first,second]=lessons[index], choices=labels.split('|');
 const [id,from,to,name]=chapters[index];
 row.refs=[[id,from,name,why,to]];
 row.time='6–9 min · '+(index+1)+'/24';
 const drum=index>=16&&index<=20,arr=index>=22, field=index===0;
 const blank=()=>({genre:0,v:0,root:0,minor:0,degree:0,ext:3,inv:0,oct:4,vel:90,bpm:drum?174:108,swing:50,kind:drum?'drum':'triangle',seq:[],edits:{},mask:{},offset:0});
 const state=(prefs.workshop??={})[index]??={wins:[false,false],ear:false,errors:0,work:blank()};
 let limiter, w=state.work, current=[],length=16,sel=0,raf,timer,bus,token=0,question,attempt=0,inserted,spin=false;
 const $=id=>box.querySelector('#t-'+id), pc=p=>(p%12+12)%12, names='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' '), pitch=p=>(index===7||index===12&&w.v===1?['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][pc(p)]:names[pc(p)])+(Math.floor(p/12)-1);
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const genres=[
 ['Dancefloor',174,[0,5,2,6],3,'lead','Mantén los acordes largos y escucha el regreso al primero.'],
 ['Liquid',172,[0,3,5,4],4,'vkeys','Sigue la séptima de cada acorde.'],
 ['Neurofunk',174,[0,0,5,0],3,'reese','Escucha el cambio breve sobre la raíz repetida.'],
 ['Halftime',174,[0,5,3,4],3,'pluck','Sigue los espacios entre ataques cortos.'],
 ['Dubstep',140,[0,6,5,6],3,'sub','Sigue las raíces con el sub. Evita apilar voces graves.'],
 ['Colour Bass',150,[0,2,5,3],4,'pluck','Observa cómo se mueve la voz aguda.'],
 ['Reguetón',96,[0,6,5,6],3,'vguitar','Prueba el ciclo sobre un dembow.']
 ];
 const degree=(i,minor=w.minor)=>12*(w.oct+1)+w.root+12*Math.floor(i/7)+(minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11])[i%7];
 function chord(k){const a=seq(w.ext,j=>degree(k+2*j));for(let i=0;i<w.inv;i++)a.push(a.shift()+12);return a.sort((a,b)=>a-b)}
 function label(k){const tri=seq(3,j=>degree(k+2*j)),p=tri[0];return names[pc(p)]+(tri[2]-p===6?(w.ext===4?'':'°'):tri[1]-p===3?'m':'')+(w.ext===4?(degree(k+6)-p===11?'maj7':tri[2]-p===6?'ø7':'7'):'')}
 const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const pcs=a=>[...new Set(a.map(pc))].sort((a,b)=>a-b);
 const kit=[36,38,42,38,46,43,48],parts=['Kick','Snare','Hat','Ghost','Open','Perc','Break'];
 function generate(v,clean=false){
  const out=[],pick=(...a)=>a[v],add=(p,s,d=1,l=0,vel=w.vel)=>out.push({p,s,d,l,v:vel});
  const chords=a=>a.forEach((c,i)=>c.forEach((p,j)=>add(p,i*16,14,j)));
  const line=(a,step=2,l=0,start=0)=>a.forEach((p,i)=>add(p,start+i*step,step*.78,l));
  const hits=(l,a,vel=90,d=.8)=>a.forEach(s=>add(kit[l],s,d,l,vel));
  let len=16;
  switch(index+1){
   case 1: chords(clean?[[60,pick(64,63,63),67]]:w.seq.length?w.seq:[chord(w.degree)]);if(!clean&&w.seq.length&&w.genre===3)out.forEach(n=>n.d=5);break;
   case 2: chords([[55,59,62],pick([55,59,62],[60,64,67],[57,60,64])]);break;
   case 3: chords([pick([60,64,67],[64,67,72],[67,72,76])]);break;
   case 4: chords([[60,64,67],v?[60,65,69]:[65,69,72],...(v===2?[[60,64,67]]:[])]);break;
   case 5: chords([[53,56,60,63,67].slice(0,3+v)]);break;
   case 6: chords([pick([60,62,67],[60,65,67],[60,64,67,74])]);break;
   case 7: chords([pick([60,64,67,71],[55,60,64,71],[52,60,67,71])]);break;
   case 8: chords(pick([[55,59,62,65],[60,64,67]],[[57,61,64,67],[62,65,69]],[[50,54,57,60],[55,59,62]]));break;
   case 9: line([53,55,56,58,60,v===2?62:61,v?64:63,65]);break;
   case 10: line([53,55,56,58,60,v?62:61,63,65]);if(v===2)add(41,0,16,1);break;
   case 11: line(v===2?[53,54,53,48,53,54,56,53]:[53,v?54:55,56,58,60,61,63,65]);break;
   case 12: chords([...(v===2?[[60,64,67]]:[]),[53,v?56:57,60],[60,64,67]]);break;
   case 13: add(v===2?62:60,0,6);if(v)add(61,6,2);add(v===2?60:62,8,7);break;
   case 14: line(pick([60,64,67,62],[60,64,67,60],[62,66,69,64]),4);break;
   case 15: for(let i of [0,8]){line([67,70],2,0,i);if(v)line([55,58],2,1,i+4)}if(v===2)add(31,0,16,2);break;
   case 16: line([60,62,64,67],4);if(v)line([55,53,52,48],4,1);if(v===2)add(36,0,16,2);break;
   case 17: hits(0,[0,8]);hits(1,[4,v?11:12],96,v===2?2:.65);break;
   case 18: for(let i=0;i<4;i++){let n=v===2?2+i%2:v+2;hits(0,[4*i]);hits(2,seq(n,j=>4*i+j*4/n))}break;
   case 19: hits(0,[0,10]);hits(1,[4,12]);seq(16,j=>hits(2,[j],v===2&&j%2?40:95));hits(3,[7,13],38);break;
   case 20: if(!v)hits(1,[0,6,12]);else {hits(0,[0,8]);if(v===1)hits(1,[0,16/3,32/3])}break;
   case 21: hits(0,pick([0,10],[0,7,10],[0,11]));hits(1,v===2?[8]:[4,12]);hits(2,seq(8,i=>i*2),68);if(v===1)hits(3,[6,13],35);break;
   case 22: chords([[65,68,72],[61,65,68]]);if(v){add(29,0,15,3);add(25,16,15,3)}if(v===2)line([41,48,41,48,37,44,37,44],4,4);break;
   default:{
    const bars=index===22?4*2**v:8;len=bars*16;
    for(let b=0;b<bars;b++){
     const c=[[53,56,60],[49,53,56],[48,51,56],[51,55,58]][b%4], s=b*16;
     const on=l=>!w.mask[l+'-'+b]||clean;
     if(on(0))c.forEach(p=>add(p,s,14));
     if(on(1)&&(index===22?b%8!==3:!!v))add([29,25,32,27][b%4],s,14,1);
     if(on(2)&&(index===22||v))line([65,68,72,v===2&&b>=4?75:68].map(p=>p+(clean?0:w.offset)),4,2,s)
    }
   }
  }
  const events=out.map((n,i)=>({...n,id:i,...(!clean?w.edits[i]:{})})).filter(n=>!n.off);
  if(drum&&!clean)for(const [k,n] of Object.entries(w.edits))if(k.startsWith('+')&&!n.off)events.push(n);
  for(const n of events){
   n.raw=n.s;
   if(drum&&Number.isInteger(n.s)&&n.s%2)n.s+=((clean?(index===18&&v?62:50):w.swing)-50)/50;
  }
  return {events,len:Math.max(len,...events.map(n=>(1+Math.floor(n.s/16))*16))};
 }
 const button=(id,s)=>'<button id="t-'+id+'">'+s+'</button>';
 const select=(k,title,options)=>'<label>'+title+'<select id="t-'+k+'">'+options.map((s,i)=>'<option value="'+(Array.isArray(s)?s[0]:i)+'">'+(Array.isArray(s)?s[1]:s)+'</option>').join('')+'</select></label>';
 const range=(k,title,min,max)=>'<label>'+(k==='swing'?'<i id="t-knob" aria-hidden="true"></i>':'')+title+' <output id="t-'+k+'N"></output><input type="range" id="t-'+k+'" min="'+min+'" max="'+max+'"></label>';
 box.innerHTML=`<style>
 #theory{--mint:#80f4ce;--sky:#73cfff;margin:8px 0;overflow-wrap:anywhere}
 #theory details{background:#111e2b;color:#e3eef9;border-color:#32465b}
 #theory summary{color:var(--mint)}#theory label{font-size:11px;color:#b6cedf}
 #theory nav{flex-wrap:wrap;margin:7px 0}#theory nav>*{flex:1 1 68px}
 #theory button{padding:7px 5px;font-size:11px;min-height:30px}
 #theory .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(103px,1fr));gap:6px}
 #theory input{width:100%;margin:3px 0}#theory output{color:#ffd47c;font-weight:bold}
 #theory svg{display:block;width:100%;background:#09131e;border-radius:7px;touch-action:none;margin:6px 0}
 #t-knob{float:right;display:block;border:2px solid #66d6ff;border-radius:50%;width:24px;height:24px;background:linear-gradient(#fff,#fff) center top/2px 8px no-repeat,#182435;box-shadow:inset 0 0 0 2px #080e16;touch-action:none;cursor:ns-resize}
 #theory .goal{border-left:3px solid #ffbf57;padding:7px;background:#223243;border-radius:4px;margin:7px 0;color:#fff}
 #theory .keys{display:flex;height:80px;position:relative;margin:8px 0}
 #theory .keys button{flex:1;background:#e6ebf1;color:#192434;padding:0;display:flex;align-items:end;justify-content:center;border-radius:3px}
 #theory .keys .black{position:absolute;height:58%;width:10%;background:#1f2d3d;color:#fff;transform:translateX(-50%)}
 #theory .keys button.on{background:#6ce2bd;color:#031324}
 #theory .keys button.black.on{background:#3897d3;color:#fff}
 #theory .field{display:grid;grid-template-columns:1fr auto;gap:4px;margin:7px 0}
 #theory .field button:first-child{text-align:left}
 #theory .field button:nth-child(odd){text-align:left}
 #theory .done{color:var(--mint)}#theory .hint{color:#ffda91}
 #theory .map{display:grid;gap:2px;overflow-x:auto;padding-bottom:3px}
 #theory .map button{min-width:14px;padding:0;border-radius:3px;min-height:23px}
 #theory .map button[aria-pressed=true]{background:var(--c);color:#09131e;border-color:transparent}
 </style>
 <p><a id="t-route" href="./theory.html" target="_blank" rel="noopener" style="color:inherit;font-weight:bold;text-decoration:underline">Abrir ruta completa de teoría ↗</a><br><small>156 clases · Básico a Senior y trucos · nueva pestaña</small></p>
 <details id="t-learn"><summary>01 · Mira y construye</summary><p>${why}</p><p>${row.detail}</p>
 <b>En tu música</b><p>${apply}</p><button id="t-begin">Practicar ahora ↓</button></details>
 <details id="t-lab"><summary>02 · Taller interactivo <span id="t-score"></span></summary>
 <small>Práctica local · no cambia tu canción</small>
 <div class="goal" id="t-goal" aria-live="polite"></div>
 <nav>${button('prepare','✎ Preparar ejercicio')+button('hear','▶ Objetivo')}</nav>
 <small id="t-guide" class="hint"></small>
 <nav id="t-options">${choices.map((s,j)=>button('v'+j,s)).join('')}</nav>
 ${field?'<div class="grid">'+select('root','Tónica',names)+select('minor','Escala',['Mayor','Menor natural'])+select('ext','Acorde',[[3,'Tríada'],[4,'Séptima']])+select('inv','Inversión',['Fundamental','Primera','Segunda'])+range('oct','Octava',2,4)+range('vel','Velocidad',20,127)+'</div>':''}
 <div id="t-picture"></div><div id="t-editor"></div>
 <small id="t-caption"></small>
 ${[14,15,21].includes(index)?'<nav id="t-layers"></nav>':''}
 <nav>${button('go','▶ Escuchar')+button('stop','■ Parar')+button('loop','↻ Bucle')+button('reset','Restaurar')}</nav>
 <div class="grid">${range('bpm','BPM',60,200)}${drum?range('swing','Swing %',50,72):select('kind','Instrumento',[['triangle','Triángulo'],['init','Synth · INIT'],['reese','Synth · Reese'],['lead','Synth · Supersaw'],['pluck','Synth · Pluck'],['sub','Synth · Sub'],['sine','Seno'],['vguitar','V-Chicha Guitar'],['vkeys','V-Cumbia Keys'],['vbass','V-Latin Bass'],['vwinds','V-Andes Winds'],['vstrings','V-Andes Strings']])}
 ${index===23?range('offset','Motivo · semitonos',-5,5):''}</div>
 ${field?'<nav>'+button('arp','▶ Arpegio')+button('scale','▶ Escala')+button('clear','Vaciar frase')+'</nav><details><summary>Aplicar por género</summary>'+select('style','Boceto local',genres.map(g=>g[0]))+'<button id="t-loadStyle">Cargar en el taller</button><p id="t-styleInfo"></p></details><div class="field" id="t-field"></div>':''}
 <div id="t-msg" role="status" class="hint"></div>
 <nav>${button('check','Comprobar')+button('help','Pista')+button('retry','Reintentar')}</nav>
 <details><summary>Usar en el DAW</summary><p>Crea una pista ${drum?'Drum Rack':'Synth'} nueva con las notas del taller en el compás 1. Usa el tempo del proyecto. Puedes deshacer la inserción.</p>
 <nav>${button('copy','+ Insertar copia')+button('find','◎ Mostrar dónde')}</nav><button id="t-real">▶ Validar clip seleccionado</button><small id="t-result"></small></details></details>
 <details id="t-ear"><summary>03 · Oído a ciegas</summary>
 <p>Compara los dos modelos y reconoce X. La altura de partida puede cambiar en cada ronda melódica.</p>
 <nav>${button('a','▶ A · '+choices[0])+button('b','▶ B · '+choices[1])+button('x','▶ X')}</nav>
 <nav>${button('xa','X = A')+button('xb','X = B')+button('new','Otra ronda')}</nav><p id="t-answer" role="status"></p></details>
 <details id="t-recap"><summary>04 · Para no olvidar</summary><p>${memo}</p><p>${why}</p>
 <small id="t-history"></small><nav>${button('star','★ Guardar resumen')+button('review','Mis repasos')}</nav></details>
 <small>Continúa abajo con los ejemplos A/B y el cuestionario ↓</small>`;
 const say=s=>$('msg').textContent=s,complete=()=>state.wins.every(Boolean)&&state.ear;
 const color=['#79c6ff','#bca3ff','#67dfb9','#ffca77','#f498af','#71e6ed','#c6e180'];
 const target=()=>state.wins[0]?2:1;
 function progress(){
  $('score').textContent=' · '+[...state.wins,state.ear].filter(Boolean).length+'/3';
  $('goal').textContent=state.wins[1]?'✓ Dos retos superados. '+(state.ear?'Repasa el resumen.':'Prueba tu oído.'):state.wins[0]?'✓ 1 · Ahora 2/2. '+second:'1/2 · '+first;
  $('history').textContent='Intentos por revisar · '+state.errors+'   /   Oído · '+(state.ear?'✓':'Pendiente');
  save();finish()
 }
 function open(){const panel=$(state.wins[1]?'ear':'lab');panel.open=true;panel.scrollIntoView({block:'start'})}
 function stopAudio(){
  token++;clearTimeout(timer);cancelAnimationFrame(raf);bus?.disconnect();limiter?.disconnect();limiter=bus=null;
  $('head')?.setAttribute('visibility','hidden');spin=false;$('loop').setAttribute('aria-pressed','false')
 }
 // Schedule only a short window, even for 32 bars.
 async function play(list,len,loop=false,blind=false,onEnd){
  stop();const id=token,ctx=context();await ctx.resume();if(id!==token)return;
  if(!list.length){say('Activa al menos una celda.');return}
  spin=loop;$('loop').setAttribute('aria-pressed',String(loop));
  const unit=15/w.bpm,start=ctx.currentTime+.05,kind=drum?'drum':blind?'triangle':w.kind;
  const kit={bpm:w.bpm,track:{id:'academy',pluginId:kind,devices:[]},chokes:new Map(),gate:index===16};
  bus=ctx.createGain();
  bus.gain.value=({triangle:.058,sine:.058,reese:.068,sub:.15,lead:.16,vguitar:.18,vbass:.16,vkeys:.18,vstrings:.18,vwinds:.19})[kind]??.28;
  const guard=limiter=ctx.createDynamicsCompressor();
  guard.threshold.value=-5;guard.knee.value=1;guard.ratio.value=20;guard.attack.value=.001;guard.release.value=.08;
  bus.connect(guard);guard.connect(ctx.destination);
  let spectrum,bins;
  if(index===21&&!blind){
   spectrum=ctx.createAnalyser();spectrum.fftSize=4096;bins=new Float32Array(spectrum.frequencyBinCount);guard.connect(spectrum)
  }
  const events=list.slice().sort((a,b)=>a.s-b.s);
  let i=0,cycle=0;
  function pump(){
   if(id!==token)return;
   while(i<events.length){
    const n=events[i],at=start+(cycle*len+n.s)*unit;
    if(at>ctx.currentTime+.13)break;
    const sec=Math.max(.04,n.d*unit);
    if(at>=ctx.currentTime-.04){
     if(kind==='triangle'||kind==='sine'){
      const o=ctx.createOscillator(),a=ctx.createGain();
      o.type=kind;o.frequency.value=440*2**((n.p-69)/12);
      a.gain.value=0;a.gain.setValueAtTime(0,at);a.gain.linearRampToValueAtTime(n.v/127,at+.006);a.gain.linearRampToValueAtTime(0,at+sec);
      o.connect(a).connect(bus);o.start(at);o.stop(at+sec+.01)
     }else tools.voice(ctx,bus,at,n,sec,kind,kit)
    }
    if(++i===events.length&&loop){i=0;cycle++}
   }
   if(i<events.length)timer=setTimeout(pump,35)
  }
  function tick(){
   if(id!==token)return;
   const t=Math.max(0,(ctx.currentTime-start)/unit);
   if(!loop&&t>=len){$('head')?.setAttribute('visibility','hidden');onEnd?.();
    if(token===id)timer=setTimeout(()=>{bus?.disconnect();guard.disconnect()},600);return}
   if(spectrum&&$('freq')){
    spectrum.getFloatFrequencyData(bins);
    const path=seq(64,j=>{
     const freq=24*2**(j/7),bin=Math.round(freq*spectrum.fftSize/ctx.sampleRate);
     const db=Math.max(-90,...bins.subarray(bin,Math.max(bin+1,Math.round(bin*1.1))));
     return 'M'+(j*5+2)+' 52v-'+Math.round(Math.min(50,(db+90)*.56))
    });
    $('freq').setAttribute('d',path.join(' '))
   }
   if(!blind&&$('head')){const h=$('head');h.setAttribute('visibility','visible');h.setAttribute('transform','translate('+320*(t%len)/len+' 0)')}
   raf=requestAnimationFrame(tick)
  }
  pump();tick()
 }
 function run(loop=false){play(current,length,loop,false,()=>validate(current,true))}
 function solos(){
  const layers=$('layers');if(!layers)return;layers.replaceChildren();
  const groups=index===21?['Acordes','Sub','Midbass']:index===14?['Lead','Bajo','Sub']:['Melodía','Contravoz','Pedal'];
  groups.forEach((name,k)=>{
   const list=current.filter(n=>(index===21?Math.max(0,n.l-2):n.l)===k);
   const b=document.createElement('button');b.textContent='▶ '+name;b.disabled=!list.length;
   b.onclick=()=>play(list,length);layers.append(b)
  })
 }
 function redraw(){
  const again=spin;stop();const data=generate(w.v);current=data.events;length=data.len;solos();
  save();choices.forEach((_,i)=>$('v'+i).setAttribute('aria-pressed',String(i===w.v)));
  for(const k of ['bpm','root','minor','oct','vel','inv','ext','kind','swing','offset'])if($(k)){
   $(k).value=w[k];if($(k+'N'))$(k+'N').value=w[k]
  }
  if(drum)$('knob').style.transform='rotate('+((w.swing-50)*11-121)+'deg)';
  const pitches=current.map(n=>n.p),lo=Math.min(60,...pitches)-1,hi=Math.max(67,...pitches)+1,y=p=>8+88*(hi-p)/(hi-lo);
  let svg=seq(16,i=>'<path stroke="'+(i%4?'#1b2e41':'#395266')+'" d="M'+i*20+' 0v110"/>').join('');
  if(index===1||arr){
   const heights=seq(length/16,b=>index===1?(b===0||!w.v?20:w.v===1?88:60):96-current.filter(n=>Math.floor(n.s/16)===b).length*10);
   svg+='<polyline points="'+heights.map((h,i)=>(i+.5)*320/heights.length+','+h).join(' ')+'" stroke="#ffce73" stroke-width="2" fill="none"/>'
  }
  for(const [i,n] of current.entries()){
   const x=n.s*320/length;
   if(index===3&&i>=3)svg+='<line stroke="'+color[n.l]+'" x1="'+((n.s-2)*320/length)+'" x2="'+x+'" y1="'+y(current[i-3].p)+'" y2="'+y(n.p)+'"/>';
   svg+='<rect data-note="'+i+'" x="'+x+'" y="'+y(n.p)+'" width="'+Math.max(1,320*n.d/length-.7)+'" height="6" rx="2" opacity="'+(.35+.65*n.v/127)+'" fill="'+color[n.l]+'" stroke="'+(i===sel?'white':'none')+'"/>'
  }
  $('picture').innerHTML='<svg viewBox="0 0 320 110" role="img" aria-label="Notas en el tiempo. Arrastra arriba o abajo para afinar.">'+svg+'<path id="t-head" visibility="hidden" stroke="white" d="M0 0v110"/></svg>';
  $('caption').textContent=drum?'Toca una celda para cambiar el golpe. Las barras muestran la intensidad.':arr?'Azul · acordes / violeta · bajo / verde · motivo. Línea dorada · actividad.':current.map(n=>pitch(n.p)).join('  ·  ');
  if(field&&w.seq.length===0&&current.length===3){
   const tonic=degree(w.degree),intervals=pcs(current.map(n=>n.p-tonic));
   const type=equal(intervals,[0,3,7])?'menor':equal(intervals,[0,4,7])?'mayor':equal(intervals,[0,3,6])?'disminuido':'modificado';
   $('caption').textContent+=' · '+names[pc(tonic)]+' '+type;
  }
  if(index===19)$('caption').textContent=w.v?'Cada ciclo tiene seis divisiones. Caja en 1, 3 y 5. Bombo en 1 y 4.':'Los acentos separan tres, tres y dos corcheas.';
  if(index===1)$('caption').textContent+=' · Dorado = tensión ilustrativa';
  if(index===21){
   $('picture').insertAdjacentHTML('beforeend','<svg viewBox="0 0 320 54" aria-label="Espectro del taller"><path stroke="#82dfc1" stroke-width="3" id="t-freq"/></svg><small>24 Hz ··· 192 Hz ··· 1,5 kHz ··· 12 kHz · espectro del taller</small>')
  }
  if(arr){
   const scale=document.createElement('div');scale.style.cssText='display:flex;justify-content:space-between;font-size:10px;color:#a6c8dd';
   const spans=length/16;
   scale.textContent='';for(let b=0;b<spans;b+=Math.max(1,spans/8)){
    const el=document.createElement('span');el.textContent='▏'+(b+1);el.style.flex=1;scale.append(el)
   }
   $('picture').prepend(scale)
  }
  if(index===8){
   const scales=['Natural','Armónica','Melódica ↑'];
   $('picture').insertAdjacentHTML('beforeend',scales.map((s,i)=>'<div style="display:flex;gap:2px;align-items:center"><small style="width:64px">'+s+'</small>'+generate(i,true).events.map((o,j)=>'<small style="text-align:center;flex:1;background:'+(j===6&&i||j===5&&i===2?'#216552':'#273951')+';padding:4px 0">'+names[pc(o.p)]+'</small>').join('')+'</div>').join(''))
  }
  if(index===3)$('caption').textContent+=' · Recorrido total '+current.slice(3).reduce((s,n,j)=>s+Math.abs(n.p-current[j].p),0)+' semitonos';
  const ed=$('editor');ed.replaceChildren();
  if(drum||arr)grid(ed);
  else keyboard(ed,lo,hi);
  if(again)run(true)
 }
 function grid(ed){
  const cols=arr?length/16:index===19&&w.v?6:index===17&&w.v?12:16;
  const rows=arr?['Acorde','Bajo','Motivo']:parts;
  const map=document.createElement('div');map.className='map';map.style.gridTemplateColumns='46px repeat('+cols+',minmax(14px,1fr))';
  rows.forEach((title,l)=>{
   const lab=document.createElement('small');lab.textContent=title;map.append(lab);
   seq(cols,j=>{
    const s=j*length/cols, found=current.find(n=>n.l===l&&Math.abs(n.raw-s)<.001),k=l+'-'+j;
    const b=document.createElement('button');b.style.setProperty('--c',color[l]);b.title=title+' · '+(j+1);b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-pressed',!!found);b.textContent=found?'•':'';
    b.onclick=()=>{
     if(arr){if(!found&&!w.mask[k]){say('Elige otra estructura para habilitar esta parte.');return}w.mask[k]=!w.mask[k]}
     else if(found){w.edits[found.id]={...found,off:true}}
     else {
      const base=generate(w.v,true).events.find(o=>o.l===l&&Math.abs(o.raw-s)<.001);
      if(base)delete w.edits[base.id];
      else w.edits['+'+k]={l,p:kit[l],s,d:.8,v:l===3?35:95,id:'+'+k};
     }
     redraw()
    };map.append(b)
   })
  });ed.append(map);
  if(drum){
   const velocities=document.createElement('div');velocities.style='display:flex;gap:2px;height:50px;margin:5px 0';
   current.filter(n=>n.l===2||n.l===3).forEach(n=>{
    const r=document.createElement('input');r.type='range';r.min=1;r.max=127;r.value=n.v;r.style='writing-mode:vertical-lr;direction:rtl;min-width:0';r.title=parts[n.l]+' · '+(n.raw+1);r.setAttribute('aria-label',r.title);
    r.oninput=()=>{n.v=+r.value;say(r.title+' · Velocity '+n.v)};
    r.onchange=()=>{w.edits[n.id]={...w.edits[n.id],v:n.v};redraw()};velocities.append(r)
   });if(velocities.childElementCount)ed.append(velocities)
  }
 }
 function keyboard(ed,lo,hi){
  sel=Math.min(sel,current.length-1);const n=current[sel];if(!n)return;
  function move(i,p){const val=Math.min(96,Math.max(24,p));w.edits[i]={p:val};sel=i;redraw();say('Nota '+pitch(val)+(field&&i===1&&w.inv===0?(val===current[0].p+3?' · tercera menor.':val===current[0].p+4?' · tercera mayor.':' · ha cambiado la tercera.'):''));play([{...current[i],s:0,d:2}],3)}
  const svg=$('picture').firstChild;
  svg.onpointerdown=e=>{
   const i=e.target.dataset.note;if(i==null)return;svg.setPointerCapture(e.pointerId);
   svg.onpointerup=u=>{svg.onpointerup=null;move(+i,current[i].p+Math.round((e.clientY-u.clientY)*(hi-lo)*110/(88*svg.getBoundingClientRect().height)))}
  };
  ed.innerHTML=select('note','Nota editable · arrastra una barra o usa ±',current.map((o,i)=>[i,(i+1)+' · '+pitch(o.p)+' · paso '+(o.s+1)]))+
   '<nav>'+button('minus','− 1 st')+button('plus','+ 1 st')+button('lower','− 8va')+button('higher','+ 8va')+'</nav><div class="keys" id="t-keys"></div>';
  $('note').value=sel;$('note').onchange=()=>{sel=+$('note').value;redraw()};
  for(const [k,d] of Object.entries({minus:-1,plus:1,lower:-12,higher:12}))$(k).onclick=()=>move(sel,n.p+d);
  let pos=0;seq(12,k=>{
   const b=document.createElement('button');b.textContent=names[k];
   if([1,3,6,8,10].includes(k)){b.className='black';b.style.left=100*pos/7+'%'}else pos++;
   if(current.some(o=>pc(o.p)===k))b.classList.add('on');
   b.onclick=()=>{move(sel,n.p+pc(k-pc(n.p)+6)-6);const deg=seq(7,j=>pc(degree(j))).indexOf(k);say(names[k]+(field?(deg<0?' · fuera de escala':' · grado '+(deg+1)):'')+' · selecciona otra barra para cambiar de voz.')};$('keys').append(b)
  });
  if(field){
   $('field').replaceChildren();
   seq(7,j=>{
    const b=document.createElement('button'),plus=document.createElement('button');
    b.textContent=(j+1)+' · '+label(j)+'   '+chord(j).map(pitch).join(' ');plus.textContent='+ Frase';
    b.onclick=()=>{w.degree=j;w.seq=[];w.edits={};redraw();play(current,length)};
    plus.onclick=()=>{if(w.seq.length===4){say('Vacía la frase para empezar de nuevo.');return}
     w.seq.push(chord(j));w.edits={};redraw();say(w.seq.length+' / 4 compases. Usa Escuchar para comprobarlos.')};
    $('field').append(b,plus)
   })
  }
 }
 function validate(list,heard=false){
  if(state.wins[1])return;
  const j=target(), pitches=list.map(n=>n.p);
  let ok=false;
  if(field){
   if(j===1){
    if(w.root!==5||!w.minor){say('Selecciona F y Menor natural en los dos primeros menús.');return}
    ok=equal(pcs(pitches),[0,5,8])&&list.every(n=>n.s===0&&n.d>=4);
    if(!ok&&equal(pcs(pitches),[0,5,9])){say('Tienes Fa mayor. Baja La un semitono hasta La♭.');return}
   }else ok=[[0,5,8],[1,5,8],[0,3,8],[3,7,10]].every((pcList,b)=>equal(pcList,pcs(list.filter(n=>n.s===16*b&&n.d>=8).map(n=>n.p))))&&list.every(n=>n.s%16===0&&n.s<=48);
  }else if(index===22)ok=j===1?w.v===1:w.v>=2&&Object.values(w.mask).some(Boolean);
  else if(index===23)ok=list.some(n=>n.l===2)&&list.some(n=>n.l===1&&n.s===64)&&!list.some(n=>n.l===1&&n.s===48)&&
    (j===1||w.offset!==0&&Object.values(w.mask).filter(Boolean).length>=2);
  else if(index===18)ok=w.swing===62&&(j===1||list.filter(n=>n.l===2&&n.v<65).length>=4);
  else {
   const serialize=ns=>ns.map(n=>[n.p,n.s.toFixed(3),n.d.toFixed(2),n.v].join('/')).sort();
   ok=equal(serialize(list),serialize(generate(j,true).events))
  }
  if(!ok){if(heard){state.errors++;progress()}say('Aún falta un cambio. '+(j===1?first:second)+' Pulsa Pista si lo necesitas.');return}
  if(!heard){say('✓ Patrón correcto. Pulsa Escuchar y espera al final.');return}
  state.wins[j-1]=true;attempt=0;$('guide').textContent='';progress();say('✓ Reto '+j+' completado.');
  if(j===2){if(!state.ear)open();else {finish();$('recap').open=true}}else if(!field){say('✓ Ahora prueba el segundo reto. '+second)}
 }
 function model(i){
  w.v=i;w.mask={};w.edits={};w.seq=[];sel=0;
  if(field){w.root=i===2?5:0;w.minor=i?1:0;w.degree=0;w.inv=0;w.ext=3;w.genre=0}
  if(drum)w.swing=50;
  $('guide').textContent='';redraw();say(why)
 }
 choices.forEach((_,i)=>$('v'+i).onclick=()=>model(i));
 for(const k of ['bpm','root','minor','oct','vel','inv','ext','kind','swing','offset'])if($(k)){
  $(k).oninput=()=>{
   w[k]=k==='kind'?$(k).value:+$(k).value;if(k==='inv')w.edits={};
   if(field&&!['bpm','vel','kind','inv'].includes(k)){w.edits={};w.seq=[];w.degree=0}
   redraw()
  }
 }
 if(field){
  $('loadStyle').onclick=()=>{
   const g=+$('style').value,[,bpm,degrees,ext,kind,tip]=genres[g];
   Object.assign(w,{genre:g,bpm,ext,kind,inv:0,degree:0,oct:3,edits:{}});
   w.seq=degrees.map(k=>g===4?[degree(k)-12]:chord(k));redraw();
   $('styleInfo').textContent=degrees.map(k=>label(k)).join(' → ')+' · '+tip;
  };
  $('arp').onclick=()=>play(current.map((n,i)=>({...n,s:2*i,d:1.9})),2*current.length);
  $('scale').onclick=()=>play(seq(8,i=>({p:degree(i),s:i*2,d:1.8,v:w.vel})),16);
  $('clear').onclick=()=>{w.seq=[];w.edits={};redraw()}
 }
 function reference(){
  const j=target(),r=generate(j,true);
  if(field)r.events=[[53,56,60],[49,53,56],[56,60,63],[51,55,58]].slice(0,j===1?1:4).flatMap((ch,b)=>ch.map(p=>({p,s:b*16,v:80,d:14})));
  play(r.events,field&&j===2?64:r.len,false,true)
 }
 $('hear').onclick=reference;
 $('prepare').onclick=()=>{
  const j=target();
  if(state.wins[1]){say('Usa Reintentar para repetir ambos retos.');return}
  if(field){
   model(j===1?0:2);
   $('guide').textContent=j===1?'Usa los menús Tónica y Escala. La tríada se calcula por grados.':'Pulsa + Frase en la tabla. La inversión se puede cambiar antes de añadir cada acorde.';
  }else if(arr||index===18){
   model(index===23?1:j);
   $('guide').textContent=index===23?'Silencia el bajo de la cuarta columna.'+(j===2?' Cambia además un acorde y desplaza el motivo con la barra.':''):index===22?'Prueba las longitudes y toca celdas para quitar capas.':'Ajusta Swing y toca Escuchar.';
  }else if(drum){
   model(j);
   const n=current.find(n=>n.l===(index===19&&j===2?0:1))||current.at(-1);
   w.edits[n.id]={off:true};redraw();
   $('guide').textContent='Falta un golpe de '+parts[n.l]+'. Escucha Objetivo y pulsa la celda vacía. El brillo de cada fila indica sus ataques.';
  }else{
   model(j);
   const choicesByLesson={1:[3,3],2:[2,2],3:[3,6],4:[3,4],5:[1,3],6:[0,0],7:[1,1],8:[6,5],9:[5,8],10:[1,1],11:[1,4],12:[1,1],13:[3,0],14:[2,8],15:[4,8],21:[6,8]};
   sel=choicesByLesson[index][j-1];
   const n=current[sel];
   const delta=[2,6].includes(index)?(j===1&&index===2?-12:12):1;
   w.edits[sel]={p:n.p+delta};redraw();
   $('guide').textContent='Corrige la barra blanca. '+(delta<0?'Súbela una octava.':delta===12?'Bájala una octava.':'Bájala un semitono.')+' Escucha para comprobar.';
  }
 };
 if(drum){
  const dial=$('knob'),input=$('swing');
  dial.onpointerdown=e=>{
   const start=w.swing;dial.setPointerCapture(e.pointerId);
   dial.onpointermove=m=>{input.value=start+Math.round((e.clientY-m.clientY)/4);if(+input.value!==w.swing)input.oninput()};
   dial.onlostpointercapture=()=>{dial.onpointermove=null}
  };
  dial.ondblclick=()=>{input.value=50;input.oninput()}
 }
 $('go').onclick=()=>run();$('stop').onclick=stop;$('loop').onclick=()=>spin?stop():run(true);
 $('reset').onclick=()=>{state.work=w=blank();redraw();say('Ajustes originales. Conservas el avance.')};
 $('retry').onclick=()=>{state.wins=[false,false];finish();attempt=0;$('reset').click();progress()};
 $('check').onclick=()=>validate(current);
 $('help').onclick=()=>{
  const j=target();attempt++;state.errors++;prefs.stars[key]=true;markStar();progress();
  if(attempt===1)say(memo);
  else if(attempt===2){const k=field?(j===1?'root':'field'):index===18?'swing':'v'+j;$(k).style.outline='2px solid orange';say('Observa la zona señalada. '+why)}
  else if(attempt===3){reference();say('Escucha el modelo y compara.')}
  else say(field?(j===1?'Fa menor · F, A♭, C.':'Pulsa + Frase en los grados 1, 6, 3 y 7 de Fa menor.'):choices[j]+(index===23?' · mueve el motivo y silencia dos bloques de acordes.':index===22&&j===2?' · retira un bloque de acordes.':'')+' · '+memo)
 };
 $('route').onclick=stopAudio;
 $('begin').onclick=open;
 $('star').onclick=()=>{prefs.stars[key]=true;save();markStar();$('star').textContent='✓ Guardado'};
 $('review').onclick=()=>{$('star').click();review()};
 $('find').onclick=find;
 $('copy').onclick=()=>{
  stop();if(!current.length||current.some(n=>n.p<24||n.p>96))return say('Revisa las notas MIDI. El editor admite 24–96.');
  try{inserted=tools.insert('Academy · '+row.title,current.map(({s,d,p,v})=>({s,d,p,v})),length/16,0,drum?'drum':'serum');
   $('result').textContent='✓ Copia creada. Edita las notas en Piano Roll.';find()
  }catch(e){$('result').textContent=e.message}
 };
 $('real').hidden=!field;
 $('real').onclick=()=>{
  const c=tools.current();
  if(!c||c.kind!=='midi'||c.len<1||!Array.isArray(c.notes)||!c.notes.length||c.notes.length>32||c.len>4){$('result').textContent='Selecciona un clip MIDI de 1 a 4 compases, hasta 32 notas.';return}
  const list=c.notes.filter(n=>!n.mute&&!n.muted).map(({p,s,d,v})=>({p,s,d,v}));
  if(!list.length||list.some(n=>![n.p,n.d,n.s,n.v].every(Number.isFinite)||n.p<24||n.p>96||n.d>64||n.d<=0||n.s<0||n.s>=64)){$('result').textContent='Usa notas audibles en el rango MIDI 24–96.';return}
  $('result').textContent='Escuchando la selección con el instrumento del taller…';
  play(list,c.len*16,false,false,()=>{validate(list,true);$('result').textContent=$('msg').textContent})
 };
 function check(){if(!field||!inserted)return;const c=tools.current();if(c?.id===inserted){$('result').textContent='Copia activa · '+c.notes.length+' notas. Comprueba y escucha aquí.';}}
 function fresh(){
  stop();question={v:Math.floor(Math.random()*2),shift:drum?0:Math.floor(Math.random()*7)-3,played:new Set()};
  $('xa').disabled=$('xb').disabled=true;$('answer').textContent='Escucha A, B y X completos.'
 }
 for(const [k,j] of [['a',0],['b',1],['x',2]])$(k).onclick=()=>{
  const q=question,r=generate(j===2?q.v:j,true);
  play(r.events.map(n=>({...n,p:n.p+q.shift})),r.len,false,true,()=>{
   q.played.add(j);if(q.played.size===3&&!q.closed){$('xa').disabled=$('xb').disabled=false;$('answer').textContent='¿Qué modelo coincide con X?'}
  })
 };
 for(const [k,v] of [['xa',0],['xb',1]])$(k).onclick=()=>{
  question.closed=true;$('xa').disabled=$('xb').disabled=true;
  if(v===question.v){state.ear=true;$('answer').textContent='✓ Correcto. '+memo;$('recap').open=true;if(complete())$('learn').open=false}
  else{state.errors++;prefs.stars[key]=true;markStar();$('answer').textContent='Era '+choices[question.v]+'. '+why+' Prueba otra ronda.'}
  progress()
 };
 $('new').onclick=fresh;
 $('lab').ontoggle=()=>{if(!$('lab').open)stopAudio()};
 $('ear').ontoggle=()=>{if(!$('ear').open)stopAudio()};
 $('learn').open=!state.wins[0];$('lab').open=!state.wins[1];$('ear').open=state.wins[1]&&!state.ear;$('recap').open=complete();
 progress();redraw();fresh();
 return {stop:stopAudio,open,complete,check,watchEdit:()=>!!(field&&inserted)}
};
window.vdPrimer?.('01', `El campo armónico es la familia de acordes que puedes formar con las notas de una escala. Al elegir una nota, saltar otra y seguir hasta reunir tres, formas una tríada.|En Do mayor salta una nota cada vez. Do–Mi–Sol da Do mayor y Re–Fa–La da Re menor.|En la escala de Do mayor, Do–Mi–Sol es un acorde mayor y Re–Fa–La es menor. De Do a Mi hay cuatro semitonos y de Re a Fa solo tres.|Formar tríadas de una escala y reconocer cuáles suenan mayores o menores.
La función de un acorde es el papel que cumple en el viaje entre estabilidad y tensión.|En Do, toca Do–Fa–Sol7. Detente y luego añade Do. Escucha qué final parece más cerrado.|En Do mayor, Do puede sentirse como casa. Fa te aleja, Sol7 crea ganas de volver y Do da descanso. Ese papel depende de lo que suena alrededor.|Reconocer qué acorde da reposo, cuál prepara y cuál crea tensión.
Invertir una tríada es conservar sus tres notas y cambiar cuál queda en el bajo.|Toca Do–Mi–Sol y después Mi–Sol–Do. La nota inferior pasa a ser Mi.|Una tríada es un acorde de tres notas. Do–Mi–Sol y Mi–Sol–Do siguen siendo Do mayor. El segundo empieza por Mi y por eso cambia el peso del bajo.|Distinguir una inversión de un cambio de acorde.
Cada nota de un acorde puede seguir su propia melodía al pasar al siguiente. Eso es conducir voces.|De Do–Mi–Sol a Do–Fa–La, deja Do quieto y mueve las otras dos notas.|Al pasar de Do mayor a La menor, Do y Mi pueden quedarse quietos. Solo Sol sube a La. Por eso el cambio puede sonar unido.|Encontrar las notas comunes y mover las demás lo justo.
La séptima añade un cuarto sonido a la tríada. Las extensiones prolongan ese apilamiento de terceras.|A Do–Mi–Sol añade Si y después Re agudo. Escucha por separado el color de maj7 y maj9.|Do–Mi–Sol forma Do mayor. Al añadir Si aparece Do maj7 y con Re encima, Do maj9. El acorde sigue teniendo la misma raíz, pero gana otro color.|Oír qué aporta cada nota extra a una tríada.
Un acorde sus sustituye la tercera. Un add9 conserva la tercera y añade una novena.|Compara Do–Re–Sol, Do–Fa–Sol y Do–Mi–Sol–Re. Busca dónde reaparece Mi.|En Do sus2, Re ocupa el lugar de Mi. En Do sus4 lo ocupa Fa. En Do add9, Re convive con Mi y se mantiene el carácter mayor.|Reconocer si una nota reemplaza a la tercera o se suma a ella.
El voicing es la distribución de las notas entre registros. Abrirlo deja más distancia entre voces.|Sube una octava el Mi de Do–Mi–Sol y comprueba si queda más espacio en el centro.|En Do–Mi–Sol las notas están cerca. Si Mi pasa a la octava superior queda Do–Sol–Mi. El bajo es el mismo, pero hay más hueco en el centro.|Abrir una tríada sin cambiar el acorde ni su bajo.
Una cadencia cierra una frase. Una dominante secundaria dirige el oído hacia otro acorde momentáneamente.|En Do mayor toca Re7–Sol–Do. El Fa sostenido de Re7 empuja hacia Sol.|En Do mayor, Sol7 → Do cierra la frase. Re7 → Sol hace que por un momento esperes Sol gracias al Fa♯ de Re7.|Reconocer una llegada a la tónica y otra dirigida a un acorde vecino.
La escala menor natural es el punto de partida. Las variantes armónica y melódica ajustan notas cerca del final de la escala para cambiar cómo suena la llegada.|En La menor compara Sol–La y Sol♯–La. Para la melódica ascendente prueba Fa♯–Sol♯–La.|En La menor natural aparecen Fa y Sol. La armónica cambia Sol por Sol♯, que empuja hacia La. La melódica ascendente también eleva Fa a Fa♯.|Distinguir el efecto de elevar el séptimo grado y después el sexto.
Dórico y eólico son dos formas de ordenar las notas alrededor de un centro. Ambos tienen tercera menor y se distinguen por la sexta.|Mantén Re en el bajo. Alterna Si natural en Re dórico con Si bemol en Re eólico.|Con Re como centro, el modo eólico usa Si♭ y el dórico usa Si natural. Todo lo demás puede quedarse igual. Esa sola nota cambia el color del pasaje.|Localizar la sexta y reconocer qué versión estás escuchando.
En frigio, el segundo grado queda a un semitono de la tónica. Esa cercanía crea fricción.|Sostén Mi grave. Toca Fa–Mi y compara con Fa♯–Mi.|En Mi frigio, Fa queda justo encima de Mi. Al descansar en Fa y caer a Mi se oye la tensión de dos teclas vecinas.|Usar la segunda menor para dirigir una frase hacia su nota de reposo.
El intercambio modal toma un acorde de otro modo con la misma tónica.|En Do mayor cambia Fa mayor por Fa menor antes de volver a Do. Escucha La♭ bajar a Sol.|En Do mayor, Fa–La–Do puede pasar a Fa–La♭–Do antes de volver a Do. Ese Fa menor viene de Do menor y el La♭ añade contraste.|Identificar la nota prestada sin perder de oído la tónica.
Una nota de paso conecta dos apoyos. Puede estar fuera de la escala y durar solo un instante.|Conecta Do y Re con Do♯ corto. Después alárgalo y escucha cuánto cambia su peso.|Entre Do y Re cabe Do♯. Si pasa rápido, enlaza las dos notas. Si se sostiene, esa misma tecla puede convertirse en el centro de atención.|Distinguir un enlace cromático de una nota estable.
Un motivo es una idea breve que puedes reconocer aunque cambie una parte. Una secuencia lo repite desde otra altura.|Toca Do–Re–Mi y después Re–Mi–Fa con el mismo ritmo.|Do–Re–Mi y Re–Mi–Fa repiten el dibujo ascendente desde otra altura. Si la última nota se alarga, además aparece una variación rítmica.|Reconocer qué se repite y qué cambia en un motivo.
La pregunta musical es una frase que deja el oído esperando. La respuesta retoma algo de ella y puede darle un cierre.|Termina la primera frase en Re y la segunda en Do sobre un bajo de Do.|Una melodía que sube Do–Mi–Sol puede sonar abierta. Después de una pausa, Sol–Re–Do puede contestar y cerrar la idea en Do mayor.|Escribir dos frases que se escuchen como un diálogo.
Una contramelodía añade otra línea cantable. Un pedal mantiene una nota mientras cambia la armonía.|Sostén Do en el bajo y escribe una respuesta aguda en los huecos del motivo.|Un Do grave sostenido funciona como pedal. Si la melodía hace una pausa, una segunda línea breve puede responder sin taparla.|Distinguir una base fija de una segunda melodía con movimiento propio.
La síncopa da protagonismo a una posición débil, a menudo prolongándola sobre el tiempo fuerte.|Anticipa una corchea el golpe del tiempo tres y mantenlo sobre ese tiempo.|Si una nota empieza justo antes del tiempo 2 y sigue sonando sobre él, el oído destaca esa entrada anticipada aunque el pulso siga igual.|Reconocer cuándo un ataque se adelanta y atraviesa el pulso.
Un tresillo reparte en tres partes iguales un espacio que normalmente ocuparían dos figuras del mismo valor.|Sobre un clic de negra alterna dos corcheas y tres corcheas de tresillo.|Dentro de un pulso caben dos corcheas normales o tres de tresillo. El siguiente pulso llega en el mismo instante en ambos casos.|Oír y contar dos o tres partes iguales sobre el mismo pulso.
El swing cambia el reparto temporal dentro de cada pareja. El acento cambia qué golpe sobresale.|Retrasa la segunda corchea de cada pareja. Después devuelve el tiempo original y cambia solo la intensidad.|En dos corcheas, retrasar la segunda deja la primera parte más larga. Dar más fuerza a la segunda sin moverla cambia el acento.|Distinguir una diferencia de tiempo de otra de intensidad.
Agrupar ocho subdivisiones en 3+3+2 crea acentos irregulares. Una polirritmia superpone divisiones distintas del mismo tiempo.|Acentúa las posiciones 1, 4 y 7 de ocho. Luego compara con dos pulsos contra tres en seis casillas.|En ocho corcheas, los acentos 1, 4 y 7 dibujan 3+3+2. En un tres contra dos, dos líneas reparten simultáneamente el mismo tiempo de forma distinta.|Reconocer un solo patrón de acentos y dos ritmos superpuestos.
El groove es cómo se combinan los ataques, acentos y huecos sobre un pulso común.|Mantén los BPM y cambia las cajas del dos y cuatro por una en el tres. Sigue contando igual.|A 174 BPM, la caja en 2 y 4 puede dar impulso. Al concentrarla en 3 aparece una sensación de medio tiempo. Los huecos del bajo también cambian el empuje.|Comparar ejemplos de Dancefloor, Neurofunk y Halftime con un pulso común.
El sub es la base más grave. Un riff es un dibujo corto que vuelve. Los acordes sitúan ambas partes en un contexto armónico.|Deja la raíz en el sub y desplaza una respuesta del riff a la octava superior.|Sobre La menor, un La profundo puede sostener el acorde. Más arriba, un riff corto de La y Mi puede contestar al bombo sin duplicar todo el grave.|Repartir el peso, el movimiento y la armonía entre tres partes.
Una frase agrupa compases que el oído interpreta como una idea con principio y final.|Repite cuatro compases y modifica solo el octavo. Usa un cambio mayor al llegar al dieciséis.|Cuatro compases presentan una idea. Otros cuatro la contestan. Dos vueltas de ocho forman dieciséis y un cambio mayor puede cerrar el bloque de treinta y dos.|Escuchar dónde acaba cada frase y cuándo conviene introducir una variación.
Una composición integra ritmo, altura y armonía alrededor de algo reconocible.|Crea dos frases con el mismo motivo. Cambia el bajo en la segunda y comprueba si todavía puedes cantar el motivo.|Un ritmo corto sobre dos acordes ya puede ser el inicio de una pieza. Si la respuesta conserva el ritmo y cambia la última nota, las dos partes suenan emparentadas.|Construir una idea original y explicar qué la hace reconocible.`, [
 [[1,5,6],"Tríada · tres notas construidas por terceras|Tercera · nota que distingue una tríada mayor de una menor|Extensión · nota de color por encima de la séptima, como la novena"],
 [[2,8,12],"Tónica · centro que suena a reposo|Dominante · acorde que suele crear expectativa de regreso|Resolución · llegada que alivia la tensión"],
 [[11,13],"Semitono · la distancia de una tecla a su vecina|Apoyo · nota donde descansa la frase|Fricción · tensión que puede aparecer al acercarse dos notas"],
 [[18,19,20],"Pulso · latido que se mantiene|Subdivisión · partes de cada pulso|Acento · golpe que sobresale"],
 [[22],"Sub · base más grave|Riff · patrón corto que se repite|Armonía · relación entre las notas que suenan juntas"],
 [[24],"Motivo · gesto reconocible|Ritmo · orden de ataques y silencios|Armonía · acordes que dan contexto al motivo"]
]);
window.vdCourse([{"title":"Campo armónico menor y mayor","level":null,"goal":"Construir acordes con las notas de una escala","why":"Imagina una caja de siete notas. Para construir un acorde tomas una nota, saltas una, tomas otra y repites. En Do mayor: C–E–G.","detail":"Una escala organiza notas; un campo armónico organiza acordes construidos por terceras sobre sus grados. En menor natural: i, ii°, III, iv, v, VI, VII. En mayor: I, ii, iii, IV, V, vi, vii°.","listen":"En A escucha el color menor; en B el mayor. Mira los acordes y sus terceras.","task":"Tu misión práctica: Transpone ambos ejemplos y crea cuatro acordes de tu campo armónico.","challenge":"Selecciona B; cambia a C como tónica y construye C–E–G en el Piano Roll.","quiz":[["¿Cuántas notas diferentes tiene una tríada?",["3","2","7"],"Una tríada tiene raíz, tercera y quinta."],["En F menor, ¿qué notas forman VI (Db mayor)?",["Db–F–Ab","D–F–A","F–Ab–C"],"Db es el sexto grado de F menor natural."]],"pair":[{"label":"A · Menor natural · i–VI–III–VII","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,87,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,87,28,2.8,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,87,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,87,60,2.8,82]]},{"label":"B · Mayor · I–vi–IV–V","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,69,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,81,4,2.8,82],[2,84,8,2.8,82],[2,88,12,2.8,82],[1,74,16,15.3,65],[1,77,16,15.3,65],[1,81,16,15.3,65],[0,38,16,15.2,88],[2,77,16,2.8,82],[2,81,20,2.8,82],[2,84,24,2.8,82],[2,88,28,2.8,82],[1,70,32,15.3,65],[1,74,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,77,32,2.8,82],[2,81,36,2.8,82],[2,84,40,2.8,82],[2,88,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[0,36,48,15.2,88],[2,77,48,2.8,82],[2,81,52,2.8,82],[2,84,56,2.8,82],[2,88,60,2.8,82]]}]},{"title":"Funciones y tensión / reposo","level":null,"goal":"Distinguir descanso y tensión","why":"Como una pregunta y su respuesta: i es casa, V7 pide volver a casa. En F menor, E natural de C7 empuja a F.","detail":"Tónica = reposo; predominante = preparación; dominante = tensión hacia tónica. En menor, V mayor contiene la sensible (grado 7 elevado). No todas las progresiones de DnB necesitan cadencias funcionales.","listen":"Escucha el tercer acorde de A y B; luego el último.","task":"Tu misión práctica: Escucha el penúltimo compás; cambia una nota para transformar v en V.","challenge":"Selecciona B; escucha los compases 3 y 4 y prueba cambiar E por Eb.","quiz":[["¿Qué función suele dar reposo?",["Tónica","Dominante","Predominante"],"La tónica establece el centro tonal."],["En F menor, ¿qué nota de C7 tiende a F?",["E natural","Eb","Ab"],"E está un semitono debajo de F."]],"pair":[{"label":"A · i–iv–v–i · modal","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,70,16,15.3,65],[1,73,16,15.3,65],[1,77,16,15.3,65],[0,34,16,15.2,88],[2,82,16,2.8,82],[2,85,20,2.8,82],[2,89,24,2.8,82],[2,82,28,2.8,82],[1,72,32,15.3,65],[1,75,32,15.3,65],[1,79,32,15.3,65],[0,36,32,15.2,88],[2,84,32,2.8,82],[2,87,36,2.8,82],[2,91,40,2.8,82],[2,84,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · i–iv–V7–i · funcional","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,70,16,15.3,65],[1,73,16,15.3,65],[1,77,16,15.3,65],[0,34,16,15.2,88],[2,82,16,2.8,82],[2,85,20,2.8,82],[2,89,24,2.8,82],[2,82,28,2.8,82],[1,72,32,15.3,65],[1,76,32,15.3,65],[1,79,32,15.3,65],[1,82,32,15.3,65],[0,36,32,15.2,88],[2,84,32,2.8,82],[2,88,36,2.8,82],[2,91,40,2.8,82],[2,84,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Inversiones de tríadas","level":null,"goal":"Invertir un acorde sin cambiar sus notas","why":"Un acorde es como tres piezas de Lego. Puedes poner otra pieza abajo. F–Ab–C y Ab–C–F siguen siendo Fm.","detail":"Una inversión cambia la nota más grave del acorde sin cambiar su identidad. Primera inversión: tercera abajo; segunda: quinta abajo. El sub puede mantener la fundamental si quieres separar inversión del voicing superior.","listen":"Escucha A y B. Pon Solo en acordes para oír la nota inferior.","task":"Tu misión práctica: Mueve una nota una octava y observa cómo cambia la disposición.","challenge":"Usa Fm, raíz F, inversión 2; insértalo en compás 1 y escucha con y sin sub.","quiz":[["¿Fm invertido sigue siendo Fm?",["Sí","No","Solo a 174 BPM"],"La identidad de las notas no cambia."],["¿Cuál es la segunda inversión de Fm?",["C–F–Ab","Ab–C–F","F–Ab–C"],"La quinta C queda abajo."]],"pair":[{"label":"A · Fundamental en el bajo","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,80,32,2.8,82],[2,84,36,2.8,82],[2,87,40,2.8,82],[2,80,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,75,48,2.8,82],[2,79,52,2.8,82],[2,82,56,2.8,82],[2,75,60,2.8,82]]},{"label":"B · Primera / segunda inversión","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,77,16,15.3,65],[1,80,16,15.3,65],[1,85,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,75,32,15.3,65],[1,80,32,15.3,65],[1,84,32,15.3,65],[0,32,32,15.2,88],[2,80,32,2.8,82],[2,84,36,2.8,82],[2,87,40,2.8,82],[2,80,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,75,48,2.8,82],[2,79,52,2.8,82],[2,82,56,2.8,82],[2,75,60,2.8,82]]}]},{"title":"Voice leading · conducción de voces","level":null,"goal":"Conectar acordes sin saltos innecesarios","why":"Piensa en tres cantantes. Cada uno busca la nota más cercana del siguiente acorde. Fm y Db comparten F y Ab.","detail":"Conserva notas comunes y mueve cada voz lo mínimo posible entre acordes. Un voicing cercano no es necesariamente una inversión global si el sub conserva la raíz.","listen":"Compara A y B con la capa 2 de acordes aislada; observa las notas que permanecen.","task":"Tu misión práctica: Busca dos notas comunes entre i y VI; crea una transición sin salto grande.","challenge":"Selecciona A; mueve C a Db en una transición y conserva F y Ab en el registro superior.","quiz":[["¿Una nota común puede quedarse igual?",["Sí","No","Solo en mayor"],"Mantener una nota común reduce movimiento."],["De F–Ab–C a Db mayor, ¿qué cambio conserva dos voces?",["C → Db","F → G","Ab → A"],"F y Ab siguen; C sube un semitono."]],"pair":[{"label":"A · Saltos en posición fundamental","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,80,32,2.8,82],[2,84,36,2.8,82],[2,87,40,2.8,82],[2,80,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,75,48,2.8,82],[2,79,52,2.8,82],[2,82,56,2.8,82],[2,75,60,2.8,82]]},{"label":"B · Voces cercanas","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,73,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,63,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,32,32,15.2,88],[2,80,32,2.8,82],[2,84,36,2.8,82],[2,87,40,2.8,82],[2,80,44,2.8,82],[1,63,48,15.3,65],[1,67,48,15.3,65],[1,70,48,15.3,65],[0,39,48,15.2,88],[2,75,48,2.8,82],[2,79,52,2.8,82],[2,82,56,2.8,82],[2,75,60,2.8,82]]}]},{"title":"Séptimas y extensiones","level":null,"goal":"Añadir color mediante séptimas y novenas","why":"Una tríada es el plato base. Una séptima o novena añade sabor sin cambiar necesariamente la raíz. Fm9 = F Ab C Eb G.","detail":"m7 = 1–♭3–5–♭7; maj7 = 1–3–5–7; dominante 7 = 1–3–5–♭7. La novena es la segunda una octava arriba. Las extensiones aportan color, no obligan a tocar cada grado.","listen":"Escucha A y B con la capa 2 de acordes aislada. Identifica el color añadido.","task":"Tu misión práctica: Añade séptima o novena sin engordar el sub; compara el color.","challenge":"Inserta Fm7 y Fm9 en compases consecutivos; conserva el mismo sub.","quiz":[["¿Cuántas notas añade m7 a una tríada?",["Una","Dos","Ninguna"],"La séptima menor se añade a las tres notas."],["¿Qué nota añade Fm9 sobre Fm7?",["G","Gb","D"],"G es la novena mayor de F."]],"pair":[{"label":"A · Tríadas","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]},{"label":"B · Séptimas y novena","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[1,75,0,15.3,65],[1,79,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[1,84,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]}]},{"title":"Sus2, sus4 y add9","level":null,"goal":"Diferenciar suspendido y añadido","why":"Sus = reemplazar. Add = agregar. Fsus4 usa F Bb C; Fm(add9) usa F Ab C G.","detail":"Sus sustituye la tercera por segunda o cuarta; add9 conserva la tercera y añade la novena. Sus4 puede resolver hacia tercera; no implica automáticamente mayor o menor.","listen":"Compara A y B; escucha la cuarta resolver hacia la tercera.","task":"Tu misión práctica: Construye un sus4 y resuelve su cuarta hacia la tercera menor.","challenge":"Inserta Fsus4 y Fm en los compases 1 y 2; escucha la resolución.","quiz":[["¿Sus4 contiene la tercera?",["No","Siempre","Solo si es mayor"],"La cuarta sustituye a la tercera."],["¿Qué nota baja para resolver Fsus4 a Fm?",["Bb → Ab","C → Db","F → E"],"La cuarta Bb baja a la tercera menor Ab."]],"pair":[{"label":"A · Tríada menor estable","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,77,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,77,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · Sus2 → sus4 → add9 → i","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,67,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,79,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,70,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,82,20,2.8,82],[2,84,24,2.8,82],[2,77,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,79,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,77,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Voicings abiertos y registro","level":null,"goal":"Distribuir notas para ganar espacio","why":"Los mismos cuatro sonidos pueden estar juntos o separados. No necesitas sumar notas para abrir un acorde.","detail":"Separa voces por octavas para dejar sitio al sub. Drop-2 baja la segunda voz más aguda una octava; un voicing abierto no significa más notas. Escucha si pierde definición o gana amplitud.","listen":"Compara A y B con la capa 2 de acordes aislada, luego activa sub.","task":"Tu misión práctica: Abre un acorde sin cambiar su clase de notas.","challenge":"En Fm7 baja la segunda voz más aguda una octava (Drop-2); inserta el acorde y compara con el cerrado.","quiz":[["¿Un voicing abierto exige más notas?",["No","Sí","Solo con sub"],"Cambia el registro, no la cantidad de notas."],["En F–Ab–C–Eb, ¿qué baja drop-2?",["C","Eb","F"],"C es la segunda voz más aguda."]],"pair":[{"label":"A · Acordes cerrados","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[1,75,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[1,84,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]},{"label":"B · Drop-2 en acordes de 4 voces","bpm":132,"length":64,"swing":0,"notes":[[1,60,0,15.3,65],[1,65,0,15.3,65],[1,68,0,15.3,65],[1,75,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,68,16,15.3,65],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,84,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,65,32,15.3,65],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,80,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,67,48,15.3,65],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,82,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]}]},{"title":"Cadencias y dominante secundaria","level":null,"goal":"Preparar un acorde distinto de la tónica","why":"Una dominante secundaria es una flecha hacia otra casa temporal. En F menor, F7 apunta a Bbm.","detail":"Una dominante secundaria es V de un grado distinto de la tónica. En menor, V/iv puede ser I7: la tercera mayor del acorde de tónica empuja hacia iv. Escucha la resolución, no solo el nombre.","listen":"Escucha A y B, especialmente el segundo y tercer compás.","task":"Tu misión práctica: Reproduce la tensión de I7 y su resolución a iv.","challenge":"Selecciona B y escucha F7 → Bbm con la capa 2 de acordes aislada; prueba sustituir A por Ab.","quiz":[["¿V/iv apunta a la tónica directamente?",["No","Siempre","Depende del BPM"],"Su destino es iv."],["¿Qué nota de F7 empuja hacia Bb?",["A","Ab","Eb"],"A está un semitono debajo de Bb."]],"pair":[{"label":"A · i–i–iv–i","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,77,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · i–I7 (V/iv)–iv–i","bpm":132,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,69,16,15.3,65],[1,72,16,15.3,65],[1,75,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,81,20,2.8,82],[2,84,24,2.8,82],[2,77,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Menor natural, armónica y melódica","level":null,"goal":"Usar tres variantes de la escala menor","why":"Menor natural es la base. Armónica eleva el séptimo grado; melódica ascendente eleva sexto y séptimo. En F: Eb→E, Db→D.","detail":"Menor natural: 0,2,3,5,7,8,10. Armónica: sube 7; melódica ascendente: sube 6 y 7. En jazz, menor melódica suele mantener esa forma al descender. Prueba la sensible sobre V7.","listen":"Escucha A/B y luego toca las tres escalas desde el selector.","task":"Tu misión práctica: Cambia el grado 6 además del 7 y escucha la menor melódica.","challenge":"Selecciona F menor melódica; toca D y E y edita el motivo para usarlas.","quiz":[["¿La menor natural tiene séptima mayor?",["No","Sí","Solo en F"],"La séptima natural menor está a 10 semitonos."],["¿Qué notas cambian en F menor melódica ascendente?",["Db y Eb pasan a D y E","Ab y Bb","F y C"],"Se elevan los grados 6 y 7."]],"pair":[{"label":"A · Motivo menor natural","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.7,82],[2,79,2,1.7,82],[2,80,4,1.7,82],[2,82,6,1.7,82],[2,84,8,1.7,82],[2,85,10,1.7,82],[2,87,12,1.7,82],[2,89,14,1.7,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,1.7,82],[2,79,18,1.7,82],[2,80,20,1.7,82],[2,82,22,1.7,82],[2,84,24,1.7,82],[2,85,26,1.7,82],[2,87,28,1.7,82],[2,89,30,1.7,82],[1,72,32,15.3,65],[1,75,32,15.3,65],[1,79,32,15.3,65],[0,36,32,15.2,88],[2,77,32,1.7,82],[2,79,34,1.7,82],[2,80,36,1.7,82],[2,82,38,1.7,82],[2,84,40,1.7,82],[2,85,42,1.7,82],[2,87,44,1.7,82],[2,89,46,1.7,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.7,82],[2,79,50,1.7,82],[2,80,52,1.7,82],[2,82,54,1.7,82],[2,84,56,1.7,82],[2,85,58,1.7,82],[2,87,60,1.7,82],[2,89,62,1.7,82]]},{"label":"B · Motivo menor armónico","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.7,82],[2,79,2,1.7,82],[2,80,4,1.7,82],[2,82,6,1.7,82],[2,84,8,1.7,82],[2,85,10,1.7,82],[2,88,12,1.7,82],[2,89,14,1.7,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,1.7,82],[2,79,18,1.7,82],[2,80,20,1.7,82],[2,82,22,1.7,82],[2,84,24,1.7,82],[2,85,26,1.7,82],[2,88,28,1.7,82],[2,89,30,1.7,82],[1,72,32,15.3,65],[1,76,32,15.3,65],[1,79,32,15.3,65],[1,82,32,15.3,65],[0,36,32,15.2,88],[2,77,32,1.7,82],[2,79,34,1.7,82],[2,80,36,1.7,82],[2,82,38,1.7,82],[2,84,40,1.7,82],[2,85,42,1.7,82],[2,88,44,1.7,82],[2,89,46,1.7,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.7,82],[2,79,50,1.7,82],[2,80,52,1.7,82],[2,82,54,1.7,82],[2,84,56,1.7,82],[2,85,58,1.7,82],[2,88,60,1.7,82],[2,89,62,1.7,82]]}]},{"title":"Dórico vs eólico","level":null,"goal":"Reconocer el color dórico","why":"Dórico suena menor pero su sexta está un semitono más arriba. En F: D en vez de Db.","detail":"Dórico y eólico tienen tercera menor. Dórico usa sexta mayor; eólico sexta menor. Un acorde IV mayor puede reforzar dórico. Mantén la tónica perceptiva con pedal de bajo.","listen":"Escucha el IV mayor de B; mantén la raíz en el oído.","task":"Tu misión práctica: Alterna ♭6 y 6 sobre el mismo sub.","challenge":"Selecciona B; alterna D y Db en el lead sobre el pedal F.","quiz":[["¿Dórico tiene tercera menor?",["Sí","No","No tiene tercera"],"Dórico contiene tercera menor."],["En F dórico, ¿qué acorde IV es diatónico?",["Bb mayor","Bb menor","B mayor"],"Bb–D–F usa la sexta elevada D."]],"pair":[{"label":"A · Eólico · i–iv","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,82,8,2.8,82],[2,85,12,2.8,82],[1,70,16,15.3,65],[1,73,16,15.3,65],[1,77,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,82,24,2.8,82],[2,85,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,82,40,2.8,82],[2,85,44,2.8,82],[1,70,48,15.3,65],[1,73,48,15.3,65],[1,77,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,82,56,2.8,82],[2,85,60,2.8,82]]},{"label":"B · Dórico · i–IV","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,82,8,2.8,82],[2,86,12,2.8,82],[1,70,16,15.3,65],[1,74,16,15.3,65],[1,77,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,82,24,2.8,82],[2,86,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,82,40,2.8,82],[2,86,44,2.8,82],[1,70,48,15.3,65],[1,74,48,15.3,65],[1,77,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,82,56,2.8,82],[2,86,60,2.8,82]]}]},{"title":"Frigio y tensión de semitono","level":null,"goal":"Crear tensión con la segunda menor","why":"Frigio es menor con una nota muy cerca de casa: Gb queda pegada a F.","detail":"Frigio tiene ♭2 respecto a menor natural. El semitono raíz–♭2 puede dar tensión oscura. No confundir con frigio dominante, que usa tercera mayor.","listen":"Escucha el riff y el contraste entre G y Gb.","task":"Tu misión práctica: Escribe un riff de dos notas usando la raíz y ♭2.","challenge":"Selecciona B; escribe F–Gb–F con notas cortas sobre sub F.","quiz":[["¿Cuántos semitonos hay de F a Gb?",["1","2","5"],"Son teclas consecutivas."],["¿Cuál es el bII de F frigio?",["Gb mayor","G menor","C mayor"],"El segundo grado rebajado es Gb."]],"pair":[{"label":"A · Menor natural · 2","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,79,4,2.8,82],[2,77,8,2.8,82],[2,80,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,79,20,2.8,82],[2,77,24,2.8,82],[2,80,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,79,36,2.8,82],[2,77,40,2.8,82],[2,80,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,79,52,2.8,82],[2,77,56,2.8,82],[2,80,60,2.8,82]]},{"label":"B · Frigio · ♭2","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,78,4,2.8,82],[2,77,8,2.8,82],[2,80,12,2.8,82],[1,66,16,15.3,65],[1,70,16,15.3,65],[1,73,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,78,20,2.8,82],[2,77,24,2.8,82],[2,80,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,78,36,2.8,82],[2,77,40,2.8,82],[2,80,44,2.8,82],[1,66,48,15.3,65],[1,70,48,15.3,65],[1,73,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,78,52,2.8,82],[2,77,56,2.8,82],[2,80,60,2.8,82]]}]},{"title":"Intercambio modal","level":null,"goal":"Pedir prestado un acorde de otro modo","why":"Conservas la misma casa pero cambias un color. F menor puede tomar Bb mayor de F dórico.","detail":"Tomar prestado un acorde de un modo paralelo mantiene el mismo centro tonal. En menor, IV mayor puede venir de dórico; ♭II puede venir de frigio. Un acorde prestado aislado no es necesariamente una modulación.","listen":"Escucha A y B, en particular el tercer compás.","task":"Tu misión práctica: Añade un acorde prestado y vuelve a i.","challenge":"Selecciona A; cambia Db por D en el tercer acorde, conserva F como centro.","quiz":[["¿Cambiar un acorde obliga a cambiar de tónica?",["No","Sí","Siempre"],"Un acorde prestado puede mantener el centro."],["¿Qué cambia de Bbm a Bb mayor?",["Db → D","Bb → B","F → Gb"],"La tercera menor se convierte en mayor."]],"pair":[{"label":"A · i–VI–iv–i","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · i–VI–IV–i","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,74,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,86,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Notas de paso y cromatismo","level":null,"goal":"Conectar notas mediante cromatismo","why":"Una nota de paso es un puente: Ab–A–Bb. A puede estar fuera de F menor y funcionar si resuelve.","detail":"Una nota de paso conecta dos notas estructurales por movimiento conjunto. Una aproximación cromática puede estar fuera de escala; su efecto depende de posición, duración y resolución. No toda nota fuera de escala es un error.","listen":"Compara la melodía A/B con Solo lead.","task":"Tu misión práctica: Inserta un semitono débil entre dos notas estructurales.","challenge":"Selecciona B; localiza la nota de paso y prueba moverla a una posición débil.","quiz":[["¿Una nota fuera de escala siempre es error?",["No","Sí","Solo si dura poco"],"Importan el contexto y la resolución."],["¿Cuál es el puente cromático entre Ab y Bb?",["A","G","C"],"A está entre Ab y Bb."]],"pair":[{"label":"A · Motivo sin cromatismo","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.6,82],[2,80,4,1.6,82],[2,82,8,1.6,82],[2,84,12,1.6,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,1.6,82],[2,80,20,1.6,82],[2,82,24,1.6,82],[2,84,28,1.6,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,1.6,82],[2,80,36,1.6,82],[2,82,40,1.6,82],[2,84,44,1.6,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.6,82],[2,80,52,1.6,82],[2,82,56,1.6,82],[2,84,60,1.6,82]]},{"label":"B · Paso cromático entre ♭3 y 4","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.6,82],[2,80,4,1.6,82],[2,81,6,1.6,82],[2,82,8,1.6,82],[2,84,12,1.6,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,1.6,82],[2,80,20,1.6,82],[2,81,22,1.6,82],[2,82,24,1.6,82],[2,84,28,1.6,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,1.6,82],[2,80,36,1.6,82],[2,81,38,1.6,82],[2,82,40,1.6,82],[2,84,44,1.6,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.6,82],[2,80,52,1.6,82],[2,81,54,1.6,82],[2,82,56,1.6,82],[2,84,60,1.6,82]]}]},{"title":"Motivo, variación y secuencia","level":null,"goal":"Crear identidad con un motivo","why":"Una pequeña frase es como una firma. Repite tres notas y cambia el final para que no sea una copia exacta.","detail":"Un motivo es una célula reconocible. Puedes variar ritmo, final, registro o transponer su contorno. Una secuencia repite un patrón a otra altura; si es diatónica, ajusta los intervalos a la escala.","listen":"Escucha A/B; compara los finales de los compases.","task":"Tu misión práctica: Conserva tres notas del motivo y cambia solo su final.","challenge":"Selecciona A; edita el final del segundo y cuarto compás sin cambiar todo el motivo.","quiz":[["¿Un motivo debe durar 32 compases?",["No","Sí","Solo en Neurofunk"],"Puede ser una célula breve."],["F–Ab–C–Ab: ¿qué variante conserva las tres primeras notas?",["F–Ab–C–Bb","G–A–D–F","C–C–C–C"],"Solo cambia el final."]],"pair":[{"label":"A · Motivo repetido idéntico","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,80,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,80,28,2.8,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,80,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,80,60,2.8,82]]},{"label":"B · Motivo con variaciones","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,80,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,82,28,2.8,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,80,44,2.8,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Pregunta y respuesta","level":null,"goal":"Dejar espacio entre pregunta y respuesta","why":"Dos personas conversan por turnos. El lead pregunta y el bass responde; no necesitan tocar siempre juntos.","detail":"Call & response distribuye frases entre registros, timbres o espacios. La respuesta puede contrastar o completar la pregunta. El silencio es parte del fraseo.","listen":"Escucha A y B con batería y luego sin ella.","task":"Tu misión práctica: Deja dos beats de silencio en el lead y responde con bajo.","challenge":"Selecciona B; borra una nota del lead y crea una respuesta corta en el bajo.","quiz":[["¿El silencio puede ser musical?",["Sí","No","Solo en ambient"],"El silencio permite contraste y anticipación."],["Si el lead ocupa beats 1–2, ¿qué respuesta deja más espacio?",["Bass en beats 3–4","Bass idéntico encima del lead","Todo sonando siempre"],"La alternancia deja hueco para distinguir ambas frases."]],"pair":[{"label":"A · Lead y bajo ocupan todo el espacio","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · Pregunta lead / respuesta bass","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,8,3,100],[0,41,12,2,88],[2,77,0,1.6,82],[2,80,2,1.6,82],[2,84,5,1.6,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,24,3,100],[0,49,28,2,88],[2,77,16,1.6,82],[2,80,18,1.6,82],[2,84,21,1.6,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,40,3,100],[0,46,44,2,88],[2,77,32,1.6,82],[2,80,34,1.6,82],[2,84,37,1.6,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,56,3,100],[0,41,60,2,88],[2,77,48,1.6,82],[2,80,50,1.6,82],[2,84,53,1.6,82]]}]},{"title":"Contramelodía y pedal","level":null,"goal":"Sostener una nota mientras cambia la armonía","why":"Un pedal es un ancla. El sub mantiene F aunque arriba cambien los acordes. Una segunda melodía puede contestar al lead.","detail":"Una contramelodía tiene independencia rítmica y melódica sin competir con el tema. Un pedal sostiene una nota bajo acordes cambiantes; tensión y reposo nacen de su relación con ellos.","listen":"Solo sub en A/B, después añade acordes y lead.","task":"Tu misión práctica: Mantén el sub en la tónica; añade una frase de respuesta arriba.","challenge":"Selecciona B; mantiene F en el sub y crea una respuesta aguda en un hueco.","quiz":[["¿Un pedal cambia necesariamente con cada acorde?",["No","Sí","Solo en mayor"],"Su función es sostener una nota a través de cambios."],["¿Qué pedal conserva el centro de F menor?",["F","F#","B"],"F es la tónica; puede crear tensión con otros acordes."]],"pair":[{"label":"A · Bajo siguiendo raíces","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]},{"label":"B · Pedal de tónica y segunda voz","bpm":144,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,84,3,2,55],[2,80,11,2,55],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,29,16,15.2,88],[2,92,19,2,55],[2,89,27,2,55],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,29,32,15.2,88],[2,89,35,2,55],[2,85,43,2,55],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[0,29,48,15.2,88],[2,91,51,2,55],[2,88,59,2,55],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]}]},{"title":"Síncopa y desplazamiento","level":null,"goal":"Mover notas respecto al pulso","why":"Cuenta 1 y 2 y 3 y 4 y. Tocar en las y o sostener una nota sobre un pulso fuerte crea desplazamiento.","detail":"La síncopa acentúa posiciones débiles o prolonga una nota a través de una fuerte. Desplazar un patrón cambia su posición frente al pulso sin cambiar necesariamente sus duraciones.","listen":"Compara A/B sin cambiar BPM; cuenta los golpes de snare.","task":"Tu misión práctica: Mueve dos notas una semicorchea sin cambiar BPM.","challenge":"Selecciona A; selecciona rejilla 1/16 y mueve dos notas una celda a la derecha.","quiz":[["¿Una síncopa exige cambiar BPM?",["No","Sí","Solo en halftime"],"Cambia el acento respecto al pulso."],["En una rejilla 1/16, ¿cuánto desplaza una celda?",["Un cuarto de beat","Un compás","Dos beats"],"Cuatro semicorcheas forman una negra."]],"pair":[{"label":"A · Riff en pulsos fuertes","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.5,82],[2,80,4,2.5,82],[2,84,8,2.5,82],[2,77,12,2.5,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.5,82],[2,80,20,2.5,82],[2,84,24,2.5,82],[2,77,28,2.5,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,73,32,2.5,82],[2,77,36,2.5,82],[2,80,40,2.5,82],[2,73,44,2.5,82],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,15.2,88],[2,73,48,2.5,82],[2,77,52,2.5,82],[2,80,56,2.5,82],[2,73,60,2.5,82]]},{"label":"B · Riff desplazado y sincopado","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,1,2,82],[2,80,6,2,82],[2,84,9,2,82],[2,77,14,2,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,17,2,82],[2,80,22,2,82],[2,84,25,2,82],[2,77,30,2,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,73,33,2,82],[2,77,38,2,82],[2,80,41,2,82],[2,73,46,2,82],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,15.2,88],[2,73,49,2,82],[2,77,54,2,82],[2,80,57,2,82],[2,73,62,2,82]]}]},{"title":"Tresillos y subdivisiones","level":null,"goal":"Dividir un pulso en tres partes iguales","why":"En vez de contar dos corcheas por beat, cuenta tres iguales: tri-po-let.","detail":"Tres corcheas de tresillo ocupan el tiempo de dos corcheas normales. A 174 BPM el beat dura ~345 ms; cada corchea de tresillo ~115 ms. El roll admite pasos fraccionarios con rejilla de tresillo.","listen":"Escucha A/B y luego elige rejilla de tresillo.","task":"Tu misión práctica: Selecciona rejilla Tresillo y dibuja tres notas dentro de un beat.","challenge":"Dibuja tres notas separadas por 4/3 pasos, dentro del primer beat.","quiz":[["¿Cuántas semicorcheas rectas hay en una negra?",["4","3","2"],"La rejilla recta divide el pulso en cuatro."],["A 174 BPM, ¿cuánto dura una corchea de tresillo aproximadamente?",["115 ms","345 ms","172 ms"],"60000/174/3 ≈ 115 ms."]],"pair":[{"label":"A · Corcheas rectas","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.5,82],[2,80,2,1.5,82],[2,84,4,1.5,82],[2,77,6,1.5,82],[2,80,8,1.5,82],[2,84,10,1.5,82],[2,77,12,1.5,82],[2,80,14,1.5,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,1.5,82],[2,77,18,1.5,82],[2,80,20,1.5,82],[2,73,22,1.5,82],[2,77,24,1.5,82],[2,80,26,1.5,82],[2,73,28,1.5,82],[2,77,30,1.5,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,1.5,82],[2,85,34,1.5,82],[2,89,36,1.5,82],[2,82,38,1.5,82],[2,85,40,1.5,82],[2,89,42,1.5,82],[2,82,44,1.5,82],[2,85,46,1.5,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.5,82],[2,80,50,1.5,82],[2,84,52,1.5,82],[2,77,54,1.5,82],[2,80,56,1.5,82],[2,84,58,1.5,82],[2,77,60,1.5,82],[2,80,62,1.5,82]]},{"label":"B · Corcheas de tresillo","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.08,82],[2,80,1.3333,1.08,82],[2,84,2.6667,1.08,82],[2,77,4,1.08,82],[2,80,5.3333,1.08,82],[2,84,6.6667,1.08,82],[2,77,8,1.08,82],[2,80,9.3333,1.08,82],[2,84,10.6667,1.08,82],[2,77,12,1.08,82],[2,80,13.3333,1.08,82],[2,84,14.6667,1.08,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,1.08,82],[2,77,17.3333,1.08,82],[2,80,18.6667,1.08,82],[2,73,20,1.08,82],[2,77,21.3333,1.08,82],[2,80,22.6667,1.08,82],[2,73,24,1.08,82],[2,77,25.3333,1.08,82],[2,80,26.6667,1.08,82],[2,73,28,1.08,82],[2,77,29.3333,1.08,82],[2,80,30.6667,1.08,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,1.08,82],[2,85,33.3333,1.08,82],[2,89,34.6667,1.08,82],[2,82,36,1.08,82],[2,85,37.3333,1.08,82],[2,89,38.6667,1.08,82],[2,82,40,1.08,82],[2,85,41.3333,1.08,82],[2,89,42.6667,1.08,82],[2,82,44,1.08,82],[2,85,45.3333,1.08,82],[2,89,46.6667,1.08,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,1.08,82],[2,80,49.3333,1.08,82],[2,84,50.6667,1.08,82],[2,77,52,1.08,82],[2,80,53.3333,1.08,82],[2,84,54.6667,1.08,82],[2,77,56,1.08,82],[2,80,57.3333,1.08,82],[2,84,58.6667,1.08,82],[2,77,60,1.08,82],[2,80,61.3333,1.08,82],[2,84,62.6667,1.08,82]]}]},{"title":"Swing y acentos","level":null,"goal":"Dar groove con tiempo y acento","why":"Swing retrasa las subdivisiones alternas; velocity modifica intensidad. Son dos controles distintos.","detail":"Swing retrasa algunas subdivisiones alternas; no es lo mismo que aleatorizar tiempo. Velocity permite cambiar acentos. Aquí el swing actúa sobre semicorcheas impares de la rejilla recta, no sobre los tresillos.","listen":"Escucha A/B; luego cambia solo swing y vuelve a escuchar.","task":"Tu misión práctica: Ajusta swing y velocity; escucha junto al snare.","challenge":"Selecciona A; cambia swing a 62%, después modifica dos velocities y compara.","quiz":[["¿Velocity cambia directamente la afinación?",["No","Sí","Siempre"],"Velocity expresa intensidad de ejecución."],["¿Qué significa swing 50% en este motor?",["Subdivisiones rectas","Todas atrasadas","Tempo a la mitad"],"50% conserva intervalos iguales en la rejilla recta."]],"pair":[{"label":"A · Semicorcheas rectas uniformes","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,0.7,82],[2,80,1,0.7,82],[2,84,2,0.7,82],[2,77,3,0.7,82],[2,80,4,0.7,82],[2,84,5,0.7,82],[2,77,6,0.7,82],[2,80,7,0.7,82],[2,84,8,0.7,82],[2,77,9,0.7,82],[2,80,10,0.7,82],[2,84,11,0.7,82],[2,77,12,0.7,82],[2,80,13,0.7,82],[2,84,14,0.7,82],[2,77,15,0.7,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,0.7,82],[2,80,17,0.7,82],[2,84,18,0.7,82],[2,77,19,0.7,82],[2,80,20,0.7,82],[2,84,21,0.7,82],[2,77,22,0.7,82],[2,80,23,0.7,82],[2,84,24,0.7,82],[2,77,25,0.7,82],[2,80,26,0.7,82],[2,84,27,0.7,82],[2,77,28,0.7,82],[2,80,29,0.7,82],[2,84,30,0.7,82],[2,77,31,0.7,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,73,32,0.7,82],[2,77,33,0.7,82],[2,80,34,0.7,82],[2,73,35,0.7,82],[2,77,36,0.7,82],[2,80,37,0.7,82],[2,73,38,0.7,82],[2,77,39,0.7,82],[2,80,40,0.7,82],[2,73,41,0.7,82],[2,77,42,0.7,82],[2,80,43,0.7,82],[2,73,44,0.7,82],[2,77,45,0.7,82],[2,80,46,0.7,82],[2,73,47,0.7,82],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,15.2,88],[2,73,48,0.7,82],[2,77,49,0.7,82],[2,80,50,0.7,82],[2,73,51,0.7,82],[2,77,52,0.7,82],[2,80,53,0.7,82],[2,73,54,0.7,82],[2,77,55,0.7,82],[2,80,56,0.7,82],[2,73,57,0.7,82],[2,77,58,0.7,82],[2,80,59,0.7,82],[2,73,60,0.7,82],[2,77,61,0.7,82],[2,80,62,0.7,82],[2,73,63,0.7,82]]},{"label":"B · Swing 62% y acentos","bpm":174,"length":64,"swing":24,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,0.7,104],[2,80,1,0.7,58],[2,84,2,0.7,58],[2,77,3,0.7,58],[2,80,4,0.7,104],[2,84,5,0.7,58],[2,77,6,0.7,58],[2,80,7,0.7,58],[2,84,8,0.7,104],[2,77,9,0.7,58],[2,80,10,0.7,58],[2,84,11,0.7,58],[2,77,12,0.7,104],[2,80,13,0.7,58],[2,84,14,0.7,58],[2,77,15,0.7,58],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,0.7,104],[2,80,17,0.7,58],[2,84,18,0.7,58],[2,77,19,0.7,58],[2,80,20,0.7,104],[2,84,21,0.7,58],[2,77,22,0.7,58],[2,80,23,0.7,58],[2,84,24,0.7,104],[2,77,25,0.7,58],[2,80,26,0.7,58],[2,84,27,0.7,58],[2,77,28,0.7,104],[2,80,29,0.7,58],[2,84,30,0.7,58],[2,77,31,0.7,58],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,73,32,0.7,104],[2,77,33,0.7,58],[2,80,34,0.7,58],[2,73,35,0.7,58],[2,77,36,0.7,104],[2,80,37,0.7,58],[2,73,38,0.7,58],[2,77,39,0.7,58],[2,80,40,0.7,104],[2,73,41,0.7,58],[2,77,42,0.7,58],[2,80,43,0.7,58],[2,73,44,0.7,104],[2,77,45,0.7,58],[2,80,46,0.7,58],[2,73,47,0.7,58],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,15.2,88],[2,73,48,0.7,104],[2,77,49,0.7,58],[2,80,50,0.7,58],[2,73,51,0.7,58],[2,77,52,0.7,104],[2,80,53,0.7,58],[2,73,54,0.7,58],[2,77,55,0.7,58],[2,80,56,0.7,104],[2,73,57,0.7,58],[2,77,58,0.7,58],[2,80,59,0.7,58],[2,73,60,0.7,104],[2,77,61,0.7,58],[2,80,62,0.7,58],[2,73,63,0.7,58]]}]},{"title":"Agrupación 3+3+2 y polirritmia","level":null,"goal":"Entender agrupaciones sin cambiar compás","why":"Ocho corcheas pueden acentuarse 3+3+2. Una capa 3:2 coloca tres pulsos contra dos en igual tiempo.","detail":"3+3+2 agrupa ocho corcheas en 4/4; no cambia el compás. Una polirritmia 3:2 superpone tres pulsos equidistantes con dos en la misma duración. El ejemplo B contrasta ambos mediante dos capas.","listen":"Escucha A/B; cuenta ocho corcheas y marca 1, 4 y 7.","task":"Tu misión práctica: Escucha los acentos antes de añadir el patrón 3:2.","challenge":"Selecciona B; aísla capas y cuenta los acentos; después crea otra agrupación.","quiz":[["¿3+3+2 suma ocho corcheas?",["Sí","No","Suma seis"],"Tres más tres más dos son ocho."],["En 3:2, ¿las dos capas terminan el ciclo juntas?",["Sí","No","Solo si cambian BPM"],"Comparten la duración total del ciclo."]],"pair":[{"label":"A · Acentos 2+2+2+2","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,1.5,82],[2,80,2,1.5,82],[2,84,4,1.5,82],[2,77,6,1.5,82],[2,80,8,1.5,82],[2,84,10,1.5,82],[2,77,12,1.5,82],[2,80,14,1.5,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,1.5,82],[2,80,18,1.5,82],[2,84,20,1.5,82],[2,77,22,1.5,82],[2,80,24,1.5,82],[2,84,26,1.5,82],[2,77,28,1.5,82],[2,80,30,1.5,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,73,32,1.5,82],[2,77,34,1.5,82],[2,80,36,1.5,82],[2,73,38,1.5,82],[2,77,40,1.5,82],[2,80,42,1.5,82],[2,73,44,1.5,82],[2,77,46,1.5,82],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,15.2,88],[2,73,48,1.5,82],[2,77,50,1.5,82],[2,80,52,1.5,82],[2,73,54,1.5,82],[2,77,56,1.5,82],[2,80,58,1.5,82],[2,73,60,1.5,82],[2,77,62,1.5,82]]},{"label":"B · 3+3+2 + pulsos 3:2 en lead/bass","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,5,92],[0,29,8,5,92],[2,77,0,1.5,55],[2,80,5.3333,1.5,55],[2,84,10.6667,1.5,55],[2,77,0,2.2,82],[2,80,6,2.2,82],[2,84,12,2.2,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,5,92],[0,29,24,5,92],[2,77,16,1.5,55],[2,80,21.3333,1.5,55],[2,84,26.6667,1.5,55],[2,77,16,2.2,82],[2,80,22,2.2,82],[2,84,28,2.2,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,5,92],[0,37,40,5,92],[2,77,32,1.5,55],[2,80,37.3333,1.5,55],[2,84,42.6667,1.5,55],[2,77,32,2.2,82],[2,80,38,2.2,82],[2,84,44,2.2,82],[1,73,48,15.3,65],[1,77,48,15.3,65],[1,80,48,15.3,65],[0,37,48,5,92],[0,37,56,5,92],[2,77,48,1.5,55],[2,80,53.3333,1.5,55],[2,84,58.6667,1.5,55],[2,77,48,2.2,82],[2,80,54,2.2,82],[2,84,60,2.2,82]]}]},{"title":"Groove Dancefloor / Neuro / Halftime","level":null,"goal":"Cambiar el groove conservando las notas","why":"El tempo puede ser 174 en los tres estilos. Cambian el patrón de batería, los espacios y el ritmo del bajo.","detail":"El tempo puede mantenerse a 174 BPM mientras cambia la sensación de pulso. Halftime coloca típicamente el snare principal en beat 3; Dancefloor suele usar 2 y 4; Neuro usa variaciones de kick, hats y riffs.","listen":"Compara Dancefloor y Halftime; carga B y elige Neurofunk.","task":"Tu misión práctica: Cambia el selector a Neurofunk conservando la armonía.","challenge":"Reproduce el mismo roll con las tres baterías, sin cambiar armonía.","quiz":[["¿Halftime obliga a cambiar el tempo del proyecto?",["No","Sí","Siempre"],"La sensación de pulso cambia sin cambiar BPM."],["En Dancefloor típico, ¿dónde están los snares principales?",["Beats 2 y 4","Solo beat 3","Beat 1"],"El backbeat típico cae en 2 y 4."]],"pair":[{"label":"A · Dancefloor · lead melódico","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.5,82],[2,80,4,2.5,82],[2,84,8,2.5,82],[2,77,12,2.5,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.5,82],[2,77,20,2.5,82],[2,80,24,2.5,82],[2,73,28,2.5,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,15.2,88],[2,80,32,2.5,82],[2,84,36,2.5,82],[2,87,40,2.5,82],[2,80,44,2.5,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,15.2,88],[2,75,48,2.5,82],[2,79,52,2.5,82],[2,82,56,2.5,82],[2,75,60,2.5,82]]},{"label":"B · Halftime · frase espaciosa","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,7,92],[0,29,12,3,80],[2,77,0,2.5,82],[2,80,6,2.5,82],[2,84,12,2.5,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,7,92],[0,37,28,3,80],[2,73,16,2.5,82],[2,77,22,2.5,82],[2,80,28,2.5,82],[1,68,32,15.3,65],[1,72,32,15.3,65],[1,75,32,15.3,65],[0,32,32,7,92],[0,32,44,3,80],[2,80,32,2.5,82],[2,84,38,2.5,82],[2,87,44,2.5,82],[1,75,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,39,48,7,92],[0,39,60,3,80],[2,75,48,2.5,82],[2,79,54,2.5,82],[2,82,60,2.5,82]]}]},{"title":"Bajo y armonía: sub, riff y acordes","level":null,"goal":"Repartir funciones entre sub, acordes y riff","why":"El sub sostiene peso; los acordes aportan color; el riff puede aportar movimiento. No todos deben tocar en el mismo registro.","detail":"El sub puede seguir raíces mientras el midbass usa ritmo, octavas y notas de aproximación. Evita duplicar notas graves de acordes si enmascaran al sub. La octava correcta depende del rango audible y del sonido.","listen":"Solo sub en A/B y vuelve a activar acordes.","task":"Tu misión práctica: Solo bass; después activa chords y evalúa el registro.","challenge":"Selecciona B; mueve una voz grave de acordes una octava arriba y compara.","quiz":[["¿El sub necesita tocar todas las notas de un acorde?",["No","Sí","Solo en menor"],"Una raíz clara puede ser suficiente."],["Si F1 y F2 son 43.65 y 87.3 Hz, ¿qué relación tienen?",["Una octava","Un semitono","Una quinta"],"Una octava duplica la frecuencia (notación científica)."]],"pair":[{"label":"A · Capas que duplican el grave","bpm":174,"length":64,"swing":0,"notes":[[1,41,0,15.3,65],[1,44,0,15.3,65],[1,48,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,49,16,15.3,65],[1,53,16,15.3,65],[1,56,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,46,32,15.3,65],[1,49,32,15.3,65],[1,53,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,41,48,15.3,65],[1,44,48,15.3,65],[1,48,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · Sub separado y midbass sincopado","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,2,90],[0,29,6,2,90],[0,29,10,2,90],[0,41,13,2,90],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,2,90],[0,37,22,2,90],[0,37,26,2,90],[0,49,29,2,90],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,2,90],[0,34,38,2,90],[0,34,42,2,90],[0,46,45,2,90],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,2,90],[0,29,54,2,90],[0,29,58,2,90],[0,41,61,2,90],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]}]},{"title":"Fraseo de 4, 8, 16 y 32 compases","level":null,"goal":"Desarrollar una frase de cuatro compases","why":"Piensa: presenta, repite, varía, termina. Cuatro compases pueden formar una idea; después la amplías a ocho.","detail":"Una frase de 4 compases puede repetirse, variar o responder. En arreglos de DnB, 8/16/32 compases son unidades frecuentes, no reglas. Aquí cuatro compases muestran planteamiento, repetición, variación y cierre; exporta y extiende a 8 en Vigilio Studio.","listen":"Escucha A/B y presta atención al cuarto compás.","task":"Tu misión práctica: Inserta una copia de B en el Piano Roll, duplica y cambia la última barra para resolver a i.","challenge":"Selecciona B; exporta MIDI y duplica la frase en Vigilio Studio; termina la segunda en Fm.","quiz":[["¿Una frase necesita cambiar todo cada compás?",["No","Sí","Solo en DnB"],"Repetir crea coherencia."],["¿Qué recurso puede preparar el retorno a Fm?",["C7 al final","Cambiar todas las notas al azar","Duplicar volumen"],"C7 contiene E, sensible de F."]],"pair":[{"label":"A · Cuatro compases repetidos","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,77,28,2.8,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,72,32,15.3,65],[0,29,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,77,44,2.8,82],[1,65,48,15.3,65],[1,68,48,15.3,65],[1,72,48,15.3,65],[0,29,48,15.2,88],[2,77,48,2.8,82],[2,80,52,2.8,82],[2,84,56,2.8,82],[2,77,60,2.8,82]]},{"label":"B · Planteamiento → variación → cierre","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,80,12,2.8,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[0,29,16,15.2,88],[2,77,16,2.8,82],[2,80,20,2.8,82],[2,84,24,2.8,82],[2,80,28,2.8,82],[1,73,32,15.3,65],[1,77,32,15.3,65],[1,80,32,15.3,65],[0,37,32,15.2,88],[2,77,32,2.8,82],[2,80,36,2.8,82],[2,84,40,2.8,82],[2,80,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[1,82,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,82,52,2.8,82],[2,88,56,2.8,82],[2,89,60,2.8,82]]}]},{"title":"Proyecto final · composición original","level":null,"goal":"Unir armonía, ritmo y motivo en una idea propia","why":"Empieza con una intención: energía, oscuridad o nostalgia. Elige una tonalidad, un motivo y una progresión; añade groove después.","detail":"Combina centro tonal, progresión, voice leading, motivo, contraste rítmico y un sub coherente. Define qué quieres transmitir antes de añadir capas. Evalúa la melodía sin FX y luego dentro del groove.","listen":"Escucha A/B, decide qué te gusta de cada uno y construye tu versión C.","task":"Tu misión práctica: Crea tu versión C: cambia al menos un acorde, dos notas, el groove y la tonalidad. Exporta MIDI.","challenge":"Selecciona B; cambia un acorde, dos notas, el groove y la raíz; exporta MIDI y WAV.","quiz":[["¿Necesitas muchos plugins para escribir una buena progresión?",["No","Sí","Siempre"],"La composición puede hacerse con un timbre sencillo."],["¿Qué cambio conserva identidad y añade contraste?",["Variar el final del motivo y el groove","Cambiar todo sin intención","Subir master"],"Conserva un elemento reconocible y cambia otros con intención."]],"pair":[{"label":"A · Borrador: tríadas y riff recto","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[0,29,0,15.2,88],[2,77,0,2.8,82],[2,80,4,2.8,82],[2,84,8,2.8,82],[2,77,12,2.8,82],[1,73,16,15.3,65],[1,77,16,15.3,65],[1,80,16,15.3,65],[0,37,16,15.2,88],[2,73,16,2.8,82],[2,77,20,2.8,82],[2,80,24,2.8,82],[2,73,28,2.8,82],[1,70,32,15.3,65],[1,73,32,15.3,65],[1,77,32,15.3,65],[0,34,32,15.2,88],[2,82,32,2.8,82],[2,85,36,2.8,82],[2,89,40,2.8,82],[2,82,44,2.8,82],[1,72,48,15.3,65],[1,76,48,15.3,65],[1,79,48,15.3,65],[0,36,48,15.2,88],[2,84,48,2.8,82],[2,88,52,2.8,82],[2,91,56,2.8,82],[2,84,60,2.8,82]]},{"label":"B · Versión desarrollada: extensiones y respuesta","bpm":174,"length":64,"swing":0,"notes":[[1,65,0,15.3,65],[1,68,0,15.3,65],[1,72,0,15.3,65],[1,75,0,15.3,65],[1,79,0,15.3,65],[0,29,0,2,90],[0,29,6,2,90],[0,29,10,2,90],[0,41,13,2,90],[2,77,0,1.6,82],[2,80,2,1.6,82],[2,84,5,1.6,82],[1,65,16,15.3,65],[1,68,16,15.3,65],[1,72,16,15.3,65],[1,73,16,15.3,65],[0,37,16,2,90],[0,37,22,2,90],[0,37,26,2,90],[0,49,29,2,90],[2,73,16,1.6,82],[2,77,18,1.6,82],[2,80,21,1.6,82],[1,65,32,15.3,65],[1,68,32,15.3,65],[1,70,32,15.3,65],[1,73,32,15.3,65],[0,34,32,2,90],[0,34,38,2,90],[0,34,42,2,90],[0,46,45,2,90],[2,82,32,1.6,82],[2,85,34,1.6,82],[2,89,37,1.6,82],[1,64,48,15.3,65],[1,67,48,15.3,65],[1,70,48,15.3,65],[1,72,48,15.3,65],[0,36,48,2,90],[0,36,54,2,90],[0,36,58,2,90],[0,48,61,2,90],[2,84,48,1.6,82],[2,88,50,1.6,82],[2,91,53,1.6,82]]}]}]);
