// Run --sync to refresh the lazy search index and review report.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n');
const w={};
require('node:vm').runInNewContext(read('academy-decisions.js'),{window:w,VigilioPerformance:{}});
const rows=[],issues=[],titles=new Map(),bodies=new Map(),counts=[];
function collect(course,name,data){
 counts.push([name,data.length]);
 data.forEach((item,i)=>{
  const {title,goal}=item,id=item.slug??i,ref=name+' · '+(item.number||i+1);
  if(!title?.trim()||!goal?.trim())issues.push(ref);
  rows.push([course,id,title]);
  for(const [map,text] of [[titles,title],[bodies,JSON.stringify([goal,item.task,item.method,item.listen,item.quiz])]]){
   const key=text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
   if(!map.has(key))map.set(key,[]);
   map.get(key).push(ref);
  }
 });
}
const theory=read('theory.html').split('<script id="scores" type="text/plain">')[1].split('</script>')[0];
collect(-1,'01 teoría',theory.trim().split('\n').filter(x=>x&&!x.startsWith('@')).map(line=>{
 const [slug,title,goal]=line.split('|');return {slug,title,goal};
}));
for(const [i,name] of ['01','02','03','03.5','04','05','06','07','08','09'].entries()){
 const data=read('academy-'+name+'.js').split('window.vdCourse(')[1];
 const lessons=JSON.parse(data.slice(0,data.lastIndexOf(']);')+1));
 collect(i,name,i===1?w.vdDecisions.composition(lessons):lessons);
}
const mastery=read('academy10/course.html');
const array=name=>JSON.parse(mastery.split('const '+name+'=')[1].split('\n')[0].trim().replace(/;$/,''));
collect(10,'10',array('LESSONS'));
const base=rows.length,related=array('ACADEMIES');
for(const [r,path] of related.entries()){
 collect(11,'Ruta '+path.name,path.topics.map(([name,...steps],i)=>{
  assert(steps.length>=4&&steps.slice(0,4).every(s=>s.trim()),path.name+' / '+i);
  return {title:path.name+' · '+name,slug:r+'-'+i,goal:steps[0],task:steps.slice(1)}
 }));
}
const dup=map=>[...map].filter(([,list])=>list.length>1).map(([k,v])=>'- '+k.slice(0,65)+' — '+v.join(', ')).join('\n')||'Ninguna coincidencia.';
const report=['# Auditoría de Vigilio Academy · v280','',base+' clases del catálogo base. Los talleres nuevos del laboratorio se validan por separado.','',...counts.map(([n,c])=>'- '+n+' · '+c),'','Además hay '+related.length+' itinerarios instrumentales con '+related.reduce((n,x)=>n+x.topics.length,0)+' temas auxiliares en Dominio musical incluidos en el índice. Se comprueban las cuatro consignas de cada tema.','',
 '## Títulos coincidentes tras normalizar acentos y puntuación','',dup(titles),'',
 '## Objetivos y actividades coincidentes','',dup(bodies),'',
 '## Título u objetivo ausente','',issues.join(', ')||'Ninguno.','',
 '## Revisión de cobertura','',
 'Los títulos repetidos pueden corresponder a niveles diferentes. Se mantienen las claves de progreso. La comparación textual no detecta equivalencia pedagógica ni certifica la exactitud musical.',
 '',
 '03.5 ya cubre los fundamentos, la matriz, granular y espectral. El laboratorio enlaza esas clases y añade ejercicios de edición FFT, PM, parciales, resonadores, buses y calidad. Para otras herramientas el buscador distingue guía nativa y clases relacionadas. Falta una práctica individual para cada instrumento y efecto fuera de 03.5.',''].join('\n');
function update(file,value){
 if(process.argv.includes('--sync'))fs.writeFileSync(path.resolve(__dirname,'..',file),value);
 else assert.equal(read(file),value,'Run node tools/audit-academy.cjs --sync');
}
update('docs/academy-v280.md',report);
const file='academy-lab.js',code=read(file);
assert(code.includes('const catalog='));
update(file,code.replace(/^const catalog=.*$/m,()=> 'const catalog='+JSON.stringify(rows)+';'));
console.log(counts,rows.length,issues.length);
assert.equal(new Set(rows.map(([c,i])=>c+'/'+i)).size,rows.length);
assert(!issues.length);

// Keep the global content search in sync with the tool-specific title list.
require('node:child_process').execFileSync(process.execPath,[
 path.join(__dirname,'build-academy-search.cjs'),...(process.argv.includes('--sync')?[]:['--check'])
],{stdio:'inherit'});
