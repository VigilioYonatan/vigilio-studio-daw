/* Vigilio Mix v324 */
window.VigilioMix=(()=>{
 'use strict';
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const db=x=>20*Math.log10(Math.max(1e-6,x));
 const lin=x=>10**(clamp(+x||0,-96,24)/20);
 const sends=['sendA','sendB'];
 const output=(p,k)=>p.master?.[k==='sendA'?'revOut':'dlOut']||'master';
 const aux=t=>Array.isArray(t.mixAux)?t.mixAux:[];
 const enabled=p=>!!p.mixDesk?.precision||p.tracks.some(t=>aux(t).length);
 function routes(p,strict=false){
  const map=new Map(p.tracks.map(t=>[t.id,t])),edges=new Map(),blocked=new Set(),fed=new Set();
  const isBus=id=>map.get(id)?.kind==='bus';
  for(const t of p.tracks){
   const ids=[];
   if(t.busId&&map.has(t.busId)){ids.push(t.busId);fed.add(t.busId);}
   for(const x of aux(t))if(isBus(x?.to)&&!ids.includes(x.to)){ids.push(x.to);fed.add(x.to);}
   edges.set(t.id,ids);
  }
  const reaches=(from,to,seen=new Set())=>{
   if(from===to)return true;
   if(seen.has(from))return false;
   seen.add(from);
   return !!edges.get(from)?.some(k=>reaches(k,to,seen));
  };
  for(const [from,list] of edges)if(list.some(to=>reaches(to,from)))throw Error('Ruta circular en '+map.get(from).name);
  // Include latent A/B paths, so moving a send fader never builds feedback.
  for(const active of [true,false])for(const k of sends){
   const dest=output(p,k);
   if(!isBus(dest))continue;
   let used=false;
   for(const t of p.tracks){
    const usedNow=!!(t[k]>0||t.automation?.[k]?.length||window.VigilioMod?.mapped(t,k));
    if(active!==usedNow)continue;
    if(reaches(dest,t.id)){
     blocked.add(t.id+'|'+k);
     if(strict&&active)
      throw Error('Retorno circular · '+t.name+' → '+(k==='sendA'?'Reverb':'Delay'));
    }else{edges.get(t.id).push(dest);used=true;}
   }
   if(used)fed.add(dest);
  }
  return {map,edges,blocked,fed,reaches};
 }
 // A graph-wide deadline at the output, in integer frames. The longest
 // downstream route determines when each bus must receive its first sample.
 function plan(p,sr,sourceFrames,insertFrames,floor=0,stop=null){
  const g=routes(p),slots=new Map(),sources=new Map();
  function frames(value){
   if(!Number.isSafeInteger(value)||value<0)throw RangeError('Latencia inválida en muestras');
   return value;
  }
  let front=0;
  for(const t of p.tracks){
   const count=frames(sourceFrames(t));
   sources.set(t.id,count);front=Math.max(front,count);
  }
  function visit(id){
   if(slots.has(id))return slots.get(id);
   const t=g.map.get(id);
   if(!t)return {need:0};
   const next=id===stop?[]:g.edges.get(id);
   const tail=Math.max(0,...next.map(dest=>visit(dest).need));
   let own=0;
   const stages=new Map();
   for(const d of t.devices||[]){
    stages.set(d.id,own);
    own+=frames(insertFrames(d,t));
   }
   const row={tail,own,need:tail+own,source:sources.get(id),stages,bus:g.fed.has(id)&&(t.kind==='bus'||t.kind==='drum')};
   slots.set(id,row);return row;
  }
  const total=Math.max(floor,...p.tracks.map(t=>front+visit(t.id).need));
  for(const t of p.tracks){
   const s=slots.get(t.id);
   s.post=total-s.tail;
   s.input=s.bus?total-s.need:front;
   s.pad=s.post-s.own-s.input;
   for(const [id,offset] of s.stages)s.stages.set(id,s.input+offset);
  }
  const arrival=id=>slots.get(id)?.input??total;
  return {...g,slots,total,sr,arrival};
 }
 function delay(ctx,node,frames,nodes){
  if(!(frames>0))return node;
  const seconds=frames/ctx.sampleRate;
  const d=ctx.createDelay(Math.max(.01,seconds+.001));d.delayTime.value=seconds;
  nodes?.push(d);return node.connect(d);
 }
 function route(ctx,src,option,frames,nodes){
  if(option&&(option.mono||option.invert||option.gainDb||option.level!=null)){
   const g=ctx.createGain();
   g.gain.value=(option.invert?-1:1)*lin(option.gainDb)*clamp(Number.isFinite(option.level)?option.level:1,0,1);
   if(option.mono){g.channelCount=1;g.channelCountMode='explicit';g.channelInterpretation='speakers';}
   nodes.push(g);src=src.connect(g);
  }
  return delay(ctx,src,frames,nodes);
 }
 function parents(t,map){
  const found=new Set([t.id]),out=[];
  function walk(track){
   for(const id of [track.busId,...aux(track).map(a=>a.to)]){
    if(!map.has(id)||found.has(id))continue;
    found.add(id);out.push(map.get(id));walk(map.get(id));
   }
  }
  walk(t);return out;
 }
 const at=(s,o)=>o?.tap==='input'?s.input:o?.tap==='fx'?s.input+s.own:s.post;
 function tap(ctx,strip,options,pre,external=false){
  const k=options?.tap;
  if(external||k==='input'||k==='fx'){
   const g=ctx.createGain();g.gain.value=external?(strip.auxAudible&&(!strip.auxTargets||strip.auxTargets.has(options.to))?1:0):strip.retGateG.gain.value;
   if(external)g.mixTarget=options.to;
   strip.ownedNodes.push(g);(external?strip.muteGates:strip.extraGates).push(g);
   return (k==='input'?strip.mixInput:k==='fx'?strip.fxOut:k==='pre'?strip.scG:strip.panN).connect(g);
  }
  return pre||k==='pre'?strip.preRetGate:strip.retGateG;
 }
 function vca(p,t){
  const group=p.mixDesk?.groups?.find(g=>g.id===t.mixVca);
  return group?(group.muted?0:lin(group.db)):1;
 }
 // Control Room sits after the live master meter. Neither renders nor
 // resampling read this monitor-only matrix.
 let room,settings={mode:'stereo',db:0,dim:false,mute:false};
 function monitor(ctx,src,connect){
  const split=ctx.createChannelSplitter(2),merge=ctx.createChannelMerger(2),level=ctx.createGain();
  const mix=ctx.createGain();mix.channelCount=2;mix.channelCountMode='explicit';
  src.connect(mix).connect(split);
  const paths=Array.from({length:4},(_,i)=>{
   const v=ctx.createGain();split.connect(v,i%2);v.connect(merge,0,i>>1);return v;
  });
  merge.connect(level);connect.call(level,ctx.destination);
  room={ctx,paths,level};setRoom({},true);
 }
 function setRoom(changes,init=false){
  Object.assign(settings,changes);
  if(!room)return;
  const {ctx,paths,level}=room;
  const matrix={stereo:[1,0,0,1],mono:[.5,.5,.5,.5],side:[.5,-.5,-.5,.5],left:[1,0,1,0],right:[0,1,0,1],swap:[0,1,1,0]}[settings.mode];
  const set=(param,v)=>init?param.value=v:param.setTargetAtTime(v,ctx.currentTime,.009);
  paths.forEach((node,i)=>set(node.gain,matrix[i]));
  set(level.gain,settings.mute?0:lin(settings.db-(settings.dim?18:0)));
 }
 // Read-only taps are mounted for the selected page and released on hide.
 function probe(node,weighted=false){
  const ctx=node.context,split=ctx.createChannelSplitter(2),stereo=ctx.createGain();
  stereo.channelCount=2;stereo.channelCountMode='explicit';node.connect(stereo).connect(split);
  const make=(i,k)=>{
   const an=ctx.createAnalyser();an.fftSize=4096;an.smoothingTimeConstant=.62;
   if(k){
    const high=ctx.createBiquadFilter(),hp=ctx.createBiquadFilter();
    high.type='highshelf';high.frequency.value=1682;high.gain.value=4;
    hp.type='highpass';hp.frequency.value=38;hp.Q.value=.5;
    split.connect(high,i);high.connect(hp).connect(an);
   }else split.connect(an,i);
   return {an,buf:new Float32Array(4096),bins:new Float32Array(2048)};
  };
  const a=make(0),b=make(1),weight=weighted?[make(0,true),make(1,true)]:[];
  let power=0,seen=0;
  return {read(spectrum=false){
   a.an.getFloatTimeDomainData(a.buf);b.an.getFloatTimeDomainData(b.buf);
   let ll=0,rr=0,lr=0,peak=0;
   for(let i=0;i<a.buf.length;i++){
    const l=a.buf[i],r=b.buf[i];
    ll+=l*l;rr+=r*r;lr+=l*r;peak=Math.max(peak,Math.abs(l),Math.abs(r));
   }
   if(weighted){
    let e=0;
    for(const w of weight){w.an.getFloatTimeDomainData(w.buf);for(let j=0;j<w.buf.length;j++)e+=w.buf[j]**2;}
    if(e>1e-6){power+=(e/4096-power)/Math.min(++seen,32);}
   }
   if(spectrum)for(const c of [a,b])c.an.getFloatFrequencyData(c.bins);
   return {peak:db(peak),rms:db(Math.sqrt((ll+rr)/8192)),corr:ll*rr>1e-10?lr/Math.sqrt(ll*rr):null,
    weighted:10*Math.log10(power||1e-12),seen,a:a.bins,b:b.bins,left:a.buf,right:b.buf,sr:ctx.sampleRate};
  },drop(){try{node.disconnect(stereo);stereo.disconnect();split.disconnect();}catch{}}};
 }
 function correlation(a,b){
  let x=0,y=0,xy=0;
  for(let i=0;i<a.left.length;i++){
   const l=a.left[i]+a.right[i],r=b.left[i]+b.right[i];
   x+=l*l;y+=r*r;xy+=l*r;
  }
  return x*y>1e-10?xy/Math.sqrt(x*y):null;
 }
 function overlap(x,y){
  const bands=[];
  for(let lo=32;lo<Math.min(16000,x.sr/2);lo*=Math.SQRT2){
   const hi=lo*Math.SQRT2;
   function energy(s){
    let sum=0;
    for(let i=Math.ceil(lo*4096/s.sr);i<Math.min(2048,hi*4096/s.sr);i++)
     sum+=10**(s.a[i]/10)+10**(s.b[i]/10);
    return 10*Math.log10(sum||1e-12);
   }
   const a=energy(x),b=energy(y);
   bands.push({lo,hi,a,b,score:Math.min(a,b)-.25*Math.abs(a-b)});
  }
  return bands;
 }


 const fields='vol pan mute solo soloSafe busId sendA sendB sendAPre sendBPre scSource scSourceId scDepth scAttack scRelease eq eqLow eqMid eqHigh devices automation autoSettings modulators macros mixVca mixAux mixOut mixSendA mixSendB'.split(' ');
 function capture(p){
  return structuredClone({tracks:p.tracks.map(t=>Object.fromEntries(['id',...fields].map(k=>[k,t[k]]))),master:{...p.master,...window.__vdUtilApi?.getConfig()},desk:p.mixDesk});
 }
 function recall(p,s){
  const c=structuredClone(s);
  if(c.tracks.length!==p.tracks.length||c.tracks.some((t,i)=>t.id!==p.tracks[i].id))
   throw Error('El orden o los canales cambiaron. Recupera la misma lista de pistas.');
  const next={...p,tracks:c.tracks,master:c.master,mixDesk:c.desk};
  routes(next,true);
  p.master=c.master;p.mixDesk=c.desk;
  window.__vdUtilApi?.setConfig(c.master);
  for(const [i,t] of c.tracks.entries())for(const k of fields){
   if(t[k]===undefined)delete p.tracks[i][k];else p.tracks[i][k]=t[k];
  }
 }
 function open(api){
  const old=document.querySelector('#vMixDesk');if(old?.open){old.focus();return;}
  const p=api.project(),tracks=p.tracks,ids=tracks.map(t=>t.id);
  const d=api.panel('Consola de mezcla',false),body=d.querySelector('section'),head=d.querySelector('header');
  d.id='vMixDesk';
  const style=document.createElement('style');
  style.textContent=`
  #vMixDesk[open]{position:fixed;inset:0;margin:auto;display:flex;flex-direction:column;resize:both;
   width:min(1080px,94vw);height:min(645px,89vh);min-width:min(390px,93vw);min-height:240px;max-width:98vw;max-height:96vh;
   color:#e0e8f4;background:#10151d;border:1px solid #425068;box-shadow:0 22px 76px #000a;
   z-index:999990;padding:0;overflow:hidden;border-radius:12px;font:13px/1.45 system-ui}
  #vMixDesk header{cursor:move;touch-action:none;padding:7px 14px;display:flex;justify-content:space-between;align-items:center;background:#1b2330}
  #vMixDesk section{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;padding:12px;overflow:auto}
  #vMixDesk :is(button,select,input){font:inherit;color:inherit;min-height:29px;background:#1b2533;border:1px solid #344157;border-radius:6px;padding:4px 9px;max-width:100%;width:auto}
  #vMixDesk label{display:inline-flex;flex-direction:row;align-items:center;gap:5px;font:12px system-ui}
  #vMixDesk label[hidden]{display:none}
  #vMixDesk td label{margin-right:5px}
  #vMixDesk button{cursor:pointer;white-space:nowrap}
  #vMixDesk button:hover,#vMixDesk .active{color:#73efd6;border-color:#38a996;background:#123833}
  #vMixDesk button:disabled{opacity:.45;cursor:default}
  #vMixDesk input[type=number]{width:81px}
  #vMixDesk :is(input[type=checkbox],input[type=range]){accent-color:#60e7cd;vertical-align:middle;margin:0;min-height:16px;padding:0}
  #vMixDesk .row{display:flex;flex-wrap:wrap;align-items:center;gap:7px}
  #vMixDesk .well{padding:10px;background:#151e2b;border:1px solid #29394e;border-radius:9px}
  #vMixDesk .scroll{min-height:115px;flex:1;overflow:auto}
  #vMixDesk table{border-spacing:0;min-width:100%;font-variant-numeric:tabular-nums;color:inherit;font-size:12px}
  #vMixDesk :is(td,th){text-align:left;padding:5px 7px;border-bottom:1px solid #243043;white-space:nowrap}
  #vMixDesk th{position:sticky;top:0;z-index:2;background:#1c2736;color:#b9cce3;font-weight:600}
  #vMixDesk tr>:first-child{position:sticky;left:0;background:#151e2b;z-index:1}
  #vMixDesk tr>th:first-child{z-index:3;background:#1c2736}
  #vMixDesk td button{margin-right:3px}
  #vMixDesk .route{min-width:62px}
  #vMixDesk small{color:#a8bad0;font-size:12px}
  #vMixDesk output{font:12px monospace;color:#76e3d4}
  #vMixDesk .warn{color:#ffb56b}
  #vMixDesk meter{width:100px;vertical-align:middle}
  `;
  d.append(style);
  head.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   const rect=d.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   head.setPointerCapture(e.pointerId);
   head.onpointermove=v=>Object.assign(d.style,{margin:'0',inset:'auto',
    left:clamp(v.clientX-x,0,Math.max(0,innerWidth-d.offsetWidth))+'px',
    top:clamp(v.clientY-y,0,Math.max(0,innerHeight-d.offsetHeight))+'px'});
   head.onlostpointercapture=()=>head.onpointermove=null;
  };
  const el=(parent,tag,text,cls)=>{
   const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;parent.append(x);return x;
  };
  const row=(par=body,card=false)=>el(par,'div',null,card?'row well':'row');
  const note=(text,par=body)=>el(par,'small',text);
  function btn(par,label,fn,active=false){
   const b=el(par,'button',label,active?'active':'');b.type='button';
   b.onclick=()=>{try{fn(b)}catch(e){alertUser(e.message)}};return b;
  }
  function input(par,label,value,type='number',min,max,step=.1){
   const l=el(par,'label',label+' '),x=el(l,'input');x.type=type;
   // Range inputs quantize immediately with the browser's default integer step.
   if(min!=null)Object.assign(x,{min,max,step});
   if(type==='checkbox')x.checked=value;else x.value=value;
   return x;
  }
  function select(par,label,options,value,change){
   const l=el(par,'label',label+' '),x=el(l,'select');
   for(const [k,n] of options)x.add(new Option(n,k));
   x.value=value;if(change)x.onchange=()=>change(x.value);return x;
  }
  function table(labels){
   const wrap=el(body,'div',null,'scroll'),table=el(wrap,'table'),head=el(el(table,'thead'),'tr'),rows=el(table,'tbody');
   for(const l of labels)el(head,'th',l);
   const next=()=>{const tr=el(rows,'tr');return text=>el(tr,'td',text)};
   next.rows=rows;next.cols=labels.length;
   return next;
  }
  const pages=['Canales','Matriz','Sidechain','Ganancia','Fase y espectro','Estados','Control Room'];
  let tab=0,filter='all',focus=0,pair=1,search='',status,edit,update=[],meters=new Map();
  const selected=new Set(),visible=new Set();
  // Keep table geometry and the focused row stable. Release off-screen controls and callbacks.
  function windowRows(next,list,fill){
   const virtual=list.length>32;
   for(const [t,i] of list){
    const tr=el(next.rows,'tr');
    tr.mount=()=>{
     if(tr.mounted)return;
     tr.replaceChildren();tr.mounted=true;tr.updaters=[];
     fill(t,i,text=>el(tr,'td',text),tr.updaters);
    };
    tr.sleep=()=>{
     if(!virtual||tr.contains(document.activeElement)||tr.querySelector(':active'))return;
     if(tr.mounted)tr.style.height=tr.offsetHeight+'px';
     tr.mounted=false;tr.updaters=null;tr.replaceChildren();
     const pad=el(tr,'td');pad.colSpan=next.cols;pad.style.height=tr.style.height||'38px';
     pad.tabIndex=0;pad.setAttribute('aria-label',t.name);
     pad.onfocus=()=>{tr.mount();tr.querySelector('input,button:not(:disabled)')?.focus()};
    };
    if(!virtual||tr.sectionRowIndex<12)tr.mount();else tr.sleep();
    observer.observe(tr);
   }
  }
  // Subscribe only to visible rows. tick drops unused audio taps on the next refresh.
  const observer=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
    if(!target.isConnected)continue;
    if(isIntersecting){target.mount?.();visible.add(target)}
    else{visible.delete(target);target.sleep?.()}
   }
  });
  d.addEventListener('close',()=>{observer.disconnect();visible.clear()},{once:true});
  function gauge(host,label){
   const box=el(host,'span',null,'mixGauge'),bar=el(box,'i'),out=el(box,'output','—');
   bar.style.transform='scaleX(0)';
   box.title=label+' · escala −60 … 0 dBFS';
   return value=>{
    const text=level(value);
    box.classList.toggle('hot',value>=0);
    if(out.textContent===text)return;
    out.textContent=text;
    bar.style.transform='scaleX('+clamp(((value??-60)+60)/60,0,1)+')';
   };
  }
  // All labels and project names are assigned as plain text.
  const groups=()=>p.mixDesk?.groups||[],desk=()=>p.mixDesk??={};
  const alertUser=msg=>{status.textContent=msg;status.className='warn'};
  const nums=x=>clamp(+x.value||0,+x.min,+x.max);
  function change(fn,rebuild=true){
   if(api.project()!==p||tracks!==p.tracks)return d.close();
   api.history();fn();if(rebuild)api.refresh();else api.save();draw(true);
  }
  const reset=()=>{for(const m of meters.values())m.drop();meters.clear()};
  function read(node,weighted=false,spectrum=false){
   if(!node||!api.playback.playing)return;
   if(!meters.has(node))meters.set(node,probe(node,weighted));
   const m=meters.get(node);if(!m.used)m.value=m.read(spectrum);m.used=true;
   return m.value;
  }
  function tick(){
   if(!d.open||!d.isConnected){clearInterval(timer);reset();return;}
   if(api.project()!==p||tracks!==p.tracks||tracks.length!==ids.length||tracks.some((t,i)=>ids[i]!==t.id)){d.close();return;}
   if(document.hidden){reset();return;}
   for(const m of meters.values())m.used=false;
   for(const f of update)f();
   for(const tr of visible)if(tr.updaters)for(const f of tr.updaters)f();
   for(const [node,m] of meters)if(!m.used){m.drop();meters.delete(node);}
  }
  const timer=setInterval(tick,125);
  d.addEventListener('close',()=>{clearInterval(timer);reset();setRoom({mode:'stereo',db:0,dim:false,mute:false})});
  const pick=(par,label,i,cb)=>select(par,label,tracks.map((t,j)=>[j,t.name]),i,k=>{cb(+k);draw()});
  const strip=i=>api.strips(i)[0];
  const level=v=>v==null||v<=-119?'—':v.toFixed(1);
  const gr=(sn,d)=>{
   const h=sn?.devMap?.get(d.id),r=h?.comp?.reduction??h?.spectralCore?.mixReduction;
   return Number.isFinite(r)?Math.abs(r):r?.length?Math.max(0,...Array.from(r,x=>-x)):null;
  };
  function draw(keep=false){
   const prev=keep&&body.querySelector('.scroll'),pos=prev&&[prev.scrollLeft,prev.scrollTop];
   observer.disconnect();visible.clear();reset();update=[];body.replaceChildren();
   const nav=row();nav.classList.add('mixNav');
   pages.forEach((s,i)=>btn(nav,s,()=>{tab=i;edit=null;draw()},tab===i).setAttribute('aria-pressed',String(tab===i)));
   status=el(body,'output');
   const sr=window.__vdCtx?.sampleRate||strip(0)?.inN?.context.sampleRate||48000;
   let plan;
   try{plan=api.plan(p,sr)}catch(e){alertUser(e.message);return}
   const live=enabled(p),ms=n=>(1000*n/sr).toFixed(2);
   status.textContent=(live?'PDC de rutas':'PDC clásico · proyección de rutas')+'  /  '+plan.total+' muestras  ·  '+ms(plan.total)+' ms  ·  '+sr+' Hz  /  '+tracks.length+' canales';
   const go=fn=>{routes(p,true);change(()=>{desk().precision=true;fn()})};
   if(!live&&tab<4)btn(nav,'Activar PDC de rutas',()=>go(()=>{}));
   if(live&&tab===1&&!tracks.some(t=>aux(t).length||t.mixOut||t.mixSendA||t.mixSendB||api.keys(t).some(x=>x.state.mixKey)))
    btn(nav,'Volver a clásico',()=>change(()=>desk().precision=false));
   const populated=new Set(p.clips.filter(c=>!c.muted&&!c.arrMuted).map(c=>c.track));
   const list=tracks.map((t,i)=>[t,i]).filter(([t,i])=>t.mixPin||(
    (filter==='all'||filter==='bus'&&t.kind==='bus'||filter==='active'&&!t.mute&&(populated.has(i)||plan.fed.has(t.id)||t.armed)||filter==='sel'&&selected.has(t.id))
     &&String(t.name).toLowerCase().includes(search.toLowerCase()))).sort(([a],[b])=>Number(!!b.mixPin)-Number(!!a.mixPin));
   if(tab<2){
    const tools=row();
    select(tools,'Ver',[['all','Todo'],['bus','Buses y retornos'],['active','Con material'],['sel','Selección']],filter,v=>{filter=v;draw()});
    const name=input(tools,'Buscar',search,'search');name.onchange=()=>{search=name.value;draw()};
    if(tab===0){
     btn(tools,'Seleccionar visibles',()=>{list.forEach(([t])=>selected.add(t.id));draw(true)});
     btn(tools,'Limpiar',()=>{selected.clear();draw(true)});
     const batchPanel=el(body,'details',null,'mixBatch');
     batchPanel.open=d.clientWidth>740||selected.size>0;
     el(batchPanel,'summary','Edición múltiple · '+selected.size+' canales');
     const bulk=row(batchPanel,true);
     const delta=input(bulk,'Ajuste dB',0,'number',-48,12);
     const batch=fn=>{if(!selected.size)throw Error('Selecciona canales');change(()=>tracks.filter(t=>selected.has(t.id)).forEach(fn))};
     btn(bulk,'Aplicar',()=>batch(t=>t.vol=clamp((t.vol??1)*lin(nums(delta)),0,1.5)));
     for(const muted of [true,false])btn(bulk,muted?'Silenciar':'Activar',()=>batch(t=>t.mute=muted));
     const group=select(bulk,'VCA',[['','Sin grupo'],...groups().map(g=>[g.id,g.name])],'');
     btn(bulk,'Asignar',()=>batch(t=>t.mixVca=group.value));
     btn(bulk,'+ VCA',()=>{
      const name=prompt('Nombre del VCA','VCA '+(groups().length+1))?.trim();if(!name)return;
      const id=api.uid();change(()=>{(desk().groups??=[]).push({id,name,db:0});for(const t of tracks)if(selected.has(t.id))t.mixVca=id});
     });
     for(const g of groups()){
      const bar=row();el(bar,'b',g.name);
      const f=input(bar,'',g.db,'range',-60,12),v=el(bar,'output',g.db+' dB');
      f.oninput=()=>{
       if(!f.dirty){api.history();f.dirty=true}
       g.db=nums(f);v.textContent=g.db+' dB';
       tracks.forEach((t,i)=>{if(t.mixVca===g.id)for(const sn of api.strips(i))if(sn.vca)sn.vca.gain.setTargetAtTime(vca(p,t),sn.vca.context.currentTime,.008)});
      };
      f.onchange=()=>{f.dirty=false;api.save()};
      btn(bar,'Mute',()=>change(()=>g.muted=!g.muted),g.muted);
      btn(bar,'Quitar grupo',()=>change(()=>{desk().groups=groups().filter(x=>x!==g);for(const t of tracks)if(t.mixVca===g.id)delete t.mixVca}));
     }
     const next=table(['Canal','Fader · dB','Pico · dBFS','VCA','Inserciones · reducción dB','FX ms','Montaje ms']);
     const costs=new Map();
     for(const [k,c] of api.costs){const id=k.split('|')[0];costs.set(id,(costs.get(id)||0)+c.ms)}
     windowRows(next,list,(t,i,cell,update)=>{
      const ch=cell(),id=t.id;
      input(ch,'',selected.has(id),'checkbox').onchange=e=>{if(e.target.checked)selected.add(id);else selected.delete(id);draw(true)};
      btn(ch,t.mixPin?'★':'☆',()=>change(()=>t.mixPin=!t.mixPin,false),t.mixPin).title='Fijar canal';
      btn(ch,t.name,()=>{focus=i;tab=3;draw()}).title=t.name;
      const fader=cell(),f=input(fader,'',t.vol??1,'range',0,1.5,.001),v=el(fader,'output',level(db(t.vol??1)));
      f.oninput=()=>{
       if(!f.dirty){api.history();f.dirty=true}
       t.vol=nums(f);v.textContent=level(db(t.vol));
       for(const sn of api.strips(i))sn.fader.gain.setTargetAtTime(t.vol,sn.fader.context.currentTime,.008);
      };
      f.onchange=()=>{f.dirty=false;api.save();api.sync()};
      btn(fader,'M',()=>{api.mute(i);draw(true)},t.mute);btn(fader,'S',()=>{api.solo(i);draw(true)},t.solo);
      f.setAttribute('aria-label','Nivel de '+t.name);
      ch.querySelector('input').setAttribute('aria-label','Seleccionar '+t.name);
      const meter=cell(),showPeak=gauge(meter,'Pico de salida');
      const tr=ch.parentElement;fader.className='mixFader';
      tr.classList.toggle('mixSelected',selected.has(id));
      update.push(()=>showPeak(visible.has(tr)?read(strip(i)?.muteSoloG)?.peak:null));
      cell(groups().find(g=>g.id===t.mixVca)?.name||'—');
      const chain=cell();
      for(const fx of t.devices||[]){
       const button=btn(chain,fx.name||fx.type,()=>{focus=i;tab=3;draw()},fx.on);
       if(fx.on){const out=el(button,'output');update.push(()=>{if(!visible.has(tr))return;
        const n=api.playback.playing?gr(strip(i),fx):null,text=n==null?'':' '+level(n);
        if(out.textContent!==text)out.textContent=text})}
      }
      cell(ms(plan.slots.get(id).own));cell(costs.has(id)?costs.get(id).toFixed(2):'—');
     });
     note('Montaje mide la creación de nodos desde Play. FX indica la latencia declarada. Los VCA conservan los valores de fader y afectan a los envíos post-fader.');
    }

    if(tab===1){
     const buses=tracks.filter(t=>t.kind==='bus'),columns=[...buses.map(t=>[t.id,t.name]),['sendA','A · Reverb'],['sendB','B · Delay'],['master','Master']];
     const returns=row();
     for(const [key,label] of [['revOut','Reverb →'],['dlOut','Delay →']])
      select(returns,label,columns.filter(([id])=>!sends.includes(id)),p.master[key]||'master',id=>{
       try{routes({...p,master:{...p.master,[key]:id}},true);change(()=>{desk().precision=true;p.master[key]=id})}
       catch(e){draw();alertUser(e.message)}
      });
     if(edit){
      const [i,id]=edit,t=tracks[i],send=sends.includes(id),key=send?'mixS'+id.slice(1):'mixOut';
      const direct=!send&&(t.busId||'master')===id;
      const old=send||direct?t[key]:aux(t).find(x=>x.to===id);
      const editor=row(body,true);
      el(editor,'b',t.name+' → '+columns.find(([k])=>k===id)?.[1]);
      const destId=send?output(p,id):id;
      note('PDC del plan actual · '+Math.max(0,plan.arrival(destId)-at(plan.slots.get(t.id),old))+' muestras',editor);
      const dest=select(editor,'',send?[['send','Envío']]:id==='master'||direct?[['main','Salida principal']]:[['send','Auxiliar'],['main','Salida principal']],send||!direct&&id!=='master'?'send':'main');
      const tap=select(editor,'Punto',[['input','Pre-FX'],['fx','Post-FX'],['pre','Pre-fader'],['post','Post-fader']],old?.tap||(send&&t[id+'Pre']?'pre':'post'));
      const originalLevel=send?(t[id]??0):(old?.level??.2);
      const amount=input(editor,'%',+(originalLevel*100).toFixed(6),'number',0,100,'any');
      const initialText=amount.value;
      const readLevel=()=>amount.value===initialText?originalLevel:nums(amount)/100;
      dest.onchange=()=>{amount.parentNode.hidden=tap.parentNode.hidden=dest.value==='main'};dest.onchange();
      const gain=input(editor,'Recepción dB',old?.gainDb||0,'number',-60,12,'any');
      const mono=input(editor,'Mono',old?.mono,'checkbox'),invert=input(editor,'Ø',old?.invert,'checkbox');
      function commit(remove=false){
       if(!remove&&dest.value!=='main'&&(!amount.value||!amount.reportValidity())){amount.focus();return}
       if(!remove&&(!gain.value||!gain.reportValidity())){gain.focus();return}
       const opt={gainDb:nums(gain),mono:mono.checked,invert:invert.checked};
       const copy={...t},other=aux(t).filter(x=>x.to!==id);
       if(send){
        copy[id]=readLevel();copy[id+'Pre']=tap.value==='pre';copy[key]={...opt,tap:tap.value};
       }else if(dest.value==='main'){
        copy.busId=id==='master'?null:id;copy.mixOut=opt;copy.mixAux=other;
       }else copy.mixAux=remove?other:[...other,{...opt,to:id,tap:tap.value,level:readLevel()}];
       routes({...p,tracks:tracks.map(a=>a===t?copy:a)},true);
       change(()=>{desk().precision=true;Object.assign(t,copy);edit=null});
      }
      btn(editor,'Aplicar',()=>commit(),true);
      if(old&&!send&&!direct)btn(editor,'Desconectar',()=>commit(true));
      btn(editor,'Cerrar',()=>{edit=null;draw(true)});
     }
     const next=table(['Origen ↓',...columns.map(c=>c[1])]);
     windowRows(next,list,(t,i,cell)=>{
      const s=plan.slots.get(t.id);cell(t.name);
      for(const [id,label] of columns){
       const main=(t.busId||'master')===id,send=sends.includes(id);
       const opt=send?t['mixS'+id.slice(1)]:main?t.mixOut:aux(t).find(a=>a.to===id);
       const v=send?t[id]:opt?.level;
       const locked=t.id===id||t.padSlot!=null&&!send||plan.blocked.has(t.id+'|'+id);
       const button=btn(cell(),locked?'×':(opt?.invert?'Ø ':'')+(main?'●':v?+(v*100).toFixed(1)+'%':'—'),()=>{edit=[i,id];draw(true)},main||!!v);
       const target=send?output(p,id):id;
       button.classList.add('route');button.disabled=locked;
       button.dataset.kind=main?'main':v?'send':'off';
       button.style.setProperty('--amount',clamp(main?100:(v||0)*100,0,100)+'%');
       button.setAttribute('aria-label',t.name+' → '+label+' '+button.textContent);
       if(edit?.[0]===i&&edit[1]===id)button.setAttribute('aria-current','true');
       button.title=locked?'Ruta protegida':t.name+' → '+label+' · '+(main?'Principal':opt?.tap||(send&&t[id+'Pre']?'pre':'post'))+' · '+(opt?.gainDb||0)+' dB · '+(opt?.mono?'Mono':'Estéreo')+' · PDC '+Math.max(0,plan.arrival(target)-at(s,opt))+' muestras';
      }
     });
     note('● Salida principal · % envío · × ruta protegida. Aplicar una ruta activa la compensación por muestras. Los retornos conservan su tiempo musical.');
    }
   }else if(tab===2){
    const bar=row();
    pick(bar,'Destino',focus,i=>focus=i);
    const t=tracks[focus],keys=api.keys(t);
    const next=table(['Detector','Entrada pre-FX','Nivel dB','Mono','Ø','']);
    for(const {name,state} of keys){
     const cell=next(),opt=state.mixKey||{};cell(name);
     const k=select(cell(),'',[[ -1,'Interno'],...tracks.flatMap((s,i)=>s!==t&&s.kind!=='bus'?[[i,s.name]]:[])],api.keyIndex(t,state));
     const g=input(cell(),'',opt.gainDb||0,'number',-60,12);
     const m=input(cell(),'',opt.mono,'checkbox'),inv=input(cell(),'',opt.invert,'checkbox');
     btn(cell(),'Aplicar',()=>go(()=>api.setKey(t,state,+k.value,{gainDb:nums(g),mono:m.checked,invert:inv.checked})));
    }
    if(!keys.length)note('Añade un compresor, un procesador con entrada externa o una banda de EQ dinámica con detector.');
    note('Puedes alimentar varios detectores desde la misma pista. El detector toma el audio previo a los insertos y al fader. Requiere el motor AudioWorklet activo.');
   }else if(tab===3){
    const bar=row();pick(bar,'Canal',focus,i=>focus=i);
    btn(bar,'Reiniciar medición',reset);
    const t=tracks[focus];
    const bench=btn(bar,'Medir cadena',async button=>{
     button.disabled=true;report.textContent='Midiendo…';
     try{
      const {ms,setup}=await api.benchmark(t,sr);
      report.textContent='Montaje '+setup.toFixed(2)+' ms · render '+ms.toFixed(2)+' ms / 1 s · '+sr+' Hz';
     }catch(e){report.textContent=e.message}
     finally{button.disabled=false}
    });
    bench.title='Un segundo de impulsos estéreo sin salida de audio. Solo insertos, parámetros fijos y sin entradas externas.';
    const report=el(bar,'output');
    const next=table(['Etapa','Pico dBFS','RMS dBFS','Δ RMS','Reducción','Ajuste','Comparación']);
    function stage(name,source,fx){
     const cell=next();cell(name);
     const peak=gauge(cell(),'Pico'),avg=gauge(cell(),'RMS'),diff=cell(),reduction=cell();
     let match;
     if(fx){
      const trim=input(cell(),'dB',fx.mixTrimDb||0,'number',-18,18);
      trim.onchange=()=>change(()=>fx.mixTrimDb=nums(trim));
      const actions=cell();
      btn(actions,fx.on?'Bypass':'Activar',()=>change(()=>fx.on=!fx.on),fx.on);
      match=btn(actions,'Igualar',()=>change(()=>fx.mixTrimDb=clamp((fx.mixTrimDb||0)+match.delta,-18,18)));
      match.disabled=true;
      btn(actions,'0 dB',()=>change(()=>delete fx.mixTrimDb));
     }else{cell();cell()}
     update.push(()=>{
      const s=strip(focus),taps=s&&source(s);
      const a=taps?.before&&read(taps.before,true),b=taps?.after&&read(taps.after,!!fx||taps.after===s.eqOutput);
      peak(b?.peak);
      avg(b?.rms);diff.textContent=a&&b&&a.rms>-90&&b.rms>-90?level(b.rms-a.rms):'—';
      reduction.textContent=fx?level(gr(s,fx)):'';
      if(match){
       match.disabled=!(fx.on&&a?.seen>=12&&b?.seen>=12&&a.weighted>-70&&b.weighted>-70);
       match.delta=match.disabled?0:a.weighted-b.weighted;
       match.textContent=match.disabled?'Igualar':'Igualar '+match.delta.toFixed(1)+' dB';
      }
     });
    }
    stage('Entrada',s=>({after:s.mixInput}));
    stage('EQ de canal',s=>({after:s.eqOutput}));
    for(const fx of t.devices||[])stage(fx.name||fx.type,s=>s.devMap.mixTaps?.get(fx.id),fx);
    stage('Antes del fader',s=>({after:s.vca||s.scG}));
    stage('Fader y panorama',s=>({after:s.panN}));
    stage('Salida de canal',s=>({after:s.muteSoloG}));
    note('Reproduce un pasaje estable. Igualar aplica la diferencia de energía estéreo ponderada entre entrada y salida del inserto (máximo ±18 dB). Compara con Bypass. RMS y picos se miden sin ponderación.');
   }else if(tab===4){
    const bar=row();pick(bar,'Referencia',focus,i=>focus=i);pick(bar,'Comparar',pair,i=>pair=i);
    const watched=new Set([focus,pair,...tracks.map((t,i)=>t.mixPin?i:-1).filter(i=>i>=0)]);
    const phase=row(body,true),labels=new Map();
    for(const i of watched)labels.set(i,el(phase,'output'));
    const stereo=el(phase,'div',null,'mixCorr');
    stereo.title='Correlación mono entre canales A y B · −1 a +1';
    const marker=el(stereo,'i');marker.hidden=true;
    const next=table(['Banda Hz','A · dB','B · dB','Energía compartida']);
    const rows=[],cross=el(phase,'output');
    for(let lo=32;lo<Math.min(16000,sr/2);lo*=Math.SQRT2){
     const cell=next();cell(Math.round(lo)+' – '+Math.round(lo*Math.SQRT2));rows.push([cell(),cell(),el(cell(),'meter')]);
    }
    update.push(()=>{
     const data=new Map();
     for(const [i,label] of labels){
      const v=read(strip(i)?.panN,false,i===focus||i===pair);data.set(i,v);
      label.textContent=tracks[i].name+' · L/R '+(v?.corr==null?'—':v.corr.toFixed(2));label.className=v?.corr<0?'warn':'';
     }
     const a=data.get(focus),b=data.get(pair),bands=a&&b?overlap(a,b):[];
     const corr=a&&b?correlation(a,b):null;
     marker.hidden=!Number.isFinite(corr);
     if(!marker.hidden)marker.style.left=(50+50*clamp(corr,-1,1))+'%';
     cross.textContent='A ↔ B '+(marker.hidden?'—':corr.toFixed(2));
     rows.forEach(([x,y,m],i)=>{
      const r=bands[i];x.textContent=level(r?.a);y.textContent=level(r?.b);m.value=r?clamp((r.score+75)/65,0,1):0;
     });
    });
    note('Correlación L/R por canal y A ↔ B entre las sumas mono. Los valores negativos avisan de posibles cancelaciones en mono. Las barras señalan solapamiento espectral y requieren comprobarlo de oído.');
   }else if(tab===5){
    for(const key of ['A','B','C','D']){
     const bar=row(body,true),s=p.mixSaves?.[key];
     el(bar,'b',key);
     btn(bar,'Guardar '+key,()=>{
      if(s&&!confirm('¿Sustituir el estado '+key+'?'))return;
      const state=capture(p);change(()=>{(p.mixSaves??={})[key]=state},false);
     });
     btn(bar,'Recuperar '+key,()=>change(()=>recall(p,s))).disabled=!s;
     if(s)note(s.tracks.length+' canales · '+s.tracks.reduce((n,t)=>n+(t.devices?.length||0),0)+' insertos',bar);
    }
    note('Recuperar reemplaza faders, EQ, panorama, mute, solo, envíos, VCA, rutas, insertos, automatización, moduladores y ajustes de master del proyecto. Mantiene clips e instrumentos. Usa Deshacer para volver.');
   }else{
    const bar=row(body,true);
    select(bar,'Escucha',[['stereo','Estéreo'],['mono','Mono'],['side','Lateral'],['left','Izquierda'],['right','Derecha'],['swap','Intercambiar L/R']],settings.mode,mode=>setRoom({mode}));
    const g=input(bar,'Monitor',settings.db,'range',-60,0),out=el(bar,'output',settings.db+' dB');
    g.oninput=()=>{out.textContent=g.value+' dB';setRoom({db:nums(g)})};
    for(const [key,name] of [['dim','Dim −18 dB'],['mute','Mute']])btn(bar,name,()=>{setRoom({[key]:!settings[key]});draw()},settings[key]);
    note('Solo cambia la escucha local después del máster. Cerrar la consola restaura la salida estéreo a 0 dB.');
   }
   if(pos)body.querySelector('.scroll')?.scrollTo(...pos);
   const current=nav.querySelector('.active');
   if(current&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=current.offsetLeft-current.offsetWidth/2;
   tick();
  }
  if(!tracks.length){d.close();return;}
  pair=Math.min(pair,tracks.length-1);
  d.show();draw();
 }

 return {enabled,monitor,lin,delay,route,tap,at,parents,vca,plan,routes,probe,overlap,setRoom,open};
})();
