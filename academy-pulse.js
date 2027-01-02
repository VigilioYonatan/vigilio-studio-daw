/* Academy v326 */
// All offsets and lengths are sixteenth notes, including fractional 1/32 steps.
window.vdPulse=function(panel,{tools,context,stop:stopAll,transfer,progress,save}){
 const lessons=[
  ['Pulso y BPM','Sigue el latido con el pie. BPM indica cuántos pulsos caben en un minuto. Cambia entre 60 y 120 y comprueba cuánto dura cada golpe.'],
  ['Compás de 4/4','El 4 superior agrupa cuatro pulsos. El inferior indica una negra por pulso. La caja marca el uno. Mantén la cuenta durante el compás en silencio y comprueba tu regreso.'],
  ['Rejilla y subdivisión','El Kick marca cuatro pulsos. Aquí programamos un Hi-Hat por división. Cambia de fila mientras suena el loop. Escucha el mismo tempo con distinta cantidad de golpes.'],
  ['Piano Roll y Snap','El tiempo avanza a la derecha. La altura sube hacia arriba. Una barra más larga dura más. Snap ajusta el inicio a una división al mover la nota. Elige el segundo ataque y prueba otra posición.'],
  ['Pulso, contratiempo y síncopa','Compara notas sobre el Kick, entre golpes y una entrada acentuada en la «y» de dos que se sostiene sobre el tres. Sigue contando al mismo tempo.'],
  ['Motivo y frase','Una nota forma parte de un motivo. Desarrolla ese motivo en una frase. En Do mayor la pregunta llega a Sol sobre G. La respuesta cambia Sol por La en el motivo y termina en Do sobre C.'],
  ['Arrangement','Una sección puede reunir varias frases. Esta dura cuatro compases por vuelta, aunque una frase también puede durar dos, ocho o más. Escucha las entradas y salidas.'],
  ['Secuenciador','Enciende y apaga pasos de semicorchea. Prueba House y Trap al mismo tempo. Mueve el piano entre pulsos y deja huecos. Los cambios se aplican al siguiente compás disponible.'],
  ['Prueba y resumen','Sin mirar la guía, responde y vuelve al paso que necesites.']
 ];
 const q=s=>panel.querySelector(s),state=progress.pulse??={};
 const el=(p,t,s='')=>{const n=document.createElement(t);n.textContent=s;p.append(n);return n};
 panel.innerHTML=`<style>
 #pulse{line-height:1.45;min-width:0}#pulse .rail{display:flex;gap:5px;align-items:center;margin:6px 0;flex-wrap:wrap}
 #pulse button{min-height:36px}#pulse .rail select{flex:1;min-width:60px}
 #pulse .rail input{flex:1;min-width:70px;accent-color:var(--vd-mint,#70ebc7)}
 #pulse [aria-pressed=true]{background:var(--vd-mint,#70ebc7);color:#082439}
 #pulse .pg{overflow-x:auto;max-width:100%;margin:10px 0}
 #pulse .pattern{display:grid;grid-template-columns:65px repeat(16,minmax(30px,1fr));gap:3px;align-items:center;width:max(600px,100%)}
 #pulse .pattern button{padding:0;touch-action:manipulation}
 #pulse .pattern [data-now]{outline:2px solid currentColor;outline-offset:-3px}
 #pulse .plot{position:relative;margin:12px 0}#pulse svg{display:block;width:100%}
 #pulse .needle{position:absolute;top:0;bottom:0;width:2px;background:currentColor;pointer-events:none}
 #pulse output{display:block;padding:5px 0}#pulse .bars{display:flex;gap:3px}
 #pulse .bars span{flex:1;height:24px;border-radius:3px;background:color-mix(in srgb,currentColor 15%,transparent)}
 #pulse .bars .on{background:var(--vd-mint,#70ebc7)}
 </style><section id="pulse">
 <div class="rail"><button id="pprev" aria-label="Paso anterior">←</button><select id="pstep" aria-label="Paso de pulso y frase"></select><button id="pnext" aria-label="Paso siguiente">→</button></div>
 <div class="rail"><label for="pbpm">Tempo</label><input id="pbpm" type="range" min="60" max="180"><b id="ptempo"></b></div>
 <small id="ptime"></small><p id="ptip"></p><div id="pcontrols"></div>
 <div class="plot"></div><nav id="pplayback"><button class="go" id="pplay">▶ Escuchar</button><button id="pstop">■ Parar</button><button id="ploop">↻ Loop</button></nav>
 <output id="pstatus" role="status"></output>
 <nav id="ptransfer"><button id="pinsert">Insertar y ver</button><button id="pnew">Crear proyecto nuevo</button><button id="pdrag" draggable="true">⠿ Arrastrar al arreglo o Piano Roll</button></nav>
 <small id="pnotice"></small></section>`;
 const controls=q('#pcontrols'),plot=q('.plot'),step=q('#pstep'),slider=q('#pbpm');
 lessons.forEach(([t],i)=>step.add(new Option((i+1)+' · '+t,i)));
 const say=t=>q('#pstatus').textContent=t,move=transfer(say);
 let page=0,bpm=Number.isInteger(state.bpm)&&state.bpm>=60&&state.bpm<=180?state.bpm:120,choice=0,div=2,offset=4;
 let loop=true,score;
 const preset=[
  [[0,4,8,12],[],[],[0,4,8,12]],[[0,4,8,12],[4,12],[2,6,10,14],[2,10]],[[0,7,10],[8],[0,2,4,6,8,10,12,13,14,15],[0,6,10]]];
 let pattern=state.steps?.length===4&&Array.isArray(state.steps)&&state.steps.every(r=>Array.isArray(r)&&r.length<=16&&r.every(i=>Number.isInteger(i)&&i>=0&&i<16))?state.steps:structuredClone(preset[0]);
 const note=(p,s,d=1,v=88)=>({p,s,d,v}),beats=[0,4,8,12],kick=()=>beats.map(s=>note(36,s,1,94));
 const hats=n=>Array.from({length:4*n},(_,j)=>note(42,j*4/n,Math.min(1,4/n),j%n?54:70));
 const phrase=[[60,64,67],[62,65,67],[60,64,69],[67,64,60]],harmony=[[48,52,55],[43,47,50],[41,45,48],[48,52,55]];
 function build(){
  const drums=[],melody=[],pad=[];let bars=1;
  if(page<=1){
   bars=page===1&&choice?3:1;
   for(let b=0;b<bars;b++)if(b!==1)beats.forEach(s=>drums.push(note(s?42:38,s+16*b,1,s?75:90)))
  }else if(page===2)drums.push(...kick(),...hats(div));
  else if(page===3){
   if(!choice)melody.push(note(60,0,4),note(64,4,2),note(64,6,2),...beats.map((_,i)=>note(67,8+i)));
   else [0,offset,8,12].forEach(s=>melody.push(note(60,s,Math.min(2,8>s?8-s:2),84)))
  }else if(page===4){
   drums.push(...kick());
   if(choice===2)melody.push(note(60,0,2,84),note(60,6,6,98),note(60,12,2,84));
   else beats.forEach(s=>melody.push(note(60,s+2*choice,2,84)))
  }else if(page===5||page===6){
   bars=page===5?(choice===0?4:2):(choice===0?16:4);
   for(let b=0;b<bars;b++){
    const section=page===5?1:choice?choice-1:Math.floor(b/4),idx=(b+(page===5&&choice===2?2:0))%4;
    phrase[idx].forEach((p,i)=>melody.push(note(p,b*16+i*4,i===2?8:4)));
    if(section)harmony[idx].forEach(p=>pad.push(note(p,b*16,16,55)));
    if(section===2)for(const n of [...kick(),...hats(2)])drums.push({...n,s:n.s+b*16})
   }
  }else if(page===7)pattern.forEach((r,i)=>r.forEach(s=>(i===3?melody:drums).push(note([36,38,42,60][i],s,1,[94,86,62,84][i]))));
  const tracks=[['Drums',drums],['Pad',pad,'cloud'],['Melody',melody,'vpiano']].filter(([,a])=>a.length).map(([name,notes,tone])=>({kind:tone?'serum':'drum',name,notes:notes.sort((a,b)=>a.s-b.s),tone,level:name==='Pad'?.18:.46}));
  return {title:'Pulso · '+lessons[page][0],exercise:true,tracks,bars,bpm,scaleRoot:0,scaleMode:melody.length?'major':'all',tsNum:4,tsDen:4}
 }
 function map(s){
  plot.replaceChildren();if(!s.tracks.length)return;
  const palette=vdThemePalette(),len=s.bars*16,w=590,x=90,dx=w/len;
  const pitch=p=>'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[p%12]+(Math.floor(p/12)-1);
  const lanes=[];
  for(const t of s.tracks){
   if(page===6||t.name==='Pad')lanes.push([t.name,t.notes]);
   else if(t.kind==='drum')for(const [p,l] of [[42,'Hi-Hat'],[38,'Snare'],[36,'Kick']]){
    const a=t.notes.filter(n=>n.p===p);if(a.length)lanes.push([l,a])
   }else for(let p=page===3&&!choice?67:page===5?69:60;p>=60;p--)lanes.push([pitch(p),t.notes.filter(n=>n.p===p)])
  }
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>',label=(x,y,t,c=palette.textHi)=>'<text x="'+x+'" y="'+y+'" font-size="17" fill="'+c+'">'+t+'</text>';
  const h=lanes.length>6?24:38,H=h*lanes.length+30;
  let svg=rect(0,0,x+w,H,palette.ruler);
  for(let j=0;j<len;j+=s.bars>4?16:4)svg+=label(x+j*dx+3,21,s.bars===1?1+j/4:s.bars>4?1+j/16:(j%16?1+j%16/4:(page===5&&choice===2?2:page===6&&choice?(choice-1)*4:0)+1+j/16+'.1'));
  lanes.forEach(([l,a],i)=>{
   const keys=/^[A-G]♯?\d$/.test(l),black=l.includes('♯');
   const y=30+i*h;svg+=rect(0,y,680,h-1,l.includes('♯')?palette.prBlack:palette.prWhite);
   svg+=rect(0,y,89,h-1,keys?black?'#191d26':'#e6ecf3':palette.ruler)+label(6,y+h/2+6,l,keys?black?'white':'#111827':palette.textHi);
   for(let j=0;j<len;j+=s.bars>4?4:page===2&&div===8?.5:1)svg+=rect(x+j*dx,y,j%4?1:2,h,j%4?palette.pianoSubLine:palette.pianoBeatLine);
   const color=l==='Pad'?'#ffb971':l==='Drums'?'#72d5b1':palette.note||palette.accent;
   const stacked=l==='Pad'||page===6,ps=a.map(n=>n.p),hi=Math.max(...ps),range=Math.max(1,hi-Math.min(...ps));
   for(const n of a)svg+=rect(x+n.s*dx,y+3+(stacked?(hi-n.p)*(h-12)/range:0),Math.max(1,n.d*dx-1),stacked?5:h-7,color)
  });
  plot.innerHTML='<svg role="img" aria-label="Pistas por tiempo. '+lanes.map(a=>a[0]).join(', ')+'" viewBox="0 0 680 '+H+'">'+svg+'</svg><i class="needle" hidden></i>'
 }
 const player=vdLessonLoop({panel,tools,context,stopAll,say,paint:map,position,clear(){
  delete controls.dataset.nowStep;plot.querySelector('.needle')?.setAttribute('hidden','');
  for(const a of controls.querySelectorAll('[data-now]'))a.removeAttribute('data-now')
 }});
 const stop=player.stop;
 function position(progress){
  const head=plot.querySelector('.needle');
  if(head){head.hidden=false;head.style.left=100*(90+590*progress)/680+'%'}
  if(page===7){
   const step=Math.floor(progress*16);
   if(controls.dataset.nowStep!==String(step)){
    controls.dataset.nowStep=step;
    for(const n of controls.querySelectorAll('[data-beat]'))n.toggleAttribute('data-now',+n.dataset.beat===step)
   }
  }
 }
 function refresh(){
  score=build();
  q('#ptempo').textContent=bpm+' BPM';q('#ptime').textContent='4/4 · '+Math.round(60000/bpm)+' ms por pulso · '+(240/bpm).toFixed(2)+' s por compás';
  const empty=!score.tracks.length;
  for(const id of ['pplay','pinsert','pnew','pdrag'])q('#'+id).disabled=empty;
  q('#pnotice').textContent=page===8?'':'Se transfiere la selección de '+score.bars+(score.bars===1?' compás.':' compases.')+' Insertar conserva el tempo de la sesión. Un proyecto nuevo usa '+bpm+' BPM y pide confirmación.';
  player.update(score,loop)
 }
 function group(items,active,fn){
  const nav=el(controls,'nav');
  items.forEach((t,i)=>{const b=el(nav,'button',t);b.setAttribute('aria-pressed',active===i);b.onclick=()=>{fn(i);draw()}})
 }
 function quiz(){
  const answers=state.answers??={};
  const qs=[['¿Cuánto dura un compás de 4/4 a 120 BPM?',['2 segundos','4 segundos'],0,'Multiplica cuatro pulsos por medio segundo.'],['Si el Hi-Hat pasa de 8 a 16 golpes, ¿qué cambia aquí?',['El tempo','La subdivisión'],1,'El Kick conserva los cuatro pulsos.'],['¿Qué se oye en la síncopa?',['Solo golpes en el uno','El acento antes del tres se prolonga sobre él'],1,'Canta la entrada y mantén la nota sobre el tres.'],['¿Dónde termina la respuesta?',['En Do sobre C','En Sol sobre G'],0,'Do es el centro tonal de esta frase.']];
  const total=el(controls,'b');
  const count=()=>total.textContent=qs.filter((a,i)=>answers[i]===a[2]).length+' / 4 correctas';
  qs.forEach(([question,opts,ok,why],i)=>{
   el(controls,'p',question);const nav=el(controls,'nav'),out=el(controls,'output');
   const mark=()=>{out.textContent=answers[i]===ok?'✓ '+why:'Revisa el ejemplo. '+why;count()};
   opts.forEach((t,j)=>el(nav,'button',t).onclick=()=>{answers[i]=j;save();mark()});
   if(i in answers)mark()
  });count();el(controls,'p','BPM mide velocidad. El pulso marca el paso y el compás lo agrupa. La rejilla ubica ataques. Un motivo se desarrolla en una frase y las frases organizan el arreglo.')
 }
 function draw(){
  step.value=page;q('#pprev').disabled=!page;q('#pnext').disabled=page===8;q('#ptip').textContent=lessons[page][1];controls.replaceChildren();delete controls.dataset.nowStep;
  for(const id of ['ptransfer','pplayback'])q('#'+id).hidden=page===8;
  q('#ploop').setAttribute('aria-pressed',loop);
  if(page===0){const a=[60,90,120,140,180];group(a.map(n=>n+' BPM · '+Math.round(60000/n)+' ms'),a.indexOf(bpm),i=>{slider.value=bpm=a[i];state.bpm=bpm;save()})}
  if(page===1)group(['Con acento','Un compás de silencio'],choice,i=>choice=i);
  if(page===2){
   const a=[1,2,4,8];group(a.map(n=>'1/'+n*4),a.indexOf(div),i=>div=a[i]);
   for(const n of a){
    el(controls,'small','1/'+n*4+' · '+n+' por pulso · '+4*n+' por compás');
    const strip=el(controls,'div');strip.className='bars';
    for(let j=0;j<4*n;j++)el(strip,'span').className=div===n?'on':''
   }
  }
  if(page===3){
   group(['Negra, corchea y semicorchea','Mover con Snap'],choice,i=>choice=i);
   if(choice){const label=el(controls,'label','Segundo ataque · paso '+(offset+1)+' de 16'),input=el(label,'input');Object.assign(input,{type:'range',min:2,max:7,value:offset,step:1});input.onchange=()=>{offset=+input.value;draw()}}
  }
  if(page===4)group(['Pulso','Contratiempo','Síncopa'],choice,i=>choice=i);
  if(page===5||page===6){
   el(controls,'b','Do mayor · 4/4');
   group(page===5?['Frase completa','Pregunta','Respuesta']:['16 compases','1–4','5–8','9–12','13–16'],choice,i=>choice=i);
   el(controls,'p',page===5?['Do–Mi–Sol / Re–Fa–Sol / Do–Mi–La / Sol–Mi–Do','1–2 · Do–Mi–Sol / Re–Fa–Sol','3–4 · Do–Mi–La / Sol–Mi–Do'][choice]:['Pulsa una sección para escucharla sola. En el video los acordes son de piano. Aquí los sostiene el Pad.','Presenta Melody sola.','Suma Pad con C, G, F y C.','Entran Kick y Hi-Hat.','Retira Drums para cerrar.'][choice])
  }
  if(page===7){
   group(['Simple','House','Trap'],-1,i=>{pattern=state.steps=structuredClone(preset[i]);save()});
   const area=el(el(controls,'div'),'div');area.className='pattern';area.parentElement.className='pg';
   el(area,'small','1/16');for(let j=0;j<16;j++)el(area,'b',j%4?'·':1+j/4);
   ['Kick','Snare','Hi-Hat','Piano'].forEach((name,i)=>{
    el(area,'b',name);
    for(let j=0;j<16;j++){
     const b=el(area,'button');b.dataset.beat=j;b.setAttribute('aria-label',name+' · paso '+(j+1));
     const mark=()=>{const on=pattern[i].includes(j);b.setAttribute('aria-pressed',on);b.textContent=on?'●':'·'};mark();
     b.onclick=()=>{const r=pattern[i];if(r.includes(j))r.splice(r.indexOf(j),1);else r.push(j);mark();state.steps=pattern;save();refresh()}
    }
   })
  }
  if(page===8)quiz();
  refresh()
 }
 function go(i){stopAll();choice=0;page=i;loop=i<5||i===7;draw()}
 step.onchange=()=>go(+step.value);q('#pprev').onclick=()=>go(page-1);q('#pnext').onclick=()=>go(page+1);
 slider.value=bpm;slider.oninput=()=>{q('#ptempo').textContent=slider.value+' BPM'};slider.onchange=()=>{state.bpm=bpm=+slider.value;save();draw()};
 q('#pplay').onclick=()=>player.play(score,loop);q('#pstop').onclick=stopAll;q('#ploop').onclick=()=>{stopAll();loop=!loop;q('#ploop').setAttribute('aria-pressed',loop)};
 const run=fn=>async()=>{stopAll();try{await fn(score)}catch(e){say(e.message)}};
 q('#pinsert').onclick=run(move.place);q('#pnew').onclick=run(move.create);
 q('#pdrag').ondragstart=e=>{if(!score.tracks.length)return e.preventDefault();stopAll();move.drag(e,score)};q('#pdrag').ondragend=move.endDrag;
 const recolor=()=>map(player.current()||score);window.addEventListener('vd:roll-palette',recolor);draw();
 return {stop,go,dispose(){stop();window.removeEventListener('vd:roll-palette',recolor)}}
};
