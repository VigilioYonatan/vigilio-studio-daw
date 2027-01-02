/* Vigilio Workspace v326 */
'use strict';
window.VigilioWorkspace=(()=>{
 const prefix=id=>id==='main'?'':'ws:'+id+':';
 const request=req=>new Promise((ok,fail)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>fail(req.error)});
 const fileKey=f=>f&&JSON.stringify([f.name,f.size,f.lastModified]);
 const el=(name,css,text)=>{
  const node=document.createElement(name);node.className=css;
  if(text!=null)node.textContent=text;
  return node;
 };
 const button=(css,text,title,click)=>{
  const b=el('button',css,text);b.type='button';b.title=title;b.setAttribute('aria-label',title);
  b.onclick=click;return b;
 };
 const colors=['#35bdf6','#53d6ab','#ffa870','#ae96ff','#ff7298','#ecc958'];
 function create(io){
  const strip=el('div','vd-projects'),list=el('div','vpt-list'),menu=el('div','vpt-menu');
  const newButton=button('vpt-icon','＋','Nuevo proyecto en otra pestaña',io.newProject);
  const more=button('vpt-icon','⋯','Proyectos y pestañas',()=>popup(current,more));
  list.setAttribute('role','tablist');list.setAttribute('aria-label','Proyectos abiertos');
  menu.hidden=true;menu.setAttribute('role','menu');menu.setAttribute('aria-label','Opciones del proyecto');
  strip.append(list,newButton,more);
  const tabs=new Map();
  const transfer=button('vpt-icon','⇄','Copiar y pegar entre proyectos',()=>clipboardMenu());
  const restore=button('vpt-icon','↺','Recuperar espacio de trabajo',()=>restoreMenu());
  strip.insertBefore(transfer,more);strip.insertBefore(restore,more);
  let clipboard=null,lastSwitchMs=0,switchCount=0;
  function resources(){
   const open=ordered(),parked=open.filter(t=>t.hot);
   let pinnedBytes=0;
   for(const asset of clipboard?.pool?.values()||[])for(const ch of asset.channels||[])pinnedBytes+=ch.byteLength;
   return {open:open.length,suspended:parked.length,hibernated:Math.max(0,open.length-1-parked.length),
    parkedBytes:parked.reduce((sum,t)=>sum+t.hot.bytes,0),budget:io.budget(),
    clipboardBytes:pinnedBytes,lastSwitchMs,switchCount};
  }
  const foreign=()=>!!clipboard&&clipboard.id!==current?.id;
  function copy(kind,quiet=false){
   try{
    clipboard={...io.collect(kind),kind,id:current.id};
    if(!quiet)io.info('Copiado · '+clipboard.label+' · cambia de pestaña y pulsa Ctrl+V');
    return true;
   }catch(e){clipboard=null;if(!quiet)warning(e);return false}
  }
  function modal(title,message,fields,action){
   const dialog=el('dialog','vpt-dialog'),form=el('form','');
   dialog.setAttribute('aria-label',title);
   form.append(el('h3','',title),el('p','',message));
   const inputs=new Map();
   for(const [key,label,value,opts] of fields){
    const tag=el('label','',label);
    let input;
    if(Array.isArray(opts)){
     input=el('select','');
     for(const [id,text] of opts)input.add(new Option(text,id));
     input.value=value;
    }else{
     input=el('input','');
     if(typeof value==='boolean'){input.type='checkbox';input.checked=value}
     else{input.type='number';input.required=true;Object.assign(input,opts);input.value=value}
    }
    input.name=key;inputs.set(key,input);tag.append(input);form.append(tag);
   }
   const target=inputs.get('target');
   if(target){
    const update=()=>{for(const key of ['fx','automation','routing'])if(inputs.has(key))inputs.get(key).parentNode.hidden=target.value!=='new'};
    target.onchange=update;update();
   }
   const foot=el('footer','');
   const ok=button('vpt-go',action,action,null);ok.type='submit';
   foot.append(button('','Cancelar','Cancelar',()=>dialog.close()),ok);
   form.append(foot);dialog.append(form);document.body.append(dialog);
   dialog.onkeydown=e=>e.stopPropagation();dialog.showModal();
   return new Promise(done=>{
    let result=null;
    form.onsubmit=e=>{
     e.preventDefault();
     result=Object.fromEntries([...inputs].map(([key,i])=>[key,i.type==='checkbox'?i.checked:i.type==='number'?i.valueAsNumber:i.value]));
     dialog.close();
    };
    dialog.onclose=()=>{dialog.remove();done(result)};
   })
  }
  function paste(drop){
   if(!clipboard){warning(Error('Copia primero material de un proyecto.'));return false}
   return run(async()=>{
    io.check({});
    const item=clipboard,token=io.token();
    const {message,fields}=io.offer(item,drop);
    const opts=await modal('Pegar · '+item.label,message,fields,'Pegar');
    if(!opts)return false;
    if(!io.valid(token))throw Error('El destino cambió. Repite el pegado.');
    io.check({});
    io.insert(item,opts,drop);return true;
   });
  }
  function clipboardMenu(){
   hide();
   menu.append(el('div','vpt-heading',clipboard?clipboard.label+' · '+clipboard.name:'Entre proyectos'));
   const add=(label,fn,disabled=false)=>{
    const b=button('vpt-action',label,label,()=>{hide();fn()});
    b.disabled=disabled;b.setAttribute('role','menuitem');menu.append(b);
   };
   add('Pegar aquí…',()=>paste(),!clipboard);
   for(const [kind,label] of Object.entries(io.kinds))add('Copiar · '+label,()=>copy(kind));
   add('Vaciar portapapeles de proyectos',()=>{clipboard=null},!clipboard);
   position(transfer);
  }
  async function restoreMenu(){
   if(lock)return;
   const stored=await dbOp('readonly',st=>request(st.getAll(IDBKeyRange.bound('tab/','tab0')))).catch(warning);
   for(const row of stored||[])if(!tabs.has(row.id)&&/^[a-zA-Z0-9-]{5,72}$/.test(row.id)){
    tabs.set(row.id,{...row,closed:row.closed||Date.now(),stored:true});
   }
   const rows=[...ordered(),...closed()];
   const token=current;
   const result=await modal('Recuperar espacio de trabajo','Marca las pestañas que quieres mantener abiertas. Las demás quedan guardadas en este dispositivo. Sin selección se crea un proyecto vacío.',
    rows.map(t=>[t.id,t.name+(t===current?' · activa':t.closed?' · cerrada':t.pin?' · fijada':''),!t.closed]),'Aplicar');
   if(!result||current!==token)return;
   return run(async()=>{
    io.check({});
    const wanted=rows.filter(t=>result[t.id]),remove=ordered().filter(t=>!result[t.id]);
    if(!wanted.length)await switchTo(make(),io.blank(),{fresh:true});
    else if(remove.includes(current))await switchTo(wanted[0]);
    const reopen=wanted.filter(t=>t.closed);
    if(reopen.length){
     await commit(reopen.map(t=>({...t,closed:0})));
     for(const t of reopen)t.closed=0;
    }
    await close(remove);draw();
   });
  }
  async function snapshot(t){
   if(!t||t===current)throw Error('Elige otra pestaña para la referencia.');
   if(t.hot){
    const head=await dbOp('readonly',st=>request(st.get(prefix(t.id)+'head-v4')));
    if(head&&head.epoch===t.hot.epoch)return t.hot;
   }
   return io.read(t.id,io.sharedMedia([]));
  }
  function reference(t){
   return run(async()=>{
    io.check({});
    const other=ordered().filter(r=>r!==current);
    if(!other.length)throw Error('Abre un segundo proyecto para comparar.');
    const opts=await modal('Comparar proyectos','A es la referencia. B es tu proyecto activo. Ambos parten del compás elegido y mantienen su tempo. Si difieren, se comparan los segundos comunes.',
     [['id','Referencia A',t===current?other[0].id:t.id,other.map(r=>[r.id,r.name])],
      ['start','Compás inicial',io.bar()+1,{min:1,step:1}],['bars','Compases',2,[1,2,4,8,16].map(n=>[n,n])]],'Preparar A/B');
    if(!opts)return;
    const token=io.token();
    await io.reference(await snapshot(tabs.get(opts.id)),opts.start-1,+opts.bars,()=>io.valid(token));
   })
  }
  // A window holds a write lease for its foreground tab only. Other windows
  // may read a committed revision, but must fork it before editing.
  const requested=location.hash.match(/^#vd-project=([a-zA-Z0-9-]+)$/)?.[1];
  let releaseWrite=null,releaseAudio=null,audioRequest=null,fork=null;
  function lease(name){
   if(!navigator.locks)return Promise.resolve(()=>{});
   return new Promise((resolve,reject)=>{
    navigator.locks.request('vigilio-studio:'+name,{ifAvailable:true},held=>{
     if(!held){resolve(null);return}
     return new Promise(release=>resolve(release));
    }).catch(reject)
   })
  }
  function audio(){
   if(releaseAudio)return true;
   if(!audioRequest)audioRequest=lease('transport').then(release=>{
    if(!release){warning(Error('Detén el transporte o la grabación en la otra ventana.'));return false}
    releaseAudio=release;
    const idle=()=>{
     if(releaseAudio!==release)return;
     if(io.audible())setTimeout(idle,180);
     else{releaseAudio=null;release()}
    };
    setTimeout(idle,350);
    return true;
   }).finally(()=>audioRequest=null);
   return audioRequest;
  }
  function detach(t){
   if(lock)return;
   if(!navigator.locks)return warning(Error('Para coordinar ventanas abre Vigilio en HTTPS o localhost con Web Locks.'));
   const popup=window.open('about:blank','_blank','popup,width=1280,height=840,resizable=yes');
   if(!popup)return warning(Error('Permite las ventanas emergentes de Vigilio para abrir el proyecto.'));
   return run(async()=>{
    try{
     io.check({});
     if(t===current){await io.flush();await commit([t])}
     const url=new URL(location.href);url.hash='vd-project='+t.id;
     popup.location.replace(url.href);
    }catch(e){popup.close();throw e}
   });
  }
  async function restoreFork(){
   if(!fork)return false;
   window.__vdIdbRestored=true;
   try{
    const data=await io.read(fork.id,new Map());
    data.project.name=(data.project.name||fork.name).slice(0,53)+' · Copia';
    delete data.project.id;delete data.project.projectId;
    data.history=[];data.epoch=0;
    io.install(current.id,data);
    await io.flush(true);
    current.name=io.status().name;
    await commit([current]);
    if(requested)try{history.replaceState(null,'','#vd-project='+current.id)}catch{}
    io.info('El original está en otra ventana. Editas una copia independiente.');
    return true;
   }catch(e){warning(e);return false}
  }
  function beginDrag(e,id){
   if(lock||!copy('clips'))return;
   const origin=current.id,pointer=e.pointerId;
   let timer,hover,opening,ended=false;
   const events=new AbortController(),marker=el('div','vpt-marker');
   document.body.append(marker);marker.hidden=true;
   const at=p=>document.elementFromPoint(p.clientX,p.clientY)?.closest('.vpt-tab')?.dataset.project;
   const open=async dest=>{
    if(dest===current.id||opening)return;
    opening=run(()=>switchTo(tabs.get(dest)));
    const ok=await opening;opening=null;
    if(ok&&!ended)io.arrange();
   };
   function move(p,dest=at(p)){
    if(p.pointerId!==pointer||ended)return;
    marker.hidden=true;
    if(hover!==dest){
     clearTimeout(timer);hover=dest;
     if(dest&&dest!==origin)timer=setTimeout(()=>open(dest),320);
    }
    if(dest||opening){io.hint(p,'Copiar a '+(tabs.get(dest)?.name||'otra pestaña')+' · Esc para cancelar');return}
    const drop=current.id!==origin&&io.drop(p,clipboard);
    if(drop){
     marker.style.cssText='left:'+drop.x+'px;top:'+drop.y+'px;height:'+drop.h+'px';marker.hidden=false;
     io.hint(p,drop.label);return;
    }
    io.hint(p,'Suelta en otra pestaña o en su arreglo · Esc para cancelar',true);
   }
   async function end(p){
    if(ended||p&&p.pointerId!==pointer)return;
    ended=true;clearTimeout(timer);events.abort();io.hint();marker.remove();
    const dest=p&&at(p);
    if(opening)await opening;
    if(dest&&dest!==origin&&dest!==current.id)await open(dest);
    if(current.id===origin)return;
    const drop=p&&!dest&&io.drop(p,clipboard);
    if(dest===current.id||drop){
     io.arrange();
     if(await paste(drop||undefined))return;
    }
    await run(()=>switchTo(tabs.get(origin)));
   }
   const on=(name,fn)=>window.addEventListener(name,fn,{capture:true,signal:events.signal});
   on('pointermove',p=>move(p));on('pointerup',p=>void end(p));
   on('pointercancel',()=>void end());on('blur',()=>void end());
   on('keydown',k=>{if(k.key==='Escape'){k.preventDefault();k.stopImmediatePropagation();void end()}});
   move(e,id);
  }

  let current,lock=false,switching=false,started=false,activeDrag=null,pendingTrim=0;
  const ordered=()=>[...tabs.values()].filter(t=>!t.closed).sort((a,b)=>Number(b.pin)-Number(a.pin)||a.order-b.order);
  const closed=()=>[...tabs.values()].filter(t=>t.closed).sort((a,b)=>b.closed-a.closed);
  // The directory has no PCM or project JSON. Save a pointer only after the
  // checkpoint it references is committed. Read other tabs on demand.
  async function dbOp(mode,fn){
   const db=await io.openDB();
   try{
    const tx=db.transaction('snapshots',mode);
    const done=new Promise((ok,fail)=>{tx.oncomplete=ok;tx.onabort=()=>fail(tx.error||Error('Transacción cancelada'))});
    done.catch(()=>{});
    let result;
    try{result=await fn(tx.objectStore('snapshots'))}catch(e){try{tx.abort()}catch{}throw e}
    await done;return result;
   }finally{db.close()}
  }
  function descriptor(t){
   const {id,name,pin,order,color,closed,file}=t;
   return {id,name,pin,order,color,closed,file};
  }
  function commit(items,activate=false){
   const meta=items.map(descriptor),activeId=current.id;
   return dbOp('readwrite',st=>{
    for(const row of meta)st.put(row,'tab/'+row.id);
    if(activate&&!requested)st.put(activeId,'tabs-active');
   })
  }
  const warning=e=>io.warn(e?.message||String(e));
  function saved(){
   if(!started||!current||switching)return;
   const t=current,name=io.status().name;
   if(t.name===name&&t.stored)return;
   t.name=name;
   commit([t]).then(()=>t.stored=true,warning);
  }
  async function boot(){
   let rows=[],active;
   try{
    [rows,active]=await dbOp('readonly',st=>Promise.all([
     request(st.getAll(IDBKeyRange.bound('tab/','tab0'))),request(st.get('tabs-active'))]));
   }catch(e){warning(e)}
   for(const row of rows)if(row&&/^(main|[a-zA-Z0-9-]{5,72})$/.test(row.id))tabs.set(row.id,{...row,stored:true});
   if(!tabs.size)tabs.set('main',{id:'main',name:io.status().name,color:colors[0],order:0});
   current=tabs.get(requested)||tabs.get(active)||ordered()[0]||closed()[0];
   releaseWrite=await lease('write:'+current.id);
   if(!releaseWrite||requested&&!navigator.locks){
    fork=current;current=make();tabs.set(current.id,current);
    releaseWrite?.();releaseWrite=await lease('write:'+current.id);
   }
   current.closed=0;
   io.scope(current.id);
  }
  function mount(){
   current.name=io.status().name;started=true;
   // Preserve vertical room for the Arrangement and the Piano Roll on laptops.
   const compact=matchMedia('(min-width:1100px) and (max-height:840px) and (pointer:fine)');
   const place=()=>{
    const inline=compact.matches&&!document.body.classList.contains('menu-compact');
    const anchor=document.getElementById(inline?'vdMenuSetName':'vdTopBar');
    if(strip.nextElementSibling!==anchor)anchor.before(strip);
   };
   compact.addEventListener('change',place);
   new MutationObserver(place).observe(document.body,{attributes:true,attributeFilter:['class']});
   place();document.body.append(menu);
   if(tabs.size>1)restore.title='Recuperar espacio · '+ordered().length+' abiertas · '+closed().length+' cerradas';
   list.addEventListener('wheel',e=>{
    if(!e.deltaY||e.ctrlKey||e.deltaX||list.scrollWidth<=list.clientWidth)return;
    e.preventDefault();list.scrollLeft+=e.deltaY;
   },{passive:false});
   draw();
   document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!more.contains(e.target)&&!transfer.contains(e.target))hide()},true);
   window.addEventListener('resize',hide);
   document.addEventListener('keydown',e=>{
    if(!menu.hidden&&e.key==='Escape'){hide();e.preventDefault();e.stopImmediatePropagation();list.querySelector('[aria-selected=true]')?.focus()}
   },true);
  }
  function refresh(){
   if(!started||!current?.node)return;
   const s=io.status(),t=current;
   const status=s.recording?'Grabando':s.error?'Error al guardar':s.saving?'Guardando':s.dirty?'Cambios pendientes':s.playing?'Reproduciendo':'Activo';
   const mark=status+s.name;
   if(mark===t.mark)return;
   t.mark=mark;
   t.node.querySelector('.vpt-name').textContent=s.name;
   t.node.querySelector('.vpt-status').textContent=s.recording?'●':s.error?'!':s.saving?'…':s.dirty?'•':s.playing?'▶':'';
   t.node.classList.toggle('vpt-alert',s.recording||s.error);
   t.node.querySelector('[role=tab]').title=s.name+' · '+status;
   t.node.querySelector('[role=tab]').setAttribute('aria-label',s.name+' · '+status);
  }
  function draw(){
   if(!started)return;
   const rows=ordered(),nodes=[];
   for(const t of rows){
    const selected=t===current,box=el('div','vpt-tab'+(selected?' selected':''));
    box.dataset.project=t.id;
    box.style.setProperty('--tab-color',colors.includes(t.color)?t.color:colors[0]);
    const label=button('vpt-label','',t.name+' · '+(t.hot?'Suspendido':'Hibernado'),()=>run(()=>switchTo(t)));
    label.setAttribute('role','tab');label.setAttribute('aria-selected',String(selected));label.tabIndex=selected?0:-1;
    label.append(el('span','vpt-dot'),el('span','vpt-name',t.name),el('span','vpt-status',selected?'':t.hot?'Ⅱ':'☾'));
    label.onkeydown=e=>{
     const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
     if(!delta&&e.key!=='Home'&&e.key!=='End')return;
     e.preventDefault();e.stopPropagation();
     const dest=rows[e.key==='Home'?0:e.key==='End'?rows.length-1:(rows.indexOf(t)+delta+rows.length)%rows.length];
     void run(async()=>{await switchTo(dest);dest.node.querySelector('[role=tab]').focus()});
    };
    box.append(label,t.pin?button('vpt-x','◆','Desfijar',()=>pin(t)):button('vpt-x','×','Cerrar '+t.name,()=>run(()=>close([t]))));
    box.oncontextmenu=e=>{e.preventDefault();e.stopPropagation();popup(t,box,e)};
    box.onauxclick=e=>{if(e.button===1&&!t.pin)void run(()=>close([t]))};
    box.ondblclick=()=>run(async()=>{await switchTo(t);io.rename()});
    box.draggable=true;
    box.ondragstart=e=>{activeDrag=t;e.dataTransfer.setData('application/x-vigilio-tab',t.id);e.dataTransfer.effectAllowed='move';e.stopPropagation()};
    box.ondragend=()=>{activeDrag=null};
    box.ondragover=e=>{if(activeDrag){e.preventDefault();e.stopPropagation()}};
    box.ondrop=e=>{
     const src=activeDrag;activeDrag=null;
     if(!src)return;e.preventDefault();e.stopPropagation();
     if(src===t||!!src.pin!==!!t.pin)return;
     const i=rows.indexOf(t);rows.splice(rows.indexOf(src),1);rows.splice(i,0,src);
     rows.forEach((r,j)=>r.order=j);draw();commit(rows).catch(warning);
    };
    t.node=box;t.mark='';nodes.push(box);
   }
   list.replaceChildren(...nodes);refresh();
   current.node?.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function hide(){menu.hidden=true;menu.replaceChildren()}
  function pin(t){t.pin=!t.pin;draw();commit([t]).catch(warning)}
  function popup(t,target,event){
   hide();
   const add=(label,fn,disabled=false)=>{
    const b=button('vpt-action',label,label,()=>{hide();fn()});
    b.disabled=disabled;b.setAttribute('role','menuitem');menu.append(b);
   };
   const onActive=fn=>()=>run(async()=>{await switchTo(t);await fn()});
   menu.append(el('div','vpt-heading',t.name));
   const palette=el('div','vpt-colors');
   for(const [i,color] of colors.entries()){
    const b=button('vpt-swatch',color===t.color?'✓':'',['Azul','Verde','Naranja','Violeta','Rosa','Dorado'][i],()=>{
     t.color=color;hide();draw();commit([t]).catch(warning)
    });b.style.background=color;palette.append(b);
   }
   menu.append(palette);
   add('Nuevo proyecto…',io.newProject);add('Abrir en otra pestaña…',io.openFile);
   add('Guardar .vdaw.json',onActive(io.save));add('Guardar como…',onActive(io.saveAs));add('Exportar con medios…',onActive(io.exportPack));
   add('Abrir en otra ventana'+(t===current?' · copia':''),()=>detach(t));
   add('Comparar proyectos A/B…',()=>reference(t),ordered().length<2);
   add('Pegar en esta pestaña…',async()=>{if(await run(()=>switchTo(t)))await paste()},!clipboard);
   add('Recuperar espacio…',restoreMenu);
   add('Duplicar proyecto',onActive(duplicate));add('Renombrar…',onActive(io.rename));
   add(t.pin?'Desfijar pestaña':'Fijar pestaña',()=>pin(t));
   add('Liberar memoria',()=>run(async()=>{
    if(t===current){io.clearCache();for(const other of ordered())if(other.hot)await sleep(other)}
    else await sleep(t)
   }),t!==current&&!t.hot);
   add('Cerrar pestaña',()=>run(()=>close([t])),t.pin);
   add('Cerrar las demás',()=>run(()=>close(ordered().filter(x=>x!==t&&!x.pin))),ordered().length<2);
   add('Cerrar guardadas',()=>run(()=>close(ordered().filter(x=>!x.pin&&(x!==current||!io.status().dirty)))));
   if(closed().length){
    menu.append(el('div','vpt-heading','Volver a abrir'));
    for(const other of closed())add(other.name,()=>run(()=>switchTo(other)));
   }
   position(target,event);
  }
  function position(target,event){
   menu.hidden=false;
   const r=target.getBoundingClientRect();
   menu.style.left=Math.max(4,Math.min(event?.clientX??r.left,innerWidth-menu.offsetWidth-6))+'px';
   menu.style.top=Math.max(4,Math.min(event?.clientY??r.bottom,innerHeight-menu.offsetHeight-6))+'px';
   menu.querySelector('.vpt-action').focus({preventScroll:true});
  }

  // Only the foreground tab owns the DAW, the transport and the persistence worker.
  async function run(fn,propagate=false,trim=true){
   if(lock||!started){
    const err=Error('Espera a que termine el cambio de proyecto.');
    if(propagate)throw err;warning(err);return false;
   }
   lock=true;strip.setAttribute('aria-busy','true');hide();
   try{return await fn()}
   catch(e){if(propagate)throw e;warning(e);return false}
   finally{lock=false;strip.removeAttribute('aria-busy');if(trim)scheduleTrim()}
  }
  function make(file){
   const id=crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   return {id,name:'Sin título',file:fileKey(file),color:colors[tabs.size%colors.length],order:Math.max(0,...ordered().map(x=>x.order))+1}
  }
  async function sleep(t){
   if(!t?.hot||t===current)return;
   const state=t.hot;
   // Never drop an in-memory undo stack before a durable write succeeds.
   await dbOp('readwrite',st=>st.put({epoch:state.epoch,ui:state.ui},prefix(t.id)+'sleep'));
   if(state===t.hot){t.hot=null;draw()}
  }
  function scheduleTrim(){
   clearTimeout(pendingTrim);
   pendingTrim=setTimeout(()=>{
    if(lock||io.status().recording){pendingTrim=setTimeout(scheduleTrim,1500);return}
    const warm=ordered().filter(t=>t.hot).sort((a,b)=>b.last-a.last);
    const budget=io.budget();
    let used=0;
    const evict=warm.filter((t,i)=>{used+=t.hot.bytes;return i>1||used>budget});
    if(evict.length){
     // Quota errors must not trigger a retry loop while the user works.
     void run(async()=>{for(const t of evict)await sleep(t)},false,false);
    }
   },ordered().some(t=>t.hot&&t.hot.bytes>io.budget())?0:1000)
  }
  async function switchTo(t,data=null,options={}){
   if(!t)throw Error('No se encontró la pestaña.');
   if(t===current)return true;
   io.check(options);
   const startedAt=performance.now();
   const release=await lease('write:'+t.id);
   if(!release)throw Error('Esta pestaña se edita en otra ventana. Ciérrala allí o abre una copia en otra ventana.');
   try{
    const result=await loadTab(t,data,options);
    releaseWrite?.();releaseWrite=release;
    lastSwitchMs=Math.round(performance.now()-startedAt);switchCount++;
    if(requested)try{history.replaceState(null,'','#vd-project='+t.id)}catch{}
    return result;
   }catch(e){release();throw e}
  }
  async function loadTab(t,data,options){
   const from=current,token=io.token();
   if(!data){
    const hot=t.hot;
    if(hot){
     const head=await dbOp('readonly',st=>request(st.get(prefix(t.id)+'head-v4')));
     if(head?.epoch===hot.epoch)data=hot;
    }
    if(!data)data=await io.read(t.id,io.sharedMedia(ordered().filter(x=>x.hot).map(x=>x.hot.pool)));
    if(!io.valid(token))throw Error('Se editó el proyecto durante la carga. Vuelve a intentarlo.');
   }
   io.check(options);
   switching=true;io.block(true);
   try{
    await io.flush();
    await io.fade();
    if(!io.valid(token))throw Error('Cambió el proyecto durante el guardado. Inténtalo de nuevo.');
    io.check(options);
    return await exchange(from,t,data,options);
   }finally{switching=false;io.block(false)}
  }
  async function exchange(from,t,data,options){
   const old=io.capture();
   from.name=old.project.name;from.hot=old;from.last=Date.now();
   const wasClosed=t.closed;
   try{
    current=t;io.install(t.id,data);
    t.name=io.status().name;
    if(options.fresh)await io.flush(true);
    await commit([from,{...t,closed:0}],true);
    t.stored=true;t.hot=null;t.closed=0;tabs.set(t.id,t);
   }catch(e){
    current=from;from.hot=null;t.closed=wasClosed;
    io.install(from.id,old);draw();throw e;
   }
   draw();
   return true;
  }
  async function duplicate(){
   io.check({});
   const data=io.copy();
   return switchTo(make(),data,{fresh:true});
  }
  async function close(group){
   if(!group.length)return;
   if(group.some(t=>!t))throw Error('No se encontró el proyecto.');
   if(group.includes(current)){
    const next=ordered().find(t=>!group.includes(t));
    if(next)await switchTo(next);
    else await switchTo(make(),io.blank(),{fresh:true});
   }
   for(const t of group)await sleep(t);
   const now=Date.now();
   await commit(group.map(t=>({...t,closed:now})));
   for(const t of group){t.closed=now;t.node=null}
   draw();
  }
  function findFile(file){return ordered().find(t=>t.file&&t.file===fileKey(file))}
  function open(data,file,options={}){
   return run(()=>switchTo(make(file),data,{...options,fresh:true}),true);
  }
  return {boot,mount,resources,copy,paste,foreign,beginDrag,restoreMenu,restoreFork,audio,
   get hasFork(){return !!fork},get detached(){return !!requested},get ownsAudio(){return !!releaseAudio},
   detach:id=>detach(tabs.get(id)||current),reference:id=>reference(tabs.get(id)||current),refresh,saved,open,findFile,
   activate:id=>run(()=>switchTo(tabs.get(id)),true),
   duplicate:()=>run(duplicate,true),
   close:id=>run(()=>close([tabs.get(id)]),true),
   sleep:id=>run(()=>sleep(tabs.get(id)),true),
   get active(){return current?.id},get switching(){return switching},get busy(){return lock},
   list:()=>ordered().map(t=>({...descriptor(t),state:t===current?'active':t.hot?'suspended':'hibernated',bytes:t.hot?.bytes||0}))};
 }
 return {prefix,create};
})();
