/* Vigilio Modulation v196 */
window.VigilioMod=(()=>{
 'use strict';
 const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const num=(x,f,a=0,b=1)=>Number.isFinite(x)?clip(x,a,b):f;
 const waves={sine:'Seno',triangle:'Triángulo',up:'Rampa ↑',down:'Rampa ↓',square:'Cuadrada',random:'Aleatorio · S&H',draw:'Dibujo'};
 const divisions={'4 compases':-4,'2 compases':-2,'1 compás':-1,'1/2':2,'1/4.':1.5,'1/4':1,'1/4T':2/3,'1/8':.5,'1/8T':1/3,'1/16':.25,'1/16T':1/6,'1/32':.125};
 const LIMIT=24, ROUTES=32;
 const defaults=()=>({shape:'sine',rate:'1/4',hz:1,depth:1,phase:0,offset:0,jitter:0,smooth:0,restart:false,on:true,seed:Math.floor(Math.random()*1e8),targets:[]});
 function sanitize(list){
  if(!Array.isArray(list))return [];
  return list.slice(0,LIMIT).filter(l=>l&&typeof l==='object').map(l=>{
   const seen=new Set(),targets=[];
   for(const r of Array.isArray(l.targets)?l.targets.slice(0,ROUTES):[]){
    if(typeof r?.field!=='string'||!r.field||r.field.length>240||seen.has(r.field))continue;
    targets.push({field:r.field,lo:num(r.lo,.25),hi:num(r.hi,.75),on:r.on!==false});
    seen.add(r.field);
   }
   return {shape:Object.hasOwn(waves,l.shape)?l.shape:'sine',rate:l.rate==='Hz'||Object.hasOwn(divisions,l.rate)?l.rate:'1/4',
    hz:num(l.hz,1,.01,20),depth:num(l.depth,1),phase:num(l.phase,0),offset:num(l.offset,0,-1),jitter:num(l.jitter,0),smooth:num(l.smooth,0),
    restart:l.restart===true,on:l.on!==false,seed:num(l.seed,1,0,2147483647)|0,targets,
    curve:Array.from({length:33},(_,i)=>num(l.curve?.[i],.5-.5*Math.cos(i*Math.PI/16)))};
  });
 }
 function random(seed,i){
  let x=Math.imul((i|0)^seed,0x45d9f3b);
  x=Math.imul(x^(x>>>16),0x45d9f3b);
  return ((x^(x>>>16))>>>0)/4294967296;
 }
 function wave(l,t){
  const n=Math.floor(t),u=t-n;
  switch(l.shape){
   case 'triangle':return 1-Math.abs(2*u-1);
   case 'up':return u;
   case 'down':return 1-u;
   case 'square':return u<.5?1:0;
   case 'random':return random(l.seed,n);
   case 'draw':{const i=Math.floor(u*32);return l.curve[i]+(l.curve[i+1]-l.curve[i])*(u*32-i);}
   default:return .5-.5*Math.cos(2*Math.PI*u);
  }
 }
 function sample(l,t){
  if(l.jitter){
   const i=Math.floor(t),a=random(l.seed+47,i),b=random(l.seed+47,i+1);
   t+=l.jitter*.72*(a+(b-a)*(t-i)-.5);
  }
  let y=wave(l,t);
  if(l.smooth){
   const d=l.smooth*.04;
   for(let i=1;i<=5;i++)y+=wave(l,t-i*d);
   y/=6;
  }
  return clip(y+l.offset);
 }
 // Integrate quarter notes and seconds once per tempo segment. A seek never reseeds the LFO.
 function clock(project){
  const events=project.tempoMap?.length>1?[...project.tempoMap].sort((a,b)=>a.bar-b.bar):[];
  const parts=[];
  function add(ev,bar){
   const last=parts.at(-1),q=4*(ev.tsNum||project.tsNum||4)/(ev.tsDen||project.tsDen||4);
   const bpm=clip(ev.bpm||project.bpm||140,40,300);
   parts.push({bar,q,bpm,dur:60*q/bpm,sec:last?last.sec+(bar-last.bar)*last.dur:0,beat:last?last.beat+(bar-last.bar)*last.q:0});
  }
  add(project,0);
  for(const ev of events)if(Number.isFinite(ev.bar)&&ev.bar>=0)add(ev,ev.bar);
  let i=0;
  function at(k,x){
   while(i>0&&parts[i][k]>x)i--;
   while(i+1<parts.length&&parts[i+1][k]<=x)i++;
   return parts[i];
  }
  return {parts,bar(sec){const p=at('sec',sec);return p.bar+(sec-p.sec)/p.dur;},
   phase(l,bar){
    const p=at('bar',bar),u=bar-p.bar,div=divisions[l.rate],delta=bar-Math.floor(bar);
    return l.phase+(l.rate==='Hz'?(l.restart?delta*p.dur:p.sec+u*p.dur)*l.hz:
      div<0?(l.restart?delta:bar)/-div:(l.restart?delta*p.q:p.beat+u*p.q)/div);
   }};
 }
 function mapped(t,field){
  return Array.isArray(t?.modulators)&&t.modulators.some(l=>l?.on!==false&&l?.depth!==0&&Array.isArray(l?.targets)&&l.targets.some(r=>r?.on!==false&&r?.field===field));
 }
 function compile(t,p,accept=()=>true){
  if(!t?.modulators?.length)return null;
  if(!Array.isArray(t.modulators)||!t.modulators.some(l=>Array.isArray(l?.targets)&&l.targets.some(r=>typeof r?.field==='string'&&accept(r.field))))return null;
  const fields=new Map(),rates=new Map(),time=clock(p);
  let fastest=0;
  for(const l of sanitize(t.modulators)){
   if(!l.on||!l.depth)continue;
   let lastBar=NaN,y;
   const get=bar=>{
    if(bar!==lastBar){lastBar=bar;y=sample(l,time.phase(l,bar));}
    return y;
   };
   const div=divisions[l.rate];
   let speed=0;
   for(const s of time.parts)speed=Math.max(speed,l.rate==='Hz'?l.hz:div<0?1/(-div*s.dur):s.bpm/(60*div));
   for(const r of l.targets){
    if(!r.on||!accept(r.field))continue;
    if(!fields.has(r.field))fields.set(r.field,[]);
    fields.get(r.field).push({get,r,depth:l.depth});
    fastest=Math.max(fastest,speed);
    rates.set(r.field,Math.max(rates.get(r.field)||0,speed));
   }
  }
  if(!fields.size)return null;
  return {fields,time,fastest,rates,bind(field,base){
   const routes=fields.get(field);
   if(!routes)return null;
   return (bar,value=base)=>{
    for(const {get,r,depth} of routes)value+=depth*(r.lo+(r.hi-r.lo)*get(bar)-base);
    return clip(value);
   };
  }};
 }

 // Bounded Web Audio curves. No JS polling or timers during playback.
 function schedule(param,mod,start,duration,when,read,field){
  if(!(duration>0)||!Number.isFinite(duration))throw new RangeError('Duración de modulación inválida');
  const hz=clip(Math.ceil(32*(mod.rates.get(field)||mod.fastest)),100,960);
  const total=Math.max(2,Math.ceil(duration*hz));
  for(let i=0;i<total;){
   const n=Math.min(8192,total-i),values=new Float32Array(n+1);
   for(let j=0;j<=n;j++)values[j]=read(mod.time.bar(start+duration*((i+j)/total)));
   const a=duration*(i/total),b=duration*((i+n)/total);
   param.setValueCurveAtTime(values,when+a,(b-a)*(1-1e-9));
   i+=n;
  }
 }
 const style=`
 #vdModPanel{box-sizing:border-box;width:min(720px,96vw);max-height:92dvh;padding:0;overflow:auto;color:#e6f2ff;background:#10151e;border:1px solid #3d536c;border-radius:13px;box-shadow:0 14px 54px #000b;font:12px/1.4 system-ui}
 #vdModPanel::backdrop{background:#030810ab}
 #vdModPanel *{box-sizing:border-box;min-width:0}
 #vdModPanel :is(input,button,select){font:inherit;color:inherit;height:30px;max-width:100%;background:#192331;border:1px solid #364659;border-radius:6px;padding:4px 8px}
 #vdModPanel button{cursor:pointer} #vdModPanel button:disabled{opacity:.5;cursor:default}
 #vdModPanel :is(button:hover,select:focus,input:focus){border-color:#56caff}
 #vdModPanel button.primary{color:#041818;background:#58e1c1;font-weight:700}
 #vdModPanel header,#vdModPanel footer,#vdModPanel .mr{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
 #vdModPanel header,#vdModPanel footer{padding:12px 16px;background:#151d28;position:sticky;z-index:2}
 #vdModPanel header{top:0;border-bottom:1px solid #29384b} #vdModPanel footer{bottom:0;border-top:1px solid #29384b}
 #vdModPanel .fill{flex:1 1 110px;overflow-wrap:anywhere}
 #vdModPanel main{padding:14px 16px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
 #vdModPanel .mr select{flex:1 1 100px}
 #vdModPanel .mc{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 18px}
 #vdModPanel output,#vdModPanel strong{color:#70edda;font-variant-numeric:tabular-nums}
 #vdModPanel output{float:right}
 #vdModPanel input[type=range]{width:100%;height:20px;padding:0;accent-color:#54c8ff;background:none}
 #vdModPanel canvas{display:block;width:100%;height:125px;border:1px solid #364659;border-radius:8px;touch-action:none;cursor:crosshair}
 #vdModPanel .hint{font-size:11px;color:#b2c5da}
 #vdModPanel .dest{border-top:1px solid #2d3949;padding:8px 0;display:grid;gap:6px;align-items:center;grid-template-columns:1fr 96px 96px 34px 34px}
 #vdModPanel .dest label:first-child{overflow-wrap:anywhere}
 #vdModPanel input[type=checkbox]{height:auto;accent-color:#5be3cc}
 #vdModPanel .dest input[type=number]{width:100%}
 @media(max-width:540px){#vdModPanel .mc{grid-template-columns:1fr 1fr}#vdModPanel .dest{grid-template-columns:1fr 1fr 34px 34px}#vdModPanel .dest label:first-child{grid-column:1/-1}#vdModPanel main{padding:10px}}
 `;
 function open({track,specs,field,save,lane,position,project,base}){
  if(document.getElementById('vdModPanel'))return;
  const dlg=document.createElement('dialog');
  dlg.id='vdModPanel';dlg.setAttribute('aria-label','Modulación y automatización');
  document.body.appendChild(dlg);
  const list=sanitize(track.modulators),targets=new Map(specs.map(s=>[s.id,s])),time=clock(project);
  let idx=Math.max(0,list.findIndex(l=>l.targets.some(r=>r.field===field))),frame,drag=null;
  const $=id=>dlg.querySelector('#vm'+id);
  const add=()=>{list.push(sanitize([defaults()])[0]);idx=list.length-1;};
  if(!list.length||(field&&list.length<LIMIT&&!list.some(l=>l.targets.some(r=>r.field===field))))add();
  function map(id){
   const l=list[idx];
   if(!l||!targets.has(id)||l.targets.some(r=>r.field===id)||l.targets.length>=ROUTES)return;
   const center=clip(base(id)),span=(id==='vol'||id.startsWith('send')) ? .1 : .16;
   l.targets.push({field:id,lo:clip(center-span),hi:clip(center+span),on:true});
  }
  if(field)map(field);
  const option=(el,k,title)=>el.add(new Option(title,k));
  const knobs={depth:['Depth',0,100,'%'],offset:['Offset',-100,100,'%'],phase:['Fase',0,360,'°'],smooth:['Smooth',0,100,'%'],jitter:['Jitter',0,100,'%'],hz:['Rate',.01,20,' Hz']};
  function render(){
   cancelAnimationFrame(frame);drag=null;
   const l=list[idx];
   const meters=[];
   dlg.innerHTML=`<style>${style}</style>
    <header><strong>LFO UNIVERSAL</strong><span class="fill" id="vmName"></span><button id="vmClose" aria-label="Cerrar sin aplicar">✕</button></header>
    <main>
     <div class="mr"><select id="vmIndex" aria-label="Modulador"></select><button id="vmAdd">+ LFO</button><button id="vmCopy">Duplicar</button><button id="vmDel">Eliminar</button><label><input type="checkbox" id="vmOn"> Activo</label></div>
     <div class="mr"><select aria-label="Forma" id="vmWave"></select><select aria-label="Velocidad sincronizada o libre" id="vmRate"></select><label><input type="checkbox" id="vmReset"> Reiniciar por compás</label></div>
     <canvas id="vmPlot" width="1000" height="200" aria-label="Forma de onda. Arrastra para dibujar."></canvas>
     <div class="mc">${Object.entries(knobs).map(([k,[name,min,max]])=>`<label>${name} <output id="vmOut${k}"></output><input type="range" min="${min}" max="${max}" step="${k==='hz' ? .01 : 1}" id="vm${k}"></label>`).join('')}</div>
     <div class="hint">Arrastra en la gráfica para dibujar. Rate en Hz solo se usa en modo libre. Depth a cero conserva el sonido base.</div>
     <div class="mr"><strong>DESTINOS</strong><input class="fill" type="search" id="vmSearch" placeholder="Buscar plugin o perilla…" aria-label="Filtrar destinos"></div>
     <div class="mr"><select id="vmDest" aria-label="Destino de pista"></select><button id="vmMap">+ Vincular</button><button id="vmLane">Crear / ver carril</button></div>
     <div id="vmRoutes"></div>
     <div class="hint">Las barras muestran este LFO. Desde y Hasta usan las unidades de la perilla. ⇄ invierte el movimiento. Los carriles y otros LFO suman sus cambios sobre la base. «Por nota» y «Por golpe» cambian al inicio de cada nota o golpe del arreglo. Activa la banda o el módulo de destino para oírlo.</div>
    </main>
    <footer><span class="hint fill" id="vmInfo" role="status"></span><button id="vmCancel">Cerrar</button><button id="vmKeep" title="Guarda el ajuste y sigue editando">Aplicar y seguir</button><button class="primary" id="vmSave">Aplicar</button></footer>`;
   $('Name').textContent=track.name;
   list.forEach((m,i)=>option($('Index'),i,'LFO '+(i+1)+' · '+waves[m.shape]+' ('+m.targets.length+')'+(m.on?'':' · OFF')));
   $('Index').value=idx;
   $('Index').onchange=e=>{idx=+e.target.value;render();};
   $('Add').disabled=$('Copy').disabled=list.length>=LIMIT;
   $('Add').onclick=()=>{add();render();};
   $('Copy').onclick=()=>{list.push(sanitize([l])[0]);idx=list.length-1;render();};
   $('Del').onclick=()=>{list.splice(idx,1);if(!list.length)add();idx=Math.min(idx,list.length-1);render();};
   $('Close').onclick=$('Cancel').onclick=()=>dlg.close();
   $('On').checked=l.on;$('On').onchange=e=>{l.on=e.target.checked;render();};
   $('Reset').checked=l.restart;$('Reset').onchange=e=>{l.restart=e.target.checked;};
   for(const [k,n] of Object.entries(waves))option($('Wave'),k,n);
   for(const k of [...Object.keys(divisions),'Hz'])option($('Rate'),k,k);
   $('Wave').value=l.shape;$('Wave').onchange=e=>{l.shape=e.target.value;render();};
   function rate(){
    $('hz').disabled=l.rate!=='Hz';
    $('Reset').disabled=divisions[l.rate]<-1;
    if($('Reset').disabled)$('Reset').checked=l.restart=false;
   }
   $('Rate').value=l.rate;$('Rate').onchange=e=>{l.rate=e.target.value;rate();};
   for(const [k,[,min,max,u]] of Object.entries(knobs)){
    const input=$(k),factor=k==='hz'?1:max;
    input.value=l[k]*factor;
    input.oninput=()=>{l[k]=+input.value/factor;$('Out'+k).textContent=input.value+u;};
    input.oninput();
   }
   rate();

   const dest=$('Dest');
   function filter(){
    const prev=dest.value||field;
    dest.replaceChildren();
    const words=$('Search').value.toLowerCase().trim().split(/\s+/);
    for(const s of specs)if(words.every(w=>(s.label+' '+s.id).toLowerCase().includes(w)))option(dest,s.id,s.label);
    if([...dest.options].some(o=>o.value===prev))dest.value=prev;
    dest.onchange();
   }
   dest.onchange=()=>{
    $('Map').disabled=!dest.value||l.targets.length>=ROUTES||l.targets.some(r=>r.field===dest.value);
    $('Lane').disabled=!dest.value;
   };
   $('Search').oninput=filter;filter();
   function apply(withLane,keep=false){
    const invalid=dlg.querySelector('input:invalid');if(invalid){invalid.reportValidity();return;}
    if(save(sanitize(list.filter(m=>m.targets.length)),withLane?dest.value:null)!==false){
     if(keep){$('Info').textContent='Aplicado a la pista. Puedes seguir editando.';return;}
     dlg.close();if(withLane)lane(dest.value);
    }
   }
   $('Lane').onclick=()=>apply(true);
   $('Save').onclick=()=>apply(false);
   $('Keep').onclick=()=>apply(false,true);
   $('Map').onclick=()=>{field=dest.value;map(field);render();};
   $('Info').textContent='Aplicar o abrir carril guarda todos los LFO con destinos.';
   l.targets.forEach((r,i)=>{
    const s=targets.get(r.field),row=document.createElement('div');
    row.className='dest';
    row.innerHTML='<label><input type="checkbox"> </label><label>Desde<input type="number" required step="any"></label><label>Hasta<input type="number" required step="any"></label><button title="Invertir rango">⇄</button><button title="Desvincular">×</button>';
    const [toggle,lo,hi]=row.querySelectorAll('input'),[flip,remove]=row.querySelectorAll('button');
    toggle.parentElement.append(s?s.label+(s.unit?' · '+s.unit:''):'Destino ausente · '+r.field);
    toggle.checked=r.on;toggle.onchange=()=>{r.on=toggle.checked;};
    if(s){
     const meter=document.createElement('div');
     meter.style.cssText='height:3px;border-radius:3px;margin:5px 0 0 4px;background:#313d4e;overflow:hidden';
     const fill=document.createElement('div');
     fill.style.cssText='height:100%;background:#58e1c1;transform-origin:left';
     meter.appendChild(fill);toggle.parentElement.appendChild(meter);
     meters.push({fill,r,center:clip(base(s.id))});
    }
    for(const [el,k] of [[lo,'lo'],[hi,'hi']]){
     if(!s){el.disabled=true;continue;}
     el.min=s.min;el.max=s.max;
     const log=s.scale==='log',ratio=s.max/s.min;
     el.value=+((log?s.min*ratio**r[k]:s.min+(s.max-s.min)*r[k]).toFixed(4));
     el.oninput=()=>{if(el.validity.valid)r[k]=clip(log?Math.log(+el.value/s.min)/Math.log(ratio):(+el.value-s.min)/(s.max-s.min));};
    }
    flip.onclick=()=>{[r.lo,r.hi]=[r.hi,r.lo];render();};
    remove.onclick=()=>{l.targets.splice(i,1);render();};
    $('Routes').appendChild(row);
   });
   const cv=$('Plot'),ctx=cv.getContext('2d');
   function stroke(e){
    const b=cv.getBoundingClientRect(),x=Math.round(32*clip((e.clientX-b.left)/b.width)),y=clip(1-(e.clientY-b.top)/b.height);
    if(drag&&drag.x!==x){
     for(let i=drag.x;i!==x;i+=Math.sign(x-drag.x))l.curve[i]=drag.y+(y-drag.y)*(i-drag.x)/(x-drag.x);
    }
    l.curve[x]=y;drag={x,y};
   }
   cv.onpointerdown=e=>{
    if(e.button!==0)return;
    cv.setPointerCapture(e.pointerId);l.shape=$('Wave').value='draw';stroke(e);
   };
   cv.onpointermove=e=>{if(drag&&cv.hasPointerCapture(e.pointerId))stroke(e);};
   cv.onlostpointercapture=()=>{
    drag=null;
    $('Index').selectedOptions[0].textContent='LFO '+(idx+1)+' · Dibujo ('+l.targets.length+')'+(l.on?'':' · OFF');
   };
   let last=-Infinity;
   function paint(now){
    if(!dlg.open||!dlg.isConnected)return;
    frame=requestAnimationFrame(paint);
    if(now-last<33)return;last=now;
    const phase=time.phase(l,position()),start=Math.floor(phase);
    const motion=sample(l,phase);
    for(const {fill,r,center} of meters){
     const dest=r.lo+(r.hi-r.lo)*motion;
     fill.style.transform='scaleX('+(l.on&&r.on?clip(center+(dest-center)*l.depth):0)+')';
    }
    ctx.fillStyle='#09101b';ctx.fillRect(0,0,1000,200);
    ctx.fillStyle='#23354b';
    for(let i=1;i<16;i++)ctx.fillRect(i*62.5,0,i%4?1:2,200);
    for(let i=1;i<4;i++)ctx.fillRect(0,i*50,1000,1);
    ctx.strokeStyle=l.on?'#55dece':'#8392a7';ctx.lineWidth=3;ctx.beginPath();
    for(let i=0;i<=500;i++){
     const x=i===500 ? .999999 : i/500,v=drag?wave(l,x):sample(l,start+x);
     ctx.lineTo(i*2,100+(0.5-v)*192*(drag?1:l.depth));
    }
    ctx.stroke();ctx.fillStyle='#ffbc70';ctx.fillRect((phase-start)*998,0,2,200);
   }
   frame=requestAnimationFrame(paint);
  }
  dlg.onclose=()=>{cancelAnimationFrame(frame);dlg.remove();};
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  render();dlg.showModal();
 }
 return Object.freeze({compile,sanitize,schedule,mapped,open});
})();
