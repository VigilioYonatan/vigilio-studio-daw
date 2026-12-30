/* Academy v324 */
// Composition 03. A step is one sixteenth note. C5 is MIDI 72 (middle C = C4).
function oneNoteMaterial(){
 const note=(s,d,v=84,p=72)=>({s,d,v,p});
 const motif=[[0,2],[3,2],[6,6],[16,2],[19,2],[24,3]].map(a=>note(...a));
 const reply=motif.map((n,i)=>({...n,d:i===5?8:n.d}));
 const echo=(a,b)=>[...a,...b.map(n=>({...n,s:n.s+32}))];
 const pitches=[72,72,76,72,74,72];
 const patterns=[
  [[0,2],[4,2],[8,2]],[[0,2],[2,2],[4,8]],[[0,2],[3,2],[7,2]],[[0,2],[2,2],[12,2]],
  [[0,2],[2,2],[4,2],[6,2],[8,2],[10,2],[12,2],[14,2]],
  [[0,2],[2,2],[4,2],[12,2],[14,2]],
  [[0,2],[4,2],[8,2],[12,2]],[[0,2,112],[4,2,56],[8,2,100],[12,2,56]]
 ].map(row=>row.map(a=>note(...a)));
 const genres=[
  ['Techno',130,'edge',[0,3,6,8,11,14],[0,4,8,12],[4,12],[2,6,10,14],'El Synth insiste en Do5. Sigue los cuatro golpes de Kick.'],
  ['Trap',140,'pluck',[0,7,10,15],[0,7,10],[8],[0,2,4,6,8,10,12,13,14,15],'El Pluck deja un hueco y entra antes del tercer pulso. La Snare cae en el tres.'],
  ['House',124,'keys',[2,6,10,14],[0,4,8,12],[4,12],[2,6,10,14],'El motivo corto cae a mitad de camino entre dos golpes de Kick.'],
  ['Reguetón',96,'shine',[0,5,8,13],[0,4,8,12],[3,6,11,14],[2,6,10,14],'Canta las respuestas del Synth entre los golpes de Snare.']
 ];
 function groove(i){
  const [title,bpm,tone,lead,kick,snare,hat,tip]=genres[i];
  const drums=[[36,kick,98],[38,snare,76],[42,hat,50]].flatMap(([p,list,v])=>list.map(s=>note(s,1,v,p))).sort((a,b)=>a.s-b.s);
  return {title,bpm,tip,tracks:[
   {name:'Drums',kind:'drum',notes:drums},
   {name:'Bass',kind:'serum',tone:'pure',notes:kick.map(s=>note(s,2,85,48))},
   {name:'Melody',kind:'serum',tone,level:.18,notes:lead.map(s=>note(s,1))}
  ]}
 }
 return {patterns,genres,groove,motif,reply,echo,note,develop:motif.map((n,i)=>({...n,p:pitches[i]}))}
}

