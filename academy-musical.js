/* Academy v325 */
'use strict';
(function(scope){
const theory=i=>'-1//'+i,comp=i=>'1//'+i,synth=i=>'12/synth/'+i;
const links={
 meter:[theory('elige-metro')],gap:[theory('base-7'),comp(6)],triplet:[theory('inter-23')],
 anticipation:[theory('base-11')],sync:[theory('inter-22'),comp(35)],swing:[theory('inter-24')],
 offset:[theory('inter-25')],ghost:[theory('inter-26')],pattern:[comp(7)],variation:[comp(24)],roll:[theory('elige-ritmo')],
 contour:[comp(8)],motif:[theory('inter-19'),comp(3)],passing:[theory('inter-18'),comp(11)],
 ending:[theory('base-22'),comp(31)],ear:[theory('base-27')],phrase:[comp(18)],
 major:[theory('base-17')],minor:[theory('base-18')],relative:[theory('relativas')],degree:[theory('romanos'),theory('base-23')],
 fifth:[theory('quintas')],modulate:[theory('inter-3')],voicing:[theory('inter-8')],inversion:[theory('inter-4')],
 seven:[theory('inter-6'),theory('septimas')],extension:[theory('inter-7'),comp(30)],
 harmony:[theory('avanzado-23'),comp(38)],voices:[theory('inter-5'),comp(29)],bass:[theory('inter-30'),comp(15)],
 melody:[comp(13),comp(14)],transpose:[theory('transponer')],reharm:[theory('inter-32')],
 articulation:['12/instruments/studio-93'],human:['12/instruments/studio-94'],
 ...Object.fromEntries('sources basic table adsr filter lfo uni FM PM AM Ring matrix partial spec grain modal formant warp parallel bus fx'.split(' ').map(k=>[k,[synth(k)]]))
};
const pc=n=>((n%12)+12)%12;
const names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
const name=n=>names[pc(n)],note=n=>name(n)+(Math.floor(n/12)-1);
const near=(a,b=0)=>Math.abs(a-b)<.001;
const where=x=>'C. '+(Math.floor(x)+1);
const unique=a=>[...new Set(a)];
const shapes=[
 ['',[0,4,7]],['m',[0,3,7]],['°',[0,3,6]],['+',[0,4,8]],['7',[0,4,7,10]],['maj7',[0,4,7,11]],
 ['m7',[0,3,7,10]],['ø7',[0,3,6,10]],['°7',[0,3,6,9]],['m(maj7)',[0,3,7,11]],
 ['sus2',[0,2,7]],['sus4',[0,5,7]],['add9',[0,2,4,7]],['9',[0,2,4,7,10]],['maj9',[0,2,4,7,11]],['m9',[0,2,3,7,10]]
];
function chord(group){
 const pitches=unique(group.map(n=>n.p)).sort((a,b)=>a-b),classes=unique(pitches.map(pc));
 const choices=[];
 for(const root of classes)for(const [suffix,steps] of shapes){
  if(classes.length===steps.length&&steps.every(i=>classes.includes(pc(root+i))))choices.push({root,suffix,steps,label:name(root)+suffix});
 }
 if(!choices.length)return null;
 const first=choices[0];
 return {...first,x:group[0].x,group,pitches,classes,choices,position:first.steps.indexOf(pc(pitches[0]-first.root))};
}
function attacks(events){
 const groups=[];
 for(const n of events){
  if(!groups.length||!near(groups.at(-1)[0].x,n.x))groups.push([]);
  groups.at(-1).push(n)
 }
 return groups
}
function scaleCandidates(events){
 const classes=unique(events.map(n=>pc(n.p))),result=[];
 if(classes.length<4)return result;
 for(let root=0;root<12;root++)for(const minor of [false,true]){
  const scale=(minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11]).map(i=>pc(i+root));
  if(classes.every(p=>scale.includes(p))){
   const weight=events.reduce((v,n)=>v+(pc(n.p)===root?1+(near(n.x%1)?2:0):0),0)+(pc(events.at(-1).p)===root?3:0);
   result.push({root,minor,scale,weight,label:name(root)+(minor?' menor natural':' mayor')})
  }
 }
 return result.sort((a,b)=>b.weight-a.weight)
}
function rhythm({events:e,drums,pads,meter,p,start,end,emit,grouped}){
 const changes=[start,...unique((p.tempoMap||[]).map(v=>v.bar).filter(b=>b>start&&b<end)).sort((a,b)=>a-b)];
 const map=changes.map(x=>{const m=meter(p,x);return where(x)+' · '+m.bpm+' BPM · '+m.tsNum+'/'+m.tsDen});
 if(map.length>1)emit('meter',map.join(' → '),'Cuenta de nuevo desde cada cambio. El inspector escucha un tramo a la vez.');
 if(!e.length)return;
 const lines=new Map(),bars=new Map();
 let tail=start;
 for(const n of e){
  const bar=Math.floor(n.x);
  if(!lines.has(n.p))lines.set(n.p,[]);
  lines.get(n.p).push(n);
  if(!bars.has(bar))bars.set(bar,[]);
  bars.get(bar).push(n);
  if(n.x>tail+.0001&&tail>start&&!near(n.x,tail))emit('gap',where(tail)+' · Hay espacio MIDI antes de '+where(n.x)+' (posición '+(1+n.local).toFixed(2)+' en semicorcheas).','Mantén el pulso durante el hueco. Las colas del instrumento pueden seguir sonando.');
  tail=Math.max(tail,n.x+n.d/n.spb);
  const beat=16/n.den,phase=n.local%beat;
  if(!near(phase)&&phase+n.d>beat+.001)emit('sync',where(n.x)+' · Un ataque entre pulsos se prolonga sobre la división siguiente.','Marca el pulso y compara la entrada con el apoyo métrico.',true);
  if(Math.abs(n.local-Math.round(n.local))>.01&&Math.abs(n.local-Math.round(n.local))<.22)emit('offset',where(n.x)+' · Desvío de '+((n.local-Math.round(n.local))*100).toFixed(1)+' % de una semicorchea.','Compara con la rejilla. El desplazamiento puede ser deliberado.');
 }
 const starts=grouped.map(g=>g[0]);
 const drumsName=n=>pads.find(x=>x.note===n.p)?.name||'MIDI '+n.p;
 let swung=0;
 for(let i=1;i<starts.length;i++){
  const a=starts[i-1],b=starts[i],c=starts[i+1];
  if(near(a.local,a.spb-2)&&near(b.local)&&Math.floor(b.x)===Math.floor(a.x)+1)emit('anticipation',where(a.x)+' · El ataque de la última corchea precede al uno siguiente.','Canta ambas entradas y escucha cuál funciona como llegada.',true);
  if(!c||Math.floor(a.x)!==Math.floor(c.x))continue;
  const u=b.local-a.local,v=c.local-b.local;
  if(near(u,v)&&[2,4,8].some(q=>near(u*3,q))&&near(a.local/u,Math.round(a.local/u)))emit('triplet',where(a.x)+' · Tres ataques equidistantes, separados por '+u.toFixed(2)+' semicorcheas.','Cuenta tres partes iguales y vuelve al pulso.',true);
  if(near(u+v,4)&&near(a.local%4)&&u>2.15&&u<3.1)swung++;
 }
 if(swung>=2)emit('swing',swung+' divisiones largo–corto entre pulsos de negra.','Compara con corcheas rectas. El ajuste global de reproducción puede añadir otro desplazamiento.',true);
 if(drums)for(const line of lines.values()){
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i];
   if(a.v>0&&b.v>0&&Math.min(a.v,b.v)<Math.max(a.v,b.v)*.5)emit('ghost',where(a.x)+' · '+drumsName(a)+' con Velocity '+a.v+' y '+b.v+'.','¿El golpe suave conecta los acentos?',true);
   if(i>=3&&line[i-3].spb*(b.x-line[i-3].x)<=3.01)emit('roll',where(b.x)+' · Cuatro golpes próximos en '+drumsName(b)+'.','Comprueba si actúan como redoble o preparan una transición.',true);
  }
 }
 const pair=[...bars.entries()].slice(0,2);
 if(pair.length===2){
  const [[a,A],[b,B]]=pair;
  if(a>=start&&b+1<=end&&A[0].spb===B[0].spb){
   const stamp=v=>v.map(n=>[n.local.toFixed(3),n.p,n.d].join('/')).sort().join('|');
   const same=stamp(A)===stamp(B);
   emit(same?'pattern':'variation','C. '+(a+1)+' y '+(b+1)+' · '+A.length+' y '+B.length+' ataques. '+(same?'Mismas posiciones, alturas y duraciones.':'Cambia al menos una posición, altura o duración.'),'Compara por separado el patrón y los acentos.');
   if(!drums)emit('phrase','Compara los finales de C. '+(a+1)+' y '+(b+1)+' · '+note(A.at(-1).p)+' y '+note(B.at(-1).p)+'.','Canta el final de cada compás y decide si hay respuesta.',true);
  }
 }
}
function melody({events:e,grouped,emit}){
 if(e.length<2||grouped.length!==e.length)return;
 const line=e.slice(0,8),deltas=line.slice(1).map((n,i)=>n.p-line[i].p);
 emit('contour',where(line[0].x)+' · '+line.map(n=>note(n.p)).join(' → ')+' · '+deltas.map(d=>!d?'igual':(d>0?'↑':'↓')+Math.abs(d)).join(' ')+'.','Canta primero la dirección. Cuenta los semitonos de cada salto.');
 emit('ear','Hay una sola altura por ataque.','Usa Dictado para reconstruir el comienzo sin mirar las filas.');
 for(let i=2;i<e.length;i++){
  const a=e[i-2],b=e[i-1],c=e[i],u=b.p-a.p,v=c.p-b.p;
  if(u*v>0&&Math.max(Math.abs(u),Math.abs(v))<=2)emit('passing',where(b.x)+' · '+[a,b,c].map(n=>note(n.p)).join(' → ')+'.','La nota central puede ser de paso. Contrástala con el acorde.',true);
  if(i>=5&&e.slice(i-2,i+1).every((n,j)=>n.p-e[j].p===a.p-e[0].p&&near(n.x-a.x,e[j].x-e[0].x)))emit('motif',where(e[0].x)+' y '+where(a.x)+' · Mismo contorno de tres ataques. Desplazamiento de '+(a.p-e[0].p)+' semitonos.','Compara la primera célula con su repetición o secuencia.');
 }
 const last=e.at(-1),before=e.at(-2);
 if(Math.abs(last.p-before.p)<=2&&last.p!==before.p)emit('ending',where(last.x)+' · Final del tramo '+note(before.p)+' → '+note(last.p)+'.','Canta la llegada. Comprueba con el acompañamiento si resuelve.',true);
 emit('transpose','La línea contiene '+e.length+' alturas MIDI sucesivas.','Sube o baja el motivo en la copia. Comprueba que conserva los intervalos.');
}
function harmony({events:e,grouped,emit,other}){
 if(!e.length)return [];
 const scales=scaleCandidates(e),best=scales[0],chords=grouped.map(chord).filter(Boolean);
 if(best){
  const label=scales.slice(0,4).map(k=>k.label).join(' · ');
  for(const minor of [true,false])if(scales.some(k=>k.minor===minor))emit(minor?'minor':'major','Escalas compatibles · '+label+(scales.length>4?'…':'')+'.','Prueba cuál de sus tónicas da reposo. Son candidatas, incluso si el Piano Roll resalta otra escala.',true);
  const rel=scales.find(k=>k.root===pc(best.root+(best.minor?3:9))&&k.minor!==best.minor);
  if(rel)emit('relative',best.label+' y '+rel.label+' comparten la colección.','Contrasta con la paralela de '+name(best.root)+' cambiando los grados 3, 6 y 7.',true);
  }
 if(e.length>=10&&grouped.length>=6){
   const split=Math.floor(grouped.length/2),a=scaleCandidates(grouped.slice(0,split).flat())[0],b=scaleCandidates(grouped.slice(split).flat())[0];
   if(a&&b&&a.root!==b.root)emit('modulate',where(grouped[split][0].x)+' · Cambia el peso de las notas de '+a.label+' a '+b.label+'.','Busca una cadencia que confirme el cambio. Puede ser un énfasis pasajero.',true);
 }
 for(const c of chords){
  const label=where(c.x)+' · '+c.pitches.map(note).join(' + ')+' · '+c.choices.map(q=>q.label).join(' / ')+'.';
  if(c.suffix.includes('9')||c.suffix.includes('sus'))emit('extension',label,'Distingue una tercera sustituida de una novena añadida.',true);
  else if(c.steps.length===4)emit('seven',label,'Localiza la séptima y mide su distancia a la raíz.',true);
  if(c.position&&c.choices.length===1)emit('inversion',label+' Inversión '+c.position+' con '+note(c.pitches[0])+' abajo.','Compara la nota más grave con la fundamental propuesta.',true);
  if(c.pitches.length===3&&c.classes.length===3)emit('voicing',label+' Disposición '+(c.pitches[2]-c.pitches[0]>12?'abierta':'cerrada')+'.','Mueve la voz central una octava en una copia y compara.');
  if(c.suffix===''||c.suffix==='m')emit('reharm',label,'Prueba otra armonía en la copia y conserva el ritmo.',true);
 }
 const clear=chords.filter(c=>c.choices.length===1);
 if(clear.length>1){
  const progression=clear.slice(0,8).map(c=>where(c.x)+' '+c.label).join(' → ');
  emit('harmony',progression,'Cuenta los pulsos entre cambios de acorde. Distingue repetición de cambio.',true);
  if(best){
   const roman=['I','II','III','IV','V','VI','VII'];
   const degrees=clear.slice(0,8).map(c=>{
    const degree=roman[best.scale.indexOf(c.root)];
    if(!degree)return '?';
    const lower=/^(m(?!aj)|°|ø)/.test(c.suffix);
    return (lower?degree.toLowerCase():degree)+c.suffix.replace(/^m(?!aj)/,'')
   });
   emit('degree','Si el centro fuera '+best.label+' · '+degrees.join(' → ')+'.','Contrasta la hipótesis con el Bass y la llegada final.',true);
  }
  for(let i=1;i<clear.length;i++){
   const a=clear[i-1],b=clear[i],common=a.classes.filter(v=>b.classes.includes(v));
   if([5,7].includes(pc(b.root-a.root)))emit('fifth',where(a.x)+' '+a.label+' → '+where(b.x)+' '+b.label+' · Raíces vecinas en el círculo de quintas.','Comprueba el movimiento de raíz sin asumir un cambio de armadura.',true);
   if(a.pitches.length===b.pitches.length)emit('voices',a.label+' → '+b.label+' · Alturas comunes por nombre · '+(common.map(name).join(', ')||'ninguna')+'. Movimiento por registro en semitonos · '+b.pitches.map((v,j)=>v-a.pitches[j]).join(', ')+'.','Sigue las voces ordenadas de grave a aguda. Comprueba posibles cruces.',true);
  }
 }
 for(const peer of other()){
  const partners=attacks(peer.events);
  const byTime=new Map(partners.map(g=>[g[0].x.toFixed(4),g]));
  for(const g of grouped){
   const h=byTime.get(g[0].x.toFixed(4));if(!h)continue;
   const single=g.length===1?g:h,block=g.length===1?h:g;
   if(single.length!==1||block.length<3)continue;
   const c=chord(block);if(!c||c.choices.length>1)continue;
   const n=single[0],text=where(n.x)+' · Con '+peer.name+' coinciden '+note(n.p)+' y '+c.label+'. ';
   if(n.p<c.pitches[0])emit('bass',text+(pc(n.p)===c.root?'La nota grave coincide con la raíz.':'La nota grave difiere de la raíz.'),'Compara el grave con la fundamental de la tríada.',true);
   if(n.p>c.pitches.at(-1))emit('melody',text+(c.classes.includes(pc(n.p))?'La voz superior pertenece al acorde.':'Es una altura ajena al acorde.'),'Escucha la voz superior en Solo y luego en Mezcla.',true);
  }
 }
 return chords
}
function timbre({kind,t,p,events,emit}){
 const state=p.serumStates?.[t.id],patch=kind==='serum'?state?.patch:t.pluginParams,controls=[];
 if(!patch)return controls;
 const add=(key,title,lo,hi,step=1)=>{
  const value=patch[key];
  if(!controls.some(c=>c.key===key)&&Number.isFinite(value)&&value>=lo&&value<=hi)controls.push({key,title,lo,hi,step:Number.isInteger(value)?step:'any',value});
 };
 if(kind!=='serum'){
  const art=unique(events.map(n=>n.art).filter(Boolean));
  if(art.length||patch.expression!=null)emit('articulation',[art.join(', '),patch.expression!=null?'Expression '+patch.expression:''].filter(Boolean).join(' · '),'Compara el gesto escrito y el ataque que escuchas.');
  if(patch.humanize>0||patch.touchVar>0)emit('human','Variación programada · '+(patch.humanize||patch.touchVar)+'.','Reduce la variación en la copia y compara ataques repetidos.');
  for(const k of ['expression','humanize','touchVar','vibrato','pressure','damping','coupling','bright','pickBright','strumMs','tone','attack','release','room','punch','breath','touch','sustain'])add(k,k,0,k==='tone'?12000:['attack','release'].includes(k)?4000:100);
  return controls
 }
 const osc=['A','B','C'].filter(o=>patch[o+'on']);
 if(osc.length||patch.subOn||patch.noiseOn)emit('sources','Activados · '+[...osc,patch.subOn?'Sub':'',patch.noiseOn?'Noise':''].filter(Boolean).join(', '),'Distingue qué fuente aporta cuerpo y cuál aporta textura.');
 for(const o of osc){
  const mode=patch[o+'mode']||0,tag='Osc. '+o+' · ';
  const type=({2:'grain',3:'spec',4:'partial'})[mode]||(mode===0?(patch[o+'wave']===5?'table':'basic'):null);
  if(type)emit(type,tag+({grain:'Granular',spec:'Espectral',partial:'Aditiva',table:'Wavetable importada',basic:'Wavetable interna'})[type],'Aísla esta fuente y compara el timbre cambiando un parámetro.');
  if(patch[o+'uni']>1)emit('uni',tag+patch[o+'uni']+' voces · Detune '+(patch[o+'det']??'—'),'Reduce Unison a una voz y compara el ancho.');
  if(patch[o+'amount']>0){
   const w=({2:'FM',3:'AM',4:'Ring'})[patch[o+'warp']];
   if(w)emit(w,tag+'Warp '+w+' · '+patch[o+'amount'],'Compara con profundidad cero. Es el modo interno de Warp.');
  }
  if(patch.lab?.studio?.[o]?.warp?.on)emit('warp',tag+'Spectral Warp encendido.','Compara la energía de los parciales.');
  for(const [k,l,h] of [['pos','WT Pos',100],['level','Nivel',100],['uni','Unison',9],['det','Detune',100],['amount','Warp',100],['grnLen','Grano',350]])add(o+k,o+' · '+l,k==='uni'?1:k==='grnLen'?15:0,h);
 }
 const mode=patch.bModAMode;
 if(patch.Aon&&mode>=1&&mode<=8&&patch.bModADepth>0){
  const type=['FM','Ring','AM','PM'][(mode-1)%4];
  emit(type,type+' · '+(mode>4?'C':'B')+' → A · Profundidad '+patch.bModADepth,'Reduce la profundidad de modulación y escucha los armónicos.');
  add('bModADepth','Profundidad',0,100);
 }
 if(patch.lab?.studio?.modal?.on)emit('modal','Motor modal activado.','Compara el golpe inicial y la resonancia posterior.');
 if(patch.modPatch?.on)emit('parallel','Procesamiento modular habilitado.','Sigue cada rama desde la entrada hasta la mezcla.');
 if(patch.lab?.bus?.lanes?.some(l=>Object.values(l.send||{}).some(v=>v>0)))emit('bus','Hay envíos internos con nivel positivo.','Localiza la rama y compara con la salida directa.');
 const fx=(state.fxChain||[]).filter(k=>typeof k==='string');
 if(fx.length)emit('fx','Orden de la cadena · '+fx.join(' → ')+'.','Revisa el bypass y la mezcla de cada efecto antes de atribuirle un cambio.');
 if(['attack','decay','sustain','release'].every(k=>Number.isFinite(patch[k])))emit('adsr','Attack '+patch.attack+' ms · Decay '+patch.decay+' ms · Sustain '+patch.sustain+' % · Release '+patch.release+' ms.','Duplica el ataque en la copia y compara el inicio.');
 for(const key of ['attack','decay','sustain','release'])add(key,key,0,key==='sustain'?100:4000);
 for(const f of ['F1','F2'])if(patch[f+'on']){
  emit('filter',f+' · Cutoff '+(patch[f+'cut']??'—')+' · Res '+(patch[f+'res']??'—')+' · Drive '+(patch[f+'drive']??'—'),'Mueve primero el corte. Comprueba qué fuentes llegan al filtro.');
  if(patch[f+'type']===4)emit('formant',f+' · Filtro de formantes.','Mueve el corte conservando la nota.');
  for(const k of ['cut','res','drive'])add(f+k,f+' · '+k,0,100);
 }
 for(const route of state.routes||[])if(Array.isArray(route)&&Number.isFinite(route[2])&&route[2]){
  const text=route[0]+' → '+route[1]+' · '+route[2];
  emit('matrix',text,'Localiza fuente, destino y profundidad en Matrix.');
  if(/^LFO/.test(route[0])){emit('lfo',text,'Compara la velocidad del movimiento con el tempo.');add('lfoRate','LFO Rate',1,12)}
 }
 return controls
}
function inspect(input){
 const {events,drums}=input,grouped=attacks(events),seen=new Set();
 const emit=(k,why,task,possible=false)=>{
  if(seen.has(k))return;
  seen.add(k);input.add(k,possible?78:86,why,task,possible?'possible':'fact',links[k]);
 };
 const ctx={...input,grouped,emit};
 rhythm(ctx);
 let chords=[];
 if(!drums){melody(ctx);chords=harmony(ctx)}
 const controls=timbre(ctx);
 const practice={controls,drums};
 if(drums&&events.length){
  const a=events[0],bar=Math.floor(a.x);
  const row=events.filter(n=>n.p===a.p&&Math.floor(n.x)===bar);
  if(a.spb<=32&&row.every(n=>near(n.local,Math.round(n.local)))){
   practice.beat={slots:a.spb,positions:unique(row.map(n=>Math.round(n.local))),pitch:a.p,label:input.pads.find(p=>p.note===a.p)?.name||'MIDI '+a.p,bar};
  }
 }else if(!drums){
  if(grouped.length===events.length)practice.line=events.slice(0,6).map(n=>n.p);
  const c=chords.find(c=>c.choices.length===1);
  if(c)practice.chord={label:c.label,classes:c.classes,notes:c.pitches};
 }
 return practice;
}
function change(project,ti,edit,meter){
 const t=project.tracks[ti];
 if(edit.type==='patch'){
  const p=t.kind==='serum'?project.serumStates[t.id].patch:t.pluginParams;
  for(const [key,value] of Object.entries(edit.values))if(Object.hasOwn(p,key)&&Number.isFinite(p[key])&&Number.isFinite(value))p[key]=value;
  return;
 }
 if(t.kind==='drum'||t.pluginId==='vperc')throw Error('Conserva el mapa de percusión.');
 const list=[];
 for(const c of project.clips)if(c.track===ti&&!c.muted&&!c.sessionOnly){
  const steps=meter(project,c.start).stepsPerBar;
  for(const n of c.notes||[]){
   const x=c.start+n.s/steps;
   if(!n.muted&&x>=edit.start&&x<edit.end)list.push({x,p:n.p,n});
  }
 }
 if(edit.type==='transpose'){
  if(!list.length||!Number.isInteger(edit.delta)||list.some(v=>v.p+edit.delta<0||v.p+edit.delta>127))throw Error('Elige notas y un transporte dentro de MIDI 0–127.');
  for(const v of list)v.n.p+=edit.delta;
 }else if(edit.type==='third'){
  let count=0;
  for(const g of attacks(list.sort((a,b)=>a.x-b.x))){
   const c=chord(g);if(!c||!['','m'].includes(c.suffix))continue;
   for(const v of g)if(pc(v.p-c.root)===c.steps[1]){
    const next=v.p+(c.suffix?1:-1);
    if(next<0||next>127)throw Error('La tercera sale del rango MIDI.');
    v.n.p=next;count++;
   }
  }
  if(!count)throw Error('Busca una tríada mayor o menor con ataque conjunto.');
 }
}
scope.vdMusicalStudy={inspect,links,change,chord,scaleCandidates,note};
})(globalThis);
