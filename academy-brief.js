/* Academy v323 */
// Loaded only on demand from Composition 01. Semiquavers, C4 = MIDI 60.
'use strict';
window.vdBrief=function(panel,{box,tools,context,stop:stopAll,transfer,progress,save}){
 const chords=[['Am',[57,60,64],'A3 · C4 · E4','Melancolía'],['F',[53,57,60],'F3 · A3 · C4','Calidez'],
  ['C',[60,64,67],'C4 · E4 · G4','Apertura'],['G',[55,59,62],'G3 · B3 · D4','Movimiento']];
 const hook=[[76,79,81],[76,79,77],[76,79,84],[83,79,74,76]];
 const kit=[['Kick',36,[0,7,11]],['Clap',39,[8]],['Closed Hi-Hat',42,[0,2,4,6,8,10,12,14]],['Open Hat',46,[6,14]]];
 const initial=()=>kit.map(([, ,steps])=>steps.reduce((mask,s)=>mask|(1<<s),0));
 const moods=[
  ['Nostalgia','nostálgica','Am – F – C – G','Deja respirar la frase. Prueba un Pad suave y una entrada gradual de Drums.'],
  ['Alegría','alegre','C – G – Am – F','Prueba ataques cortos, acentos a contratiempo y una entrada temprana del Hook.'],
  ['Oscuridad','oscura','Am – F – Dm – Em','Prueba un registro grave, pocos golpes y un Bass que aparezca por sorpresa.'],
  ['Calma','tranquila','C – Am – F – G','Alarga las notas, quita golpes y deja que la última frase se apague.']
 ];
 const voices=[['Piano','vpiano','V-Piano'],['Guitarra','vguitarpro','V-Guitar Pro'],['Synth','shine','Vigilio Synth'],['Voz','vpiano','V-Piano como guía para cantar']];
 const timbres=[['Piano','vpiano'],['Synth Lead','shine'],['Pad','cloud'],['Sub · estilo 808','pure']];
 const parts=[
  ['Intro',0,8,['Pad','Melody'],'Presenta la melodía sobre acordes sostenidos.'],
  ['Verso',8,8,['Drums','Pad','Melody'],'Entran Kick y Clap. Deja espacio entre golpes.'],
  ['Build-up',16,8,['Drums','Pad','Melody'],'Suma Closed Hi-Hat para anticipar el Hook.'],
  ['Hook',24,16,['Drums','Bass','Pad','Melody'],'Entran Bass y Open Hat. El motivo se mantiene.'],
  ['Outro',40,8,['Melody'],'Retira el acompañamiento y deja Melody sola.']
 ];
 const lessons=[
  ['Acordes','Pad','Escucha un acorde por compás. Sus tres notas empiezan juntas. Am establece el color menor. F y C lo abren y G conduce a la vuelta. Estas sensaciones dependen del contexto.'],
  ['Hook','Melody','Un gancho puede ser una melodía, ritmo, frase vocal, riff o sonido. Canta E5 y G5 en los tres primeros compases. Cambia la llegada a A5, F5 y C6. Los huecos dejan respirar la frase.'],
  ['Timbre','Melody','Compara La4 (A4, 440 Hz) con la misma duración y velocidad. El piano decae, el Lead se sostiene y el Pad entra poco a poco. El Sub es una aproximación sintetizada. Prueba A2 para oírlo en registro grave.'],
  ['Drum Rack','Drums','Cada cuatro casillas empieza un pulso. Activa golpes y escucha. El Clap del tercer pulso sugiere medio tiempo. Kick da impacto, Closed Hi-Hat velocidad y Open Hat acentos.'],
  ['Melodía y acordes','Pad Melody','Primero escucha Pad y después Todo. Sigue el contorno del Hook. En el compás 3 la subida hasta C6 abre el registro sin cambiar el comienzo.'],
  ['Entrada del ritmo','Drums Pad Melody','Compara los compases 1–2 y 3–4. Drums entra a mitad de la frase. ¿Se nota el cambio aunque el tempo siga igual?'],
  ['Contraste','Drums Bass Pad Melody','Escucha las cuatro capas. Después quita el Bass con el control de abajo. Decide si ese peso ayuda al piano o le quita protagonismo.']
 ];
 const state=progress.nocturna??={};
 const bpmOK=n=>Number.isInteger(n)&&n>=60&&n<=180;
 let bpm=bpmOK(state.bpm)?state.bpm:140,mood=moods[state.mood]?state.mood:0,voice=voices[state.voice]?state.voice:0;
 let pattern=Array.isArray(state.pattern)&&state.pattern.length===4&&state.pattern.every(Number.isInteger)?state.pattern.slice():initial();
 let tab=0,example=0,section=0,solo='',timbre=0,low=false,noBass=false,score,source,token=0,frame,analysis,disposed=false;
 const q=s=>panel.querySelector(s);
 panel.innerHTML=`<style>
 #briefLab{--bc:var(--vd-mint,#62ebc0);--bl:color-mix(in srgb,currentColor 20%,transparent);border-block:1px solid var(--bl);padding:10px 0;margin-bottom:10px}
 #briefLab p{margin:7px 0}#briefLab h4{margin:12px 0 4px;font-size:14px}
 #briefLab .bt{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px;font-variant-numeric:tabular-nums}
 #briefLab #bbpm{font-size:12px}
 #briefLab .bwave{width:100%;height:73px;display:block;background:#0d1722;border-radius:7px}
 #briefLab .blanes{display:grid;grid-template-columns:54px repeat(12,minmax(0,1fr));gap:2px;align-items:center;font-size:11px;margin-bottom:6px}
 #briefLab .blanes span{height:17px;border-radius:2px;background:var(--bl)}
 #briefLab .blanes span.active{outline:1px solid currentColor}
 #briefLab .bf{padding:10px;border-radius:8px;background:color-mix(in srgb,var(--bc) 8%,transparent);margin:8px 0}
 #briefLab .bf b{display:block;margin-bottom:4px}
 #briefLab .bfields{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(120px,100%),1fr))}
 #briefLab label{display:grid;gap:4px}#briefLab input{width:100%;accent-color:var(--bc)}
 #briefLab button{overflow-wrap:anywhere;white-space:normal;min-height:34px}
 #briefLab button[aria-pressed=true]{border-color:var(--bc)}
 #briefLab details{padding:7px;border:1px solid var(--bl);border-radius:7px}
 #briefLab summary{cursor:pointer;font-weight:650}
 #briefLab .bscroll{overflow-x:auto;max-width:100%;margin:9px 0;scrollbar-width:thin}
 #briefLab .bseq{display:grid;grid-template-columns:88px repeat(16,minmax(29px,1fr));gap:3px;align-items:center;min-width:606px;font-size:11px}
 #briefLab .bseq button{padding:0;min-height:35px}#briefLab .bseq [aria-pressed=true]{background:var(--bc);color:#091920}
 #briefLab .bseq .beat{border-left:2px solid #8abafa}
 #briefLab .bseq .now{outline:2px solid #ffbc55;outline-offset:-2px}
 #briefLab .bseq b{position:sticky;left:0;background:var(--vd-panel,#162333);padding:4px;z-index:1}
 #briefLab .bmap{position:relative;min-width:480px}
 #briefLab svg{display:block;width:100%}
 #briefLab .bhead{position:absolute;top:0;bottom:0;width:2px;background:#ffca61;pointer-events:none}
 #briefLab .bstrip{display:grid;grid-template-columns:repeat(5,1fr);align-items:end;gap:4px;height:110px}
 #briefLab .bstrip button{padding:3px;font-size:11px;height:var(--size);border-bottom:4px solid var(--bc)}
 #briefLab .bstrip span{display:block}
 #briefLab .bline{display:flex;align-items:center;justify-content:space-between;gap:8px;border-bottom:1px solid var(--bl);padding:5px 0;font-size:12px}
 #briefLab .bline b{min-width:2em}#briefLab .bline span:last-child{text-align:right}
 #briefLab [role=status]{font-size:12px;display:block;margin:6px 0}
 @media(pointer:coarse){#briefLab button,#briefLab select{min-height:42px}}
 </style>
 <div class="briefTag">PROYECTO 01 · MELODIC TRAP</div><h3>Nostalgia nocturna</h3>
 <div class="bt"><b>La menor · 4/4</b><output id="bbpm"></output></div>
 <nav id="btabs" aria-label="Secciones de la clase"></nav>
 <div id="bbody"></div><output id="bmsg" role="status"></output>`;
 const body=q('#bbody'),say=msg=>q('#bmsg').textContent=msg,move=transfer(say);
 const note=(p,s,d,v)=>({p,s,d,v});
 function makeScore(count,at=0,arrange=false){
  const tracks=[];
  for(const name of ['Drums','Bass','Pad','Melody']){
   const notes=[];
   for(let i=0;i<count;i++){
    const bar=at+i,n=bar%4,start=i*16;
    const part=parts.findIndex(([,a,len])=>bar>=a&&bar<a+len);
    if(arrange?!parts[part][3].includes(name):!lessons[example][1].split(' ').includes(name))continue;
    if(name==='Drums'){
     if(!arrange&&example===5&&i<2)continue;
     kit.forEach(([,pitch],k)=>{
      if(arrange&&((part===1&&k>=2)||(part===2&&k===3)))return;
      for(let j=0;j<16;j++)if(pattern[k]&(1<<j))notes.push(note(pitch,start+j,1,[91,82,51,59][k]))
     })
    }else if(name==='Bass'){
     if(arrange||!noBass)notes.push(note([33,29,36,31][n],start,14,83))
    }else if(name==='Pad')chords[n][1].forEach(p=>notes.push(note(p,start,16,67)));
    else if(!arrange&&example===2)notes.push(note(low?45:69,0,12,82));
    else hook[n].forEach((p,j)=>notes.push(note(p,start+j*4,j===2&&n!==3?5:3,86)))
   }
   if(!notes.length)continue;
   const tone=name==='Pad'?'cloud':name==='Bass'?'pure':name==='Melody'?(!arrange&&example===2?timbres[timbre][1]:voices[voice][1]):undefined;
   const level=({vpiano:.46,cloud:.15,shine:.12})[tone];
   tracks.push({name,kind:name==='Drums'?'drum':'serum',tone,level,notes})
  }
  return {title:'Nostalgia nocturna · '+(arrange?count===48?'Arreglo':parts[section][0]:lessons[example][0]),scaleRoot:9,scaleMode:'minor',tsNum:4,tsDen:4,bpm,bars:count,exercise:true,arrangement:true,tracks}
 }
 function saveDesign(){
  Object.assign(state,{bpm,mood,voice,pattern:pattern.slice()});save()
 }
 function stop(){
  token++;cancelAnimationFrame(frame);analysis?.abort();analysis=null;
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  q('.bhead')?.remove();panel.querySelectorAll('.now').forEach(e=>e.classList.remove('now'));say('')
 }
 function group(parent,items,current,choose){
  const nav=document.createElement('nav');
  items.forEach((title,i)=>{
   const b=document.createElement('button');b.textContent=title;b.setAttribute('aria-pressed',i===current);
   b.onclick=()=>{stopAll();choose(i)};nav.append(b)
  });
  parent.append(nav)
 }
 const tabs=['Guía','Ejemplos','Arreglo','Prueba','Reto'];
 function go(i){
  stopAll();tab=i;solo='';draw();q('#btabs').scrollIntoView({block:'nearest'})
 }
 group(q('#btabs'),tabs,tab,go);
 function guide(){
  body.innerHTML=`<h4>¿Qué quieres que destaque?</h4>
  <p>Un brief describe tu intención en una frase. Elige una emoción, una velocidad y el instrumento que quieres seguir con el oído. Úsalo para decidir qué añadir y qué quitar.</p>
  <div class="bfields"><label>Emoción<select id="bmood"></select></label><label>Protagonista<select id="bvoice"></select></label></div>
  <label>Tempo · <output id="btempo"></output><input id="bspeed" type="range" min="60" max="180" step="1" value="${bpm}"></label>
  <div class="bf"><b id="bphrase"></b><div id="badvice"></div></div>
  <nav><button id="bcopy">Copiar brief</button><button id="bwrite">Usar en mi bitácora</button><button id="breset">Restaurar guía</button></nav>
  <p>El tempo y el protagonista se aplican a la práctica. La emoción orienta las sugerencias. Para comparar sin perderte, mantenemos Am – F – C – G en los siete ejemplos.</p>
  <details><summary>Analiza una referencia</summary>
  <p>Escoge una canción por una decisión concreta. En <i>Lucid Dreams</i> de Juice WRLD sigue el motivo frente a la batería. En <i>Faded</i> de Alan Walker compara la introducción con la sección más intensa. En <i>Too Many Nights</i> de Metro Boomin sigue los graves y el ritmo.</p>
  <p>¿Qué emoción percibes? ¿Cómo contarías el pulso? Tararea el Hook. ¿Qué timbre se reconoce primero? Anota cuándo entran y salen las pistas, dónde sube la energía, qué parece lejano y qué destaca en la mezcla.</p>
  <p>Prueba en el ejemplo 6 la idea de retrasar la entrada del ritmo. Conserva tus propias notas. Puedes usar una referencia para el arreglo y otra para la mezcla.</p></details>
  <details><summary>Del brief a la mezcla</summary><p>Elige una intención y escríbela. Escucha una referencia. Compón acordes y melodía. Elige timbres, construye Drums y Bass, organiza las secciones y ajusta la mezcla antes del mastering. Si ya tienes una melodía, puedes empezar por ella.</p></details>
  <nav><button class="go" id="bnext">Escuchar los ejemplos →</button></nav>`;
  for(const [id,items,index] of [['#bmood',moods,mood],['#bvoice',voices,voice]]){
   items.forEach(([name],i)=>q(id).add(new Option(name,i)));q(id).selectedIndex=index
  }
  function update(){
   mood=q('#bmood').selectedIndex;voice=q('#bvoice').selectedIndex;bpm=+q('#bspeed').value;
   tempo();q('#btempo').textContent=bpm+' BPM';
   q('#bphrase').textContent='Quiero una canción '+moods[mood][1]+' a '+bpm+' BPM con '+voices[voice][0].toLowerCase()+' al frente.';
   q('#badvice').textContent='Prueba '+moods[mood][2]+'. '+moods[mood][3]+' Escucharás '+voices[voice][2]+'.'
  }
  q('#bspeed').oninput=update;
  for(const el of body.querySelectorAll('input,select'))el.onchange=()=>{update();saveDesign()};
  update();
  q('#breset').onclick=()=>{bpm=140;mood=voice=0;saveDesign();draw()};
  q('#bcopy').onclick=async()=>{
   try{await navigator.clipboard.writeText(q('#bphrase').textContent);say('Brief copiado.')}
   catch{const r=document.createRange();r.selectNodeContents(q('#bphrase'));const selection=getSelection();selection.removeAllRanges();selection.addRange(r);say('Copia la frase seleccionada.')}
  };
  q('#bwrite').onclick=()=>{
   const el=box.querySelector('#c-brief'),phrase=q('#bphrase').textContent;
   if(!el.value.includes(phrase)){
    if(el.value.length+phrase.length+1>el.maxLength)return say('No hay espacio en la bitácora. Copia la frase por separado.');
    el.value+=(el.value?'\n':'')+phrase;el.dispatchEvent(new Event('input'))
   }
   el.closest('details').open=true;el.focus();el.scrollIntoView({block:'center'})
  };
  q('#bnext').onclick=()=>{example=0;go(1)}
 }
 function tempo(){q('#bbpm').textContent=bpm+' BPM · 4 compases ≈ '+(960/bpm).toFixed(2)+' s'}
 const pitches='C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ');
 const noteName=p=>pitches[p%12]+(Math.floor(p/12)-1);
 function map(){
  const area=q('.bmap');if(!area)return;
  const pal=window.vdThemePalette(),len=score.bars*16;
  const tracks=score.tracks,keys=tracks.length===1&&tracks[0].kind!=='drum';
  const rows=[],names=[],notes=tracks.flatMap(t=>t.notes);
  if(keys){
   const ps=notes.map(n=>n.p),hi=Math.max(...ps)+1,lo=Math.min(...ps)-1;
   for(let p=hi;p>=lo;p--){rows.push(notes.filter(n=>n.p===p));names.push(noteName(p))}
  }else for(const t of tracks){rows.push(t.notes);names.push(t.name)}
  const h=keys?18:48,w=score.bars===1?300:576,dx=w/len;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 '+(w+68)+' '+(20+rows.length*h));
  svg.setAttribute('role','img');svg.setAttribute('aria-label',(keys?'Piano Roll · ':'Arrangement · ')+names.join(' '));
  area.style.minWidth=score.bars===1?'250px':'490px';
  const rect=(x,y,width,height,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fill+'"/>';
  const label=(x,y,t,c)=>'<text x="'+x+'" y="'+y+'" font-size="12" fill="'+c+'">'+t+'</text>';
  let out=rect(0,0,w+68,20,pal.ruler);
  for(let j=0;j<len;j+=4)out+=label(71+j*dx,14,(1+Math.floor(j/16)+(tab===2?parts[section][1]:0))+(j%16?'.'+(j%16/4+1):''),pal.textHi);
  rows.forEach((r,i)=>{
   const black=keys&&names[i].includes('♯'),y=20+i*h;
   out+=rect(0,y,67,h-1,keys?black?'#191d26':'#e6ecf3':pal.ruler)+label(4,y+h/2+4,names[i],keys?black?'white':'#111827':pal.textHi);
   out+=rect(68,y,w,h-1,black?pal.prBlack:pal.prWhite)
  });
  VigilioPerformance.rollDivisions(dx,{stepsPerBar:16,stepPerBeat:4},{steps:1},pal,(gap,color,width,skip)=>{
   for(let j=0;j<len;j+=gap)if(!skip?.(j))out+=rect(68+j*dx,20,width,rows.length*h,color)
  });
  rows.forEach((r,i)=>{
   const ps=r.map(n=>n.p),hi=Math.max(...ps),range=Math.max(1,hi-Math.min(...ps));
   for(const n of r)out+=rect(68+n.s*dx,22+i*h+(keys?0:(hi-n.p)*34/range),Math.max(2,n.d*dx-1),keys?h-5:7,keys?(pal.note||pal.accent):[pal.accent,'#83b8ff','#ffb971','#bd9df7'][i])
  });
  svg.innerHTML=out;area.replaceChildren(svg)
 }
 function grid(){
  const seq=q('.bseq');if(!seq)return;
  seq.innerHTML='<b>1/16</b>'+Array.from({length:16},(_,i)=>'<span>'+(i%4?['','e','y','a'][i%4]:i/4+1)+'</span>').join('');
  kit.forEach(([name,p],k)=>{
   const title=document.createElement('b');title.textContent=name;seq.append(title);
   for(let j=0;j<16;j++){
    const btn=document.createElement('button');btn.dataset.hit=j;
    btn.setAttribute('aria-label',name+' · paso '+(j+1));
    if(j%4===0)btn.className='beat';
    const mark=()=>{const on=!!(pattern[k]&(1<<j));btn.setAttribute('aria-pressed',on);btn.textContent=on?'●':'·'};
    btn.onclick=()=>{
     stopAll();pattern[k]^=1<<j;
     if((p===42||p===46)&&(pattern[k]&(1<<j))){
      const other=k===2?3:2;pattern[other]&=~(1<<j);
      const off=seq.querySelectorAll('[data-hit="'+j+'"]')[other];off.setAttribute('aria-pressed','false');off.textContent='·'
     }
     mark();saveDesign();score=makeScore(1);setActions()
    };
    mark();seq.append(btn)
   }
  })
 }
 let rendering=false,pending=-1;
 async function play(){
  stopAll();
  if(rendering){pending=token;return say('Preparando la última selección…')}
  const id=token,s=score;
  if(!s.tracks.length)return say('Activa al menos un golpe.');
  const valid=()=>!disposed&&panel.isConnected&&token===id;
  rendering=true;
  try{
   say('Preparando la escucha…');
   const ctx=context();await ctx.resume();if(!valid())return;
   let channels=await tools.previewTheory(s);if(!valid())return;
   let level='';
   if(tab===1&&example===2){
    analysis=new AbortController();
    const match=await vdDecisions.compareAudio(channels,0,analysis.signal);if(!valid())return;
    channels=match.pcm;level=' · escucha '+match.monitor.toFixed(1)+' LUFS-I';
    const canvas=q('.bwave'),pen=canvas.getContext('2d'),pcm=channels[0];
    canvas.hidden=false;pen.clearRect(0,0,canvas.width,canvas.height);
    pen.fillStyle='#62ebc0';
    for(let x=0;x<canvas.width;x++){
     let peak=0;
     for(let i=Math.floor(x*pcm.length/canvas.width);i<(x+1)*pcm.length/canvas.width;i++)peak=Math.max(peak,Math.abs(pcm[i]));
     const h=Math.max(1,peak*canvas.height);
     pen.fillRect(x,(canvas.height-h)*.5,1,h)
    }
   }
   const buffer=ctx.createBuffer(2,channels[0].length,44100);
   channels.forEach((ch,i)=>buffer.copyToChannel(ch,i));
   source=ctx.createBufferSource();source.buffer=buffer;source.connect(ctx.destination);
   const start=ctx.currentTime;
   source.onended=()=>{if(valid()){stop();say('Fin de la escucha'+level)}};
   source.start(start);
   const area=q('.bmap'),head=document.createElement('i');head.className='bhead';area?.append(head);
   const steps=[...panel.querySelectorAll('[data-hit]')],width=s.bars===1?300:576;
   let last=-1;
   function update(){
    if(!valid())return;
    const step=Math.min(s.bars*16-1e-6,(ctx.currentTime-start)*s.bpm/15),tick=Math.floor(step);
    if(area){
     head.style.left=(100*(68+width*step/(s.bars*16))/(68+width))+'%';
     const parent=area.parentNode,x=head.offsetLeft;
     if(x<parent.scrollLeft||x>parent.scrollLeft+parent.clientWidth-8)parent.scrollLeft=Math.max(0,x-80)
    }
    if(last!==tick){
     last=tick;steps.forEach(b=>b.classList.toggle('now',+b.dataset.hit===tick));
     say('Compás '+(1+Math.floor(tick/16)+(tab===2?parts[section][1]:0))+' · pulso '+(Math.floor(tick/4)%4+1)+level)
    }
    frame=requestAnimationFrame(update)
   }
   update()
  }catch(e){if(valid()){stop();say(e.message)}}
  finally{rendering=false;if(pending===token&&!disposed)play()}
 }
 function setActions(){
  const empty=!score.tracks.length;
  for(const id of ['#bplay','#badd','#bnew','#bdrag'])q(id).disabled=empty;
  if(empty)say('Activa un golpe para escuchar o insertar.')
 }
 function actions(full=false){
  body.insertAdjacentHTML('beforeend',`<nav><button class="go" id="bplay">▶ Escuchar</button><button id="bstop">■ Parar</button></nav>
   <div class="bf"><b>${full?'Llevar las 48 compases al DAW':'Llevar la selección al DAW'}</b>
   <nav><button id="bnew">Crear proyecto nuevo</button><button id="badd">＋ Insertar</button><button draggable="true" id="bdrag">⠿ Arrastrar al Arrangement o Piano Roll</button></nav>
   <small>Proyecto nuevo pide confirmación y usa ${bpm} BPM. Insertar añade pistas al inicio y conserva tu tempo. Arrastra para elegir el compás. Requiere 4/4.</small></div>`);
  const delivery=()=>full?makeScore(48,0,true):score;
  q('#bplay').onclick=play;q('#bstop').onclick=stopAll;
  q('#bnew').onclick=async()=>{stopAll();try{await move.create(delivery())}catch(e){say(e.message)}};
  q('#badd').onclick=()=>{stopAll();try{move.place(delivery())}catch(e){say(e.message)}};
  q('#bdrag').ondragstart=e=>{stopAll();move.drag(e,delivery())};q('#bdrag').ondragend=move.endDrag;
  setActions()
 }
 function examples(){
  const [title,,tip]=lessons[example],drums=example===3;
  const sel=document.createElement('select');sel.id='bexample';sel.setAttribute('aria-label','Ejemplo');
  lessons.forEach(([name],i)=>sel.add(new Option((i+1)+' · '+name,i)));
  sel.selectedIndex=example;sel.onchange=()=>{example=sel.selectedIndex;solo='';stopAll();draw();q('#bexample').focus({preventScroll:true})};
  body.append(sel);
  body.insertAdjacentHTML('beforeend','<h4>'+['Reconocer','Aplicar','Crear y comparar'][example<3?0:example<5?1:2]+' · '+title+'</h4><p>'+tip+'</p>');
  if(example===2){
   group(body,timbres.map(t=>t[0]),timbre,i=>{timbre=i;draw();play()});
   group(body,['A4 · 440 Hz','A2 · 110 Hz'],+low,i=>{low=!!i;draw()});
   body.insertAdjacentHTML('beforeend','<canvas class="bwave" width="680" height="146" hidden aria-label="Amplitud del canal izquierdo de la escucha"></canvas><small>Observa el ataque y la caída. El volumen de comparación se ajusta solo durante la escucha.</small>')
  }
  if(example===6)group(body,['Con Bass','Sin Bass'],+noBass,i=>{noBass=!!i;solo='';draw()});
  score=makeScore(drums||example===2?1:4);
  if(score.tracks.length>1){
   const tracks=['Todo',...score.tracks.map(t=>t.name)];
   group(body,tracks,solo?tracks.indexOf(solo):0,i=>{solo=i?tracks[i]:'';draw()});
   if(solo)score.tracks=score.tracks.filter(t=>t.name===solo)
  }
  if(drums){
   body.insertAdjacentHTML('beforeend','<div class="bscroll"><div class="bseq"></div></div><p>Con Clap solo en el paso 9, siente '+bpm/2+' BPM sin cambiar el tempo. Los dos hats se excluyen en la misma casilla. Tu patrón pasa al arreglo.</p><button id="bkit">Restaurar patrón</button>');
   q('#bkit').onclick=()=>{stopAll();pattern=initial();saveDesign();draw()};grid()
  }else{
   body.insertAdjacentHTML('beforeend','<div class="bscroll"><div class="bmap"></div></div>');map()
  }
  if(example<2)chords.forEach(([name,,notes,feel],i)=>body.insertAdjacentHTML('beforeend','<div class="bline"><b>'+(i+1)+' · '+name+'</b><span>'+(example?hook[i].map(noteName).join(' · '):notes)+'</span><span>'+(example?(i===3?'Cierre':'Motivo'):feel)+'</span></div>'));
  if(!drums&&example!==2&&score.tracks.some(t=>t.name==='Melody'))body.insertAdjacentHTML('beforeend','<p>Melody · '+voices[voice][2]+'</p>');
  actions();
  body.insertAdjacentHTML('beforeend','<nav><button id="bfwd">'+(example<6?'Siguiente ejemplo →':'Ver el arreglo →')+'</button></nav>');
  q('#bfwd').onclick=()=>{if(example===6)go(2);else{example++;go(1)}}
 }
 function arrangement(){
  const seconds=Math.round(48*240/bpm);
  body.innerHTML='<h4>48 compases · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'</h4><p>El arreglo decide cuándo entra y sale cada capa. Elige una sección para escuchar sus primeros cuatro compases. La altura de cada bloque sugiere energía, no volumen medido.</p><div class="bstrip"></div>';
  parts.forEach(([name,at,count],i)=>{
   const b=document.createElement('button');b.innerHTML=name+'<span>'+(at+1)+'–'+(at+count)+'</span>';
   b.style.setProperty('--size',[52,66,83,100,46][i]+'%');b.setAttribute('aria-pressed',section===i);
   b.onclick=()=>{stopAll();section=i;draw()};q('.bstrip').append(b)
  });
  const [name,at,,,reason]=parts[section];score=makeScore(4,at,true);
  const full=makeScore(48,0,true),lanes=document.createElement('div');
  lanes.className='blanes';
  for(const [i,t] of full.tracks.entries()){
   const label=document.createElement('b');label.textContent=t.name;lanes.append(label);
   for(let j=0;j<12;j++){
    const cell=document.createElement('span'),s=j*64;
    const on=t.notes.some(n=>n.s>=s&&n.s<s+64);
    if(on)cell.style.background=['#64caff','#7ee8bf','#ffb971','#bd9df7'][i];
    if(j*4>=at&&j*4<at+parts[section][2])cell.className='active';
    cell.title=t.name+' · '+(j*4+1)+'–'+(j*4+4)+' · '+(on?'Suena':'Silencio');
    lanes.append(cell)
   }
  }
  body.append(lanes);
  body.insertAdjacentHTML('beforeend','<small>Arrangement · cada casilla representa cuatro compases. El color marca una pista activa.</small>');
  body.insertAdjacentHTML('beforeend','<div class="bf"><b>'+name+' · '+(at+1)+'–'+(at+4)+'</b>'+reason+'<br>'+score.tracks.map(t=>t.name).join(' + ')+'</div><div class="bscroll"><div class="bmap"></div></div><p>El patrón inicial crece por capas y se despeja al final. Si editaste Drums, solo sonarán los golpes que dejaste activos. El Bass usa un Sub de Vigilio Synth.</p>');
  map();actions(true)
 }
 function quiz(){
  const questions=[
   ['¿Qué mantienes para comparar timbres?',['Las notas, el ritmo y el tempo','Solo el volumen'],0,'Con la misma interpretación, reconoce el ataque y cómo se apaga cada instrumento.'],
   ['¿Dónde cae el Clap del patrón inicial?',['Segundo pulso','Tercer pulso'],1,'La casilla 9 inicia el tercer pulso de 4/4. Así puedes sentir medio tiempo.'],
   ['¿Qué se conserva en los tres primeros compases del Hook?',['El final','El comienzo E5 – G5'],1,'Cambia la tercera nota. Canta la frase del ejemplo 2 para comprobarlo.'],
   ['¿Qué puedes estudiar de una referencia?',['La entrada de Drums','Sus notas para usarlas como propias'],0,'Conserva una decisión de arreglo y escribe otro motivo.']
  ];
  body.innerHTML='<h4>Comprueba tu oído</h4><p>Escucha el ejemplo 4 y vuelve aquí. Responde de memoria. Esta práctica no reemplaza la evaluación del taller.</p>';
  state.answers??={};
  const total=document.createElement('b');
  questions.forEach(([title,opts,key,why],i)=>{
   const p=document.createElement('div');p.className='bf';p.textContent=title;
   group(p,opts,state.answers[i],j=>{state.answers[i]=j;save();draw()});
   if(i in state.answers)p.append((state.answers[i]===key?'Correcto. ':'Prueba otra vez. ')+why);
   body.append(p)
  });
  total.textContent=questions.filter((r,i)=>state.answers[i]===r[2]).length+' / '+questions.length+' correctas';body.append(total)
 }
 function challenge(){
  body.innerHTML=`<h4>Haz tu versión en Vigilio</h4>
   <p>1. Define tu brief en Guía y pásalo a la bitácora. Anota una entrada que quieras estudiar en una referencia.</p>
   <p>2. En Ejemplos compara dos timbres, modifica un golpe y escucha el conjunto. Mantén el tempo fijo. ¿Sigue destacando tu protagonista?</p>
   <p>3. En Arreglo escucha Intro y Hook. Crea el proyecto independiente para editar las 48 compases. En el Piano Roll prueba otro final para Melody sin cambiar el comienzo.</p>
   <div class="bf"><b>Para recordar</b>Un brief te ayuda a elegir. Si buscas nostalgia con el piano al frente, prueba a retirar Drums antes del Hook. Comprueba si al regresar la batería se siente el contraste y todavía se entiende el piano.</div>
   <nav><button id="bpractice">Continuar al taller A/B ↓</button></nav>`;
  q('#bpractice').onclick=()=>{stopAll();box.querySelector('#c-studio').scrollIntoView({block:'start'})}
 }
 function draw(){
  tempo();body.replaceChildren();
  q('#btabs').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',tab===i));
  [guide,examples,arrangement,quiz,challenge][tab]()
 }
 draw();
 window.addEventListener('vd:roll-palette',map);
 return {stop,dispose(){disposed=true;stop();window.removeEventListener('vd:roll-palette',map)}}
};