window.vdOneNote=function(panel,{tools,context,stop:stopAll,transfer,progress,save}){
 const {patterns,genres,groove,motif,reply,echo,note,develop}=oneNoteMaterial();
 const steps=[
  ['Una tecla, muchas posibilidades','En V-Piano busca la tecla verde Do5 (C5). Cuenta cuatro pulsos. Mueve el inicio, cambia cuánto dura y escucha el espacio que queda. La intensidad MIDI va de 1 a 127.'],
  ['Cuatro gestos','Escucha A, B, C y D. Los tres ataques siempre son Do5. Repite con las manos el que mejor recuerdes.',['A · Regular','B · Corta, corta, larga','C · Movimiento','D · Pausa']],
  ['Una llamada reconocible','Imagina tres golpes en una puerta. Acerca los dos primeros y espera antes del último. Ese gesto se vuelve motivo al repetirse. Si se queda en tu memoria puede ser el hook o gancho.',['Golpes regulares','Llamada']],
  ['Figuras y duración','En 4/4 la negra dura un pulso. A 120 BPM dura medio segundo. Cambia el tempo y mira cuánto tiempo ocupa la misma figura.',['Redonda','Blanca','Negra','Corchea','Semicorchea']],
  ['Componer con silencios','Cuenta «uno y dos y tres y cuatro y». Quita tres corcheas seguidas. ¿Puedes anticipar el regreso en el cuatro sin perder la cuenta?',['Continuo','Con pausa']],
  ['Velocity y acentos','Fíjate en las barras inferiores. La velocity mide la intensidad de cada ataque y puede cambiar volumen, timbre y ataque según el instrumento. Acentúa uno y tres sin mover las notas.',['Uniforme','Acentos']],
  ['Pregunta y respuesta','Tararea dos compases. En la respuesta se repiten los ataques, pero el último Do se sostiene hasta cerrar el cuarto compás. ¿Qué aporta ese final largo?',['Pregunta','Respuesta','Juntas']],
  ['El motivo en la producción','Aísla Melody para oír Do5. Añade Drums y Bass para escuchar el contexto. Son ejemplos simplificados. El tempo, el timbre y el patrón pueden variar en cada estilo.',genres.map(g=>g[0])],
  ['Tu motivo de dos compases','Cada casilla vale 1/16. Toca un espacio para poner Do5 o una barra para editarla. Alargar una nota respeta el siguiente ataque. En Loop, los cambios entran en la próxima vuelta.'],
  ['Del ritmo a la melodía','Primero fija el ritmo. Luego cambia la tercera nota por Mi5 y la quinta por Re5. Da palmadas con ambas versiones y comprueba que los ataques coinciden.',['Solo Do5','Do5, Mi5 y Re5']],
  ['Reto a 110 BPM','Edita tu motivo de dos compases. Combina dos duraciones y deja una pausa entre sonidos. Los compases 3 y 4 repiten tu idea. Cambia la duración del último Do de la respuesta.'],
  ['Prueba y resumen','La altura identifica la tecla y el timbre distingue el instrumento. El ritmo ordena los ataques, la duración crea contraste, el silencio deja espacio y la velocity da acentos. Repite para reconocer y varía para desarrollar.']
 ];
 const state=progress.oneNote??={},q=id=>panel.querySelector('#'+id);
 const add=(p,tag,t)=>{const el=document.createElement(tag);el.textContent=t;p.append(el);return el};
 const button=(p,t,fn)=>{const b=add(p,'button',t);b.type='button';b.onclick=fn;return b};
 panel.innerHTML=`<style>
 #oneNote{line-height:1.5;min-width:0}#oneNote .row{display:flex;align-items:center;gap:6px;margin:9px 0;flex-wrap:wrap}
 #oneNote .row select,#oneNote .row input[type=range]{flex:1;min-width:60px;width:0;accent-color:var(--vd-mint,#78efc9)}
 #oneNote button{min-height:36px;touch-action:manipulation}
 #oneNote [aria-pressed=true]{background:var(--vd-mint,#78efc9);color:#082439}
 #notePlot{position:relative;margin:10px 0}#notePlot svg{display:block;width:100%}
 #noteHead{position:absolute;top:0;bottom:0;width:2px;background:currentColor;pointer-events:none}
 #oneNote .cells{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;margin:5px 0 9px}
 #oneNote .cells button{padding:0;min-width:0}#oneNote .cells button:nth-child(4n+1){border-left:2px solid currentColor}
 #oneNote .cells [aria-current=true]{outline:2px solid currentColor;outline-offset:-4px}
 #oneNote output{display:block;margin:5px 0}#oneNote small{display:block;font-size:12px}
 #oneNote [hidden]{display:none!important}
 </style><section id="oneNote">
 <div class="row"><button id="notePrev" aria-label="Paso anterior">←</button><select id="noteStep" aria-label="Paso de Comenzar con una nota"></select><button id="noteNext" aria-label="Paso siguiente">→</button></div>
 <p id="noteTip"></p>
 <div id="noteLive">
 <div class="row"><label for="noteBpm">Tempo</label><input id="noteBpm" type="range" min="60" max="180"><b id="noteTempo"></b> · 4/4</div>
 <nav id="noteModes"></nav><small id="noteInfo"></small>
 <div id="notePlot"><svg role="img"></svg><i id="noteHead" hidden></i></div>
 <nav><button id="notePlay">▶ Escuchar</button><button id="noteStop">■ Parar</button><button id="noteLoop">↻ Loop</button></nav>
 <output id="noteStatus" aria-live="polite"></output>
 <div id="noteEditor"></div>
 <nav><button id="notePlace">Insertar y ver</button><button id="noteCreate">Crear proyecto nuevo</button><button id="noteDrag" draggable="true">⠿ Arrastrar al arreglo o Piano Roll</button></nav>
 <small>Insertar o arrastrar conserva el tempo del proyecto. Crear proyecto nuevo pide confirmación y usa el tempo indicado.</small>
 </div><section id="noteQuiz"></section></section>`;
 const say=t=>q('noteStatus').textContent=t,move=transfer(say),head=q('noteHead'),step=q('noteStep'),editor=q('noteEditor');
 steps.forEach(([t],i)=>step.add(new Option((i+1)+' · '+t,i)));
 let page=0,choice=0,personal=false,solo=false,loop=true,bpm=120,score,selected=0;
 const first=note(0,4);
 // Only restore monophonic, bounded sixteenth-note data from Academy storage.
 const valid=ns=>Array.isArray(ns)&&ns.length<=32&&ns.every((n,i)=>n?.p===72&&
  [n.s,n.d,n.v].every(Number.isInteger)&&n.s>=(i?ns[i-1].s+ns[i-1].d:0)&&n.d>=1&&n.s+n.d<=32&&n.v>=1&&n.v<=127);
 let draft=valid(state.notes)?state.notes.map(n=>note(n.s,n.d,n.v)):[];
 let end=Number.isInteger(state.end)&&state.end>0&&draft.length&&state.end<=32-draft.at(-1).s?state.end:0;
 function paint(s){
  const palette=vdThemePalette(),len=s.bars*16,dx=576/len;
  const lead=s.tracks.at(-1)?.notes||[],keys=s.tracks.length<2;
  const rows=keys?[['E5',76],['D♯5',75],['D5',74],['C♯5',73],['C5',72]]:[['Melody',72],['Bass',48],['Hat',42],['Snare',38],['Kick',36]];
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',label=(x,y,t,c=palette.textHi)=>'<text x="'+x+'" y="'+y+'" font-size="18" fill="'+c+'">'+t+'</text>';
  let html=rect(0,0,672,248,palette.ruler);
  for(let i=0;i<len;i+=4)html+=label(99+i*dx,20,i%16?1+i%16/4:1+i/16+'.1');
  const notes=s.tracks.flatMap(t=>t.notes);
  rows.forEach(([name,p],i)=>{
   const y=28+i*32,black=name.includes('♯'),green=p===72;
   html+=rect(96,y,576,31,black?palette.prBlack:palette.prWhite);
   html+=rect(0,y,95,31,green?'#70e7b6':keys&&!black?'#e9ebee':'#161d28')+label(7,y+22,name,green||keys&&!black?'#101822':'#f4f7fc');
   for(let j=0;j<len;j++)html+=rect(96+j*dx,y,j%4?1:2,32,j%4?palette.pianoSubLine:palette.pianoBeatLine);
   for(const n of notes)if(n.p===p)html+=rect(97+n.s*dx,y+4,n.d*dx-2,23,green?'#39bf94':palette.note||palette.accent)
  });
  html+=label(6,222,'Velocity');
  for(const n of lead){const h=n.v*54/127;html+=rect(97+n.s*dx,244-h,Math.min(dx-2,10),h,'#39bf94')}
  const svg=q('notePlot').querySelector('svg');svg.setAttribute('viewBox','0 0 672 248');
  svg.setAttribute('aria-label','Piano Roll · '+s.title+' · '+s.bars+' compases · '+lead.length+' ataques de Melody');svg.innerHTML=html
 }
 const player=vdLessonLoop({panel,tools,context,stopAll,say,paint,position(f){head.hidden=false;head.style.left=(96+576*f)/6.72+'%'},clear(){head.hidden=true}});
 function refresh(){
  let notes,bars=1,info='',tracks;
  const variant=steps[page][2]?.[choice]||'';
  switch(page){
   case 0:notes=[first];info='Do5 · paso '+(1+first.s)+' · duración '+first.d+'/16 · velocity '+first.v;break;
   case 1:notes=patterns[choice];info=['Tres entradas a pulso.','Dos corcheas y una blanca.','Los ataques se separan tres y cuatro pasos.','El último golpe espera hasta el cuarto pulso.'][choice];break;
   case 2:notes=patterns[choice?3:0];break;
   case 3:{const d=16>>choice;notes=[note(0,d)];info=variant+' · '+d/4+' pulsos · '+Number((15*d/bpm).toFixed(3))+' s';break}
   case 4:notes=patterns[4+choice];break;
   case 5:notes=patterns[6+choice];info='Velocity · '+notes.map(n=>n.v).join(' / ');break;
   case 6:bars=choice===2?4:2;notes=[motif,reply,echo(motif,reply)][choice];break;
   case 7:{const g=groove(choice);tracks=solo?g.tracks.slice(-1):g.tracks;info=g.tip;break}
   case 8:notes=draft;bars=2;break;
   case 9:{
    bars=2;
    const source=personal?draft:motif;
    notes=choice?personal?source.map((n,i)=>({...n,p:i===2?76:i===4?74:72})):develop:source;
    info=personal?'Tu motivo · los cambios de altura se aplican solo a esta versión.':'Ejemplo de la guía · crea al menos cinco ataques en el editor para probar tu propio ritmo.';
    break
   }
   case 10:bars=4;notes=echo(draft,draft);if(notes.length&&end)notes.at(-1).d=end;break;
  }
  if(!tracks)tracks=notes.length?[{name:'Melody',kind:'serum',tone:'vpiano',level:.46,notes:notes.map(n=>({...n}))}]:[];
  score={title:'Do5 · '+(personal?'Mi motivo · ':'')+(variant||steps[page][0]),bpm,bars,tsNum:4,tsDen:4,exercise:true,scaleRoot:0,scaleMode:'major',tracks};
  q('noteInfo').textContent=info;q('noteTempo').textContent=bpm+' BPM';q('noteBpm').value=bpm;
  for(const id of ['notePlay','notePlace','noteCreate','noteDrag'])q(id).disabled=!tracks.length;
  player.update(score,loop)
 }

 function field(label,id,min,max,value,change){
  const row=add(editor,'div','');row.className='row';
  add(row,'label',label).htmlFor=id;
  const input=add(row,'input','');input.type='range';input.min=min;input.max=max;input.value=value;input.id=id;
  const out=add(row,'b',value);
  input.oninput=()=>out.textContent=input.value;
  input.onchange=()=>{change(+input.value);drawEditor();refresh();q(id)?.focus()}
 }
 function persist(){
  state.notes=draft;state.end=end;save()
 }
 function drawEditor(){
  editor.replaceChildren();
  if(page===0){
   field('Inicio','noteStart',1,16,first.s+1,v=>{first.s=v-1;first.d=Math.min(first.d,16-first.s)});
   field('Duración en pasos','noteLength',1,16-first.s,first.d,v=>first.d=v);
   field('Velocity','noteVelocity',1,127,first.v,v=>first.v=v);return
  }
  if(page!==8&&page!==10)return;
  const locate=j=>draft.findIndex(n=>j>=n.s&&j<n.s+n.d);
  const edit=()=>{end=0;persist();drawEditor();refresh()};
  add(editor,'small','● Inicio · — Sostén · + Añadir Do5 · Cada grupo de cuatro pasos es un pulso.');
  for(let bar=0;bar<2;bar++){
   add(editor,'b','Compás '+(bar+1));
   const cells=add(editor,'div','');cells.className='cells';
   for(let j=bar*16;j<bar*16+16;j++){
    const idx=locate(j),n=draft[idx];
    const b=button(cells,n?n.s===j?'●':'—':'+',()=>{
     if(!n){draft.push(note(j,1));draft.sort((a,b)=>a.s-b.s);selected=locate(j);edit()}
     else{selected=idx;drawEditor()}
     q('noteCell'+j).focus()
    });
    b.id='noteCell'+j;
    b.setAttribute('aria-label','Paso '+(j+1)+(n?' · editar Do5 del paso '+(n.s+1):' · añadir Do5'));
    b.setAttribute('aria-pressed',!!n);b.setAttribute('aria-current',!!n&&idx===selected)
   }
  }
  const n=draft[selected];
  if(n){
   add(editor,'b','Do5 · paso '+(1+n.s));
   field('Duración en pasos','noteLength',1,(draft[selected+1]?.s??32)-n.s,n.d,v=>{n.d=v;end=0;persist()});
   field('Velocity','noteVelocity',1,127,n.v,v=>{n.v=v;persist()});
   button(editor,'Quitar esta nota',()=>{draft.splice(selected,1);selected=Math.max(0,selected-1);edit()}).id='noteRemove'
  }
  if(page===10){
   const last=draft.at(-1);
   if(last)field('Última nota de la respuesta','noteEnd',1,32-last.s,end||last.d,v=>{end=v;persist()});
   const recall=add(editor,'label',' Puedo repetir el ritmo de memoria tras parar.');
   const check=document.createElement('input');check.type='checkbox';recall.prepend(check);recall.style.display='block';
   const grade=button(editor,'Comprobar reto',()=>{
    const missing=[];
    if(bpm!==110)missing.push('Vuelve a 110 BPM.');
    if(!draft.some(n=>n.s<16)||!draft.some(n=>n.s>=16))missing.push('Pon ataques en ambos compases.');
    if(new Set(draft.map(n=>n.d)).size<2)missing.push('Usa dos duraciones distintas.');
    if(!draft.some((n,i)=>i&&draft[i-1].s+draft[i-1].d<n.s))missing.push('Separa dos notas con un silencio.');
    if(last?.s===31)missing.push('Mueve el último ataque antes del paso 32 para poder alargarlo.');
    else if(!end||last?.d===end)missing.push('Cambia la duración final en la respuesta.');
    if(!check.checked)missing.push('Para la escucha y prueba a repetir el ritmo.');
    result.textContent=missing.join(' ')||'¡Reto conseguido! Tu respuesta conserva el ritmo y cambia el cierre.';
    if(!missing.length){state.passed=true;save()}
   });
   grade.id='noteGrade';
   const result=add(editor,'output',state.passed?'Ya superaste el reto. Puedes comprobar otra versión.':'');result.id='noteResult';result.setAttribute('aria-live','polite');
   check.onchange=()=>result.textContent=''
  }
 }
 function quiz(){
  const root=q('noteQuiz'),answers=state.answers??=[];
  const tests=[
   ['¿Qué cambia entre los cuatro gestos de Do5?',['La altura','La organización del ritmo'],1,'Compara cuándo entra y cuánto dura cada Do.'],
   ['A 120 BPM en 4/4, ¿cuánto dura una corchea?',['0,25 s','0,5 s','1 s'],0,'Una negra dura medio segundo. La corchea dura la mitad.'],
   ['¿Cómo destacar el primer golpe sin desplazarlo?',['Cambiar el tempo','Subir su velocity'],1,'El acento cambia la intensidad del ataque.'],
   ['¿Qué produce el cierre en la respuesta del ejemplo?',['Una nota final más larga','Un cambio de tonalidad'],0,'El mismo Do se sostiene hasta el final.']
  ];
  const total=add(root,'b','');
  function mark(){total.textContent=tests.filter((a,i)=>answers[i]===a[2]).length+' de '+tests.length+' correctas'}
  tests.forEach(([t,opts,correct,tip],i)=>{
   add(root,'p',t);
   const nav=add(root,'nav',''),result=add(root,'small','');
   function show(){
    [...nav.children].forEach((b,j)=>b.setAttribute('aria-pressed',answers[i]===j));
    result.textContent=answers[i]==null?'':(answers[i]===correct?'✓ Correcto. ':'Prueba otra vez. ')+tip;mark()
   }
   opts.forEach((t,j)=>button(nav,t,()=>{answers[i]=j;save();show()}));show()
  })
 }
 function modes(){
  const nav=q('noteModes');nav.replaceChildren();
  steps[page][2]?.forEach((t,i)=>{
   const b=button(nav,t,()=>{
    choice=i;if(page===7)bpm=genres[i][1];
    modes();refresh();nav.children[i].focus()
   });b.setAttribute('aria-pressed',i===choice)
  });
  if(page===9&&draft.length>=5)button(nav,personal?'Volver al ejemplo':'Usar mi motivo',()=>{
   personal=!personal;modes();refresh();nav.lastChild.focus()
  }).id='notePersonal';
  if(page===7)button(nav,solo?'Añadir Drums y Bass':'Aislar Melody',()=>{solo=!solo;modes();refresh();nav.lastChild.focus()}).id='noteSolo'
 }
 function go(i){
  stopAll();page=i;choice=0;personal=false;solo=false;loop=i!==6&&i!==10;
  bpm=i===7?genres[0][1]:[6,8,9,10].includes(i)?110:120;
  step.value=i;q('noteTip').textContent=steps[i][1];q('notePrev').disabled=!i;q('noteNext').disabled=i===steps.length-1;
  q('noteQuiz').replaceChildren();q('noteLive').hidden=i===11;
  if(i===11)return quiz();
  q('noteLoop').setAttribute('aria-pressed',loop);modes();drawEditor();refresh()
 }
 step.onchange=()=>go(+step.value);q('notePrev').onclick=()=>go(page-1);q('noteNext').onclick=()=>go(page+1);
 q('noteBpm').oninput=e=>q('noteTempo').textContent=e.target.value+' BPM';
 q('noteBpm').onchange=e=>{bpm=+e.target.value;if(q('noteResult'))q('noteResult').textContent='';refresh()};
 q('notePlay').onclick=()=>player.play(score,loop);q('noteStop').onclick=stopAll;
 q('noteLoop').onclick=()=>{stopAll();loop=!loop;q('noteLoop').setAttribute('aria-pressed',loop)};
 const run=fn=>async()=>{stopAll();try{await fn(score)}catch(e){say(e.message)}};
 q('notePlace').onclick=run(move.place);q('noteCreate').onclick=run(move.create);
 q('noteDrag').ondragstart=e=>{if(!score.tracks.length)return e.preventDefault();stopAll();move.drag(e,score)};
 q('noteDrag').ondragend=move.endDrag;
 const recolor=()=>{if(score)paint(player.current()||score)};
 window.addEventListener('vd:roll-palette',recolor);go(0);
 return {stop:player.stop,go,dispose(){player.stop();window.removeEventListener('vd:roll-palette',recolor)}}
};
