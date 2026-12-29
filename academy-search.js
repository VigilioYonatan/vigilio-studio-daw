/* Academy v323 */
(()=>{
'use strict';
const worker=typeof document==='undefined';
if(worker)importScripts('./academy-search-data.js');
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases=['bajo bass','drums bateria baterias','kick bombo','snare caja','eq ecualizacion ecualizador ecualizar','compresion compresor compressor comprimir','synth sintetizador sintesis serum','vocal vocales voz voces','mezcla mixing mezclar','mastering masterizacion masterizar','acordes acorde armonia','melodia melodias melody','pad pads','growl growls','drop drops','dnb drum','ritmo groove','tempo bpm','tonalidad tono','pentatonica pentatonicas','grabacion grabar','transcripcion transcribir'].map(s=>s.split(' '));
const intents=[
 [/triste|nostalgi|melancol/,'tristeza nostalgia menor emociones'],
 [/oscura|miedo|suspenso/,'oscuridad tension misterio'],
 [/alegre|feliz|euforia/,'alegria euforia'],
 [/aburrid|monoton/,'diagnostico melodico variacion repeticion'],
 [/suci|embarra|turbia/,'enmascaramiento ecualizacion ganancia limpieza'],
 [/drop/,'transicion energia contraste'],
 [/growl/,'formantes fm resintesis'],
 [/oido|sacar una cancion/,'transcripcion intervalos auditivo']
];
// Boost precise learning objectives before generic occurrences in long descriptions.
const goals=[
 [/suci|embarra|turbia/,'enmascaramiento'],
 [/aburrid|monoton/,'diagnostico melodico'],
 [/sacar .*oido|transcribir .*oido/,'transcribir una melodia'],
 [/serum/,'vigilio synth'],
 [/triste|melancol/,'tristeza y nostalgia'],
 [/oscura|miedo/,'oscuridad y tension'],
 [/alegre|feliz/,'alegria y euforia'],
 [/growls?/,'growl'],
 [/\bdrop\b/,'drop']
];
const ignored=new Set('a al y o e en por para la el las los lo con un una unos mi mis se como hacer hago quiero que es usar crear aprender de del suena sacar esta musica'.split(' '));
function similar(a,b){
 if(a.length<5||Math.abs(a.length-b.length)>1)return false;
 let i=0;
 while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
const groups={synth:'03.5',mixing:'05',mastering:'06',instruments:'11',movement:'12',remixing:'13',science:'14'};
function index(devices){
 const all=self.vdSearchRows.concat(devices.map(d=>({c:13,i:d.id,title:d.name,text:d.desc||'',family:d.id})));
 const vocab=new Set();
 const rows=all.map(r=>{
  const key=r.c+':'+r.i+(r.example==null?'':':'+r.example),course=r.c===12?groups[r.family]:r.c===13?'tools':['01','01','02','03','03.5','04','05','06','07','08','09','10','10'][r.c+1];
  const kind=r.example!=null?'project':r.c===13?'plugin':r.c===12||r.c===0?'lab':'lesson';
  const title=norm(r.title),body=norm(r.text);
  for(const word of title.split(' '))vocab.add(word);
  return {...r,course,kind,key,titleKey:title,body,project:r.example!=null||r.requiresProject||/\b(proyecto|resumen integral|portfolio|proyectos)\b/.test(title)};
 });
 for(const group of aliases)for(const word of group)vocab.add(word);
 return ({query,kind,level,course,stars,limit,seq})=>{
  const q=norm(query),fav=new Set(stars),words=[...new Set(q.split(' ').filter(x=>x&&!ignored.has(x)))].slice(0,10);
  const goal=goals.find(([test])=>test.test(q))?.[1];
  const hints=intents.filter(([test])=>test.test(q)).flatMap(([,s])=>s.split(' '));
  const terms=words.map(w=>{
   const fixed=vocab.has(w)?w:aliases.flat().find(x=>similar(w,x))||[...vocab].find(x=>similar(w,x))||w;
   return [...new Set([w,fixed,...(aliases.find(g=>g.includes(fixed))||[])])];
  });
  const hits=[];
  for(const r of rows){
   if(course&&course!==r.course||level&&level!==r.level)continue;
   if(kind==='star'?!fav.has(r.key):kind==='project'?!r.project:kind&&kind!==r.kind)continue;
   let score=0,matched=0;
   const marks=[];
   if(q){
    if(goal&&(r.titleKey.startsWith(goal)||r.body.startsWith(goal))){
     score+=r.titleKey===goal?270:190;marks.push(...goal.split(' ').filter(x=>x.length>2));
    }
    if(r.titleKey===q)score+=300;
    else if(r.titleKey.includes(q))score+=130;
    else if(r.body.includes(q))score+=30;
    for(const group of terms){
     let best=0,mark='';
     for(const term of group){
      const token=term.length<=3||term==='tune',find=s=>token?(' '+s+' ').includes(' '+term+' '):s.includes(term);
      const v=(r.titleKey===term?155:find(r.titleKey)?68:find(r.body)?10:0)*(term===group[0]?1:.88);
      if(v>best){best=v;mark=term}
     }
     if(best){score+=best;matched++;marks.push(mark)}
    }
    for(const hint of hints)if((' '+r.titleKey+' ').includes(' '+hint+' ')){score+=34;marks.push(hint)}
    if(terms.some(g=>g.includes('compresor'))&&r.titleKey.includes('compressor')&&r.kind==='plugin')score+=100;
    if(!score)continue;
    if(r.kind==='plugin'&&terms.length===1&&matched)score+=12;
    if(matched&&matched===terms.length)score+=25;
   }
   hits.push({score,r,marks});
  }
  hits.sort((a,b)=>b.score-a.score);
  return {seq,total:hits.length,items:hits.slice(0,limit).map(({r,marks})=>{
   const {body,titleKey,text,...meta}=r;
   const at=marks.map(x=>body.indexOf(x)).find(i=>i>=0)||0;
   const from=Math.max(0,at-45);
   return {...meta,marks,snippet:(from?'…':'')+text.slice(from,from+145)+(text.length>from+145?'…':'')};
  })};
 };
}
if(worker){
 let lookup;
 self.onmessage=({data})=>{
  if(data.devices)lookup=index(data.devices);
  else self.postMessage(lookup(data));
 };
}else self.vdSearchIndex=index;
})();
