/* Academy v188 */
'use strict';
(() => {
 const nav=$('nav'),course=$('course'),panel='<section class="panel learn">';
 const mount=(el,html)=>el.insertAdjacentHTML('beforeend',html);
 const act=(id,fn)=>$(id).onclick=fn;
 const pick=(id,data)=>data.forEach((v,i)=>$(id).add(new Option(v,i)));
 const jumpToLab=k=>{activeLab=k;setView('labs')};
 const history=()=>S.recent||[];
 const totals=()=>Object.values(v4State()).filter(r=>r.done).length;
 const route=[1,7,21,61,66,71,101,137,138,139,140,141,142,187];
 // Una fila por decena. Los números son clases (desde 1), nunca índices de S.done.
 const bases=`0 1 1 3 3 5 6 7 3 3,9
10 6,11 12 12,13 14 2 2,16 17 18 18
19,20 1,5,10 7,12,13 22,23 3 25 25 26,27 1 4,29
29,30 4,29 20,30 6,30 4,29 4,5 30,34 14,18 18,38 16,30
19,40 9,10 21,24 4,9 41,44 21,33 43,46 40,41 45,47,48 49
45,48 7,10 23 23,22 23 14,24,55 11,56 54 23,37 14,23
22,60 18,20 62 19,20 18,64 21,62 27,46,66 22,24,51 42,68 35,55
5,25,47 35,36 28 31,36 20,28,42 8,14 5,29 37,77 40,78 34,43
32,75 36,47 40,21 15,42 55,56 43,62 31,79 59,87 28,87 32,77
32,36 33,40 46,92 39,64 41,48 41 44,48 48,51 40,51,98 50,68,99
51,68 27,101 55,68 56,103 55,104 105 13,14 56,107 55,56 57,109
6,60 58,60 69,112 17,18 17,114 17,18 64,94 66,67,68 99 40,79
87,120 73,87 59,121 37,122 80,88 87,120 81,90 75,90 47,91 91,129
33,92 80,131 93,132 27,47 36,82 25,28 136 137 26,137 137,138,139
136,137 26,27 25,26 71 102,140 102,145 27,136 147 98,120 100,101,148,149
9,97 51,151 95,152 151,152 68,151 57,151 42,51 99,155 153,154 8,52
107,160 56,107 58,77,112 104,108,163 84,157 85,165 84,118 69,167 75,134 75,83
98,149 76,77 29,172 78,79,173 149,174 21,172 99,171 128,129,177 118,177 89,177
62,85,177 121,141,177 118,140,145 134,163 102,184 177,178 101,136,147 155,187 66,188 148,189
98,158 149,169 95,171 175,193 153,157 101,165,187 159,160,191 175,192 173,194,198 150,196,197,199`.split(/\s+/).map(v=>v==='0'?[]:v.split(',').map(Number));
 function learningOrder(ids){
  const seen=new Set(),order=[];
  function visit(n){
   if(seen.has(n)||S.done[n-1]||!bases[n-1])return;
   seen.add(n);bases[n-1].forEach(visit);order.push(n)
  }
  ids.forEach(visit);return order.length?order:[...new Set(ids)]
 }
 const reviewStack=[];
 function recall(n){
  const refs=bases[n-1];
  if(!refs.length)return '<p class="note">Punto de partida · solo necesitas escuchar.</p>';
  return '<details id="recall10"><summary>Antes de practicar · '+refs.map(i=>esc(LESSONS[i-1].title)).join(' · ')+'</summary>'+
   refs.map(i=>'<p><button data-recall="'+i+'">'+(S.done[i-1]?'✓ ':'')+i+' · '+esc(LESSONS[i-1].title)+'</button> '+esc(lessonMeaning[i-1])+'</p>').join('')+'</details>'
 }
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
 // Acotar solo el acceso desde la clase. La pestaña de laboratorios conserva todos sus modos.
 window.practiceLesson10=n=>{
  window.guidedLesson10=n;
  try{jumpToLab(labKey(LESSONS[n-1].lab))}
  finally{window.guidedLesson10=0}
 };
 function guidedPractice(n){
  const l=LESSONS[n-1],host=$('labBody');
  const info=document.createElement('section');info.className='learn';
  info.innerHTML='<h3>'+n+' · '+esc(l.title)+'</h3><p>'+esc(l.method)+'</p><p>'+esc(l.task)+'</p>';
  if(n<=25&&![2,3,7,16].includes(n))host.replaceChildren();
  host.prepend(info);
  const row=document.createElement('div'),out=document.createElement('p');
  row.className='row';out.className='tip';out.setAttribute('role','status');
  const button=(label,fn,parent=row)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
  };
  const done=document.createElement('div');done.className='row';info.append(done);
  button('Volver a clase',()=>jump(n-1),done);
  if(n<=25)button('Laboratorio completo',()=>openLab(activeLab),done);
  if(n>25)return;
  const play=fn=>{stopAudio();audio();fn()};
  const hear=(notes,d=.44)=>play(()=>notes.forEach((note,i)=>tone(note,.04+i*d,d*.8,'triangle',.43)));
  if(n===2||n===16){
   if(n===16){
    info.append(row);for(const bpm of [60,90,120])button('▶ '+bpm+' BPM',()=>play(()=>{for(let i=0;i<12;i++)drum(2,i*60/bpm,.55)}));
    info.insertAdjacentHTML('beforeend','<p>Elige una velocidad y pulsa TAP nueve veces. Deja el botón Clic para el ejercicio de pulso interno. Pulsa Reiniciar entre referencias.</p>')
   }
   return
  }
  if(n===3||n===7){
   $('earType').value=n===3?'Dirección':'Intervalos';
   $('earType').parentElement.hidden=true;$('v4EarType')?.closest('.tile')?.remove();
   host.querySelector('h2').textContent=n===3?'¿Sube, baja o se repite?':'Unísono, tercera mayor, quinta justa u octava';
   host.querySelector('h2 + p').textContent='Escucha diez pares. Responde antes de pedir el siguiente. Busca ocho aciertos.';
   return
  }
  info.append(row,out);
  button('▶ A',()=>demo(l,false));button('▶ B',()=>demo(l,true));out.textContent=demoDescription(n-1);
  const keys=document.createElement('div');keys.className='row';info.append(keys);
  const noteName=v=>['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'][v%12]+(Math.floor(v/12)-1);
  if(n===1||n===22){
   button('Solo bajo',()=>play(()=>[36,36,41,43].forEach((v,i)=>tone(v,i*.65,.52,'sine',.52))));
   if(n===1){
    button('Solo golpes',()=>play(()=>{for(let i=0;i<4;i++)drum(0,i*.65,.55)}));
    button('Solo melodía',()=>play(()=>[72,76,74,79].forEach((v,i)=>tone(v,i*.65,.3,'triangle',.55))))
   }
  }else if(n===5){
   for(const v of [57,69,81])button(noteName(v)+' · '+(220*2**((v-57)/12))+' Hz',()=>hear([v]),keys)
  }else if(n===4||n===9||n===10){
   let target=[],answer=[],ready=0;
   const replay=()=>{answer=[];hear(target);ready=ctx.currentTime+target.length*.44+(n===9?3:0);out.textContent=n===10?'Dibuja una flecha por cada cambio. Toca las notas para comprobar.':'Escucha, espera y toca lo que recuerdas.'};
   const pool=n===4?[55,56,57,58,59]:[60,62,64,65,67,69];
   const next=size=>{target=Array.from({length:size},()=>pool[Math.floor(Math.random()*pool.length)]);replay()};
   button('Nuevo',()=>next(n===4?1:n===9?3:4));if(n===9)button('Cinco notas',()=>next(5));
   button('Repetir',()=>target.length&&replay());
   for(const v of pool)button(noteName(v),()=>{
    if(!target.length){hear([v]);out.textContent='Pulsa Nuevo para empezar.';return}
    if(ctx.currentTime<ready){out.textContent=n===9?'Deja pasar tres segundos después de escuchar.':'Espera al final del ejemplo.';return}
    hear([v]);answer.push(v);
    if(answer.length<target.length){out.textContent=answer.map(noteName).join(' · ');return}
    const ok=answer.every((a,i)=>a===target[i]),shape=target.slice(1).map((a,i)=>a>target[i]?'↑':a<target[i]?'↓':'→');
    out.textContent=(ok?'✓ Coincide. ':'Revisa · ')+target.map(noteName).join(' · ')+' '+shape.join(' ');
    score(l.title,ok);target=[];answer=[]
   },keys)
  }else if(n===6||n===8){
   let first=null;
   for(let v=60;v<=79;v++)button(noteName(v),()=>{
    if(first===null){first=v;hear([v]);out.textContent='Desde '+noteName(v)+' · elige la segunda tecla.';return}
    const delta=v-first,ok=n===8?delta===7:delta===1||delta===2;
    hear([first,v]);out.textContent=(ok?'✓ ':'')+noteName(first)+' → '+noteName(v)+' · '+delta+' semitonos'+(delta===2?' (un tono)':'');first=null
   },keys)
  }else if(n===11){
   for(const v of [71,72])button('Final en '+noteName(v),()=>hear([60,64,67,71,v]))
  }else if(n>=12&&n<=15){
   const patterns={12:[0,2,4,5,7,9,11,12],13:[0,2,3,5,7,8,10,12],14:[0,4,7,0],15:[0,2,4,7,9]};
   for(const root of (n===13||n===15?[60,57]:[60,62,65,67]))button('Desde '+noteName(root),()=>{
    const values=(n===15&&root===57?[0,3,5,7,10]:patterns[n]).map(v=>root+v);
    hear(values);out.textContent=values.map(noteName).join(' → ');keys.replaceChildren();
    for(const note of new Set(values))button(noteName(note),()=>hear([note]),keys)
   })
  }else if(n===17){
   for(const size of [3,4])button(size+'/4 · 90 BPM',()=>{
    demo(l,size===4);keys.replaceChildren();
    for(let i=0;i<12/size;i++){
     const group=document.createElement('span');group.className='tile';
     group.innerHTML='<b>1</b> 2 3'+(size===4?' 4':'');keys.append(group)
    }
    out.textContent=12/size+' grupos · marca el 1 sin acelerar.'
   })
  }else if(n>=18&&n<=21){
   let values=Array(8).fill(0);
   const draw=()=>{
    keys.replaceChildren();
    values.forEach((level,i)=>{
     const label=(Math.floor(i*4/values.length)+1)+(values.length===8&&i%2?' y':values.length===16?'·'+(i%4+1):'');
     const b=button(label+' '+['–','●','▲'][level],()=>{values[i]=n===20?(level===1?2:1):1-level;draw();keys.children[i].focus()},keys);
     b.classList.toggle('on',!!level);b.setAttribute('aria-pressed',String(!!level))
    })
   };
   if(n===18)for(const div of [4,8,16])button('1/'+div,()=>{values=Array(div).fill(1);draw()});
   if(n!==21)values=Array(n===19?4:8).fill(1);draw();
   button('▶ Mi patrón',()=>play(()=>values.forEach((v,i)=>{if(v)drum(2,i*2/values.length,v===2?.95:.42)})));
   if(n===21)button('Comprobar',()=>{
    const ok=values.join('')==='10010010';score(l.title,ok);
    out.textContent=ok?'✓ Coincide con B.':'Revisa los golpes en 1, 2 y (entre 2 y 3) y 4.'
   });
   out.textContent=n===20?'Pulsa una casilla para alternar golpe normal ● y acentuado ▲.':'Pulsa las casillas para alternar sonido y silencio.'
  }else if(n===23){
   for(const v of [60,65,67])for(const third of [4,3])button(noteName(v)+(third===4?' mayor':' menor'),()=>{
    play(()=>chord([v,v+third,v+7],.04,.85));out.textContent='Distancias desde la primera nota · 0, '+third+', 7 semitonos.'
   },keys)
  }else if(n===24){
   for(let i=0;i<4;i++)button('Posición '+(i+1),()=>{
    const v=[60,60,65,67][i];play(()=>chord([v,v+4,v+7],.04,.65))
   },keys)
  }else if(n===25){
   for(const [label,w,g] of [['Seno','sine',.4],['Triángulo','triangle',.45],['Sierra','sawtooth',.25]])button(label,()=>play(()=>tone(69,.04,.75,w,g)),keys)
  }
 }
 const oldLab=renderLabs;
 renderLabs=()=>{
  oldLab();
  const menu=$('labs').firstElementChild;
  const sel=document.createElement('select');sel.setAttribute('aria-label','Laboratorio');
  LABS.forEach(([k,title],i)=>sel.add(new Option((i+1)+' · '+title,k)));sel.value=activeLab;
  sel.onchange=()=>openLab(sel.value);menu.replaceChildren(sel);
  if(window.guidedLesson10){guidedPractice(window.guidedLesson10);if(window.guidedLesson10<=25)return}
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
La escala mayor alterna tonos y semitonos. Entre la tercera y la cuarta nota y entre la séptima y la octava hay un semitono.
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
Modular un sonido es mover un parámetro mediante otra señal. Un oscilador de baja frecuencia (LFO) puede abrir y cerrar un filtro periódicamente.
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
El teclado indica cuándo tocar y el motor genera el audio.|Una envolvente cambia un parámetro durante el ataque, el sostenimiento y la salida.|El filtro da más o menos presencia a determinadas frecuencias.|La afinación fija alturas y la polifonía limita las voces simultáneas.|Un LFO es un oscilador de baja frecuencia. Al conectarlo a un control lo mueve de forma repetida. Rate fija la velocidad, Shape la forma y Amount el recorrido.|MIDI comunica notas y gestos de control al instrumento.|FM varía la frecuencia mediante una señal y una wavetable permite recorrer formas de onda.|Los efectos procesan el sonido generado. El orden cambia lo que recibe cada etapa.|Una secuencia organiza notas o valores de control a lo largo del tiempo.|Preparar un sonido para directo implica decidir qué gestos podrás manejar mientras tocas.`.split('\n').map(line=>line.split('|'));
 const musicalExamples=`Una mezcla contiene bombo, bajo y melodía. En la primera escucha destaca la melodía. Al seguir el bajo se descubre una respuesta que antes parecía parte de la batería.
Imagina pasos regulares. Si el clic se calla durante cuatro pasos y regresa donde lo esperabas, mantuviste la cuenta por dentro.
Do y Sol al mismo volumen se diferencian por la altura. Subir el volumen de Do no lo convierte en Sol.
Dos tonos puros muy cercanos producen una pulsación que se hace más lenta cuando una se acerca a la otra.
La a 220 Hz y La a 440 Hz comparten nombre. La segunda vibra el doble de rápido y suena una octava más arriba.
En el piano, Mi y Fa están juntos. Entre Do y Re hay otra tecla, Do sostenido. El segundo recorrido mide dos semitonos.
Do–Mi abarca cuatro semitonos y Do–Sol siete. Con el mismo Do inicial, el segundo salto llega más alto.
Re–La y Mi–Si empiezan en lugares distintos. Los dos pares ascienden siete semitonos, una quinta justa.
Una frase corta termina en una pausa. Si todavía puedes cantar sus últimas tres notas, conservas una huella inmediata del sonido.
Do–Sol–Mi–Fa sube, baja y vuelve a subir. Otra melodía puede dibujar ese mismo camino con notas diferentes.
En la frase Do–Mi–Sol–Si, terminar en Si puede dejar una pregunta abierta. Llegar después a Do suele dar sensación de descanso.
En Do mayor, los pasos Mi–Fa y Si–Do son más cortos que Do–Re. Esa distribución se conserva al cambiar de tonalidad.
La menor natural y Do mayor usan las mismas teclas blancas, pero la frase puede encontrar reposo en La en vez de Do.
En Do mayor, los grados 1, 3 y 5 son Do, Mi y Sol. En Sol mayor son Sol, Si y Re.
Do, Re, Mi, Sol y La forman una pentatónica mayor. Una melodía puede recorrer ese conjunto sin tocar Fa ni Si.
A 60 BPM hay un pulso por segundo. A 120 hay dos. Una frase de cuatro pulsos tarda la mitad.
Doce pulsos pueden agruparse en cuatro compases de tres o en tres compases de cuatro. Cambian los lugares donde vuelve el acento inicial.
A 120 BPM una negra dura medio segundo. En ese tiempo caben dos corcheas o cuatro semicorcheas regulares.
En una cuenta de cuatro, el golpe del tres puede faltar. El cuatro sigue entrando a tiempo si la pausa conserva su duración.
Ocho notas iguales sugieren grupos de dos si destaca una de cada dos. Acentuar cada cuarta cambia la agrupación percibida.
Una figura de dos golpes juntos y otro separado puede reconocerse al palmearla sin recordar qué instrumento la tocó.
Debajo de una melodía rápida, el bajo puede cambiar solo al empezar cada compás. Esa línea ayuda a ubicar los cambios de la base.
Do–Mi–Sol suena distinto de Do–Mi bemol–Sol. El cambio de una sola nota convierte la tríada mayor en menor.
Sobre una melodía que sostiene Do, el acompañamiento pasa de Do mayor a Fa mayor. Cambia el fondo mientras la voz mantiene su altura.
Un piano y una flauta pueden tocar el mismo La con nivel parecido. La entrada y el reparto de armónicos permiten reconocerlos.
Una cuerda pulsada aparece de golpe y se apaga. Una cuerda frotada puede entrar poco a poco y mantenerse.
La segunda de cuatro notas puede destacar por ser más fuerte, aunque su altura y su duración sean iguales a las demás.
Cuatro notas con pequeños huecos parecen separadas. Si cada final enlaza con el comienzo siguiente, parecen una sola frase.
Una partitura demasiado lejos puede hacer que el músico se incline para leer. Acercar el soporte cambia el esfuerzo sin cambiar las notas.
Una tecla se ilumina antes de sonar. Al anticipar su ubicación, la mano puede preparar el gesto y el oído comprobar el resultado.
En una guitarra, pisar el traste 12 acorta aproximadamente a la mitad la longitud vibrante y eleva la nota una octava.
En una flauta, abrir un agujero puede acortar la columna de aire efectiva y elevar el sonido.
En una caja, el centro y el borde producen colores distintos aun con golpes de intensidad parecida.
Dos grupos de teclas negras se repiten en cada octava. La tecla blanca anterior al grupo de dos es Do.
Una melodía de tres notas se puede recordar tarareando, sin conocer todavía su nombre ni su posición en el teclado.
Una nota de 438 Hz queda un poco por debajo de una referencia de 440 Hz. Al acercarse, el batido entre ambas se hace más lento.
Dos digitaciones pueden producir la misma nota y dejar la mano en posiciones muy distintas para el siguiente salto.
Los grados 1–2–3 corresponden a Do–Re–Mi en Do mayor y a Re–Mi–Fa sostenido en Re mayor.
Un Mi puede tocarse en más de una cuerda. La tablatura indica una posición concreta. La partitura convencional especifica altura y ritmo.
A menor velocidad se distingue si el tercer dedo llega antes que la púa. A velocidad completa solo se percibía una nota borrosa.
De una frase de dos compases, solo falla el salto entre la cuarta y la quinta nota. Un bucle de esas dos notas permite aislarlo.
La melodía sube al final de dos compases y la respuesta termina bajando. Las pausas dejan claro dónde cambia el turno.
Un bajo en el primer tiempo y dos acordes suaves después pueden sostener una melodía sin competir con ella.
Si la voz ya anticipa que la nota siguiente baja, la búsqueda en el teclado empieza en la dirección adecuada.
La melodía de una canción puede quedar reconocible con cuatro notas principales aunque falten los adornos del cantante.
Una base puede tener bombo en 1 y 3, caja en 2 y 4 y hats entre los tiempos. Cada capa da una pista distinta.
Dos intérpretes pueden entrar juntos y separarse en el último acorde si solo acordaron el inicio.
Dos tomas a 70 BPM con el mismo micrófono permiten comparar el ataque sin confundirlo con un cambio de distancia.
Al reconocer cuatro de cinco intervalos pero fallar dos entradas rítmicas, el siguiente repaso tiene una prioridad clara.
Una frase de cuatro compases puede combinar pulso estable, una melodía breve y una respuesta. La segunda vuelta permite comprobar si conserva su forma.
Ocho compases pueden dividirse en cuatro respuestas de dos. El final de cada una aporta un punto de referencia para reconstruir el interior.
Desde Sol hasta Mi se baja una tercera menor. Sol a Do por debajo recorre una quinta justa descendente.
Do–Mi bemol–Sol bemol forma una tríada disminuida. Do–Mi–Sol sostenido forma una aumentada. Sus terceras tienen tamaños distintos.
Do–Mi–Sol y Mi–Sol–Do forman Do mayor. En la segunda posición, Mi es la nota más grave.
Do–Mi–Sol–Si forma Do mayor con séptima mayor. Con Si bemol aparece la séptima menor de Do dominante.
En Do mayor, Do–Fa–Sol–Do parte del reposo, se aleja y vuelve. En otra tonalidad puede repetirse ese recorrido.
Sol7 seguido de Do mayor suele dar sensación de cierre en Do. Sol7 seguido de La menor puede aplazar esa llegada.
Do–Mi–Sol en posición cercana y Do–Sol–Mi con Mi una octava arriba conservan el acorde pero cambian su amplitud.
La–Do–Mi tocadas de una en una dejan oír el recorrido interno de La menor.
En Do mayor, Re puede enlazar Do y Mi en una parte débil del pulso sobre un acorde de Do.
Entre Do y Fa, el bajo puede pasar por Re y Mi. La línea adquiere dirección sin cambiar los acordes de llegada.
Una pareja de corcheas rectas reparte el pulso por igual. Con swing, la segunda puede entrar algo más tarde.
Al dividir un pulso en tres partes y atacar la primera y la última, la pareja adquiere una sensación larga y corta.
Una nota entra justo antes del tiempo fuerte y se sostiene sobre él. Su acento se adelanta al golpe esperado.
Con el pie en cada pulso, una guitarra que toca solo en los «y» sitúa sus ataques entre las pisadas.
Una caja que llega 10 ms después del pulso puede sentirse relajada aunque el tempo siga fijo.
Una caja suave justo antes de la principal puede parecer parte del movimiento del patrón en vez de otro acento.
En una grabación, la voz sostiene una nota mientras el bajo baja dos grados. Las dos direcciones se oyen al seguir cada capa por separado.
El cantante deja una pausa y una cuerda responde con tres notas. La respuesta complementa la melodía sin esconderla.
Cuando la voz principal canta Do–Re–Mi y otra canta Mi–Fa–Sol, las dos líneas se desplazan en terceras.
Dos instrumentos tocan el mismo La al mismo tiempo. Si uno llega un poco más tarde, se perciben dos ataques en lugar de uno.
Una nota puede oscilar alrededor de su altura central cinco veces por segundo. La rapidez de la oscilación es distinta de su amplitud.
Una escala con notas muy cortas deja huecos. La misma escala ligada parece deslizarse de un extremo al otro.
En un sintetizador el portamento puede unir Do y Re de forma continua. En la guitarra un bend puede elevar Do hasta Re sin cambiar de traste.
Do–Re–Mi–Sol cambia de intención si la pausa cae después de Re en vez de después de Sol.
Mover Do–Mi–Sol dos semitonos hacia arriba da Re–Fa sostenido–La y conserva las distancias.
Una melodía grave puede perder claridad en un instrumento y resultar fácil de identificar al subirla una octava.
El Mi de la primera cuerda al aire también está en el traste 5 de la segunda en afinación estándar. La siguiente nota puede favorecer una posición.
Si un dedo se aleja mucho del teclado tras cada ataque, tiene que recorrer más distancia para volver a la misma tecla.
La mano izquierda mantiene dos notas largas mientras la derecha toca cuatro cortas. Las manos coinciden al comenzar y después siguen duraciones distintas.
Una pausa tras la respuesta permite tomar aire sin partir el ascenso de la melodía.
Una nota afinada con el teclado puede producir batidos al sonar contra una cuerda ligeramente desviada.
Si el clic aparece solo en los tiempos 2 y 4, el intérprete debe sostener internamente el 1 y el 3.
Con solo tres alturas, cambiar el lugar de una pausa puede crear una respuesta nueva a la misma pregunta.
En Sol7 que resuelve a Do, Si puede subir a Do y Fa bajar a Mi. Esas dos voces dibujan la resolución.
Los mismos cuatro acordes adquieren otro carácter si pasan de notas largas a ataques cortos entre los pulsos.
Al cruzar dos cuerdas con púa alternada, un ataque más fuerte al cambiar de cuerda puede sonar como un acento involuntario.
En una guitarra, el pulgar puede tocar el bajo y los otros dedos completar las notas agudas una a una.
La mano mantiene el movimiento del rasgueo, pero las cuerdas apagadas producen un golpe breve en vez de un acorde largo.
Una flauta y una quena pueden responder de manera distinta al pasar de una nota grave a otra aguda, incluso con un contorno melódico similar.
Si se oye un tubo vecino entre dos notas de la zampoña, el desplazamiento está dejando un ataque intermedio.
Cuatro golpes alternos reparten el trabajo entre las manos. Dos dobles seguidos cambian el gesto aunque conserven el pulso.
Un redoble de cuatro golpes puede empezar en la caja y terminar en el tom antes de volver al primer tiempo.
Dos corcheas y una negra ocupan dos pulsos de negra. Su lectura conserva el tiempo aunque cambie la altura.
Alternar un intervalo y un ritmo obliga a recuperar cada habilidad tras hacer otra tarea.
Aprender primero el final de una frase hace que cada fragmento anterior conduzca a una parte ya conocida.
Antes de tocar, imaginar la dirección del salto y el dedo de llegada permite anticipar el movimiento.
Un fallo siempre en el mismo salto sugiere revisar la posición. Fallos repartidos después de acelerar apuntan a otra causa posible.
Una grabación ralentizada con altura conservada puede revelar una nota intermedia que parecía un solo deslizamiento.
Una transcripción de ocho compases puede quedar correcta en alturas y fallar en las pausas. Una segunda interpretación permite comparar ambos aspectos.
Una base que parecía un solo bajo puede contener un sub sostenido y una capa media recortada. Por separado se entiende qué aporta cada parte.
La intro tiene dos capas, el estribillo cinco y el descanso vuelve a una. El dibujo ayuda a explicar el contraste aunque el volumen apenas cambie.
Un acorde de seis notas en registro grave puede sonar confuso. Subir dos voces una octava permite distinguirlas mejor.
Con Re–Fa–La–Do, retira Do. Queda Re–Fa–La, una tríada menor. La séptima añade color a esa base.
Sobre Re menor 7, Mi añade la novena y Sol la oncena. Cada extensión aporta un matiz distinto sobre la misma base.
En Sol13, Mi es la trecena. En Sol7 con novena bemol, La bemol puede bajar a Sol cuando el acorde resuelve en Do.
Re dórico y Re menor natural comparten la tónica. El primero contiene Si natural y el segundo Si bemol.
En Do mayor, pasar de Fa mayor a Fa menor antes de volver a Do introduce La bemol, tomado del modo menor paralelo.
En Do mayor, Re7 contiene Fa sostenido y conduce a Sol. Esa llegada momentánea prepara la dominante de la tonalidad.
Una frase pasa de Do mayor a Sol mayor. Varias llegadas de Re7 a Sol pueden hacer que Sol se perciba como el nuevo centro.
Para llegar a Sol, una línea puede pasar por Fa sostenido desde abajo o por La bemol desde arriba.
De Do mayor a La menor, Do y Mi pueden mantenerse mientras Sol sube a La. Cambia el acorde con un solo movimiento.
Una voz sube por pasos y otra desciende con notas más largas. Ambas pueden cantarse por separado y coincidir al cerrar.
Durante seis subdivisiones iguales una mano toca en 1, 3 y 5. La otra toca en 1 y 4. Ambas reinician juntas.
Una línea agrupa pulsos de tres en tres y otra de cuatro en cuatro. Sus primeros tiempos vuelven a coincidir tras doce pulsos.
Un compás de 7/8 puede acentuarse en grupos de 2+2+3 o de 3+2+2. La duración total es la misma.
Una figura que empezaba en el tiempo 1 pasa a entrar una corchea después. Todas sus distancias internas se conservan.
Un bajo que entra 10 ms después del bombo deja aparecer el ataque del golpe antes del peso de la nota.
Una ráfaga de guitarra parece una sola línea. Al reducir la velocidad se oye que la tercera nota se repite antes del descenso.
Una pasada de cuatro notas rápidas seguida de una pausa permite distinguir la entrada y la salida del movimiento.
Una frase en dos cuerdas puede salir limpia en cada cuerda por separado y tropezar justo al pasar de una a otra.
En una guitarra, un solo ataque de púa seguido de un ligado ascendente y otro descendente produce tres alturas.
En un barrido, la púa cruza varias cuerdas en una dirección. La técnica economy aprovecha ese recorrido al cambiar de cuerda dentro de una línea.
Un dedo de la mano que suele pulsar golpea un traste agudo y se retira para dejar sonar una posición más baja.
El pulgar mantiene el bajo regular y un dedo agudo toca a contratiempo. Se perciben dos líneas con ritmos distintos.
Una sucesión de ataques rápidos sobre la misma altura puede dar sensación de continuidad aunque cada sonido se apague pronto.
Una variación pequeña del ángulo del aire puede dar más brillo y también alterar la altura. Una referencia permite separar ambos cambios.
En dos interpretaciones de una misma frase de quena, una nota breve antes de la llegada puede cambiar el carácter del remate.
En una pareja de sikus complementarios, la melodía pasa de una parte a otra. Si una llega tarde, aparece un hueco en la línea común.
Un salto de tres tubos permite reconocer si el aire se mantiene centrado o deja sonar otro tubo al pasar.
En cuatro semicorcheas de bombo repartidas entre dos pies, un pie más fuerte crea un acento en cada pareja.
Una mano sostiene el hi-hat, la otra toca la caja, un pie marca el bombo y el otro abre y cierra el hi-hat.
El mismo paradiddle cambia de color cuando los acentos se trasladan de la caja a los toms sin cambiar el orden de las manos.
Una melodía tocada al mismo nivel vuelve a destacar cuando el acompañamiento reduce su intensidad.
Un intervalo de 50 cents equivale a medio semitono del temperamento igual. Es menor que la distancia entre dos teclas contiguas de un piano estándar.
Una flauta y una cuerda pueden sostener la misma altura. El inicio del sonido y la evolución de sus armónicos ayudan a reconocerlas.
Un oscilador sinusoidal y uno de sierra a 220 Hz comparten la fundamental, pero la sierra contiene más armónicos.
Al bajar la frecuencia de corte de un paso bajo sobre una sierra, la nota mantiene su altura y pierde brillo.
La misma onda puede sonar como un punteo con entrada rápida y cola breve o como un fondo con entrada lenta y cola larga.
Un LFO a 5 Hz hace cinco ciclos por segundo. Si mueve la altura produce vibrato. Si mueve el volumen produce trémolo.
Una sinusoidal al pasar por una saturación suave adquiere armónicos. Igualar el nivel ayuda a distinguir el color del aumento de volumen.
Dos golpes separados por 12 dB pueden quedar más próximos si el compresor reduce sobre todo el fuerte. El ataque decide cuánto pasa al principio.
Tras una palmada, el delay devuelve repeticiones separadas y la reverb puede dejar una cola difusa de sala.
Un pad muy ancho puede perder fuerza al sumarse a mono si sus lados se cancelan parcialmente. El bajo del centro puede seguir estable.
Una curva de ocho compases abre el filtro hasta el estribillo. Al volver a reproducir se repite el recorrido en el mismo punto.
Un redoble se interrumpe medio pulso antes de entrar el bajo. La pausa ayuda a distinguir el comienzo de la nueva sección.
Una toma procesada parece más clara hasta que se reduce su nivel al de la toma original. Entonces se distingue mejor el efecto real.
A es una nota seca y B tiene eco. X repite una de las dos sin identificarla. Reconocer X comprueba si distingues el cambio.
Dos grabaciones del mismo fragmento muestran que el ruido aparece al cambiar de cuerda y desaparece al preparar antes el dedo.
Una reconstrucción puede coincidir con la referencia en pulso y melodía, pero diferir en duración del bajo. Esa diferencia orienta la siguiente revisión.
Al leer Do–Mi–Sol en silencio puedes imaginar el ascenso antes de tocarlo. El teclado confirma si la última nota era la esperada.
Recordar una forma A–B–A permite anticipar el regreso del tema incluso si se olvidan detalles de la sección central.
Una frase recordada al día siguiente sin volver a reproducirla ofrece otra prueba de memoria que repetirla diez veces seguidas.
Después de escuchar una frase una sola vez, sus pausas y acentos se pueden escribir antes de comprobar las alturas con el instrumento.
Mientras una voz sostiene una nota, la caja cambia de acento y el bajo sube. Son tres sucesos distintos en el mismo instante.
En Do mayor, una pausa después de Sol7 puede hacer que imagines Do antes de que llegue el acorde.
Una figura de tres notas que aparece en varios solos puede funcionar como inicio de frase o como respuesta según dónde se coloque.
Mientras suena la segunda frase, una anotación de cuatro pulsos y una flecha ascendente conserva la idea de la primera.
Al volver a tocar un motivo sin la grabación, el final puede conservar su altura y perder una pausa. La comparación revela qué falta.
Una línea sube cuatro semitonos y baja dos. Esa descripción funciona incluso si aún desconoces la tonalidad.
Con la nota Re como pedal en el bajo, una melodía que insiste en Si natural puede sugerir Re dórico frente a Re menor natural.
Una secuencia de acordes mayores paralelos puede sostenerse por un dibujo ascendente sin buscar una resolución dominante–tónica.
Una segunda cercana en el grave puede enturbiar el acorde. Al trasladarla al registro agudo se distingue otro color con las mismas clases de nota.
Una nota Mi mantenida por la melodía puede sonar como tercera de Do mayor o quinta de La menor. El acompañamiento cambia su función.
Una improvisación comienza con tres notas. La siguiente frase conserva el ritmo y convierte el último salto ascendente en uno descendente.
Sobre Re menor 7, Sol7 y Do mayor 7, una línea Fa–Fa–Mi enlaza los cambios con un movimiento mínimo.
Una sola altura puede generar varias respuestas al cambiar los acentos, las pausas y el lugar del primer ataque.
La melodía principal sostiene su última nota mientras una segunda línea comienza la respuesta. Las frases se cruzan sin empezar juntas.
Dos tomas con las mismas alturas pueden sugerir intenciones distintas al cambiar el peso y la duración de la nota de llegada.
Una melodía se demora antes de una llegada y recupera movimiento al continuar. La frase conserva una dirección aunque los pulsos se flexibilicen.
Si una frase se canta afinada pero falla al ejecutarse, conviene investigar el gesto instrumental además del oído.
Una melodía de piano pasa a la quena. El contorno permanece y algunas notas largas se acortan para dejar sitio a la respiración.
En un instrumento desconocido, encontrar dos alturas vecinas y un modo de detener el sonido ya permite construir una pregunta breve.
Dos rutas para el mismo pasaje pueden terminar en posiciones distintas. La segunda facilita el salto que abre la frase siguiente.
Un músico detecta que el ataque se ensucia al acelerar, aísla dos notas y vuelve a probarlas dentro de la frase.
El acento de un patrón de cajón puede reaparecer en el bajo aunque cambien las alturas y el timbre.
Dos intérpretes de una misma obra llegan a la nota final en momentos distintos. Comparar sus pausas revela una decisión de fraseo.
En una interpretación concreta de huayno, el remate de la quena puede responder al rasgueo. Otra comunidad puede resolver esa frase de otra manera.
En una versión de festejo, una figura de cajón puede complementarse con las palmas. Escuchar cada parte por separado aclara el diálogo.
Una soleá y unos tangos flamencos organizan el compás de manera distinta. Una misma entrada de guitarra cambia de función según el palo.
Sobre un blues, el solista puede repetir una llamada y contestarla al cambiar el acorde. El final de la frase orienta la escucha.
Un riff con las cuerdas graves apagadas junto al puente deja huecos entre ataques. Abrirlas en el estribillo aumenta el contraste.
Un patrón de bajo idéntico gana movimiento cuando cambia el filtro cada dos pulsos. La automatización también forma parte de la interpretación.
Un tema pasa de las cuerdas a los vientos. Aunque las notas coincidan, cambia su relieve frente al acompañamiento.
Una nota sostenida puede crear espera antes de un corte de escena. Resolverla después del corte cambia la relación entre música e imagen.
Un patrón estudiado con su intérprete puede dialogar con una textura electrónica nueva. Documentar la fuente permite explicar la adaptación.
Un sonido que parece complejo puede partir de una sierra filtrada con una envolvente rápida. Primero se reconoce el ataque y luego el color.
Detrás de un bajo distorsionado puede seguir sonando una sinusoidal estable. Al retirar la capa media se descubre qué sostenía el peso.
Dos tomas del mismo golpe separadas unos milisegundos pueden perder cuerpo al sumarse. Comparar sus ataques ayuda a investigar el desfase.
Una versión con la etiqueta «final» puede ganar por expectativa. Ocultar los nombres y equilibrar el nivel permite contrastar esa preferencia.
Una transcripción mantiene todas las alturas pero anticipa la primera nota de cada compás. El error está en el tiempo.
En una toma sin detenerse, una nota perdida puede recuperarse al volver al pulso del siguiente compás.
Una rutina de diez minutos puede incluir recordar una frase, corregir un salto y grabar una toma completa.
Aprender ocho notas en cinco minutos y recordarlas al día siguiente aporta más información que medir solo el primer intento.
Una figura guardada mentalmente como «respuesta descendente de tres notas» se recupera por función aunque cambie de tonalidad.
Una referencia deja una pausa antes de cada respuesta. Trasladar esa idea a otro ritmo y otra melodía permite conservar el principio.
Reconocer nueve intervalos ascendentes y solo cinco descendentes en diez pruebas de cada tipo revela qué conviene repasar.
Una grabación puede mostrar que los movimientos se amplían al subir el tempo justo donde se pierde la regularidad.
Un proyecto inicial de zampoña puede reunir el mapa de tubos, una frase breve y dos tomas que documenten el cambio entre ellas.
Una referencia nueva se convierte en un mapa, una transcripción y una interpretación propia. Cada resultado permite revisar una habilidad diferente.`.split('\n');
 const instrumentExamples=`En la sexta cuerda estándar, Mi al aire y Mi en el traste 12 están a una octava.|Dos corcheas en la misma cuerda pueden sonar desiguales si la segunda entra con más púa.|Tras tocar La, una cuerda grave que sigue sonando puede enturbiar la pausa.|El Mi de la primera cuerda al aire también aparece en la segunda, traste 5, con otro color.|Un bend de un tono desde Sol busca la altura de La.|Una nota mantenida puede oscilar despacio o deprisa con la misma amplitud.|En la primera cuerda, pasar del traste 5 al 7 con un ligado evita otro golpe de púa.|Un barrido por tres cuerdas deja oír tres notas sucesivas si cada una termina a tiempo.|Un dedo de la mano de la púa puede hacer sonar el traste 12 antes de volver al 7.|Un mismo riff puede contestar al solista durante los huecos de la melodía.
Una nota pulsada cerca del puente suele sonar más brillante que sobre la boca.|El Sol escrito para la primera cuerda puede localizarse en su tercer traste en afinación estándar.|El pulgar inicia el bajo y tres dedos reparten Mi, Sol y Do en las cuerdas agudas.|Una cejilla parcial puede sostener dos notas mientras otro dedo cambia la melodía.|Un rasgueo ligero entre dos acentos permite escuchar el movimiento sin perder el pulso.|Un bajo en el primer tiempo puede seguir resonando bajo tres notas agudas.|El pulgar cambia de bajo mientras los otros dedos repiten una nota aguda.|Un ligado ascendente breve antes de la nota larga funciona como adorno.|La voz superior asciende mientras el bajo desciende por pasos.|Dos versiones de una frase con el mismo ritmo se distinguen por cómo decae su última nota.
Dos cuerdas afinadas pueden adquirir colores distintos al cambiar el punto de pulsación.|En Mi menor abierto, las dos cuerdas más agudas pueden resonar sin pisarlas.|El movimiento de la mano continúa en el aire aunque falte un golpe del patrón.|Un pulgar alterna los bajos mientras el índice toca una respuesta a contratiempo.|Una forma de Sol con cejilla móvil en el traste 2 suena en La en afinación estándar.|Mantener un dedo como referencia entre dos posiciones reduce el recorrido del cambio.|En Drop D, la sexta cuerda baja de Mi a Re y cambia la posición de los bajos.|Una pausa con las cuerdas apagadas puede ocupar el lugar de una caja.|Una melodía aguda y un bajo alterno sugieren dos intérpretes con una sola guitarra.|Un micrófono frente a la boca y otro orientado al traste 12 captan balances diferentes.
Un pequeño cambio de ángulo puede convertir el soplo sobre la escotadura en una nota clara.|Dos quenas de afinación distinta pueden dar alturas diferentes con los mismos agujeros cubiertos.|Una pausa al acabar la respuesta deja completa la llamada siguiente.|Una nota puede elevarse si aumenta la presión del aire aunque los dedos sigan quietos.|Dos notas con lengua suave tienen inicios más separados que dos notas ligadas.|Una misma posición puede producir un sonido más agudo al cambiar el chorro de aire.|Entre un sonido grave y otro agudo se oye una nota intermedia si los dedos llegan a destiempo.|Una oscilación breve al final de la nota deja su inicio estable.|En una versión de huayno, un giro final puede responder al patrón del acompañamiento.|Dos interpretaciones del mismo motivo revelan qué pausas pertenecen a tu fraseo.
La flauta dulce guía el aire por un canal y la travesera lo recibe sobre el borde de la embocadura.|Un inicio con demasiado aire puede sonar difuso antes de estabilizarse.|La posición para Fa puede variar entre flautas dulces de sistema alemán y barroco.|Una nota larga permite oír si el final sube o baja respecto a la referencia.|Una frase de cuatro compases puede respirar tras el segundo sin cortar una palabra musical.|Un ataque parecido a «tu» separa más las notas que una emisión ligada.|Un cambio de registro puede requerir otra digitación además de un ajuste del aire.|La alternancia rápida de dos alturas vecinas adorna una nota larga.|Una pequeña bajada de intensidad hace que la respuesta parezca terminar.|En una pieza corta, repetir el mismo final con otra articulación cambia su carácter.
Un tubo largo suele producir una nota más grave que uno corto de construcción similar.|Un ataque claro deja percibir la altura desde el comienzo del soplo.|Dos tubos vecinos permiten enlazar notas con un recorrido pequeño.|Si dos tubos producen unísonos próximos, se pueden oír pulsaciones lentas al sonar juntos.|Una pausa breve entre dos grupos de notas permite retomar el segundo con claridad.|Tres notas de la misma altura pueden formar un patrón largo, corto, corto.|En una pareja de sikus complementarios, una parte toca la primera nota y la otra completa la frase.|Un salto que omite dos tubos puede delatarse por un soplo accidental en el tubo intermedio.|La misma melodía puede acentuarse de manera distinta según la agrupación que la interpreta.|Si falta una altura en el instrumento disponible, otra disposición de la melodía puede preservar su contorno.
Tras el primer golpe, el rebote puede iniciar el segundo sin otro movimiento grande.|Con cuatro pulsos de bombo caben ocho corcheas regulares de hi-hat.|Bombo en 1 y 3 y caja en 2 y 4 forman una base sencilla de cuatro tiempos.|En un paradiddle simple, derecha, izquierda, derecha, derecha se invierte en la segunda mitad.|Dos cajas suaves entre golpes fuertes hacen audible la subdivisión sin desplazar el acento.|El mismo final de cuatro golpes puede recorrer caja y toms sin cambiar su ritmo.|La mano mantiene corcheas mientras el pie añade un golpe entre dos de ellas.|Dos pies alternados pueden repartir cuatro semicorcheas de bombo.|Tres golpes equidistantes de una mano se superponen a dos del pie en el mismo tiempo.|Una estrofa con platos suaves deja margen para abrirlos en el estribillo.
Do está a la izquierda de cada grupo de dos teclas negras.|La izquierda sostiene Do mientras la derecha toca cuatro notas separadas.|En Do mayor, Mi y Fa son vecinos sin tecla negra entre ambos.|Do, Mi y Sol juntos forman un acorde de Do mayor.|Do, Mi y Sol sucesivos dibujan ese mismo acorde como línea.|Cuatro notas cortas dejan más hueco que esas mismas notas enlazadas.|Si el pedal sigue abajo al cambiar de acorde, se mezclan las dos armonías.|Do–Sol en la izquierda y Mi en la derecha abren el acorde entre registros.|Una pregunta en tres teclas blancas puede recibir una respuesta con las mismas alturas en orden inverso.|El acompañamiento puede mantener el pulso mientras la melodía destaca con un ataque distinto.
En un bajo estándar de cuatro cuerdas, el quinto traste de Mi da La como la siguiente cuerda al aire.|La misma nota pulsada más cerca del puente suele tener un ataque más definido.|La cuerda grave puede seguir vibrando al pasar a la aguda si nadie la apaga.|Un bajo apenas detrás del bombo produce otra sensación que un ataque coincidente.|Sobre Do mayor, pasar de Do a Mi cambia el bajo sin cambiar las notas del acorde.|Do–Mi–Sol–Fa sostenido puede conducir a Sol en el siguiente compás.|El golpe del pulgar y el tirón de una cuerda aguda generan transientes distintos.|Una llegada a La mediante deslizamiento deja oír el recorrido desde Sol.|Un acorde abierto una octava más arriba permite distinguir mejor sus voces graves.|La duración del último bajo antes del estribillo puede ser tan importante como su altura.
Un golpe central y otro cerca del borde de un cajón producen colores distintos.|Un pie mantiene el pulso mientras las manos reparten dos ataques por tiempo.|El grave puede marcar la llegada y el agudo contestar entre pulsos.|Alternar manos en una misma superficie deja oír si una acentúa sin querer.|En una grabación de festejo se puede seguir cómo el patrón del cajón dialoga con las palmas.|En una interpretación de landó, las pausas del cajón dejan oír las entradas de la guitarra.|La misma figura cambia de color al pasar del cajón a la campana.|Tres golpes regulares contra dos vuelven a coincidir al empezar otro ciclo.|Un golpe suave entre dos acentos hace que los fuertes destaquen sin subir todo el patrón.|Si voz y percusión acentúan el mismo final, el conjunto puede cerrar con claridad.
Un La al aire sirve de referencia para comparar otra posición que produzca ese La.|La misma cuerda responde de forma distinta al variar la velocidad del arco.|Una pequeña variación de la posición del dedo cambia la afinación en un diapasón sin trastes.|Si el arco cambia de cuerda antes que la mano izquierda, puede colarse una nota al aire.|Dos alturas bajo un solo arco pueden oírse como una palabra continua.|Una misma nota puede estar disponible en otra cuerda y en otra posición de la mano.|Una oscilación lenta de altura se percibe diferente de una oscilación más ancha.|Al tocar dos cuerdas a la vez se puede escuchar si el intervalo se mantiene estable.|Un ataque separado y otro ligado cambian cómo se percibe el ritmo escrito.|Un final con menos velocidad de arco puede dar otra sensación de cierre.
En una trompeta en Si bemol, un Do escrito suena Si bemol de concierto.|Dos inicios parecidos pueden diferir en cuánto aire se oye antes de la altura estable.|Una pausa tras la cuarta nota puede dejar entera la segunda mitad de la frase.|Una trompeta puede dar varias alturas con la misma combinación de válvulas.|Una nota larga contra una referencia deja oír una desviación que pasa inadvertida en una escala rápida.|La misma frase con ataques separados destaca más cada pulso.|Una nota aguda puede necesitar otro ajuste de embocadura aunque conserve la duración de la grave.|Un acento en la tercera nota convierte el principio de la frase en preparación.|Una respuesta de dos notas puede imitar el ritmo del solista y cambiar las alturas.|Un acorde del grupo se aclara cuando cada voz distingue su entrada y su final.
Una melodía demasiado alta puede resultar cómoda al bajarla varios semitonos.|Respirar al final de una palabra mantiene unido el texto de la frase.|Una vocal sostenida puede empezar afinada y caer al final.|La misma altura cantada sobre «i» y sobre «o» tiene un color diferente.|Una consonante tardía puede hacer que dos voces parezcan entrar en momentos distintos.|Dos sílabas enlazadas suenan distintas de dos sílabas con ataques separados.|Una nota larga puede crecer y volver al nivel inicial sin cambiar su altura.|Do–Re–Mi junto a Mi–Fa–Sol crea una sucesión de terceras.|Una respuesta improvisada puede conservar las vocales de la pregunta y cambiar el ritmo.|Una pausa antes de la palabra principal cambia el sentido expresivo de la frase.
En un charango de diez cuerdas agrupadas en cinco órdenes, cada orden reúne dos cuerdas.|Pulsar un par de cuerdas de forma desigual puede producir dos inicios perceptibles.|Un traste por encima de una cuerda al aire sube un semitono en un diapasón cromático.|Un rasgueo descendente acentuado y otro ascendente suave crean dos pesos distintos.|Dos posiciones del mismo acorde pueden dejar notas agudas diferentes en primer plano.|Un punteo breve puede contestar a una voz sin duplicar todas sus notas.|Repetir un ataque sobre un mismo orden prolonga la impresión de una nota.|Cortar las cuerdas justo antes del siguiente acento hace más clara la pausa.|Dos versiones locales de la misma melodía pueden diferir en sus acentos y remates.|Un primer rasgueo presenta el acorde y un punteo agudo responde al final del compás.
Una misma tecla MIDI puede disparar una onda de sierra o una sinusoidal según el preset.|Una entrada de 5 ms suena inmediata frente a una de 300 ms con la misma nota.|Al bajar el corte de un filtro paso bajo se atenúan los armónicos agudos de una sierra.|Con una sola voz disponible, una nota nueva puede interrumpir la anterior aunque ambas teclas sigan pulsadas.|Un LFO asignado al volumen produce trémolo. El mismo movimiento aplicado al corte de un filtro cambia el brillo.|Dos notas MIDI de distinta velocidad suenan igual de fuertes si el instrumento no usa esa información para el nivel.|Aumentar la modulación de frecuencia cambia los componentes del sonido. Recorrer una tabla cambia la forma de onda leída.|Una reverb antes de una distorsión puede volverse áspera también durante la cola.|Un patrón de cuatro notas cambia de acento si una de ellas recibe más velocidad y el instrumento responde a ella.|Un macro de brillo con recorrido limitado permite abrir el lead en el estribillo y volver al sonido inicial.`.split('\n').map(line=>line.split('|'));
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
 const firstTerms=[
  'Capa · parte que puedes seguir por separado|Mezcla · varias partes sonando juntas',
  'Pulso · latido regular|Clic · sonido que te ayuda a mantenerlo',
  'Altura · grave o agudo|Intensidad · fuerte o suave',
  'Referencia · nota que quieres igualar|Desvío · cuánto te separas de ella',
  'Frecuencia · vibraciones por segundo, en Hz|Octava · duplicar o dividir la frecuencia entre dos',
  'Semitono · salto a la tecla vecina|Tono · dos semitonos',
  'Unísono · misma altura|Tercera mayor · cuatro semitonos|Quinta justa · siete semitonos|Octava · doce semitonos',
  'Referencia · primera nota conocida|Intervalo · distancia que vas a reproducir',
  'Memoria inmediata · retener unos sonidos durante una pausa',
  'Contorno · recorrido de las notas|Flechas · sube, baja o se mantiene',
  'Tónica · nota que se siente como punto de descanso',
  'Escala · notas ordenadas|Patrón · secuencia de saltos que puedes repetir',
  'Menor natural · patrón de pasos 2, 1, 2, 2, 1, 2, 2 en semitonos',
  'Grado · lugar de una nota en la escala|Primer grado · tónica',
  'Pentatónica · escala de cinco notas distintas',
  'BPM · pulsos por minuto|Intervalo de tiempo · segundos entre dos marcas',
  'Compás · grupo de pulsos|Uno · primer pulso de cada grupo',
  'Subdividir · repartir un pulso en partes iguales|Corcheas · dos por negra|Semicorcheas · cuatro por negra',
  'Silencio · tiempo que cuentas aunque no toques',
  'Acento · golpe que destaca entre los demás'
 ];
 function keyIdeas10(title,lesson){
  const line=firstTerms[lesson]||concepts10.find(([re])=>re.test(title))?.[1];
  if(!line)return '';
  return '<dl>'+line.split('|').map(x=>{
   const [name,role]=x.split(' · ');return '<dt>'+esc(name)+'</dt><dd>'+esc(role)+'</dd>';
  }).join('')+'</dl>';
 }
 function opening10(meaning,example,goal,guide){
  return '<div class="concept10"><b>¿De qué trata?</b><p class="meaning10">'+esc(meaning)+'</p>'+
   '<div class="example10"><b>Ejemplo</b><p>'+esc(example)+'</p></div>'+
   '<b>Qué aprenderás</b><p class="goal10">'+esc(goal)+'</p>'+
   '<details><summary>Conceptos y guía paso a paso</summary>'+guide+'</details></div>';
 }
 const explainRoute=renderRoutes;
 renderRoutes=()=>{
  explainRoute();
  const heading=$('v4LessonPanel')?.querySelector('h2');
  if(!heading)return;
  const t=ACADEMIES[routeIndex].topics[v4Lesson],intro=instrumentMeaning[routeIndex][v4Lesson];
  const example=instrumentExamples[routeIndex][v4Lesson];
  const guide=keyIdeas10(t[0])+'<ol><li>Escucha o toca una primera versión a un ritmo cómodo.</li><li>'+esc(t[v4Level+1])+'</li><li>Compara las dos tomas. ¿Qué cambió?</li></ol><b>Recuerda</b> '+esc(t[5]);
  heading.insertAdjacentHTML('afterend',opening10(intro,example,t[v4Level+1],guide));
  const prior=v4Level? [v4Level-1,v4Lesson] : v4Lesson?[0,v4Lesson-1]:null;
  if(prior){
   const [level,topic]=prior,base=ACADEMIES[routeIndex].topics[topic];
   const ref=document.createElement('details');
   ref.innerHTML='<summary>Repasar · '+esc(v4Labels[level])+' · '+esc(base[0])+'</summary><p>'+esc(base[level+1])+'</p><button>Abrir práctica anterior</button>';
   ref.querySelector('button').onclick=()=>{stopAudio();v4Level=level;v4Lesson=topic;renderRoutes()};
   heading.nextElementSibling.append(ref)
  }
 };
 function brief10(l){
  const guide=keyIdeas10(current===139?'LFO':l.title,current)+'<p>'+esc(l.example)+'</p><ol><li>'+esc(l.method)+'</li><li>'+esc(l.task)+'</li><li>'+esc(l.passage)+'</li></ol><p>'+esc(l.error)+'</p><b>Recuerda</b> '+esc(l.memo);
  return opening10(lessonMeaning[current],musicalExamples[current],l.goal,guide)+recall(current+1);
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
  if(reviewStack.length&&reviewStack.at(-1).to!==n)reviewStack.length=0;
  if(reviewStack.length){
   const back=document.createElement('button');back.id='return10';back.textContent='↩ Volver a la clase '+reviewStack.at(-1).from;
   back.onclick=()=>jump(reviewStack.pop().from-1);$('quick').prepend(back)
  }
  $('quick').querySelectorAll('[data-recall]').forEach(b=>b.onclick=()=>{
   const to=+b.dataset.recall;reviewStack.push({from:n,to});jump(to-1)
  });
  const mode=document.createElement('select');mode.setAttribute('aria-label','Cómo aprender');
  ['Aprender','Escuchar a ciegas','Practicar','Desafío','Reconstruir'].forEach(x=>mode.add(new Option(x)));
  $('quick').querySelector('.concept10').after(mode);
  mode.onchange=()=>{
   if(mode.selectedIndex===1)return jumpToLab('ear');
   if(mode.selectedIndex===2)return $('goLab').click();
   if(mode.selectedIndex===4)return jumpToLab('reference');
   const test=mode.selectedIndex===3;
   course.classList.toggle('challenge',test);
   $('quick').querySelector('.concept10').hidden=test;
   $('tip10').textContent=test?l.task:l.method;
  };
  course.classList.remove('challenge');
  $('back10').disabled=!current;$('next10').disabled=n===200;
  act('back10',()=>jump(current-1));act('next10',()=>jump(current+1));
  for(const [id,k] of [['hear10','demoA'],['hearB','demoB']])act(id,()=>{$(k).click();$('tip10').textContent=$('demoExplain').textContent});
  if(n===154||n===159){
   $('hearB').textContent='2 · Comprobar';
   $('tip10').textContent='A y B reproducen la misma frase. '+(n===154?'Reconstrúyela en silencio antes de comprobar.':'Espera unos segundos y cántala de memoria antes de comprobar.');
   act('hear10',()=>{$('demoA').click();$('tip10').textContent='Recuerda la frase sin volver a oírla. Cuando tengas tu versión, pulsa Comprobar.'});
   act('hearB',()=>{$('demoB').click();$('tip10').textContent='Es la misma frase de A. Compara las alturas y pausas con lo que recordabas.'})
  }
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
  $('start10').parentElement.insertAdjacentHTML('afterend','<label>Orden <select id="order10"><option>Aprender paso a paso</option><option>Repasar directamente</option></select></label><p class="note" id="preview10"></p>');
  function schedule(){
   const ids=paths[+$('path10').value][1],minutes=mins[+$('minutes10').value];
   const queue=$('order10').selectedIndex?[...new Set(ids)]:learningOrder(ids);
   const list=queue.slice(0,Math.ceil(minutes/5));
   $('preview10').textContent='En esta sesión · '+list.map(n=>n+' '+LESSONS[n-1].title).join(' → ');
   return {list,minutes}
  }
  for(const id of ['minutes10','order10','path10'])$(id).onchange=schedule;
  schedule();
  act('start10',()=>{
   const {list,minutes}=schedule();
   session={list,i:0,end:Date.now()+minutes*60000};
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
   const range=direction?select('Intervalos disponibles',[['Cuatro de esta clase',0],['Práctica libre · todos',1]]):null;
   const initial=[0,4,7,12];
   const root=k==='interval'?select('Raíz',[['Raíz al azar',0],...Array.from({length:12},(_,i)=>[N(i+60),i+60])]):null;
   const piano=(notes=[])=>{
    const svg=$('chart10');svg.innerHTML='';
    const key=(v,x,w,h,black)=>{const el=document.createElementNS(svg.namespaceURI,'rect');for(const [k,val] of Object.entries({x,width:w,height:h,rx:2,fill:notes.includes(v)?'#69e4c2':black?'#1c2937':'#dceafa'}))el.setAttribute(k,val);
     el.style.cursor='pointer';el.onclick=()=>tone((rootNote||60)+(direction?.value==='-1'?-v:v));svg.append(el)};
    pool.forEach((v,i)=>key(v,i*35,33,80,false));[1,3,6,8,10].forEach((v,i)=>key(v,[25,60,130,165,200][i],19,48,true))
   };
   if(direction){
    direction.hidden=true;piano();direction.onchange=root.onchange=()=>{seq=[];piano();say('Pulsa Nuevo.')};
    const lib=document.createElement('details');mount(lib,'<summary>Escuchar por semitonos</summary>');controls.append(lib);
    intervals.forEach((label,i)=>action(i+' · '+label,()=>{play();seq=[];rootNote=+root.value||60;tone(rootNote);tone(rootNote+(+direction.value||1)*i,+direction.value?.45:0);piano([0,i])},lib))
   }
   const listen=()=>{const c=play();imagining=false;generation=audioEpoch;seq.forEach((v,i)=>tone(rootNote+v*(Number(direction?.value)||1),.04+(direction?.value==='0'?0:i*.42),.33,wave.value,.45));ready=c.currentTime+.41+(direction?.value==='0'?0:(seq.length-1)*.42);answer=[];if(direction)piano();else bars(seq.map((v,i)=>[i/seq.length,0,24]));say('Escucha hasta el final. Después elige '+(k==='interval'?'la distancia.':'las notas en orden.'))};
   action('▶ Nuevo',()=>{
    const opts=range?.selectedIndex?intervals.map((_,i)=>i):initial,miss=rounds.find(r=>!r.ok&&opts.includes(+r.key.split(' · ')[1]));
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
   },grid));
   if(direction){
    const choices=controls.querySelectorAll('details button');
    range.onchange=()=>{
     const free=!!range.selectedIndex;
     direction.hidden=!free;direction.selectedIndex=0;direction.onchange();
     Array.from(grid.children).forEach((b,i)=>{b.hidden=choices[i].hidden=!free&&!initial.includes(i)})
    };
    range.onchange()
   }
   say('Pulsa Nuevo para iniciar.');return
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
