/* Academy v163 */
'use strict';
(() => {
 const nav=$('nav'),course=$('course'),panel='<section class="panel learn">';
 const mount=(el,html)=>el.insertAdjacentHTML('beforeend',html);
 const act=(id,fn)=>$(id).onclick=fn;
 const pick=(id,data)=>data.forEach((v,i)=>$(id).add(new Option(v,i)));
 const jumpToLab=k=>{activeLab=k;setView('labs')};
 const history=()=>S.recent||[];
 const totals=()=>Object.values(v4State()).filter(r=>r.done).length;
 const route=[1,7,66,21,61,137,138,139,140,101,141,142,187,71,126,172,200];
 const checkpoint=[50,100,150,200];
 const titles=['Toca un motivo de oído y conserva el pulso','Transcribe ocho compases y toca dos versiones','Reconstruye una referencia y explica tres diferencias','Convierte la referencia en una obra propia'];
 const tools=()=>{try{return parent.vdAcademyTools}catch{return null}};
 let timer,session,animation;
 window.pausePractice=()=>{
  cancelAnimationFrame(animation);window.__cinemaSeniorPro.stop();stopAudio();
  document.querySelectorAll('iframe[src]').forEach(f=>f.remove());
  document.querySelectorAll('[data-video]').forEach(d=>d.open=false);
 };
 window.addEventListener('pagehide',()=>{clearInterval(timer);pausePractice();ctx?.close().catch(()=>{});if(refURL)URL.revokeObjectURL(refURL)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePractice()});
 window.masterNote=(n,t,len,w,vol,d)=>{
  const wave=['sawtooth','triangle','triangle','sine','sine','triangle','triangle','triangle','sine','triangle','sawtooth','square','sine','triangle','square'][d.r];
  const pitch=d.type==='phrase'?n:n+d.base-60;
  tone(pitch,t,len,d.type==='timbre'?w:w==='sine'?'sine':wave,(vol??.6)*(['square','sawtooth'].includes(wave)?.45:.85));
 };
 nav.querySelectorAll('[data-view]').forEach((b,i)=>b.textContent=['Curso','Instrumentos','Labs','Secretos','Progreso'][i]);
 nav.insertAdjacentHTML('afterbegin','<button id="catalog">☰ Clases</button>');
 mount(nav,'<button id="listenNow">Oído</button><button id="daily">Hoy</button>');
 act('catalog',()=>{pausePractice();document.body.classList.toggle('catalog');window.scrollTo(0,0)});
 act('listenNow',()=>jumpToLab('ear'));act('daily',()=>setView('project'));
 // Specific gestures override the broad topic classifier in the course.
 const demoFor=v4Demo,playDemo=v4PlayDemo;
 v4Demo=(r,j,l)=>{
  const d=demoFor(r,j,l),match={
   '6:7':['pedals','A · Un pie a negras. B · Dos pies alternados a corcheas. Escucha la regularidad del bombo.'],
   '5:6':['pipes','A · Una voz toca toda la frase. B · Dos timbres se reparten la melodía.'],
   '14:4':['lfo','A · Tono estable. B · El LFO cambia la amplitud sin mover la altura.'],
   '14:6':['spectra','A · FM con índice creciente. B · Mezcla progresiva entre dos tablas periódicas a igual fundamental.'],
   '14:8':['sequence','A · Secuencia uniforme. B · Cambian el acento, la duración y la apertura del filtro.']
  }[r+':'+j];
  if(match)[d.type,d.caption]=match;return d
 };
 v4PlayDemo=(d,b)=>{
  if(!['pedals','pipes','lfo','spectra','sequence'].includes(d.type))return playDemo(d,b);
  pausePractice();const c=audio(),t=c.currentTime+.05;
  if(d.type==='pedals'){for(let i=0;i<16;i+=b?1:2)drum(0,.05+i*d.beat/2,.6);return}
  if(d.type==='pipes'){[67,69,71,74,76,74,71,69].forEach((p,i)=>tone(p,.05+i*d.beat,d.beat*.8,b&&i%2?'triangle':'sine'));return}
  if(d.type==='sequence'){
   const f=c.createBiquadFilter();f.connect(bus);
   for(let i=0;i<16;i++){
    const x=.05+i*d.beat/2;
    f.frequency.setTargetAtTime(b?400+i*160:1600,c.currentTime+x,.018);
    tone([48,55,60,63][i%4],x,d.beat*(b&&i%2?.14:.38),'sawtooth',b&&i%4?.16:.42,f)
   }
   return
  }
  function osc(hz,dest){
   const o=track(c.createOscillator());o.frequency.value=hz;o.connect(dest);o.start(t);o.stop(t+2);return o
  }
  const amp=c.createGain();amp.connect(bus);amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(.08,t+.025);amp.gain.setValueAtTime(.08,t+1.92);amp.gain.linearRampToValueAtTime(0,t+2);
  const amount=c.createGain(),f=110+d.l*22;
  if(d.type==='spectra'&&b){
   for(const [i,coeff] of [[0,[0,1]],[1,[0,1,.5,.33,.25,.2]]]){
    const g=c.createGain();g.gain.setValueAtTime(1-i,t);g.gain.linearRampToValueAtTime(i,t+2);g.connect(amp);
    osc(f,g).setPeriodicWave(c.createPeriodicWave(new Float32Array(coeff.length),Float32Array.from(coeff)))
   }
  }else if(d.type==='spectra'){
   amount.gain.setValueAtTime(0,t);amount.gain.linearRampToValueAtTime(f*3,t+2);amount.connect(osc(f,amp).frequency);osc(f*2,amount)
  }else{
   const g=c.createGain();g.gain.value=.55;g.connect(amp);osc(f,g);
   if(b){amount.gain.value=.45;amount.connect(g.gain);osc(3+d.l,amount)}
  }
 };
 const oldView=setView;
 setView=v=>{pausePractice();document.body.classList.remove('catalog');oldView(v)};
 window.studyAsset=async asset=>{
  jump(100);jumpToLab('reference');
  const rate=asset.sr,len=Math.min(asset.channels[0].length,rate*30);
  await window.loadMasterReference(wavBlob({length:len,sampleRate:rate,numberOfChannels:Math.min(2,asset.channels.length),getChannelData:i=>asset.channels[i]}),asset.name||'Referencia');
  if(view==='labs'&&activeLab==='reference')status('Copia de estudio WAV 16 bits · primeros '+(len/rate).toFixed(1)+' s. Original intacto.')
 };
 function listeningTest(){
  const types=['Timbre','Afinación','Ecualización','Compresión','Saturación','Reverb','Delay','Estéreo','Articulación','Microtiming','Swing','Modulación','Dinámica','Dos renders'];
  body('<h2>Escucha a ciegas</h2><p>Usa auriculares a nivel cómodo. Reproduce cada ejemplo completo. Se ajusta la energía RMS común con margen de pico, sin igualar LUFS.</p><div class="row"><select aria-label="Dimensión" id="blindType"></select><select aria-label="Dificultad" id="difficulty10"></select><select aria-label="Evaluación" id="blindMode"></select></div><div class="row"><button id="blindA">▶ A</button><button id="blindB">▶ B</button><button id="blindX">▶ X</button><button id="blindNew">Nuevo ensayo</button></div><div class="row"><button id="blindGuessA"></button><button id="blindGuessB"></button></div><div id="blindResult" class="tip" role="status"></div>');
  pick('blindType',types);pick('difficulty10',['Claro','Medio','Sutil']);pick('blindMode',['ABX','Preferencia','¿Iguales o distintos?']);
  const result=$('blindResult'),heard=new Set();
  let x,chosen,mode,done,pair,epoch=0;
  const fresh=()=>{
   stopAudio();epoch++;done=false;pair=null;heard.clear();mode=+$('blindMode').value;
   x=Math.random()<.5?0:1;chosen=Math.random()<.5?0:1;
   $('blindX').hidden=mode!==0;
   $('blindGuessA').textContent=['X = A','Prefiero A','Iguales'][mode];$('blindGuessB').textContent=['X = B','Prefiero B','Distintos'][mode];
   result.textContent=$('blindType').value==='13'?'Usa los audios A y B importados en Referencia. Se comparan hasta 3 s desde el inicio.':'Escucha los ejemplos completos.'
  };
  for(const id of ['blindType','difficulty10','blindMode'])$(id).onchange=fresh;act('blindNew',fresh);fresh();
  async function prepare(){
   const type=types[+$('blindType').value],amount=[1,.58,.26][+$('difficulty10').value];
   if(type==='Dos renders'&&(!refBuffer||!replicaBuffer))throw Error('Importa A y B en el laboratorio de referencia.');
   const duration=type==='Dos renders'?Math.min(3,refBuffer.duration,replicaBuffer.duration):2.2;
   const buffers=[];
   for(const b of [0,1]){
    const c=new OfflineAudioContext(2,Math.ceil(duration*44100),44100);
    if(type==='Dos renders'){
     const src=c.createBufferSource();src.buffer=b?replicaBuffer:refBuffer;src.connect(c.destination);src.start()
    }else{
     const feed=c.createGain(),mix=c.createGain();mix.connect(c.destination);
     if(type==='Compresión'){
      const comp=c.createDynamicsCompressor();comp.threshold.value=-29;comp.knee.value=2;comp.ratio.value=b?1+11*amount:1;comp.attack.value=.002;feed.connect(comp).connect(mix)
     }else if(b&&type==='Ecualización'){
      const eq=c.createBiquadFilter();eq.type='lowshelf';eq.frequency.value=430;eq.gain.value=12*amount;feed.connect(eq).connect(mix)
     }else if(b&&type==='Saturación'){
      const sat=c.createWaveShaper();sat.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*amount*22));feed.connect(sat).connect(mix)
     }else feed.connect(mix);
     if(b&&(type==='Delay'||type==='Reverb')){
      const fx=type==='Delay'?c.createDelay():c.createConvolver(),wet=c.createGain();
      if(type==='Delay')fx.delayTime.value=.215;
      else{fx.buffer=c.createBuffer(1,20000,44100);const data=fx.buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.sin(i*i*1.31)*Math.exp(-i/4500)}
      wet.gain.value=amount*.55;feed.connect(fx).connect(wet).connect(mix)
     }
     if(b&&type==='Modulación'){const l=c.createOscillator(),g=c.createGain();l.frequency.value=6;g.gain.value=.75*amount;l.connect(g).connect(feed.gain);l.start()}
     [48,60,55,64,48,60,55,64].forEach((n,j)=>{
      const t=.04+j*.22+(b&&j%2&&['Microtiming','Swing'].includes(type)?(type==='Swing'?.075:-.035)*amount:0);
      const pan=c.createStereoPanner();pan.pan.value=b&&type==='Estéreo'?(j%2?1:-1)*amount:0;pan.connect(feed);
      const vel=(j%2?.23:.82)*(b&&type==='Dinámica'&&j%2?1+amount*2:1);
      tone(n+(b&&type==='Afinación'?.45*amount:0),t,.17-(b&&type==='Articulación'?.11*amount:0),b&&type==='Timbre'?'triangle':'sawtooth',vel,pan,c)
     })
    }
    const buffer=await c.startRendering();let peak=0,sum=0;
    for(let i=0;i<2;i++)for(const v of buffer.getChannelData(i)){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
    const rms=Math.sqrt(sum/(2*buffer.length));if(!(rms>1e-6))throw Error('Una versión contiene silencio.');
    buffers.push({buffer,rms,peak})
   }
   const target=Math.min(.075,...buffers.map(o=>o.rms*.8/o.peak));
   const pair=buffers.map(o=>({buffer:o.buffer,gain:target/o.rms}));
   if(type==='Dos renders'&&mode!==1){
    let delta=0;
    for(let ch=0;ch<2;ch++){
     const a=pair[0].buffer.getChannelData(ch),b=pair[1].buffer.getChannelData(ch);
     for(let i=0;i<a.length;i++)delta+=(a[i]*pair[0].gain-b[i]*pair[1].gain)**2
    }
    if(delta<=2*pair[0].buffer.length*(target*1e-5)**2)throw Error('Los fragmentos coinciden al igualar el nivel. Prueba otro inicio o dos versiones con cambios audibles.')
   }
   return pair
  }
  for(const id of ['A','B','X'])act('blind'+id,async()=>{
   if(done)return;
   stopAudio();const c=audio(),ticket=++epoch,generation=audioEpoch;
   try{
    const items=await(pair??=prepare());
    if(generation!==audioEpoch||epoch!==ticket||!result.isConnected||view!=='labs'||activeLab!=='blind')return;
    const idx=id==='X'?x:mode===2?chosen^(id==='B'?x:0):id==='B'?1:0;
    const src=track(c.createBufferSource()),gain=c.createGain();src.buffer=items[idx].buffer;gain.gain.value=items[idx].gain;src.connect(gain).connect(bus);
    const end=c.currentTime+src.buffer.duration;
    src.onended=()=>{if(!nodes.delete(src)||generation!==audioEpoch||ticket!==epoch||c.currentTime+.02<end)return;heard.add(id);result.textContent='Escuchado · '+[...heard].join(' · ')};
    result.textContent='Reproduciendo '+id;src.start()
   }catch(e){if(epoch===ticket){pair=null;if(generation===audioEpoch)result.textContent=e.message}}
  });
  ['A','B'].forEach((letter,i)=>act('blindGuess'+letter,()=>{
   if(done)return;
   if(heard.size<(mode?2:3)){result.textContent=mode?'Escucha A y B primero.':'Escucha A, B y X primero.';return}
   done=true;epoch++;
   const name=types[+$('blindType').value];
   if(mode===1){(S.preferences??={})[name]=letter;save();result.textContent='Preferencia guardada · '+letter;return}
   const key=(mode?'Igualdad':'ABX')+' · '+name+' · '+$('difficulty10').selectedOptions[0].text;
   result.textContent=(i===x?'✓ Bien. ':'Revisa. ')+(mode?(x?'Distintos':'Iguales'):'X = '+(x?'B':'A'))+' · '+score(key,i===x)
  }))
 }
 blindLab=listeningTest;
 const oldLab=renderLabs;
 renderLabs=()=>{
  oldLab();
  const menu=$('labs').firstElementChild;
  const sel=document.createElement('select');sel.setAttribute('aria-label','Laboratorio');
  LABS.forEach(([k,title],i)=>sel.add(new Option((i+1)+' · '+title,k)));sel.value=activeLab;
  sel.onchange=()=>openLab(sel.value);menu.replaceChildren(sel);
  if(activeLab==='reference'){
   mount($('labBody'),panel+'<h3>De la hipótesis al sonido</h3><p>Escucha el ataque y después el cuerpo. ¿Cambia la altura o solo el brillo?</p><button id="rebuild10">Reconstruir en cuatro pistas</button></section>');
   for(const [name,get] of [['A',()=>refBuffer],['B',()=>replicaBuffer]]){
    const b=document.createElement('button');b.textContent='Sound Lab · '+name;
    b.onclick=()=>{try{if(!tools())throw Error('Abre Vigilio desde HTTPS o localhost.');pausePractice();tools().masteryAnalyze(get(),'Academy · '+name)}catch(e){status(e.message)}};
    $('labBody').lastElementChild.append(b)
   }
   act('rebuild10',()=>jumpToLab('studio'))
  }
  if(['piano','cross','guitar','wind','pan','studio','drums'].includes(activeLab)&&tools()?.masteryInstruments){
   mount($('labBody'),panel+'<h3>Tocar en el DAW</h3><select aria-label="Instrumento del proyecto" id="native10"></select><div id="nativeKeys" class="pads"></div><p class="note">Usa la mezcla actual y respeta Mute y Solo. Crea la pista en el DAW si falta.</p></section>');
   const select=$('native10');
   for(const tr of tools().masteryInstruments())select.add(new Option(tr.name,tr.id));
   for(const p of (activeLab==='drums'?[36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51]:[60,62,64,65,67,69,71,72])){
    const b=document.createElement('button');b.textContent=N(p);$('nativeKeys').append(b);
    b.onclick=()=>{try{tools().masteryNote(select.value,p)}catch(e){status(e.message)}}
   }
  }
  if(activeLab==='transcribe'||activeLab==='studio'){
   mount($('labBody'),panel+'<h3>Continuar en Vigilio</h3><label>Pista <select id="sendTrack"></select></label><button id="sendMidi">+ Copiar al arreglo</button><p>Inserta una pista nueva desde el compás 1 con el sonido del DAW, al tempo del proyecto. Puedes deshacer.</p></section>');
   const roll=activeLab==='studio'?studio:single;
   pick('sendTrack',roll.tracks.map(t=>t.name));
   act('sendMidi',()=>{
    const tr=roll.tracks[+$('sendTrack').value];
    try{
     if(!tools())throw Error('Abre el tutorial desde Vigilio por HTTPS o localhost. También puedes exportar MIDI.');
     const data=tr.notes.map(({n,t,d})=>({p:n,s:t,d,v:96}));
     if(!data.length||!data.every(n=>Number.isInteger(n.p)&&n.p>=24&&n.p<=96&&n.s>=0&&n.d>0&&n.s+n.d<=roll.bars*16))throw Error('Comprueba duración y notas MIDI 24–96.');
     tools().insert('10 · '+tr.name,data,roll.bars,0,tr.wave==='drum'?'drum':'serum');status('✓ Copia insertada')
    }catch(e){status(e.message)}
   })
  }
 };
 const lessonMeaning=`Escuchar activamente es elegir qué vas a seguir dentro de una mezcla y volver a buscarlo con el oído.
El pulso interno es el latido que sigues imaginando cuando deja de sonar el metrónomo.
La altura es lo que te permite decir si una nota es grave o aguda aunque cambie de volumen.
Igualar es reproducir la misma altura que una referencia corrigiendo si quedas por encima o por debajo.
Una octava separa dos notas del mismo nombre cuyas frecuencias están en relación de dos a uno.
Un semitono une teclas vecinas, incluidas las negras. Dos semitonos forman un tono.
Un intervalo es la distancia de altura entre dos notas, suenen juntas o una después de otra.
El oído relativo identifica notas por su relación con un sonido conocido.
La memoria inmediata mantiene unos instantes una frase en tu mente para poder repetirla.
El contorno es la silueta de una melodía al subir, bajar o repetir una altura.
La tónica es la nota que se siente como lugar de descanso dentro de una tonalidad.
La escala mayor alterna tonos y semitonos. Entre los grados 3 y 4 y entre 7 y 8 hay un semitono.
La menor natural tiene tercera, sexta y séptima un semitono más bajas que la mayor de la misma tónica.
Un grado es la posición de una nota dentro de la escala contando desde la tónica.
Una escala pentatónica tiene cinco notas distintas por octava. Do, Re, Mi, Sol y La forman una pentatónica mayor.
BPM indica cuántos pulsos caben en un minuto. A 60 BPM cada pulso dura un segundo.
El compás agrupa pulsos en un patrón de acentos. En 4/4 caben cuatro negras.
Subdividir es repartir un pulso en partes iguales mientras el latido sigue al mismo ritmo.
Un silencio ocupa tiempo musical. El pulso continúa mientras esperas para volver a tocar.
Un acento da relieve a una nota dentro del patrón, por ejemplo al tocarla con más intensidad.
Sacar un ritmo de oído es reconocer dónde entran los sonidos y qué huecos quedan entre ellos.
Escuchar el bajo primero permite localizar la base grave sobre la que se apoyan las demás notas.
Una tríada reúne fundamental, tercera y quinta. La tercera ayuda a reconocer si es mayor o menor.
Un cambio de acorde mueve el fondo armónico aunque la melodía pueda mantener una nota.
El timbre permite reconocer dos instrumentos que tocan la misma nota con una intensidad parecida.
El ataque es cómo nace el sonido. La duración abarca el tiempo que lo oyes hasta que se extingue.
La dinámica es la variación de intensidad entre notas o a lo largo de una frase.
La articulación describe cómo empiezas, enlazas y terminas las notas.
Una posición cómoda facilita repetir el movimiento con control sin sostener tensión innecesaria.
Coordinar vista, oído y mano es anticipar una posición, tocarla y comprobar el resultado por el sonido.
En una cuerda, la longitud vibrante, la tensión y la masa por unidad de longitud influyen en la nota.
En un viento vibra una columna de aire. Su longitud efectiva y la manera de excitarla condicionan el sonido.
La percusión produce sonido mediante impactos u otros gestos como sacudir o frotar. El lugar del golpe cambia su color.
El teclado organiza alturas en un dibujo que se repite por octavas. Las teclas negras forman grupos de dos y tres.
La voz convierte la vibración de los pliegues vocales y la forma del tracto vocal en sonido musical.
Afinar es acercar la altura a una referencia. Escucha primero si necesitas subir o bajar.
Una digitación es la elección y el orden de los dedos para ejecutar un pasaje.
Leer por grados expresa una melodía con posiciones relativas a la tónica y permite cambiar de tonalidad.
La partitura representa alturas y duraciones. La tablatura de cuerda indica principalmente en qué cuerda y traste tocar.
La práctica lenta deja tiempo para anticipar cada gesto y escuchar el enlace antes de acelerar.
Un microbucle repite únicamente la dificultad y un poco de contexto a ambos lados.
Una pregunta musical deja algo abierto. La respuesta retoma parte de esa idea y le da un final.
Acompañar es sostener el pulso o la armonía mientras dejas espacio a quien lleva la melodía.
Cantar primero comprueba si puedes imaginar la frase antes de buscarla con los dedos.
Reproducir una melodía de oído implica recordar su ritmo y reconstruir las distancias entre notas.
Un patrón de batería se reconoce por la relación entre golpes graves, caja y subdivisiones.
Tocar en conjunto significa compartir pulso, entradas y finales mientras escuchas a los demás.
Un registro de práctica documenta qué probaste, qué salió y qué conviene repetir.
Un autoexamen comprueba lo que puedes hacer sin las ayudas que utilizaste al aprender.
Un proyecto básico reúne escucha, pulso y ejecución en una frase que puedes volver a tocar.
Transcribir por frases divide una grabación en ideas que puedes cantar, escribir y comprobar.
Un intervalo descendente mide cuánto bajas desde la primera nota hasta la segunda.
La tríada disminuida apila dos terceras menores y la aumentada dos terceras mayores.
Una inversión coloca en el bajo una nota del acorde distinta de su fundamental.
Un acorde de séptima añade a la tríada una séptima medida desde la fundamental.
Una progresión funcional encadena acordes por sus papeles de reposo, preparación y tensión.
Una cadencia es un gesto armónico o melódico que marca un final o una pausa.
Voicing es cómo distribuyes las notas de un acorde entre registros y voces.
Un arpegio presenta las notas de un acorde una tras otra.
Una nota de paso enlaza dos notas de referencia avanzando por grados vecinos.
Un bajo melódico apoya los acordes y además dibuja una línea que puedes cantar.
Swing modifica la relación temporal entre subdivisiones alternas. Prueba alargar la primera y acortar la segunda.
Shuffle suele repartir cada pulso como un grupo de tres con ataques en la primera y tercera partes.
Una síncopa desplaza el énfasis hacia un lugar débil y puede prolongarse sobre el pulso fuerte.
El contratiempo coloca un sonido en la parte débil y deja un hueco en la fuerte.
Microtiming es la pequeña distancia entre un ataque y el punto de referencia de la rejilla.
Las notas fantasma son golpes discretos que completan el movimiento entre acentos principales.
La escucha polifónica permite seguir una línea mientras otras suenan al mismo tiempo.
Una contramelodía es una segunda línea con sentido propio que acompaña a la principal.
Armonizar una voz es añadir otra línea que forme intervalos intencionados con ella.
En unísono varias fuentes tocan la misma altura al mismo tiempo. Sus timbres pueden seguir siendo distintos.
Vibrato es una oscilación de altura alrededor de una nota sostenida.
Legato enlaza las notas y staccato deja una separación perceptible entre ellas.
Portamento conecta alturas deslizando el sonido. Un bend modifica la afinación durante una nota.
Frasear es agrupar sonidos con dirección, acentos y respiraciones como al decir una oración.
Transponer mueve todas las notas la misma distancia y conserva la forma de la melodía.
El registro es una región de alturas en la que el instrumento puede cambiar de color y respuesta.
Dos digitaciones pueden producir la misma nota y facilitar de forma distinta el movimiento siguiente.
La economía de movimiento busca el gesto más pequeño que aún permite controlar el sonido.
La independencia permite que cada mano mantenga una tarea diferente dentro del mismo pulso.
La respiración de frase organiza dónde tomar aire y dónde dejar que continúe la idea.
Afinar en contexto es ajustar una altura escuchando cómo se relaciona con las demás voces.
Un metrónomo reducido deja algunos pulsos sin clic para que mantengas la referencia por tu cuenta.
Improvisar con límites es inventar en el momento usando un conjunto pequeño de opciones.
Las notas guía revelan el carácter del acorde. En muchos acordes de séptima destacan tercera y séptima.
El estilo de acompañamiento decide dónde apoyar, qué registro ocupar y dónde dejar respirar la melodía.
La técnica de púa organiza dirección y profundidad de contacto con la cuerda.
Un arpegio de mano derecha reparte los ataques de varias cuerdas entre los dedos.
Rasguear recorre varias cuerdas y apagar controla cuándo dejan de vibrar.
El registro en un viento cambia al combinar la digitación con otra manera de dirigir el aire.
En la zampoña cada tubo ofrece una referencia de altura. La precisión depende de localizarlo y comenzar la nota a tiempo.
Los rudimentos son combinaciones básicas de golpes que puedes trasladar a ritmos mayores.
Un fill es una variación corta que enlaza una parte del ritmo con la siguiente.
Leer ritmo significa convertir figuras y silencios en duraciones sobre un pulso común.
La práctica intercalada alterna tareas para entrenar la capacidad de retomar cada una.
La práctica inversa construye el pasaje desde el final añadiendo fragmentos anteriores en su orden normal.
El ensayo mental anticipa sonido y gesto sin necesidad de ejecutar la frase completa.
Diagnosticar un error es aislar si falla el ritmo, la altura, el movimiento o el recuerdo.
Una referencia ralentizada permite separar ataques rápidos. Comprueba la altura si cambia la velocidad de reproducción.
El proyecto intermedio conecta transcripción y variación para demostrar que puedes usar lo escuchado en otra frase.
La ingeniería inversa musical descompone lo que escuchas en decisiones que puedes probar por separado.
Un mapa de energía representa dónde sientes impulso o descanso a lo largo de la música.
Un acorde denso concentra muchas notas o registros cercanos. Separar el bajo facilita reconocer el resto.
La reducción armónica elimina adornos para encontrar qué acordes sostienen el pasaje.
Novena y oncena equivalen a una segunda y una cuarta situadas una octava más arriba.
La trecena añade una sexta sobre la octava. Una alteración modifica un grado respecto a la forma de referencia.
Un modo organiza intervalos alrededor de una nota central. Localiza el grado que distingue su color.
El intercambio modal toma un acorde de otro modo con la misma tónica.
Una dominante secundaria crea una llegada momentánea a un acorde distinto de la tónica principal.
Modular tonalmente es establecer un nuevo centro de reposo durante la música.
El cromatismo introduce pasos de semitono que pueden salir de la escala de partida.
La conducción de voces sigue el camino de cada nota al enlazar acordes.
El contrapunto combina melodías independientes que también tienen sentido juntas.
En tres contra dos, tres pulsos iguales ocupan exactamente el tiempo de otros dos.
La polimetría combina agrupaciones métricas distintas que pueden coincidir de nuevo tras varios compases.
Una métrica aditiva agrupa unidades breves en bloques desiguales, por ejemplo 2 + 2 + 3.
Desplazar un motivo cambia dónde cae respecto a los acentos del compás.
El groove por capas nace de cómo se apoyan o se anticipan los ataques de varias partes.
Transcribir un solo rápido exige localizar notas de llegada y reconstruir los enlaces en fragmentos.
Una ráfaga es un tramo corto tocado a la velocidad buscada con descanso entre intentos.
Cruzar cuerdas requiere preparar la cuerda nueva mientras controlas cuándo se apaga la anterior.
El legato de guitarra conecta alturas con ligados ascendentes o descendentes sin volver a pulsar cada nota con la púa.
Sweep recorre cuerdas sucesivas en una dirección. Economy combina direcciones para aprovechar el recorrido al cambiar de cuerda.
Tapping produce notas golpeando la cuerda contra un traste con un dedo.
El fingerstyle polifónico reparte bajo y melodía entre los dedos para mantener líneas independientes.
En cuerdas, el trémolo repite ataques rápidos para crear sensación de continuidad.
La embocadura es la forma en que labios y boca interactúan con el instrumento para iniciar y sostener el sonido.
Los ornamentos andinos son gestos breves que dan expresión a una melodía según el instrumento y la tradición.
En ciertas tradiciones de siku, ira y arka se reparten notas y alternan entradas para formar una melodía conjunta.
Un salto en zampoña requiere trasladar el soplo entre tubos no vecinos sin hacer sonar los intermedios.
El doble pedal permite repartir ataques del bombo entre ambos pies.
La independencia de cuatro extremidades coordina varias figuras sin perder el pulso común.
Orquestar un rudimento cambia dónde suena cada golpe conservando la secuencia de manos.
La dinámica de conjunto es cómo se relacionan los niveles de los intérpretes y cómo cambian juntos.
La microtonalidad utiliza alturas que pueden caer entre las teclas de la afinación habitual de doce divisiones iguales.
El timbre instrumental reúne el ataque, las resonancias y la evolución que identifican una fuente.
Un oscilador genera una onda repetida. Su frecuencia influye en la altura y su forma en el color.
Un filtro cambia el peso de ciertas frecuencias. Bajar el corte de un paso bajo atenúa más agudos.
Una envolvente describe cómo cambia un parámetro desde que tocas hasta después de soltar la nota.
Modular un sonido es mover un parámetro mediante otra señal. Un LFO puede abrir y cerrar un filtro periódicamente.
Saturar deforma la señal de manera gradual y puede añadir armónicos audibles.
Comprimir reduce diferencias de nivel según el detector y el tiempo de respuesta.
La reverb crea una sensación de ambiente y el delay devuelve copias separadas en el tiempo.
Estéreo aprovecha diferencias entre dos canales. La escucha mono permite comprobar qué queda al combinarlos.
Automatizar es guardar cambios de un control para que se repitan al reproducir la música.
Una transición enlaza dos ideas guiando la atención hacia la siguiente entrada.
Nivelar una comparación acerca el volumen percibido de ambas opciones antes de decidir.
En ABX conoces A y B y debes identificar cuál de las dos corresponde a la muestra oculta X.
Revisar la técnica relaciona un fallo audible con el gesto concreto que lo precede.
El proyecto avanzado separa lo que deduces de una referencia de lo que consigues reproducir y comprobar.
Audiación es escuchar mentalmente música que no está sonando en ese momento.
La memoria estructural guarda el mapa de secciones que permite retomar desde varios lugares.
La memoria a largo plazo se pone a prueba al recuperar una idea después de un intervalo sin practicarla.
Reconstruir en silencio consiste en imaginar la secuencia completa antes de contrastarla con una fuente.
Escuchar simultáneamente es conservar la atención sobre varias relaciones, como pulso, bajo y melodía.
La anticipación tonal consiste en imaginar una posible llegada según lo que acabas de escuchar.
Un patrón de lenguaje es un giro recurrente que reconoces en frases diferentes.
Transcribir en tiempo real es registrar lo esencial al ritmo al que transcurre la música.
Reconstruir de memoria permite distinguir qué detalles conservaste y cuáles completaste por intuición.
Sin conocer la tónica aún puedes usar una nota de referencia y medir distancias desde ella.
El análisis modal busca el centro real y los grados característicos en el contexto de la frase.
La armonía no funcional puede enlazar acordes por color o notas comunes sin una secuencia de dominante y tónica.
El registro de un voicing cambia la claridad de sus intervalos aunque mantengas las mismas notas de acorde.
Rearmonizar sustituye el fondo armónico conservando una melodía de referencia.
La improvisación motívica desarrolla una idea breve mientras tocas mediante cambios reconocibles.
Improvisar sobre cambios es elegir notas que se relacionen con cada acorde al llegar.
La improvisación rítmica inventa duraciones, acentos y pausas incluso sobre una sola nota.
El contrafraseo responde con una distribución distinta de entradas y silencios.
Interpretar con expresión es orientar la atención usando intensidad, duración, timbre y tiempo.
Rubato aporta flexibilidad temporal al fraseo mediante pequeñas aceleraciones y esperas.
Diagnosticar una interpretación es localizar qué diferencia audible separa la intención del resultado.
Transferir una idea a otro instrumento requiere adaptar los gestos y conservar el sentido musical.
Explorar un instrumento nuevo empieza por averiguar qué gesto produce sonido y cómo varía la altura.
Diseñar una digitación es planificar una ruta para toda la frase teniendo en cuenta el movimiento siguiente.
La autonomía técnica consiste en detectar una dificultad, proponer un ejercicio y comprobar si ayuda.
Transferir un ritmo conserva sus proporciones y acentos al cambiar la fuente que lo interpreta.
Estudiar a un intérprete es relacionar un gesto audible con una decisión que puedas probar.
Los lenguajes andinos abarcan diversas tradiciones. Escucha el fraseo y la interacción de una interpretación concreta.
La música afroperuana reúne distintas prácticas. Atiende a cómo se contestan voz, percusión y acompañamiento en el ejemplo.
En el flamenco el compás organiza ciclos de acentos que varían según el palo. Identifica primero el ciclo del ejemplo.
Jazz y blues comparten recursos como la conversación entre frases. Escucha cómo cambia la articulación de una misma nota.
En un riff de rock o metal, la coordinación de ataques y apagados ayuda a definir el patrón.
La música electrónica permite componer con la evolución de un timbre además de las notas.
Orquestar reparte funciones musicales entre instrumentos y registros con distintos colores.
En música para imagen una entrada o un silencio puede cambiar cómo interpretas una escena.
Una fusión cultural relaciona recursos de tradiciones distintas. Identifica de dónde procede cada gesto y qué función cumple.
Diseñar timbre de oído es convertir palabras como brillante o corto en pruebas sobre filtro y envolvente.
Una capa discreta puede notarse mejor por lo que desaparece al quitarla que al escuchar el conjunto.
Alinear en el tiempo es decidir qué ataques deben coincidir y cuáles necesitan conservar su desfase expresivo.
Reducir sesgos implica comparar en condiciones parecidas ocultando pistas que puedan condicionar tu elección.
Clasificar un error de transcripción por altura, duración o ubicación permite corregir la causa.
Interpretar bajo presión requiere puntos de recuperación para seguir con el pulso después de un fallo.
Una rutina personal distribuye práctica, recuperación y comprobación según tus objetivos.
La velocidad de aprendizaje se observa en cuánto tardas en recuperar una habilidad y aplicarla en otra situación.
Una biblioteca mental guarda ideas que puedes reconocer, cantar y transformar sin abrir una sesión.
Transformar una referencia conserva un principio musical y cambia las decisiones que lo hacen sonar.
Evaluar el oído exige identificar ejemplos nuevos en condiciones comparables y registrar los aciertos.
Una revisión física de la ejecución observa coordinación y comodidad al repetir el gesto.
Un proyecto con instrumento nuevo pone a prueba qué conocimientos musicales puedes trasladar a una técnica distinta.
El examen final reúne escucha, reconstrucción, interpretación y creación para mostrar lo que puedes decidir por tu cuenta.`.split('\n');
 const instrumentMeaning=`Afinar fija la referencia de cada cuerda antes de buscar notas.|La púa inicia la vibración y su ángulo cambia el ataque.|Muting apaga las cuerdas que deben callar.|El diapasón es el mapa de notas entre cuerdas y trastes.|Un bend eleva la nota al tensar la cuerda lateralmente.|El vibrato hace oscilar una nota sostenida.|Los ligados conectan notas sin repetir todos los ataques de púa.|Arpegiar separa las notas del acorde y el barrido enlaza cuerdas.|Tapping usa un dedo para hacer sonar la cuerda contra un traste.|Un riff es una figura recurrente y un solo ocupa el primer plano.
La pulsación es el gesto que libera la cuerda para iniciar la nota.|La lectura indica qué tocar y el diapasón ofrece varias posiciones posibles.|Un arpegio reparte el acorde en ataques sucesivos.|La cejilla pisa varias cuerdas con un dedo.|Un rasgueo recorre varias cuerdas en un gesto rítmico.|El bajo sostiene la armonía mientras la melodía dibuja otra línea.|El trémolo sostiene la impresión de una nota mediante ataques repetidos.|Un ligado conecta alturas y un adorno añade un giro breve.|En el contrapunto varias líneas conservan movimiento propio.|Interpretar es dar dirección a la frase mediante acentos y duraciones.
La afinación de las cuerdas al aire es la referencia de los acordes.|Un acorde abierto incluye cuerdas que vibran sin pisar.|Strumming es el patrón de rasgueos ascendentes y descendentes.|Fingerpicking reparte cuerdas y ritmos entre los dedos.|Un capo acorta las cuerdas y eleva la altura de las posiciones habituales.|Una cejilla móvil permite trasladar formas entre trastes.|Cambiar la afinación modifica los intervalos entre cuerdas vecinas.|Los apagados cortan la resonancia y pueden aportar un golpe percusivo.|El arreglo solista reúne bajo, armonía y melodía en un instrumento.|La captura cambia el equilibrio que se oye entre ataque y resonancia.
En la quena el aire dirigido hacia el borde inicia la vibración.|La digitación es la combinación de agujeros que cubres para obtener una nota.|La respiración organiza la longitud y las pausas de la frase.|La afinación compara el centro de la nota con una referencia.|La articulación da a cada ataque una forma reconocible.|Un registro agrupa alturas con una respuesta de aire parecida.|Un salto enlaza notas no contiguas sin recorrer las del medio.|El vibrato ondula la nota y los adornos añaden giros breves.|El lenguaje de una tradición se reconoce en sus acentos y adornos concretos.|Interpretar de forma autónoma es decidir dónde respirar y cómo cerrar cada frase.
El modelo de flauta determina cómo se produce el sonido y qué digitación corresponde.|El aire dirigido hacia el borde hace vibrar la columna interior.|La digitación combina agujeros o llaves según el modelo de flauta.|Afinar exige comparar la altura real de cada nota con otra estable.|Las tomas de aire dividen la melodía en frases sostenibles.|La lengua ayuda a separar o enlazar los ataques de aire.|Cambiar de registro lleva la melodía a otra zona de alturas.|Un trino alterna rápidamente una nota con otra vecina.|Frasear organiza acentos, duración y respiraciones en una idea.|El repertorio reúne piezas en las que aplicas las técnicas aprendidas.
Cada tubo actúa como un resonador con una altura propia.|El ataque es el instante en que el soplo inicia la vibración del tubo.|Desplazarse es trasladar el soplo de un tubo a otro a tiempo.|La afinación compara la altura del tubo con una referencia.|Las pausas para respirar forman parte del diseño de la frase.|El ritmo depende de la distancia temporal entre los ataques de aire.|En el diálogo ira–arka dos partes se reparten las notas de una línea.|Saltar tubos requiere llegar al destino sin ataques intermedios.|La tradición de la pieza orienta los acentos y el diálogo entre partes.|Adaptar una frase es ajustar el recorrido a los tubos disponibles.
El rebote es el regreso de la baqueta después del golpe.|Subdividir reparte un pulso en varios ataques iguales.|El groove nace del encaje de bombo, caja y subdivisiones.|Un rudimento es una secuencia básica de golpes y manos.|Las notas fantasma rellenan el patrón a menor intensidad.|Un fill anuncia un cambio y orquestarlo reparte sus golpes por el kit.|La independencia permite que una extremidad cambie mientras otra mantiene el patrón.|El doble pedal reparte golpes de bombo entre los dos pies.|La métrica agrupa pulsos y el polirritmo superpone divisiones diferentes.|Interpretar la batería es acompañar las frases y los contrastes del conjunto.
Los grupos de teclas negras ayudan a localizar cada octava.|La independencia permite tocar dos funciones distintas con las manos.|Una escala ordena las notas de una tonalidad o modo.|Un acorde combina varias alturas en una función armónica.|En el arpegio oyes las notas del acorde una tras otra.|La articulación cambia cuánto se conectan las notas sucesivas.|El pedal de sustain prolonga notas después de soltar las teclas.|Un voicing distribuye un acorde entre manos y registros.|Improvisar es decidir la frase mientras sigue el pulso.|Una interpretación organiza balance, articulación y dirección entre las manos.
La afinación al aire determina el mapa de alturas del mástil.|El ataque es la primera parte del sonido que define el golpe.|Apagar las cuerdas libres evita que sus resonancias oculten la nota elegida.|Pocket describe cómo encajan tus ataques con la batería.|El bajo puede cambiar cómo se entiende el acorde que suena encima.|Walking conecta los acordes con una línea grave de pulso continuo.|Slap golpea la cuerda y pop la separa para que vuelva con un ataque marcado.|Articular es decidir cómo arranca y cuánto se sostiene cada nota.|Separar alturas puede aclarar los acordes en el registro grave.|Transcribir el bajo recupera tanto las notas como sus silencios.
En el cajón la zona de contacto cambia el color del golpe.|El pulso es la referencia regular sobre la que colocas los golpes.|Grave y agudo son colores contrastantes para organizar el ritmo.|Alternar manos distribuye el esfuerzo y permite acentuar patrones distintos.|El festejo es una expresión musical y de danza afroperuana. Sigue la relación entre sus acentos.|El landó es un género afroperuano. Identifica el ciclo rítmico de la versión que estudias.|Transferir un patrón conserva su función aunque cambie la superficie que golpeas.|Un polirritmo superpone distintas divisiones de una duración común.|La dinámica reparte la intensidad entre acentos y apoyos.|Tocar en conjunto requiere ajustar tus golpes al espacio de las demás partes.
En las cuerdas sin trastes la colocación del dedo determina la afinación.|El arco mantiene la cuerda vibrando durante el recorrido.|La mano que pisa cambia la longitud vibrante de la cuerda.|Cambiar de cuerda modifica el plano de contacto del arco.|Un ligado puede reunir varias notas en la misma dirección de arco.|Una posición define la región del diapasón que cubre la mano.|El vibrato mueve ligeramente la altura de una nota sostenida.|Las dobles cuerdas hacen sonar dos alturas a la vez.|Las articulaciones distinguen cómo empiezan y terminan los gestos del arco.|Interpretar coordina el recorrido del arco con el sentido de la frase.
En instrumentos transpositores la nota escrita puede diferir de la que suena.|El inicio de la vibración depende de la familia del instrumento.|El aire sostiene la frase entre dos respiraciones.|Las llaves o válvulas cambian el recorrido acústico según el instrumento.|Afinar es acercar la altura que suena a una referencia común.|La articulación separa o conecta ataques de aire.|El registro describe una zona de alturas y su forma de responder.|Frasear une ataques, pausas y dirección dinámica.|Improvisar desarrolla una idea durante el acompañamiento.|En conjunto, compara la altura que realmente suena y el inicio de las notas.
El registro cómodo es la zona donde puedes cantar la frase con facilidad.|La respiración organiza dónde comienza y termina cada línea cantada.|Afinar cantando es ajustar una altura respecto a la referencia que oyes.|Las resonancias de la voz cambian de color con la forma de las vocales.|La dicción permite reconocer las palabras dentro del ritmo.|Articular es elegir cómo enlazas sílabas y separas ataques.|La dinámica vocal reparte la intensidad a lo largo de una frase.|Una armonía vocal añade una línea que forma intervalos con la principal.|Improvisar con la voz permite probar alturas y ritmos en el momento.|Interpretar una canción relaciona el texto con acentos y silencios.
Un orden agrupa cuerdas que se tocan juntas. Su afinación depende del instrumento.|El ataque determina cómo entran en vibración las cuerdas del orden.|El mapa relaciona cada combinación de orden y traste con una altura.|Rasguear cruza varios órdenes para definir un acento rítmico.|Un acorde organiza varias alturas entre los órdenes disponibles.|La melodía debe distinguirse aunque una pulsación mueva dos cuerdas.|El trémolo repite ataques para sostener el sonido percibido.|Un apagado corta la resonancia en un momento elegido.|El lenguaje de cada tradición se oye en los patrones y acentos de sus intérpretes.|Arreglar para el instrumento reparte melodía, ritmo y soporte entre sus registros.
El teclado indica cuándo tocar y el motor genera el audio.|Una envolvente cambia un parámetro durante el ataque, el sostenimiento y la salida.|El filtro da más o menos presencia a determinadas frecuencias.|La afinación fija alturas y la polifonía limita las voces simultáneas.|Un LFO es una señal cíclica. Rate fija su velocidad, Shape la forma y Amount cuánto mueve el destino.|MIDI comunica notas y gestos de control al instrumento.|FM varía la frecuencia mediante una señal y una wavetable permite recorrer formas de onda.|Los efectos procesan el sonido generado. El orden cambia lo que recibe cada etapa.|Una secuencia organiza notas o valores de control a lo largo del tiempo.|Preparar un sonido para directo implica decidir qué gestos podrás manejar mientras tocas.`.split('\n').map(line=>line.split('|'));
 const concepts10=[
  [/lfo|modulación de sonido/i,'Rate · velocidad del ciclo|Shape · forma del movimiento|Amount · tamaño del recorrido|Destino · qué parámetro recibe el cambio'],
  [/afinación|afinar|igualar una nota|altura|entonación|bend|vibrato/i,'Referencia · altura que buscas|Desvío · cuánto te separas hacia arriba o abajo'],
  [/pulso|tempo|bpm|subdivisión|metrónomo|compás|métrica|polirrit|síncopa|ritmo|contratiempo|swing/i,'Pulso · latido de referencia|Subdivisión · partes de cada pulso|Acento · ataque que destaca'],
  [/escala|grado|mayor|menor|pentatónica|modo|tonalidad|tónica/i,'Tónica · nota de reposo|Grado · posición dentro de la escala|Semitono · paso entre dos teclas vecinas'],
  [/acorde|tríada|armon|voicing|séptima|inversión|cadencia/i,'Fundamental · nota que nombra el acorde|Bajo · nota más grave de las que suenan|Voces · líneas que se mueven al cambiar de acorde'],
  [/intervalo|octava|semitono|transposi/i,'Dirección · si la melodía sube o baja|Distancia · cuántos pasos separan las notas'],
  [/memoria|escucha|oído|transcrib|transcrip/i,'Ancla · primer sonido que puedes recordar|Contorno · cómo suben y bajan las notas|Ritmo · cuándo aparecen y cuánto duran'],
  [/batería|rudimento|doble pedal|percusión|ghost|fill/i,'Patrón · figura que se repite|Acento · qué golpe sobresale|Dinámica · relación entre golpes fuertes y suaves'],
  [/digitación|coordinación|independencia|púa|arpegio|cuerda|diapasón|traste/i,'Posición · dónde empieza cada dedo|Enlace · movimiento hacia la nota siguiente|Ataque · instante en que comienza el sonido'],
  [/aire|soplo|respira|quena|zampoña|flauta|embocadura|viento/i,'Inicio · cuándo empieza a sonar la nota|Columna de aire · lo que vibra dentro del tubo|Frase · tramo que quieres sostener antes de la pausa'],
  [/ataque|articulaci|legato|staccato|duración|envolvente|fraseo|silencio|apagado/i,'Ataque · cómo aparece la nota|Sostén · qué ocurre mientras dura|Salida · cómo enlaza con la siguiente'],
  [/filtro|oscilador|timbre|fm y wavetable|efecto|saturación|compresión|reverb/i,'Fuente · sonido que entra|Parámetro · ajuste que vas a variar|Resultado · diferencia que puedes oír al comparar']
 ];
 function keyIdeas10(title){
  const line=concepts10.find(([re])=>re.test(title))?.[1];
  if(!line)return '';
  return '<dl>'+line.split('|').map(x=>{
   const [name,role]=x.split(' · ');return '<dt>'+esc(name)+'</dt><dd>'+esc(role)+'</dd>';
  }).join('')+'</dl>';
 }
 const explainRoute=renderRoutes;
 renderRoutes=()=>{
  explainRoute();
  const heading=$('v4LessonPanel')?.querySelector('h2');
  if(!heading)return;
  const t=ACADEMIES[routeIndex].topics[v4Lesson],intro=instrumentMeaning[routeIndex][v4Lesson];
  heading.insertAdjacentHTML('afterend','<div class="concept10"><p>'+esc(intro)+'</p><details><summary>Qué vas a aprender · '+esc(v4Labels[v4Level])+'</summary>'+keyIdeas10(t[0])+'<p>'+esc(t[v4Level+1])+'</p><b>Escucha al repetir</b> '+esc(t[5])+'</details></div>');
 };
 function brief10(l){
  return '<div class="concept10"><p>'+esc(lessonMeaning[current])+'</p><b>Objetivo</b> '+esc(l.goal)+
   '<details><summary>Ejemplo y pasos para dominarlo</summary>'+keyIdeas10(current===139?'LFO':l.title)+'<p>'+esc(l.example)+'</p><ol><li>'+esc(l.method)+'</li><li>'+esc(l.task)+'</li><li>'+esc(l.passage)+'</li></ol><p>'+esc(l.error)+'</p><b>Recuerda</b> '+esc(l.memo)+'</details></div>';
 }
 const oldLesson=renderLesson;
 renderLesson=()=>{
  oldLesson();
  const l=LESSONS[current],n=current+1,video=chapters[n],id=checkpoint.indexOf(n);
  document.body.classList.remove('catalog');
  course.insertAdjacentHTML('afterbegin',panel.replace('<section','<section id="quick"')+
   '<div class="row between"><button id="back10" aria-label="Anterior">‹</button><b>'+n+' / 200 · '+esc(l.level)+'</b><button id="next10" aria-label="Siguiente">›</button></div>'+
   '<h2>'+esc(l.title)+'</h2>'+brief10(l)+'<div class="row"><button id="hear10">1 · Oír A</button><button id="hearB">2 · Oír B</button><button id="lab10" class="primary">3 · Practicar</button></div><p id="tip10" class="note">'+esc(l.method)+'</p>'+
   '<details><summary>Reto sin pistas</summary>'+esc(l.task)+'<p>Repite sin guía con otro ritmo o registro. '+esc(l.passage)+'</p></details>'+
   (id<0?'':'<button id="finish10">Proyecto · '+titles[id]+'</button>')+'</section>');
  const mode=document.createElement('select');mode.setAttribute('aria-label','Cómo aprender');
  ['Aprender','Escuchar a ciegas','Practicar','Desafío','Reconstruir'].forEach(x=>mode.add(new Option(x)));
  $('quick').querySelector('h2').after(mode);
  mode.onchange=()=>{
   if(mode.selectedIndex===1)return jumpToLab('ear');
   if(mode.selectedIndex===2)return $('goLab').click();
   if(mode.selectedIndex===4)return jumpToLab('reference');
   const test=mode.selectedIndex===3;
   course.classList.toggle('challenge',test);
   $('tip10').textContent=test?l.task:l.method;
  };
  course.classList.remove('challenge');
  $('back10').disabled=!current;$('next10').disabled=n===200;
  act('back10',()=>jump(current-1));act('next10',()=>jump(current+1));
  for(const [id,k] of [['hear10','demoA'],['hearB','demoB']])act(id,()=>{$(k).click();$('tip10').textContent=$('demoExplain').textContent});
  act('lab10',()=>$('goLab').click());if(id>=0)act('finish10',()=>setView('project'));
  if([1,7,45,66,83,101,114,129,130,136,137,138,139,140,142,148,151,172,187].includes(n))workbench(n);
  mount(course,panel+'<b>Para recordar</b><p>'+esc(l.memo)+'</p><p>'+esc(l.passage)+'</p></section>');
  if(video){
   const [title,v,start,time,end,lang]=video;
   mount(course,panel+'<details data-video id="clip10"><summary>YouTube · '+lang+' · '+time+'</summary><a rel="noopener noreferrer" target="_blank" href="https://www.youtube.com/watch?v='+v+'&t='+start+'">'+esc(title)+' ↗</a></details></section>');
   $('clip10').ontoggle=function(){
    this.querySelector('iframe')?.remove();
    if(this.open)mount(this,'<iframe title="'+esc(title)+'" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+v+'?start='+start+'&end='+end+'"></iframe>')
   }
  }
 };
 function profile(){
  const recent=history(),stats=Object.entries(S.scores);
  const failures=recent.filter((r,i)=>!r.ok&&!recent.slice(0,i).some(x=>x.key===r.key&&x.ok));
  const next=failures[0],due=recent.find(r=>Date.now()-r.at>86400000*3&&!recent.some(x=>x.key===r.key&&x.at>r.at));
  const recommended=next||due;
  $('project').insertAdjacentHTML('afterbegin',panel+'<h2>Hoy · una meta a la vez</h2><p>'+totals()+' / 600 prácticas instrumentales · '+Object.values(S.done).filter(Boolean).length+' / 200 clases marcadas</p>'+
   '<div class="row"><select id="minutes10" aria-label="Duración"></select><select id="path10" aria-label="Ruta"></select><button class="primary" id="start10">Empezar</button></div>'+
   '<p>'+(recommended?'Repasa '+esc(recommended.key)+' · clase '+(recommended.lesson+1):'Elige una ruta. Escucha, imita y comprueba sin mirar.')+'</p>'+
   '<details><summary>Resultados y errores recientes</summary>'+stats.map(([k,o])=>'<label>'+esc(k)+' · '+o.ok+'/'+o.n+'<progress value="'+o.ok+'" max="'+o.n+'"></progress></label>').join('')+
   recent.slice(0,12).map(x=>'<p>'+(x.ok?'✓':'↻')+' '+esc(x.key)+' · '+new Date(x.at).toLocaleDateString()+'</p>').join('')+
   '</details><details><summary>Proyectos y examen · autoevaluación</summary>'+titles.map((t,i)=>'<p><b>'+checkpoint[i]+' · </b>'+t+'</p>').join('')+
   '<ol><li>Escucha pulso, tonalidad y capas.</li><li>Transcribe ritmo, bajo, melodía y acordes.</li><li>Reconstruye timbre, movimiento y efectos.</li><li>Graba dos tomas y cambia de instrumento.</li><li>Transforma armonía y groove.</li><li>Entrega WAV, MIDI, .vdawpack, tomas, comparación y plan de mejora.</li></ol><div id="rubric"></div><b id="sum10"></b><p>Valora cada criterio con tus grabaciones. Las pruebas automáticas se muestran aparte.</p><button id="pack10">Descargar proyecto actual</button><p id="packStatus"></p></details></section>');
  if(location.protocol!=='file:'&&window.caches){
   $('project').firstElementChild.insertAdjacentHTML('beforeend','<details><summary>Narraciones sin conexión</summary><button id="cacheOne">Guardar esta clase</button> <button id="cacheAll">Guardar todas · ≈39 MiB</button> <button id="dropAudio">Borrar audios locales</button><p id="cached10" role="status"></p></details>');
   const key='vigilio-mastery-voices-161';
   const keep=async all=>{
    const msg=$('cached10'),buttons=msg.parentElement.querySelectorAll('button');
    buttons.forEach(b=>b.disabled=true);
    try{
     const list=all?[...__CIN_HD_PACK,...Object.values(__CIN_EX_PACK),__CIN_PR_PACK]:[__CIN_HD_PACK[current]];
     const cache=await caches.open(key);let count=0;
     for(const item of list){
      if(!msg.isConnected||view!=='project')return;
      if(!await cache.match(item.a)){
       const res=await fetch(item.a);if(res.status!==200||res.headers.get('content-type')?.includes('html'))throw Error();
       await cache.put(item.a,res)
      }
      msg.textContent=++count+' / '+list.length+' guardadas'
     }
    }catch{msg.textContent='Comprueba conexión y espacio. Puedes reanudar.'}
    finally{buttons.forEach(b=>b.disabled=false)}
   };
   act('cacheOne',()=>keep(false));act('cacheAll',()=>keep(true));
   act('dropAudio',async()=>{await caches.delete(key);$('cached10').textContent='Caché de narraciones eliminada'})
  }
  const mins=[5,10,15,20,30,45,60];pick('minutes10',mins.map(x=>x+' min'));
  const paths=[['Repaso',[(recommended?.lesson??current)+1,7,83,151]],['Bass Music',route],['Productor electrónico',[1,66,54,136,137,138,187]],['Neurofunk y DnB',[21,61,66,67,140,187]],['Dubstep y Colour Bass',[54,71,137,140,141,187]],['Músico andino',[90,91,127,128,129,130]],['Guitarrista',[31,7,74,121,125]],['Pianista',[7,11,54,111,161]],['Baterista',[21,66,83,131,132,133]],['Compositor',[11,51,54,61,161,200]],['Interpretación',[31,74,81,90,91,126,172]],['Transcripción',[45,51,54,61,101]],['Sorpresa',[1+Math.floor(Math.random()*200)]]];
  pick('path10',paths.map(x=>x[0]));
  act('start10',()=>{
   const [title,list]=paths[+$('path10').value],minutes=mins[+$('minutes10').value];
   const pending=list.filter(n=>!S.done[n-1]);session={list:(title==='Repaso'||!pending.length?list:pending).slice(0,Math.ceil(minutes/5)),i:0,end:Date.now()+minutes*60000};
   runStep()
  });
  const limits=[15,15,15,10,10,10,10,10,5],points=S.rating??=limits.map(()=>0);
  const update=()=>$('sum10').textContent=points.reduce((a,b)=>a+b,0)+' / 100 · valoración personal';
  ['Escucha','Groove','Transcripción','Armonía','Interpretación','Diseño sonoro','Reconstrucción','Originalidad','Autonomía'].forEach((label,i)=>{
   mount($('rubric'),'<label>'+label+' <input id="rate'+i+'" type="number" min="0" max="'+limits[i]+'" value="'+Number(points[i])+'"> / '+limits[i]+'</label>');
   $('rate'+i).onchange=e=>{points[i]=clamp(Math.round(+e.target.value),0,limits[i]);e.target.value=points[i];save();update()}
  });update();
  act('pack10',async()=>{try{if(!tools())throw Error('Abre el DAW desde localhost o HTTPS');download(await tools().workflowBackup(),'Mastery.vdawpack')}catch(e){$('packStatus').textContent=e.message}})
 }
 const originalProject=renderProject;
 renderProject=()=>{originalProject();profile()};
 function runStep(){
  const plan=session;
  if(plan.i>=plan.list.length){session=null;setView('project');return}
  jump(plan.list[plan.i]-1);
  $('dailyRoutine10')?.remove();
  mount(nav,'<span id="dailyRoutine10"><span id="time10"></span> <button id="advance">Siguiente tarea</button><button id="leave">Salir</button></span>');
  const tick=()=>{const t=Math.max(0,Math.ceil((plan.end-Date.now())/1000));$('time10').textContent=(plan.i+1)+'/'+plan.list.length+' · '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');if(!t){clearInterval(timer);$('time10').textContent='Tiempo cumplido'}};
  tick();clearInterval(timer);timer=setInterval(tick,1000);
  act('advance',()=>{clearInterval(timer);$('dailyRoutine10').remove();plan.i++;runStep()});
  act('leave',()=>{clearInterval(timer);$('dailyRoutine10').remove();session=null})
 }

 function workbench(n){
  const k=n===1?'layers':n===66?'swing':n===114?'poly':n===7?'interval':n===151||n===45?'memory':n>=126&&n<=130?'wind':n===83||n===148?'test':'synth';
  const names={layers:'Sigue una capa',swing:'Mueve los contratiempos',poly:'Polirritmia · un ciclo compartido',interval:'¿Qué distancia oyes?',memory:'Escucha, espera e imita',wind:'Ira y arka · respuesta alternada',test:'Prueba a ciegas',synth:'Construye y compara'};
  mount($('quick'),'<div class="learn"><h3>'+names[k]+'</h3><div id="controls10"></div><svg id="chart10" viewBox="0 0 280 80" role="img" aria-label="'+names[k]+'"></svg><div class="row" id="play10"></div><p id="report10" role="status"></p></div>');
  const controls=$('controls10'),say=t=>$('report10').textContent=t;
  const action=(label,fn,el=$('play10'))=>{let b=document.createElement('button');el.append(b);b.textContent=label;b.onclick=fn;return b};
  const slider=(title,min,max,v,step=1)=>{
   const label=document.createElement('label'),inp=document.createElement('input'),val=document.createElement('output');
   Object.assign(inp,{type:'range',min,max,step,value:v});label.append(title+' ',inp,val);controls.append(label);
   inp.oninput=()=>{val.textContent=inp.value;draw()};val.textContent=v;return ()=>+inp.value
  };
  let draw=()=>{};
  const bars=(a,rows=1)=>$('chart10').innerHTML=a.map(([x,y,w],i)=>'<rect rx="2" x="'+(5+x*265)+'" y="'+(4+y*72/rows)+'" width="'+(w||8)+'" height="'+(68/rows)+'" fill="'+['#70dfbf','#89acff','#ffc378','#bc9dff'][y%4]+'"/>').join('');
  const play=()=>{pausePractice();return audio()};
  if(n===172){
   const choices=[['Piano',0,.44,'triangle'],['Guitarra',0,.25,'sawtooth'],['Charango',12,.14,'triangle'],['Quena',12,.37,'sine'],['Zampoña',12,.21,'sine'],['Bajo',-24,.32,'triangle'],['Synth',0,.28,'square']];
   for(const [name,shift,len,w] of choices)action(name,()=>{
    play();[60,64,67,62].forEach((v,i)=>{tone(v+shift,.03+i*.44,len,w,i===0?.45:.32);if(name==='Charango')tone(v+shift+.08,.048+i*.44,len,w,.21)});
    bars([0,4,7,2].map((v,i)=>[i/4,7-v,len*120]),8);say(name+' · '+shift+' st · '+Math.round(len*1000)+' ms. Modelo sintético de articulación.')
   },controls);
   action('Usar pista del DAW',()=>jumpToLab('cross'));say('Do · Mi · Sol · Re. Escucha el registro y el espacio entre ataques.');return
  }
  if(k==='test'){
   $('chart10').remove();say(n===83?'Cuenta cuatro clics y mantén doce pulsos más. Busca omisiones y dobles.':'Compara solo una diferencia. Repite X antes de decidir.');
   action('Empezar',()=>jumpToLab(n===83?'motor':'blind'));return
  }
  if(k==='interval'||k==='memory'){
   let seq=[],answer=[],ready=0,imagining=false,generation;
   const intervals=['Unísono','2ª m','2ª M','3ª m','3ª M','4ª J','Tritono','5ª J','6ª m','6ª M','7ª m','7ª M','Octava'];
   const pool=[0,2,4,5,7,9,11,12],practiceKey=k==='interval'?'Intervalos':'Memoria';
   const rounds=history().filter(r=>r.key.startsWith(practiceKey+' · ')).slice(0,5);
   const hard=rounds.filter(r=>r.ok).length>=4;
   const size=slider('Notas',2,8,hard?6:4);
   if(k==='interval')controls.replaceChildren();
   let rootNote,help=0;
   const select=(title,items)=>{const sel=document.createElement('select');sel.setAttribute('aria-label',title);items.forEach(([k,v])=>sel.add(new Option(k,v)));controls.append(sel);return sel};
   const wave=select('Timbre',[['Suave','sine'],['Triangular','triangle'],['Sierra','sawtooth']]);
   const direction=k==='interval'?select('Dirección',[['Ascendente',1],['Descendente',-1],['Simultáneo',0]]):null;
   const root=k==='interval'?select('Raíz',[['Raíz al azar',0],...Array.from({length:12},(_,i)=>[N(i+60),i+60])]):null;
   const piano=(notes=[])=>{
    const svg=$('chart10');svg.innerHTML='';
    const key=(v,x,w,h,black)=>{const el=document.createElementNS(svg.namespaceURI,'rect');for(const [k,val] of Object.entries({x,width:w,height:h,rx:2,fill:notes.includes(v)?'#69e4c2':black?'#1c2937':'#dceafa'}))el.setAttribute(k,val);
     el.style.cursor='pointer';el.onclick=()=>tone((rootNote||60)+(direction?.value==='-1'?-v:v));svg.append(el)};
    pool.forEach((v,i)=>key(v,i*35,33,80,false));[1,3,6,8,10].forEach((v,i)=>key(v,[25,60,130,165,200][i],19,48,true))
   };
   if(direction){
    piano();direction.onchange=root.onchange=()=>{seq=[];piano();say('Pulsa Nuevo.')};
    const lib=document.createElement('details');mount(lib,'<summary>Escuchar por semitonos</summary>');controls.append(lib);
    intervals.forEach((label,i)=>action(i+' · '+label,()=>{play();seq=[];rootNote=+root.value||60;tone(rootNote);tone(rootNote+(+direction.value||1)*i,+direction.value?.45:0);piano([0,i])},lib))
   }
   const listen=()=>{const c=play();imagining=false;generation=audioEpoch;seq.forEach((v,i)=>tone(rootNote+v*(Number(direction?.value)||1),.04+(direction?.value==='0'?0:i*.42),.33,wave.value,.45));ready=c.currentTime+.41+(direction?.value==='0'?0:(seq.length-1)*.42);answer=[];if(direction)piano();else bars(seq.map((v,i)=>[i/seq.length,0,24]));say('Escucha hasta el final. Después elige '+(k==='interval'?'la distancia.':'las notas en orden.'))};
   action('▶ Nuevo',()=>{
    const miss=rounds.find(r=>!r.ok),opts=hard?intervals.map((_,i)=>i):[3,4,5,7,12];
    help=0;rootNote=k==='interval'?(+root.value||52+Math.floor(Math.random()*14)):60;
    seq=k==='interval'?[0,miss&&Math.random()<.5?+miss.key.split(' · ')[1]:opts[Math.floor(Math.random()*opts.length)]]:Array.from({length:size()},()=>pool[Math.floor(Math.random()*pool.length)]);
    listen()
   });
   action('Repetir',()=>seq.length&&listen());
   if(n===45)action('Pista progresiva',()=>{
    if(!seq.length)return say('Pulsa Nuevo para empezar.');
    const clues=[seq.slice(1).map((v,i)=>v>seq[i]?'↗':v<seq[i]?'↘':'→').join(' '),'Empieza en Do','Usa notas de Do mayor',seq.map(v=>N(v+60)).join(' · ')];
    if(help<4)return say(clues[help++]);
    if(!answer.length)return say('Intenta una nota antes de copiar.');
    if(!confirm('¿Abrir una copia en el editor de dictado? Sustituye el ejercicio temporal.'))return;
    single.tracks[0].notes=seq.map((v,i)=>({t:i*2,n:60+v,d:1}));single.bars=1;single.bpm=71;jumpToLab('transcribe')
   });
   if(n===151)action('Imaginar 5 s',()=>{
    play();imagining=true;generation=audioEpoch;seq=Array.from({length:size()},()=>pool[Math.floor(Math.random()*pool.length)]);rootNote=60;answer=[];ready=performance.now()+5000;
    const notes=seq.map(v=>N(60+v)).join(' · ');say(notes);
    clock=setInterval(()=>{const left=Math.ceil((ready-performance.now())/1000);if(left>0)return say(notes+' · '+left);clearInterval(clock);say('Reproduce de memoria o pulsa Repetir para comprobar.')},200)
   });
   const grid=document.createElement('div');grid.className='pads';controls.append(grid);
   (k==='interval'?intervals:pool.map(v=>N(60+v))).forEach((label,i)=>action(label,()=>{
    if(seq.length&&generation!==audioEpoch)return say('Ejercicio interrumpido. Pulsa Repetir para escuchar desde el inicio.');
    if(!seq.length||(imagining?performance.now():ctx.currentTime)<ready)return say('Primero completa el ejercicio.');
    if(k==='interval')answer=[0,i];else{answer.push(pool[i]);tone(60+pool[i]);say(answer.length+' / '+seq.length)}
    if(answer.length!==seq.length)return;
    const ok=seq.every((v,j)=>v===answer[j]);
    const id=practiceKey+' · '+(k==='interval'?seq[1]:seq.length);
    if(direction)piano(seq);else bars(seq.map((v,j)=>[j/seq.length,12-v,25]),13);
    say((ok?'✓ Correcto. ':'Revisa. ')+seq.map(v=>N(rootNote+v*(Number(direction?.value)||1))).join(' → ')+(k==='interval'?' · '+intervals[seq[1]]:'')+' · '+(n===45&&help?'con ayuda':score(id,ok)));seq=[]
   },grid));say('Pulsa Nuevo para iniciar.');return
  }
  if(k==='layers'||k==='poly'||k==='swing'||k==='wind'){
   let muted=new Set();
   const labels=k==='layers'?['Kick','Caja','Hats','Bajo','Acordes','Melodía']:k==='wind'?['Ira','Arka']:k==='poly'?['Tres','Dos']:['Bombo','Caja','Hat'];
   const tempo=slider('BPM',50,190,['layers','swing'].includes(k)?174:90);
   const offsets=k==='swing'?['Kick','Caja','Hat'].map((name,i)=>slider(name+' · ms',-30,30,[-10,15,4][i])):[];
   const swing=k==='swing'?slider('Swing %',50,70,56):()=>50,velocity=k==='swing'?slider('Velocity %',20,100,85):()=>70;
   labels.forEach((label,i)=>{const b=action(label,()=>{if(muted.has(i))muted.delete(i);else muted.add(i);b.classList.toggle('on',!muted.has(i));draw()},controls);b.className='on'});
   let patterns=k==='layers'?[[0,10],[4,12],[0,2,4,6,8,10,12,14],[0,6,8,14],[0,8],[0,3,6,10,12]]:k==='poly'?[[0,16/3,32/3],[0,8]]:k==='wind'?[[0,4,8,12],[2,6,10,14]]:[[0,10],[4,12],[0,2,4,6,8,10,12,14]];
   if(k==='poly'){
    const ratio=document.createElement('select');ratio.setAttribute('aria-label','Relación');controls.append(ratio);
    for(let a=3;a<=5;a++)ratio.add(new Option(a+':'+(a-1),a));
    ratio.onchange=()=>{pausePractice();patterns=[+ratio.value,ratio.value-1].map(v=>Array.from({length:v},(_,i)=>i*16/v));controls.querySelectorAll('button').forEach((el,i)=>el.textContent='Mano '+(i?'B':'A')+' · '+patterns[i].length);draw()}
   }
   const events=(b=true)=>patterns.flatMap((p,i)=>muted.has(i)?[]:p.map((step,j)=>[(step/16+(b&&offsets[i]?offsets[i]()*tempo()/240000+(step%4===2?(swing()-50)/400:0):0)),i,j]));
   draw=()=>{$('chart10').innerHTML='';if(k!=='poly')bars(events().map(([x,y])=>[x,y]),labels.length);else $('chart10').innerHTML=events().map(([x,y])=>'<circle cx="'+(140+(32-y*15)*Math.sin(x*6.283))+'" cy="'+(40-(32-y*15)*Math.cos(x*6.283))+'" r="6" fill="'+(y?'#ffc378':'#70dfbf')+'"/>').join('')};
   const sound=b=>{const c=play(),duration=240/tempo(),start=c.currentTime+.07;
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
     draw();const chart=$('chart10'),cursor=document.createElementNS('http://www.w3.org/2000/svg','path');
     cursor.setAttribute('stroke','white');cursor.setAttribute('d',k==='poly'?'M140 40V2':'M5 0V80');chart.append(cursor);
     const tick=()=>{const x=Math.max(0,(c.currentTime-start)/duration);
      if(x>=2||!cursor.isConnected){cursor.remove();return}
      cursor.setAttribute('transform',k==='poly'?'rotate('+360*x+' 140 40)':'translate('+265*(x%1)+' 0)');animation=requestAnimationFrame(tick)
     };tick()
    }
    for(let r=0;r<2;r++)events(b).forEach(([x,y,j])=>{
     const t=.07+(x+r)*duration;
     if(k==='layers'&&y>=3){if(y===4)chord([60,64,67],t,duration*.38);else tone(y===3?48:[72,76,79,74,72][j],t,duration*.13)}
     else if(k==='wind')tone([67,69,71,74,76,74,71,69][2*j+y],t,.09*duration,y?'triangle':'sine');
     else drum(y,t,velocity()/130)
    })};
   if(k==='layers'){
    const solo=document.createElement('select');solo.setAttribute('aria-label','Solo');controls.append(solo);
    ['Todas',...labels].forEach(l=>solo.add(new Option(l)));
    solo.onchange=()=>{muted.clear();labels.forEach((_,i)=>{if(solo.selectedIndex&&solo.selectedIndex!==i+1)muted.add(i);controls.querySelectorAll('button')[i].classList.toggle('on',!muted.has(i))});draw()};
    action('Ocultar gráfico',()=>{$('chart10').hidden=!$('chart10').hidden;$('chart10').style.display=$('chart10').hidden?'none':''})
   }
   if(k==='swing')action('A · Recto',()=>sound(false));action('▶ Dos vueltas',()=>sound(true));
   draw();say(k==='wind'?'Alterna las notas entre dos filas. Esquema de diálogo, la afinación depende de tu instrumento.':'Apaga una fila. Vuelve a escuchar y sigue el pulso.');return
  }
  const wave=document.createElement('select');wave.setAttribute('aria-label','Onda');controls.append(wave);
  pickWave();function pickWave(){['sine','triangle','sawtooth','square'].forEach(w=>wave.add(new Option(w,w)));wave.value='sawtooth'}
  if(n===187){
   const motion=document.createElement('select');motion.setAttribute('aria-label','Movimiento');
   for(const name of ['Estático','Periódico','Irregular'])motion.add(new Option(name));
   controls.append(motion);
   const kind=document.createElement('select');kind.setAttribute('aria-label','Efecto');
   for(const name of ['Filtro','FM','Saturación','Delay'])kind.add(new Option(name));
   controls.append(kind);
   let target=null;const render=([w,m,e])=>{
    const c=play(),o=track(c.createOscillator()),gain=c.createGain(),t=c.currentTime+.04;
    o.type=wave.options[w].value;o.frequency.value=110;gain.gain.setValueAtTime(.08,t);gain.gain.setTargetAtTime(.0001,t+1.5,.055);gain.connect(bus);
    if(m===1){const l=track(c.createOscillator()),g=c.createGain();l.frequency.value=4;g.gain.value=.055;l.connect(g).connect(gain.gain);l.start(t);l.stop(t+1.5)}
    if(m===2)[.1,.34,.05,.52,.78,.1,.8].forEach((v,i)=>gain.gain.setTargetAtTime(.1*v,t+i*.2,.023));
    if(e===0){const f=c.createBiquadFilter();f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(75,t+1.45);o.connect(f).connect(gain)}
    if(e===1){const mod=track(c.createOscillator()),g=c.createGain();mod.frequency.value=168;g.gain.value=285;mod.connect(g).connect(o.frequency);mod.start(t);mod.stop(t+1.6);o.connect(gain)}
    if(e===2){const sat=c.createWaveShaper();sat.curve=Float32Array.from({length:512},(_,i)=>Math.tanh(4*(i/256-1)+.4));o.connect(sat).connect(gain)}
    if(e===3){const d=c.createDelay(),g=c.createGain();d.delayTime.value=.28;g.gain.value=.55;gain.connect(d).connect(g).connect(bus);o.connect(gain)}
    o.start(t);o.stop(t+1.9)
   };
   action('▶ Misterio',()=>{target=[Math.floor(Math.random()*4),Math.floor(Math.random()*3),Math.floor(Math.random()*4)];render(target);say('¿Qué onda, movimiento y efecto escuchas?')});
   action('Repetir',()=>target&&render(target));
   const guess=()=>[wave.selectedIndex,motion.selectedIndex,kind.selectedIndex];
   action('▶ Mi hipótesis',()=>render(guess()));
   action('Revelar',()=>{
    if(!target)return say('Escucha un misterio primero.');
    const ok=target.map((v,i)=>v===guess()[i]);bars(ok.map((v,i)=>[i/3,v?0:1,78]),2);
    say([wave,motion,kind].map((el,i)=>el.options[target[i]].text).join(' · ')+' · '+score('Sound Detective',ok.every(Boolean)));
    target=null
   });
   action('Analizar audio propio',()=>jumpToLab('reference'));say('Sound Detective · las respuestas se conocen solo para estas señales generadas.');return
  }
  const pitch=slider('MIDI',36,72,45);
  const freq=slider('Corte Hz',80,6000,900,10),q=slider('Resonancia',0,10,1),attack=slider('Ataque ms',5,500,20),release=slider('Caída ms',60,900,320),rate=slider('LFO Hz',0,12,n===140?4:0,.5),depth=slider('Movimiento %',0,90,45),ratio=slider('Compresión',1,15,n===142?8:1);
  draw=()=>{$('chart10').innerHTML='<polyline fill="none" stroke="#6ee3bc" stroke-width="2" points="0,76 '+attack()/6+',6 '+(attack()/6+release()/5)+',76"/><polyline fill="none" stroke="#ffc378" points="'+Array.from({length:280},(_,i)=>i+','+(38-Math.sin(i*rate()*.02244)*depth()*.3)).join(' ')+'"/>'};
  if(n===137){
   draw=()=>{
    const type=wave.value;
    const xy=Array.from({length:275},(_,i)=>{const phase=i/137,theta=phase*2*Math.PI;
     const value=type==='sine'?Math.sin(theta):type==='triangle'?Math.asin(Math.sin(theta))*2/Math.PI:type==='square'?Math.sign(Math.sin(theta)):2*(phase%1)-1;
     return i+','+(39-32*value)
    });
    $('chart10').innerHTML='<polyline fill="none" stroke="#6ee3bc" stroke-width="2" points="'+xy.join(' ')+'"/>';
    say(N(pitch())+' · '+hz(pitch()).toFixed(1)+' Hz · '+({sine:'Solo fundamental',triangle:'Impares suaves',sawtooth:'Pares e impares',square:'Impares destacados'})[type]+'. Forma ideal. Escucha A para comparar sin filtro.')
   };wave.onchange=draw
  }
  draw();if(n!==137)say('Verde · envolvente. Ámbar · LFO. Compara una variable por vez. A usa la onda sin filtro ni compresión.');
  const sound=b=>{
   const c=play(),filter=c.createBiquadFilter(),comp=c.createDynamicsCompressor();
   comp.threshold.value=-32;comp.ratio.value=b?ratio():1;comp.knee.value=0;
   filter.frequency.value=freq();filter.Q.value=q();filter.connect(comp);comp.connect(bus);
   if(b&&rate()){const l=track(c.createOscillator()),g=c.createGain();l.frequency.value=rate();g.gain.value=freq()*depth()/100;l.connect(g).connect(filter.frequency);l.start();l.stop(c.currentTime+4)}
   for(let i=0;i<4;i++){
    const o=track(c.createOscillator()),g=c.createGain(),t=c.currentTime+.05+i*.52,a=b?attack()/1000:.01;
    o.type=wave.value;o.frequency.value=hz(pitch()+(n===137?0:[0,0,3,-2][i]));o.connect(g).connect(b?filter:bus);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i%2?.035:.11,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+(b?release()/1000:.32));o.start(t);o.stop(t+1.45)
   }
  };
  action('▶ A · Seco',()=>sound(false));action('▶ B · Diseño',()=>sound(true));
 }
 renderLesson();
})();
