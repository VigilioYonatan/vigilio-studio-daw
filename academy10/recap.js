/* Academy v321 */
// Shared level recap. The lessons, goals and checks come from the active catalogue.
window.vdLevelReview=function(mount,{id,title,items,project,open,play,stop,workshop}){
 const key='vigilio.review.1.'+id;
 let state={};
 try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{status.textContent='Progreso temporal. Almacenamiento no disponible.'}};
 const node=(tag,text,parent=mount)=>{
  const el=document.createElement(tag);el.textContent=text;parent.append(el);return el
 };
 const btn=(parent,text,fn)=>{const b=node('button',text,parent);b.type='button';b.onclick=fn;return b};
 mount.replaceChildren();
 const host=node('section',''),box=host.attachShadow({mode:'open'});
 node('style',`
 :host{display:block;min-width:0;overflow-wrap:anywhere;color:inherit;font:inherit}
 section{padding:12px;margin:8px 0;border-radius:10px;border:1px solid #516278;background:#111e2e;color:#edf4ff;line-height:1.5}
 summary{cursor:pointer;font-weight:600;color:#89edcf;padding:9px 0}
 .memory{display:block;margin:3px 0 0 1em;color:#edf4ff;font-weight:400;line-height:1.45}
 h3,p{margin:6px 0}h3{color:#8ae8d2;font-size:1.1em}
 button,textarea{font:inherit;background:#1c3046;color:inherit;border:1px solid #506883;padding:7px;border-radius:6px;margin:3px 3px 3px 0;max-width:100%;cursor:pointer}
 button:hover,button:focus-visible{border-color:#91ffd8}
 textarea{box-sizing:border-box;width:100%;cursor:text}progress{width:100%;accent-color:#71ebca}
 details{border-top:1px solid #32455d}small{color:#b0c8e4}output{display:block;color:#ffcf88}`,box);
 const page=node('section','',box);
 node('h3',title,page);
 node('p','Este resumen reúne las ideas del nivel para que puedas aplicarlas en un mismo proyecto.',page);
 node('h3','Qué vas a aprender',page);node('p',project,page);
 const review=node('details','',page);review.className='levelRecall';
 node('summary','Repasar las '+items.length+' clases del nivel',review);
 node('p','Lee la idea clave de cada clase. Abre una ficha y responde a la pregunta. Si tienes dudas, vuelve a la clase para practicar.',review);
 const status=node('output','',review),progress=node('progress','',review);
 progress.max=items.length;progress.setAttribute('aria-label','Repaso del nivel');
 const tally=()=>{
  const left=items.filter((_,i)=>!state['ok'+i]);
  progress.value=items.length-left.length;
  status.textContent=progress.value+' / '+items.length+' revisadas · '+(left.length?'Repasa '+left[0].title:'Repaso completo')
 };
 tally();
 const cards=[];
 const focusCard=i=>{
  review.open=true;cards[i].open=true;
  const heading=cards[i].querySelector('summary');
  heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'})
 };
 const phases=['Prepara','Construye','Compara','Termina'];
 node('h3','Guía',page);
 node('p','Elige un proyecto y sigue estos cuatro pasos. Pulsa Practicar para abrir la clase de cada paso. Al final, anota qué cambio escuchaste y por qué lo conservarías.',page);
 phases.forEach((name,k)=>{
  const i=Math.floor(k*(items.length-1)/3),r=items[i];
  node('small',name+' · '+r.title,page);node('p',r.task||r.goal,page);
  btn(page,'Practicar '+(r.number??i+1),()=>open(i));
  if(play)for(const b of [false,true])btn(page,b?'▶ B':'▶ A',()=>play(i,b))
 });
 if(play)btn(page,'Parar',stop);
 const applied=items.map((r,i)=>({r,i})).filter(x=>x.r.study);
 if(applied.length&&workshop){
  node('h3','Aplicar en el DAW',page);
  for(const {r,i} of applied){
   const link=btn(page,'Clase '+r.number+' · '+r.study.title,()=>focusCard(i));
   link.dataset.study=r.number;
   btn(page,'Abrir taller',()=>workshop(i))
  }
 }
 const memo=node('textarea','',page);memo.placeholder='Anota qué cambiaste, qué oíste y por qué conservas esa versión.';memo.rows=3;memo.maxLength=2400;memo.setAttribute('aria-label','Bitácora del resumen');
 memo.value=state.memo||'';memo.oninput=()=>{state.memo=memo.value;save()};

 items.forEach((r,i)=>{
  const d=node('details','',review),summary=node('summary','',d);
  cards.push(d);d.dataset.number=r.number??i+1;
  const heading=node('span','',summary);
  node('span',r.goal,summary).className='memory';
  const label=()=>heading.textContent=(state['ok'+i]?'✓ ':'')+(r.number??i+1)+' · '+r.title;label();
  if(r.study&&workshop){
   const back=btn(d,(r.independent?'← Volver a la clase · ':'← Volver al taller · ')+r.study.title,()=>workshop(i));
   back.dataset.backStudy=r.number
  }
  if(r.example)node('p',r.example,d);
  if(r.task&&r.task!==r.goal)node('small',r.task,d);
  const [question,choices,reason]=r.quiz||['¿Qué idea corresponde a esta clase?',Array.from({length:Math.min(3,items.length)},(_,j)=>items[(i+j)%items.length].goal),r.example||r.goal];
  node('p',question,d);
  const feedback=document.createElement('output');feedback.setAttribute('aria-live','polite');
  choices.forEach((_,j)=>{
   const a=(j+1+i)%choices.length;
   btn(d,choices[a],()=>{
    state['ok'+i]=a===0;feedback.textContent=(a===0?'Correcto. ':'Revisa esta decisión. ')+(reason||choices[0]);label();tally();save()
   })
  });
  d.append(feedback);if(!r.independent)btn(d,'Volver a la clase',()=>open(i))
 });
 return {focusCard};
};
