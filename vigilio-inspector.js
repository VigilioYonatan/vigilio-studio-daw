/* Vigilio Inspector v221 */
window.VigilioInspector=(()=>{
 'use strict';
 const transforms=t=>t.devices?.some(d=>d.type==='midifx'&&d.on&&VigilioMidiRacks.changesNotes(d.params));
 const empty=()=>({clips:0,notes:0,tracks:0,issues:[],skipped:0});
 // Compare the written score before racks. Do not expand an unbounded loop
 // or infer an instrument's physical range from notes routed to another track.
 function* inspect(project,steps){
  const report=empty(),byTrack=new Map(),patterns=new Map();
  for(const clip of project.clips){
   if(clip.kind!=='midi'||clip.sessionOnly||clip.muted||clip.arrMuted)continue;
   if(!byTrack.has(clip.track))byTrack.set(clip.track,[]);
   byTrack.get(clip.track).push(clip);
  }
  for(const [i,clips] of byTrack){
   const t=project.tracks[i],p=t?.pluginParams||{};
   if(!t||t.kind==='drum'||t.pluginId==='vperc')continue;
   const guitar=t.pluginId==='vguitarpro'?{...VigilioGuitar.defaults,...p}:null;
   const engine=({vorchestra:window.VigilioOrchestralStrings,vbrass:window.VigilioBrass,vwoodwinds:window.VigilioWoodwinds})[t.pluginId];
   const range=engine?.get(p.model);
   const events=[],groups=new Map();
   const direct=!t.frozen&&!t.midiRack?.on&&!t.instrumentRack?.on&&
    !transforms(t);
   let comparable=true,expressive=false;
   function flag(type,c,detail,fix){
    let group=groups.get(type);
    if(!group){
     group={i,type,clip:c,count:0,detail,edits:[]};groups.set(type,group);
    }
    group.count++;
    if(fix&&direct&&!c.midiLink&&!c.grooveSpec){
     const n=c.notes[fix.idx];
     group.edits.push({clip:c.id,...fix,at:n.s,pitch:n.p,prior:n[fix.field]});
    }
   }
   for(const c of clips){
    if(c.loopClip||c.offset||c.grooveSpec||!c.notes?.length){
     comparable=false;report.skipped++;continue;
    }
    const spb=steps(c),end=c.len*spb;
    const notes=c.notes.filter(n=>!n.muted&&n.prob!==0&&n.s<end);
    if(report.notes+notes.length>150000)throw Error('El inspector admite hasta 150 000 notas por análisis.');
    notes.sort((a,b)=>a.s-b.s||a.p-b.p);
    if(!notes.length)continue;
    report.clips++;report.notes+=notes.length;
    if(c.playMidiExpression&&c.midiExpression?.length)expressive=true;
    const plan=guitar&&VigilioGuitar.plan(guitar,notes);
    const last=new Map(),indices=guitar?new Map(c.notes.map((n,j)=>[n,j])):null;
    let run=0,prev,interval;
    for(const n of notes){
     events.push({at:Math.round((c.start+n.s/spb)*1e6),note:n,clip:c});
     if(range&&(n.p<range.lo||n.p>range.hi))flag('Registro',c,'MIDI '+n.p+' fuera del registro orientativo '+range.lo+'–'+range.hi+'. Comprueba el tono real.');
     if(n.art)expressive=true;
     if(prev&&prev.p===n.p&&n.v===prev.v&&prev.d===n.d&&interval===n.s-prev.s&&interval>0){
      if(++run===6)flag('Repetición',c,'Ocho ataques regulares con igual altura, intensidad y duración. Puede ser intencional.');
     }else run=0;
     interval=prev?n.s-prev.s:0;prev=n;
     if(!plan)continue;
     const pos=plan.get(n);
     if(!pos.string){flag('Digitación',c,'Nota fuera del mástil. Revisa afinación y cejilla.');continue;}
     if(n.string&&n.string!==pos.string)flag('Cuerda reasignada',c,'La cuerda escrita no alcanza el tono. Se propone la posición que usa el motor.',
      !pos.conflict?{idx:indices.get(n),field:'string',value:pos.string}:null);
     const before=last.get(pos.string);
     if(pos.conflict){
      const gate=before&&n.s-before.s;
      if(before&&gate>.0001&&gate<before.d){
       const canTrim=gate>=.125&&!['legato','slide','pull','hammer'].includes(n.art||guitar.picking)&&
        ![before,n].some(q=>q.prob!=null&&q.prob<100||q.chance!=null&&q.chance<100);
       flag('Solape',c,'Dos ataques usan la misma cuerda. Recortar termina la nota previa al empezar la siguiente.',
        canTrim?{idx:indices.get(before),field:'d',value:gate}:null);
      }else flag('Digitación',c,'Dos notas simultáneas requieren la misma cuerda. Revisa la tablatura.');
     }
     last.set(pos.string,n);
    }
    if(report.clips%32===0)yield;
   }
   if(!events.length)continue;
   report.tracks++;
   if(engine&&!expressive&&events.length>=8&&!Object.keys(t.automation||{}).some(k=>k.startsWith('inst:')&&t.automation[k]?.length)){
    flag('Expresión',events[0].clip,'Sin gesto por nota ni curvas MIDI activas. Revisa el fraseo y el preset.'+(p.natural===false?' Natural está apagado.':''));
   }
   report.issues.push(...groups.values());
   if(!comparable||events.length<4)continue;
   events.sort((a,b)=>a.at-b.at||a.note.p-b.note.p);
   const key=events.map(e=>e.at+'@'+e.note.p).join(',');
   const other=patterns.get(key);
   if(!other){patterns.set(key,{i,events});continue;}
   let vel=0,len=0,art=0;
   for(const [j,{note}] of events.entries()){
    const a=other.events[j].note;
    if(a.v!==note.v)vel++;
    if(Math.abs(a.d-note.d)>1e-6)len++;
    if(a.art!==note.art)art++;
   }
   report.issues.push({i,peer:other.i,type:'Capas',clip:events[0].clip,other:other.events[0].clip,count:events.length,edits:[],
    detail:'Coinciden altura y entrada con '+project.tracks[other.i].name+'. Diferencias en velocity '+vel+' · duración '+len+' · articulación '+art+'. Revisa el timbre y las curvas antes de vincular.'});
  }
  return report;
 }
 // Only consolidate plain, unlinked doubles. No clip automation, Session
 // slots, transposition, upstream MIDI processors or truncated notes.
 function pairing(project,row,steps){
  if(row.peer==null)return;
  const a=project.tracks[row.peer],b=project.tracks[row.i];
  if(!['vinst','serum'].includes(a.kind)||!['serum','vinst'].includes(b.kind))return;
  for(const t of [a,b]){
   if(t.frozen||t.instrumentRack||t.midiRack||transforms(t)||
      project.scenes?.some(s=>s.slotClips?.[t.id])||
      project.tracks.some(h=>h.instrumentRack?.chains?.some(c=>c.target===t.id)))return;
  }
  const list=i=>project.clips.filter(c=>c.track===i).sort((x,y)=>x.start-y.start);
  const source=list(row.peer),target=list(row.i);
  if(!source.length||source.length!==target.length)return;
  const keys=new Set(['id','track','kind','start','len','name','scaleRoot','scaleMode','notes']);
  for(const [i,c] of source.entries()){
   const d=target[i];
   if(c.start!==d.start||c.name!==d.name||c.kind!=='midi'||d.kind!=='midi'||c.midiLink||c.tsNum||c.tsDen||
    c.loopClip||c.offset||c.arrMuted||c.muted||c.sessionOnly||c.grooveSpec||c.clipLanes||c.transpose||
    Object.keys(d).some(k=>!keys.has(k))||!c.notes?.length||c.notes.length!==d.notes?.length||
    (b.kind==='vinst'&&Object.keys(c).some(k=>!keys.has(k))))return;
   const spb=steps(c),end=c.len*spb,max=Math.min(end,d.len*spb);
   if(!Number.isFinite(max)||max<=0)return;
   for(const [j,n] of c.notes.entries()){
    const m=d.notes[j];
    if(b.kind==='vinst'&&Object.keys(n).some(k=>!['p','v','s','d'].includes(k)))return;
    if(!Number.isFinite(n.d)||!Number.isFinite(m.d)||m.d<=0||n.d<=0||!Number.isFinite(n.s)||n.s<0||n.s+n.d>end+1e-6||
      m.p!==n.p||m.s!==n.s||n.muted||n.layerTouch||n.prob!=null||n.channel||m.s+m.d>max+1e-6||
      !Number.isFinite(m.v)||!Number.isFinite(n.v)||Object.keys(m).some(k=>!['p','v','s','d'].includes(k)))return;
   }
  }
  return {source,target,a,b};
 }
 function consolidate(project,plan){
  const {source,target,a,b}=plan;
  for(const [i,c] of source.entries())for(const [j,n] of c.notes.entries()){
   const m=target[i].notes[j];
   if(m.d!==n.d||m.v!==n.v)n.layerTouch={target:b.id,v:m.v-n.v,d:m.d-n.d};
  }
  a.instrumentRack=VigilioMidiRacks.normalize({chains:[{target:''},{target:b.id,art:'preset',expression:'none'}]},true);
  const remove=new Set(target);
  project.clips=project.clips.filter(c=>!remove.has(c));
 }
 function apply(project,row){
  const byId=new Map(project.clips.map(c=>[c.id,c]));
  // Validate the entire batch before touching the first note. A new take
  // or reordering must not redirect an old proposal to a different note.
  for(const fix of row.edits){
   const c=byId.get(fix.clip),n=c?.notes?.[fix.idx];
   if(!n||c.track!==row.i||n.s!==fix.at||n.p!==fix.pitch||n[fix.field]!==fix.prior)
    throw Error('El clip cambió. Vuelve a analizar.');
  }
  for(const fix of row.edits)byId.get(fix.clip).notes[fix.idx][fix.field]=fix.value;
 }
 function open({project,steps,go,rack,commit,listen,esc,current,startTrack}){
  if(document.querySelector('#vdInspector[open]'))return;
  const d=document.createElement('dialog');
  d.id='vdInspector';d.setAttribute('aria-label','Inspector musical');
  d.innerHTML=`<header><div><small>ARREGLO · MIDI</small><h2>Inspector musical</h2></div><button data-close>Cerrar</button></header>
   <div class="vi-tools"><select aria-label="Pista"><option value="-1">Todas las pistas</option></select>
   <select aria-label="Revisión"><option value="">Todo</option></select><button data-refresh>Analizar</button></div>
   <output role="status"></output><main></main><footer>Analiza notas escritas antes de efectos MIDI. Las capas y el registro son orientativos. Revisa cada propuesta antes de aplicarla.</footer>`;
  document.body.append(d);
  const el=q=>d.querySelector(q),out=el('output'),[track,kind]=d.querySelectorAll('select');
  let data,job=0,stop;
  const set=text=>out.textContent=text;
  function cancel(){job++;stop?.();stop=null;}
  d.onkeydown=e=>e.stopPropagation();
  d.onclose=()=>{cancel();d.remove();};
  el('[data-close]').onclick=()=>d.close();
  function show(){
   cancel();
   if(!data)return;
   const rows=data.issues.filter(r=>(+track.value<0||r.i===+track.value||r.peer===+track.value)&&(!kind.value||r.type===kind.value));
   set(data.tracks+' pistas · '+data.clips+' clips · '+data.notes+' notas · '+rows.length+(rows.length===1?' aviso visible':' avisos visibles')+(data.skipped?' · '+data.skipped+' clips omitidos (loop, recorte, groove o vacíos)':''));
   const btn=(a,t)=>'<button data-act="'+a+'">'+t+'</button>';
   const main=el('main');
   main.innerHTML=rows.length?'':'<p>Sin avisos para este filtro.</p>';
   let pos=0;
   function page(){
    for(const row of rows.slice(pos,pos+40)){
     const tr=project.tracks[row.i];
     let c=row.clip,proposal=row;
     const item=document.createElement('article'),count=row.edits.length;
     const link=pairing(project,row,steps);
     item.dataset.issue=row.type;
     item.innerHTML=`<div class="vi-info"><b>${esc(row.type)} · ${row.count}</b> <span>Compás ${1+Math.floor(c.start)}</span></div>
      <strong>${esc(tr.name)}</strong><p>${esc(row.detail)}</p>
      <div class="vi-actions">${btn('open','Ver clip')}${btn('before',row.other?'▶ Esta capa':'▶ Original')}
      ${row.other?btn('other','▶ Otra capa')+btn('rack','Abrir rack'):''}
      ${link?btn('link','Unificar en rack'):''}
      ${count?btn('after','▶ Propuesta')+btn('apply',(row.type==='Solape'?'Recortar ':'Reasignar ')+count):''}</div>`;
     if(count){
      const fixes=new Map();
      for(const fix of row.edits){
       if(!fixes.has(fix.clip))fixes.set(fix.clip,[]);
       fixes.get(fix.clip).push(fix);
      }
      const clips=project.clips.filter(q=>q.track===row.i&&fixes.has(q.id)).sort((a,b)=>a.start-b.start);
      const select=document.createElement('select');
      select.setAttribute('aria-label','Clip para escuchar y corregir');
      for(const [j,q] of clips.entries())select.add(new Option('Compás '+(1+Math.floor(q.start))+' · '+q.name+' · '+fixes.get(q.id).length,j));
      function choose(){
       c=clips[+select.value];proposal={...row,clip:c,edits:fixes.get(c.id)};
       item.querySelector('.vi-info span').textContent='Compás '+(1+Math.floor(c.start));
       item.querySelector('[data-act=apply]').textContent=(row.type==='Solape'?'Recortar ':'Reasignar ')+proposal.edits.length;
      }
      if(clips.length>1){
       select.onchange=()=>{cancel();choose();};
       const actions=item.querySelector('.vi-actions');
       actions.before(select);
       actions.insertAdjacentHTML('beforeend',btn('all','Toda la pista · '+count));
      }
      choose();
     }
     item.onclick=async e=>{
      const a=e.target.dataset.act;if(!a)return;
      if(stop&&e.target.textContent==='■ Detener'){cancel();return;}
      cancel();
      if(!current())return set('El proyecto cambió. Vuelve a abrir el inspector.');
      if(a==='open'||a==='rack'){d.close();return a==='open'?go(c):rack(project.tracks[row.peer]);}
      if(a==='link'){
       if(!confirm('Usar los clips de '+link.a.name+' para las dos pistas. Se retiran '+link.target.length+' clips de '+link.b.name+' y se conservan sus diferencias de intensidad y duración por nota. Ctrl+Z revierte la conversión.'))return;
       try{commit(row,true);d.close();}catch(err){set(err.message);}
       return;
      }
      if(a==='apply'||a==='all'){
       const change=a==='all'?row:proposal,scope=a==='all'?'toda la pista '+tr.name:'el clip '+c.name;
       if(!confirm('Aplicar los ajustes ('+change.edits.length+') en '+scope+'. Podrás deshacerlos en un paso.'))return;
       try{commit(change);d.close();}catch(err){set(err.message);}
       return;
      }
      const id=job,button=e.target,label=button.textContent;
      button.textContent='■ Detener';set('Preparando la escucha aislada…');
      const end=()=>{if(id===job){button.textContent=label;stop=null;set('Escucha terminada. El proyecto sigue intacto.');}};
      stop=()=>{button.textContent=label;set('Escucha detenida.');};
      try{
       const halt=await listen(a==='other'?row.other:c,a==='after'?proposal:null,()=>id===job&&d.open,end);
       if(id!==job){halt?.();return;}
       set('Escucha aislada · hasta 4 s');stop=()=>{halt?.();button.textContent=label;set('Escucha detenida.');};
      }catch(err){end();if(id===job)set(err.message);}
     };
     main.append(item);
    }
    pos+=40;
    if(pos<rows.length){const more=document.createElement('button');more.textContent='Mostrar más';more.onclick=()=>{more.remove();page();};main.append(more);}
   }
   page();
  }
  async function scan(){
   cancel();const id=job;
   data=null;el('main').replaceChildren();set('Analizando…');
   try{
    const gen=inspect(project,steps);
    let next;
    do{
     await new Promise(r=>setTimeout(r,0));
     if(id!==job||!d.open)return;
     const start=performance.now();
     do{next=gen.next();}while(!next.done&&performance.now()-start<8);
    }while(!next.done);
    data=next.value;
    const sel=track.options.length===1?startTrack:+track.value;
    track.length=1;kind.length=1;
    for(const i of new Set(data.issues.flatMap(r=>r.peer==null?[r.i]:[r.i,r.peer])))track.add(new Option(project.tracks[i].name,i,false,i===sel));
    for(const k of new Set(data.issues.map(r=>r.type)))kind.add(new Option(k,k));
    show();
   }catch(err){set(err.message);}
  }
  track.onchange=kind.onchange=()=>{if(data)show();};
  el('[data-refresh]').onclick=scan;
  d.showModal();scan();
 }
 return {inspect,apply,open,pairing,consolidate};
})();
