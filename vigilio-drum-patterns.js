/* Vigilio drum-patterns v326 */
window.VigilioDrumPatterns=(()=>{
'use strict';
// Sixteenth positions in hexadecimal. The backbeat stays anchored when the kick answers.
const styles={
 dnb:['DnB · Two Step',174,'0a 06a 09a 02a','4c','0268ae','37bd','Kick en 1 y en la «y» de 3. Escucha la caja en 2 y 4.'],
 dance:['Dancefloor DnB',174,'0a 08a 02a 06ae','4c','0268ace','7b','Clap de apoyo y Open Hat para abrir el Drop.'],
 neuro:['Neurofunk',174,'09 06a 039 07ad','4c','02368abe','57ef','Kick corto y respuestas desplazadas para dejar sitio al Bass.'],
 liquid:['Liquid DnB',172,'0a 07a 02a 0ae','4c','0125689ade','379f','Escucha las notas suaves entre cajas y el vaivén de los hats.'],
 jump:['Jump Up',175,'0a 09 0b 02a','4c','026ae','37','El hueco entre golpes deja espacio para la respuesta del Bass.'],
 jungle:['Jungle',166,'069 03a 079d 02b','4c','01256789bde','37af','Caja fantasma y cortes de tom para un break entrecortado.'],
 roller:['DnB · Roller',174,'0a 0a 07a 0ad','4c','023678abe','679f','Conserva el pulso de los hats mientras cambia el Kick.'],
 minimal:['DnB · Minimal',172,'0a 09 0a 0b','4c','268e','7d','Pocos ataques. Compara el espacio con y sin Ghost Snare.'],
 half:['DnB · Half-time',174,'0b 06 03b 0ad','8','02469bce','37d','Snare en 3. A 174 BPM siente 87 sin cambiar el tempo del proyecto.'],
 dub:['Dubstep',140,'0a 06b 0d 036','8','026ace','37e','Caja en 3 y espacio para el Bass.'],
 rid:['Riddim',145,'04c 04e 06c 04b','8','26ae','7f','Acentúa el pulso con el Kick y reserva la caja para el centro.'],
 col:['Colour Bass',150,'06 0ab 02d 06b','8','02569ae','5bf','Alterna ataques sincopados y un golpe central firme.'],
 house:['House',126,'048c 048c 048c 048c','4c','0268ae','7f','Cuatro kicks y hats a contratiempo. Prueba un poco de Swing.'],
 tech:['Techno',134,'048c 048c 048c 048c','4c','01235678abde','39f','El Kick sostiene el pulso y la percusión mueve los espacios.'],
 garage:['UK Garage',132,'0a 069 03a 07b','4c','1269ae','37d','Retrasa las semicorcheas débiles con Swing.'],
 trap:['Trap',142,'06b 039 0ad 02b','8','02468ace','7f','Escucha el roll de hats al final de la respuesta.'],
 reg:['Reggaetón',94,'048c 048c 048c 048c','36be','0268ae','5d','La caja se cruza con el pulso regular del Kick.'],
 pop:['Pop',112,'08 068 08a 028','4c','02468ace','7f','Alterna el peso del Kick entre verso y estribillo.'],
 rock:['Rock',124,'08a 028 068 08b','4c','02468ace','3b','Abre el Ride en el estribillo y resuelve con toms.']
};
// Each groove has a four-bar kick phrase and its own upper voices. Positions
// refer to the 16-step bar, independently of project tempo and sound design.
const grooves={
 dnb:{
  steady:{label:'Two Step recto',kick:['0a','0a','0a','0a'],hat:'02468ace',ghost:'37bf',open:[6,14,2,10],perc:'',tip:'Kick en 1 y en la «y» de 3. La Snare marca 2 y 4. Prueba Ghost Snare a cero.'},
  broken:{label:'Break sincopado',kick:['069','03a','07a','029d'],hat:'0235678abde',ghost:'357bef',open:[14,10,6,14],perc:'39',tip:'Escucha cómo responde el Kick a la caja. Los golpes suaves rellenan los huecos.'},
  four:{label:'Four on the floor',kick:['048c','048c','048c','048c'],hat:'02468ace',ghost:'7f',open:[2,6,10,14],perc:'5d',tip:'Un Kick por pulso. Alterna con Two Step para cambiar el empuje sin mover los BPM.'}
 },
 neuro:{
  drive:{label:'Rolling 16ths',kick:['0a','069','0a','039e'],hat:'0123456789abcdef',ghost:'379bf',open:[14,6,10,2],perc:'5b',tip:'Los hats suaves entre acentos mantienen el movimiento sobre un Kick corto.'},
  tech:{label:'Techstep',kick:['09','02a','07b','069'],hat:'02689ae',ghost:'57be',open:[6,14,2,10],perc:'3d',tip:'Kick adelantado en el paso 10. La caja en 2 y 4 mantiene la referencia.'},
  switch:{label:'Neuro → Half-time',kick:['0a','039','06','0bd'],hat:'023568ade',ghost:'37bf',open:[14,6,10,2],perc:'59',tip:'Cada cuatro compases, la caja pasa de 2 y 4 a 3 en la segunda mitad. El tempo se conserva.'}
 },
 half:{
  sparse:{label:'Deep · espacios',kick:['0','0b','0','06'],hat:'0268ae',ghost:'7d',open:[14,6,10,2],perc:'',tip:'Primero escucha Kick y Snare. Los huecos dejan sitio para una respuesta del Sub Bass.'},
  drumstep:{label:'Drumstep',kick:['0a','036','0b','02ad'],hat:'02468ace',ghost:'57df',open:[6,14,2,10],perc:'3b',tip:'Caja en 3 con Clap de refuerzo y una ráfaga de hats de 1/32 al final de la respuesta.'},
  triplet:{label:'Hats en tresillos',kick:['0b','06','0d','02a'],hat:'',ghost:'37d',open:[],perc:'',tip:'Tres hats por pulso contra una Snare en 3. Los tresillos conservan su división exacta al aplicar Swing.'}
 }
};
// Four-bar calls, counters and endings remain independent of the selected kit.
// In 4/4 the sixteen digits encode one bar. These are original MIDI phrases.
const extraStyles={
 technical:['Technical Neurofunk',174,'039 06ad 02b 079','4c','0235689ade','57bf','El Kick responde al Bass con dos ataques próximos.'],
 dark:['Dark Neurofunk',174,'09 0b 079 03e','4c','0269be','37d','Deja respirar la primera mitad antes de la respuesta metálica.'],
 neuroRoll:['Rolling Neurofunk',174,'0a 06a 0a 039b','4c','0123456789abcdef','357bf','Las semicorcheas mantienen el motor mientras cambia el Kick.'],
 techstep:['Techstep',174,'09 03a 0b 069','4c','0268abe','57b','Compara el Kick adelantado con la Snare fija.'],
 drumfunk:['Drumfunk',170,'069 03b 029 06bd','4c','012356789bde','3579bef','Escucha los golpes suaves que unen las frases del break.'],
 deep:['Deep DnB',172,'0a 0 09 02a','4c','268ae','7b','Un hueco en el segundo compás abre espacio para el Sub.'],
 neuroHalf:['Neuro Half-time',174,'06 0ab 03d 069','8','023679bde','37bf','Mantén el centro en 3 frente a los ataques rotos.'],
 organic:['Organic Half-time',174,'0b 06d 0 039','8','025689bde','57bd','Prueba dos tomas de Snare y una textura de madera en Perc.'],
 drumstep:['Drumstep',174,'0a 036 0b 02ad','8','02468ace','57df','Caja central y hats rápidos a modo de respuesta.'],
 micro:['Microfunk',172,'0 09 0 0a','4c','0269d','7b','Aísla los detalles de Perc entre los ataques principales.'],
 cross:['Crossbreed',175,'048c 04a 048c 069c','4c','0268ace','37f','Alterna cuatro golpes de Kick con una respuesta rota.'],
 glitch:['Glitch Hop',110,'06 03a 0b 029e','4c','023567abde','37bf','Corta los ataques en grupos cortos y escucha el hueco.'],
 neurohop:['Neuro Hop',110,'09 06b 039 07a','4c','012569ade','357f','Un Kick adelantado deja una respuesta al Bass.'],
 wonky:['Wonky Beats',95,'07 0ab 03 069','4c','0269ad','7bf','Ajusta los hats por detrás y deja fijo el primer pulso.'],
 experimental:['Experimental Bass',140,'0b 03d 069 0e','8','03589be','37f','Alterna texturas y silencios delante de la caja.'],
 future:['Future Garage',135,'06a 03 09 027e','4c','12569bde','37b','Prueba Swing moderado y compara los ataques débiles.'],
 funky:['Funky Breaks',130,'069 03b 07a 029d','4c','01256789ade','37bf','Alterna acentos de hats con una caja de respuesta.']
};
Object.assign(styles,extraStyles);
const dnbStyles=['dnb','dance','liquid','neuro','technical','neuroRoll','dark','techstep','jump','jungle','drumfunk','minimal','deep','roller','half','neuroHalf','organic','drumstep','micro','cross'];
const styleOrder=[...dnbStyles,...Object.keys(styles).filter(k=>!dnbStyles.includes(k))];
const counter=[
 ['Essentials','02468ace','7d','','Escucha el esqueleto de Kick y Snare antes de añadir capas.'],
 ['Pickup','02689be','37b','5d','La anticipación del Kick prepara el siguiente apoyo.'],
 ['Shuffle','0135679bdf','579f','29','Las semicorcheas débiles responden a los acentos. Prueba Swing.'],
 ['Broken','0236789ade','357bf','19d','Contrasta la primera llamada con la respuesta entrecortada.'],
 ['Pocket','26ae','7','b','Deja espacio entre los golpes principales para el Bass.'],
 ['Rolling','0123456789abcdef','3579bf','6e','Alterna golpes fuertes y suaves para mantener la continuidad.'],
 ['Displaced','13679bcf','35bd','28e','Desplaza los hats mientras mantienes el pulso de la caja.'],
 ['Turnaround','02568abd','579ef','37d','El final anticipa el retorno del primer compás.']
];
const kickPhrases={
 full:['0a','06a','029','039b','09','07a','0b','069e'],
 half:['0','06b','03d','02ae','0b','06','0ad','039e'],
 break:['069','02b','036a','07bd','0a','039','06d','029b'],
 four:['048c','048ce','0468c','048bc','048','048ac','0248c','048cf']
};
for(const style of styleOrder){
 const [, ,call,back,hats,ghosts]=styles[style];
 const half=back==='8',fast=['technical','neuroRoll','neuro','jungle','drumfunk','glitch','micro'].includes(style);
 const family=half?'half':fast?'break':['house','tech','cross','reg'].includes(style)?'four':'full';
 const answers=kickPhrases[family],parts=call.split(' ');
 const bank=grooves[style]??={};
 for(const [i,[label,hat,ghost,perc,tip]] of counter.entries()){
  const key='phrase'+i;
  bank[key]={label,kick:[answers[i],parts[(i+1)%4],i===4?'0':parts[(i+2)%4],answers[(i+3)%8]],
   hat,ghost,perc,tip,open:[14,2,10,6].map((v,j)=>[14,2,10,6][(i+j)%4]),
   topReply:hats,ghostReply:ghosts,accent:i,roll:fast&&[3,7].includes(i)}
 }
}
const sections={
 drop:['Drop','Vuelve el peso del Kick y entra el Crash.'],
 variation:['Drop Variation','Cambia la respuesta del Kick y los platos.'],
 second:['Drop 2','Ride, Clap y respuestas entre los golpes principales.'],
 intro:['Intro','Entran los hats antes de presentar la base.'],
 verse:['Verse','Base ligera con espacio para la voz.'],
 pre:['Pre-Chorus','Aumenta la densidad antes del estribillo.'],
 chorus:['Chorus','Se suman Clap y Ride para abrir el sonido.'],
 build:['Build Up','La caja pasa de negras a corcheas y semicorcheas.'],
 cut:['Pre-Drop','El último pulso queda libre antes de volver al Drop.'],
 break:['Breakdown','Salen el Kick y la caja principal. Queda la textura.'],
 bridge:['Bridge','La caja se desplaza al tercer pulso.'],
 fill:['Fill','Redoble con respuesta de toms al final de la frase.'],
 outro:['Outro','Las capas se retiran hasta dejar los hats.'],
 route:['Recorrido','Intro → Build Up → Pre-Drop → Drop → variación. Con 32 compases incluye también Verse, Breakdown, Bridge, Drop 2 y Outro.']
};
// Kick [Hz, sweep, click], Snare [Hz, noise, resonance], Hats [Hz, metal, brightness], tails in ms.
const kits=[
 ['dnb','Pulse 174',[53,185,37],[202,66,39],[6500,51,68],182,172,63],
 ['dance','Arena',[56,202,45],[224,81,54],[7230,66,78],198,194,58],
 ['liquid','Silk',[49,109,12],[174,56,25],[4810,28,48],224,208,88],
 ['neuro','Carbon',[51,218,58],[217,74,63],[6720,79,68],151,131,44],
 ['jump','Snap',[57,163,42],[242,69,55],[7240,42,73],145,124,54],
 ['jungle','Cutback',[65,117,25],[189,78,36],[4890,39,61],137,146,79],
 ['roller','Current',[52,158,32],[198,68,44],[5560,66,64],191,159,72],
 ['minimal','Shadow',[47,133,19],[166,45,43],[5390,29,43],173,117,47],
 ['half','Deep Space',[43,123,28],[157,79,57],[4910,43,50],332,270,79],
 ['trap','Low 808',[44,89,17],[181,82,27],[8120,25,85],517,156,46],
 ['house','Club 909',[52,210,41],[187,62,52],[7390,72,73],298,210,70],
 ['garage','Skip',[55,143,31],[203,60,35],[6310,48,63],220,132,57]
].map(([style,name,kick,snare,hat,decay,snareMs,hatMs],index)=>{
 const [genre,bpm]=styles[style];
 return {id:'drum.design.'+style,family:'drum',genre,bpm,style,index,title:name+' · '+genre,design:true,
  params:{kick,snare,hat,decay,snareMs,hatMs}}
});
const lanes=[
 ['kick','Kick',36,'#45bcff'],['snare','Snare',38,'#ffab67'],['ghost','Ghost Snare',38,'#ffcf98'],
 ['hat','Closed Hat',42,'#6be4c5'],['open','Open Hat',46,'#44cbb6'],['clap','Clap',39,'#ed93d0'],
 ['ride','Ride',51,'#bba1ff'],['crash','Crash',49,'#f4ce65'],['perc','Perc',44,'#90b6ff'],['tom','Toms',45,'#fa8b80'],
 ['ghostKick','Ghost Kick',36,'#85c8f0'],['skin','Break · Rim',37,'#dba5ff'],['brush','Ghost Perc',43,'#f6a9d5'],
 ['loop','Audio Break',47,'#85d6c1']
];
const defaults={style:'dnb',groove:'base',section:'drop',bars:4,variant:0,energy:75,ghost:40,ghostKick:0,ornament:'none',accent:'none',swing:0,human:12,fill:4,ending:'auto',feel:'auto',muted:[]};
const steps=s=>Array.from(s,x=>parseInt(x,16));
function sectionAt(section,b,bars){
 if(section!=='route')return section;
 if(bars===32)return ['intro','intro','intro','intro','verse','verse','verse','verse','build','build','build','cut','drop','drop','drop','drop','variation','variation','variation','variation','break','break','bridge','bridge','second','second','second','second','outro','outro','outro','outro'][b];
 if(b<bars/4)return 'intro';
 if(b===bars/2-1)return 'cut';
 return b<bars/2?'build':b<bars*.75?'drop':'variation'
}
function generate(options={}){
 const o={...defaults,...options}, {bars,variant,style,energy,muted}=o;
 const [,bpm,kicks,back,hats,ghosts]=styles[style],notes=[],parts=[];
 const selected=grooves[style]?.[o.groove];
 let sectionStart=0;
 const light=energy<40,hot=energy>=80,group=Array.from({length:bars},(_,b)=>o.plan?.[b]||sectionAt(o.section,b,bars));
 for(let b=0;b<bars;b++){
  const part=group[b],first=b===0||part!==group[b-1],last=group[b+1]!==part;
  if(first&&!(part==='variation'&&group[b-1]==='drop'))sectionStart=b;
  parts.push(part);
  const big=['drop','variation','chorus','second'].includes(part),rise=part==='build'||part==='pre'||part==='cut';
  const lastFill=part==='fill'&&last,respond=(big||part==='verse')&&o.fill>0&&(b+1)%o.fill===0;
  const v=(variant+(part==='variation'?1:part==='second'?2:0))%4;
  const nextPart=group.findIndex((x,i)=>i>b&&x!==part);
  const span=(nextPart<0?bars:nextPart)-sectionStart,progress=(b-sectionStart)/span;
  const hits=new Map();
  function put(lane,pos,velocity,pitch){
   const p=pitch??lanes.find(x=>x[0]===lane)[2];
   const key=(p===46?42:p)+'/'+pos;
   if(hits.has(key)&&(lane==='ghost'||lane==='ghostKick'))return;
   hits.set(key,{lane,p,pos,velocity})
  }
  const top=part==='intro'||part==='break'||part==='outro';
  const groove=top||rise||part==='bridge'?null:selected;
  const cycle=(b-sectionStart)%4;
  const answer=(cycle+v)%4;
  const triplets=groove&&o.groove==='triplet';
  const drumstep=groove&&o.groove==='drumstep'||style==='drumstep'&&!rise&&!top;
  const reply=groove?.topReply&&cycle%2;
  const kick=groove?groove.kick[answer]:kicks.split(' ')[(v+(b%2&&part!=='intro'?1:0))%4];
  if(!top||part==='intro'&&progress>=.5||part==='outro'&&progress<.5){
   for(const s of steps(kick))if((groove||!light||s%2===0)&&(!rise||s%4===0))put('kick',s,s===0?119:110);
   if(!top&&!rise){
    const autoBack=groove&&o.groove==='switch'&&cycle>=2?'8':back;
    const sn=part==='bridge'?'8':({half:'8',double:'26ae',normal:'4c'}[o.feel]||autoBack);
    for(const s of steps(sn)){
     put('snare',s,114);
     if(part==='chorus'||drumstep||(big&&['dance','house','pop','reg','trap'].includes(style)))put('clap',s,78)
    }
    if(o.ghostKick>0)for(const s of steps(['7','3d','6','bf'][answer]))put('ghostKick',s,12+.48*o.ghostKick);
    if(o.ghost>0)for(const [i,s] of steps(reply?groove.ghostReply:groove?.ghost??ghosts).entries()){
     if((i+v+b)%2===0||hot)put('ghost',s,Math.round(10+o.ghost*.47)+(i%3)*4)
    }
   }
  }
  if(triplets)for(let i=0;i<12;i++)put('hat',i*4/3,[89,49,66][(i+v)%3]);
  for(const s of steps(reply?groove.topReply:groove?.hat??hats)){
   if((light||top||part==='verse')&&s%2)continue;
   if(part==='break'&&s%4!==2||part==='outro'&&(last&&s>=12||progress>=.5&&s%4))continue;
   if(!groove&&s%2&&(s+b+v)%3===0&&!hot)continue;
   if(top&&v&&s===[-1,2,6,10][v])continue;
   put('hat',s,groove?[88,49,74,55][(s+v+(groove.accent||0))%4]:s%4===0?87:s%2?48:74)
  }
  if(!light&&part!=='break'&&part!=='outro'){
   if(groove){
    if(big&&groove.open.length)put('open',groove.open[answer],81);
    if((drumstep||groove.roll)&&cycle%2)for(const s of [14,14.5,15,15.5])put('hat',s,86-(s-14)*18)
   }else if(style==='house'||style==='tech')for(const s of [2,6,10,14])put('open',s,78);
   else if(big||rise)put('open',[14,6,10,2][v],81);
   if(big&&(first||b%8===0))put('crash',0,94);
   if(part==='chorus'||big&&(hot||style==='rock'||part==='variation'))for(const s of [0,4,8,12])put('ride',s,69);
   if(!top)for(const s of steps(groove?.perc??['3b','59','17d','6f'][v]))put('perc',s,hot?72:56);
   if((style==='trap'||style==='drumstep'&&cycle%2)&&!top&&!rise)for(const s of [14,14.5,15,15.5])put('hat',s,82-(s-14)*17);
   if(hot&&!top&&!groove)for(const s of [1,5,9,13])if(!hits.has('42/'+s))put('hat',s,47)
  }
  if(rise){
   for(let s=0;s<16;s++){
    const t=part==='cut'?.85:progress+s/(16*span);
    const spacing=t<.35?4:t<.72||part==='pre'?2:1;
    if(s%spacing===0)put('snare',s,54+Math.min(t,1)*58+(s%2?-7:0))
   }
  }
  if(part==='second'){
   for(const s of [0,4,8,12])put('ride',s,s===0?93:69);
   for(const h of hits.values())if(h.lane==='snare')put('clap',h.pos,71);
   for(const s of cycle%2?[7,13,15]:[3,11])put('brush',s,51);
  }
  if(part==='cut'&&last)put('snare',11.5,115);
  if(lastFill||respond){
   const kind=o.ending==='auto'?['toms','snare','stop','rush'][(v+(lastFill?0:(b+1)/o.fill-1))%4]:o.ending;
   const start=lastFill?8:12;
   for(const [key,h] of hits)if(h.pos>=start)hits.delete(key);
   if(kind==='stop'){
    put('kick',start,117);put('crash',start,74)
   }else for(let s=start;s<16;s++){
    if(kind==='toms'&&s>=13)put('tom',s,96+(s-13)*7,[48,45,41][s-13]);
    else if(kind==='rush'&&s>=14){
     put('snare',s,86+(s-14)*11);put('snare',s+.5,70+(s-14)*16)
    }else put('snare',s,s===start?112:63+(s-start)*39/(16-start)+(s%2?0:12))
   }
  }
  if(o.breakType&&part!=='break'&&!rise){
   const rolls=breaks[o.breakType];
   if(rolls)for(const [lane,seq,vel] of rolls)for(const s of steps(seq[cycle%2]))put(lane,s,vel+(s%4?0:12));
  }
  if(o.audioBreak&&!top&&!rise)for(let i=0;i<16;i+=2)put('loop',i,o.audioBreak);
  if(o.slices?.[b]){
   const original=[...hits.values()];hits.clear();
   for(const [dst,src] of o.slices[b].entries())for(const hit of original){
    if(Math.floor(hit.pos/2)===src)put(hit.lane,dst*2+hit.pos%2,hit.velocity,hit.p)
   }
  }
  for(const edit of o.edits?.[b]||[]){
   const {lane,pos,velocity}=edit;
   const pad=lanes.find(x=>x[0]===lane)[2];
   for(const [key,n] of hits)if(Math.floor(n.pos)===pos&&
     (n.lane===lane||velocity&&(pad===n.p||[42,46].includes(pad)&&[42,46].includes(n.p))))hits.delete(key);
   if(velocity)put(lane,pos,velocity)
  }
  const barStart=notes.length;
  for(const {lane,p,pos,velocity} of hits.values()){
   if(muted.includes(lane)||part==='cut'&&last&&pos>=12&&!o.edits?.[b]?.some(e=>e.lane===lane&&e.pos===pos&&e.velocity))continue;
   // Stateless jitter keeps unrelated lanes identical when a pad is muted.
   const r=(Math.imul(2654435761,(p*37+b*137+pos*2+v*97))>>>0)/4294967296-.5;
   const anchor=lane==='kick'||lane==='snare'&&!rise;
   const delay=triplets&&lane==='hat'?0:(Math.floor(pos)%2?o.swing*.003:0)+(anchor||pos===0?0:r*o.human*.0016);
   const offset=Math.max(-20,Math.min(20,o.offsets?.[lane]||0))/100;
   const groovePoint=o.grooveMap?.[Math.round(pos)%16],amount=(o.grooveAmount??100)/100;
   const shift=lane==='loop'?0:groovePoint&&Number.isInteger(pos)?(delay*(1-amount)+groovePoint.shift*amount):delay;
   const s=b*16+Math.max(0,Math.min(15.96,pos+shift+offset));
   const max=lane==='ghost'||lane==='ghostKick'?65:127;
   const accent=o.accent==='offbeat'?pos%4===2:o.accent==='downbeat'?pos%4===0:o.accent==='clave'?[0,3,6,8,11,14].includes(pos):false;
   const vel=Math.max(1,Math.min(max,Math.round(velocity*(.72+energy*.0036)*(1+((groovePoint?.weight??1)-1)*amount)+(accent?11:0)+r*o.human*.15)));
   if(lane==='snare'&&pos>=2&&velocity>=110&&!rise&&!muted.includes('ghost')&&o.ornament){
    const count={flam:1,drag:2,ruff:3}[o.ornament]||0;
    for(let j=count;j>=1;j--){
     const pre=s-j*.19;
     let occupied=false;
     for(let k=barStart;k<notes.length;k++)if(notes[k].p===p&&Math.abs(notes[k].s-pre)<.12){occupied=true;break}
     if(!occupied)notes.push({s:pre,p,d:.13,v:Math.round(vel*(.52-.08*j)),lane:'ghost',pos:pos-j*.19,bar:b})
    }
   }
   const edit=o.hits?.[hitKey(b,lane,pos)],repeat=edit?.repeat||1;
   const gate=repeat>1?Math.min(edit.span||1,16-pos,(b+1)*16-s)/repeat:0;
   for(let j=0;j<repeat;j++){
    const start=s+j*gate;
    const slice=o.slices?.[b]?.[pos>>1]??(pos>>1);
    const art=articulation(edit,part==='intro',lane,slice);
    notes.push({s:start,p,d:Math.min(gate?gate*.84:lane==='loop'?2:.45,(b+1)*16-start),v:Math.max(1,Math.round((edit?.vel||vel)*(edit?.stutter?1-j*.72/repeat:1))),lane,pos:Math.min(15.99,pos+j*gate),bar:b,...(art?{art}:{}),...(edit?{origin:pos}:{})})
   }
  }
 }
 notes.sort((a,b)=>a.s-b.s||a.p-b.p);
 // Grace hits yield to authored hits at extreme swing and lane offsets.
 const lastHit=new Map();
 for(let i=0;i<notes.length;i++){
  const n=notes[i],k=n.p===46?42:n.p,prev=lastHit.get(k);
  if(prev&&n.s-prev.s<.01){
   if(prev.v<n.v)Object.assign(prev,n);
   notes.splice(i--,1)
  }else lastHit.set(k,n)
 }
 notes.sort((a,b)=>a.s-b.s||a.p-b.p);
 const next=new Map();
 for(let i=notes.length-1;i>=0;i--){
  const n=notes[i],k=n.p===46?42:n.p;
  if(next.has(k))n.d=Math.min(n.d,next.get(k)-n.s);
  next.set(k,n.s)
 }
 return {notes,parts,bpm,bars,title:styles[style][0]+(selected?' · '+selected.label:'')+' · '+sections[o.section][0]+' '+ 'ABCD'[variant]}
}
// Original two-bar MIDI layers. Rim and ghost pads can also host a user's acoustic hits.
const breaks={
 pocket:[['skin',['03a','06b'],77],['brush',['279df','359ef'],46],['perc',['26ae','26ad'],59]],
 fracture:[['skin',['26b','149e'],84],['brush',['357ef','268bf'],48],['tom',['d','af'],71]],
 skip:[['skin',['06d','38a'],76],['brush',['359b','26cf'],42],['perc',['7e','5b'],55]],
 shuffle:[['skin',['29','6c'],72],['brush',['36bd','379d'],49],['perc',['17af','25af'],66]]
};
function hitKey(b,lane,pos){return b+'/'+lane+'/'+pos.toFixed(4)}
function extractGroove(notes){
 const bins=Array.from({length:16},()=>[]);
 for(const n of notes){
  if(n.muted||!Number.isFinite(n.s)||!n.v)continue;
  const pos=Math.round(n.s),shift=n.s-pos;
  if(pos>=0&&Math.abs(shift)<=.4)bins[pos%16].push({shift,v:n.v})
 }
 const used=bins.flat();if(!used.length)return null;
 const mean=used.reduce((s,n)=>s+n.v,0)/used.length;
 return bins.map(a=>a.length?{shift:a.reduce((s,n)=>s+n.shift,0)/a.length,weight:Math.max(.65,Math.min(1.28,a.reduce((s,n)=>s+n.v,0)/(a.length*mean)))}:null)
}
function articulation(edit,filtered,lane,slice){
 const bits=(edit?.reverse?1:0)|(filtered?2:0)|(lane==='skin'?4:lane==='brush'?8:lane==='loop'?(slice+1)*16:0);
 return bits||edit?.pitch?'dr:'+ (edit?.pitch||0)+':'+bits:''
}
function demo(e,take){
 return generate({style:e.style,bars:1,variant:take,energy:65+e.index,section:take?'variation':'drop'}).notes.map(({p,s,d,v})=>({p,s,d,v}))
}
const css=`
#nb.patterns[open]{height:min(865px,96dvh);grid-template-rows:auto minmax(0,1fr)}
#nb.patterns>:not(:first-child):not(#dp){display:none}
#nb.patterns #nbStar,#nb:not(.patterns) #dp{display:none}
#nb #dp{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;border-top:1px solid var(--line)}
#nb .dp-body{padding:14px 17px;overflow:auto;overscroll-behavior:contain}
#dp .dp-row{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
#dp .dp-selects,#dp .dp-knobs{display:grid;grid-template-columns:1.25fr 1fr .8fr 1.3fr;gap:10px}
#dp label{font-size:12px;color:var(--dim);display:block}
#dp select{display:block;width:100%;margin-top:4px;color:var(--ink)}
#dp .dp-knobs{grid-template-columns:repeat(4,1fr);background:var(--tile);border:1px solid var(--line);padding:10px 13px;border-radius:8px;margin-top:10px}
#dp output{float:right;color:var(--ink);font-variant-numeric:tabular-nums}
#dp input[type=range]{display:block;width:100%;min-height:18px;padding:0;margin:4px 0 0;accent-color:var(--a)}
#dp .dp-takes{margin:12px 0}
#dp #dpFeelBox{margin:10px 0 4px}
#dp #dpFeelBox summary{color:var(--a);cursor:pointer}
#dp #dpFeelBox .dp-row{margin-top:6px}
#dp #dpFeelBox select{width:auto}
#dp #dpFeelBox label{flex:1 1 130px}
#dp #dpGrooves{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:10px}
#dp #dpGrooves button{padding:4px 6px;font-size:12px}
#dp #dpGrooves [aria-pressed=true]{border-color:var(--a);font-weight:700}
#dp .dp-takes button{min-width:34px;font-weight:650}
#dp .dp-takes select{width:auto;margin:0}
#dp .dp-board{padding:7px;background:var(--vd-bg);border:1px solid var(--line);border-radius:10px}
#dp .dp-line{display:grid;grid-template-columns:104px repeat(16,1fr);align-items:stretch;gap:3px;margin:3px 0}
#dp .dp-line i{position:relative;border-radius:3px;background:color-mix(in srgb,var(--ink) 6%,var(--bg));cursor:pointer}
#dp .dp-line i:hover,#dp .dp-line i:focus-visible{outline:1px solid var(--tone)}
#dp .dp-line i:nth-child(8n+2),#dp .dp-line i:nth-child(8n+3),#dp .dp-line i:nth-child(8n+4),#dp .dp-line i:nth-child(8n+5){background:color-mix(in srgb,var(--ink) 11%,var(--bg))}
#dp .dp-line i:nth-child(4n+2){border-left:1px solid var(--line)}
#dp .dp-line b{border-radius:2px;position:absolute;bottom:2px;left:5%;background:var(--tone)}
#dp .dp-line button{min-height:20px;text-align:left;border:none;padding:1px 5px;border-left:3px solid var(--tone);font-size:12px;white-space:nowrap;border-radius:3px}
#dp .dp-line button[aria-pressed=true]{text-decoration:line-through;color:var(--dim);border-left-color:var(--dim)}
#dp .dp-line span{font:11px/16px ui-monospace,monospace;text-align:center;color:var(--dim)}
#dp .dp-line span:nth-child(4n+2){color:var(--a);font-weight:bold}
#dp .dp-line .lit{outline:1px solid var(--a);outline-offset:-1px;background:var(--soft)}
#dp .dp-bottom{border-top:1px solid var(--line);padding:10px 16px;background:var(--tile)}
#dp #dpStatus{font-size:12px;flex:1 1 180px;overflow-wrap:anywhere}
#dp #dpDrag{cursor:grab;touch-action:none}
#dp #dpBarsNav{display:flex;flex-wrap:wrap;gap:4px}
#dp #dpBarsNav button{min-height:26px;flex:1;padding:2px 6px;min-width:30px;font-size:12px;max-width:96px}
#dp #dpGuide{margin:6px 0;font-size:12px;color:var(--dim)}
#dp #dpPart{font-weight:bold;color:var(--a)}
#dp .dp-rail{display:flex;align-items:center;gap:10px;margin:9px 0}
#dp #dpHint{display:none}
#nb.dp-drag{opacity:1;background:transparent;border:none;box-shadow:none;cursor:grabbing}
#nb.dp-drag::backdrop{background:transparent}
#nb.dp-drag :not(#dpHint){visibility:hidden}
#nb.dp-drag #dpHint{display:block;visibility:visible;position:fixed;max-width:260px;padding:8px 12px;background:var(--bg);color:var(--a);border:1px solid var(--a);border-radius:7px;pointer-events:none}
@media(max-width:690px){
 #dp #dpGrooves{grid-template-columns:1fr 1fr}
 #nb.patterns[open]{height:100dvh}
 #dp .dp-selects,#dp .dp-knobs{grid-template-columns:1fr 1fr}
 #nb .dp-body,#dp .dp-bottom{padding:8px}
 #dp .dp-line{grid-template-columns:82px repeat(16,1fr);gap:2px}
 #dp .dp-line button{font-size:10px;min-height:24px}
 #dp #dpStatus{flex-basis:100%}
 #dp .dp-takes{gap:4px}
 #nb #nbHeading{font-size:12px}
 #dp .dp-board{padding:4px}
}
`;
const fields={style:'Estilo',section:'Sección',bars:'Compases',kit:'Sonido de los pads'};
const sliders={energy:'Energía',ghost:'Ghost Snare',swing:'Swing',human:'Humanizar'};
const markup=`
<div class="dp-body">
 <div class="dp-selects">${Object.entries(fields).map(([k,v])=>'<label>'+(k==='style'?'Estilo · BPM sugeridos':v)+'<select id="dp'+k+'"></select></label>').join('')}</div>
 <div class="dp-row" id="dpStudio" style="margin-top:10px">
 <button data-studio="chop">Breakbeat</button><button data-studio="plan">Arrangement</button><button data-studio="bass">Kick + Bass</button><button data-studio="bus">Drum Bus</button><button data-studio="print">Exportar</button>
 </div><div id="dpLab" hidden></div>
 <div id="dpGrooves" role="group" aria-label="Groove"></div>
 <div class="dp-row dp-takes">
  <span>Variación</span>${[...'ABCD'].map((l,i)=>'<button data-take="'+i+'">'+l+'</button>').join('')}
  <select id="dpfeel" aria-label="Pulso de la caja"><option value="auto">Snare · original</option><option value="normal">Snare · 2 y 4</option><option value="half">Half-time · 3</option><option value="double">Double-time</option></select>
  <select id="dpfill" aria-label="Frecuencia de fills"><option value="0">Sin fills</option><option value="4">Fill cada 4</option><option value="8">Fill cada 8</option><option value="16">Fill cada 16</option></select>
  <select id="dpending" aria-label="Tipo de cierre"><option value="auto">Cierre variable</option><option value="toms">Toms</option><option value="snare">Snare Roll</option><option value="rush">Roll 1/32</option><option value="stop">Corte</option></select>
  <span class="grow"></span><button id="dpReset">Restablecer</button>
 </div>
 <div class="dp-board">
  <div class="dp-line"><span>1/16 · 4/4</span>${Array.from({length:16},(_,i)=>'<span>'+([1+(i>>2),'e','&amp;','a'][i%4])+'</span>').join('')}</div>
  <div id="dpGrid" role="group" aria-label="Editar golpes por semicorchea"></div>
 </div>
 <div class="dp-rail"><span id="dpPart"></span><div class="grow" id="dpBarsNav"></div><small id="dpCount"></small></div>
 <div class="dp-knobs">${Object.entries(sliders).map(([k,v])=>'<label>'+v+'<output id="dpVal'+k+'"></output><input type="range" id="dp'+k+'" min="0" max="100"></label>').join('')}</div>
 <details id="dpFeelBox"><summary>Groove · Ghost Kick, acentos, Flam y microtiming</summary>
 <div class="dp-row">
 <label>Ghost Kick <output id="dpGhostKVal"></output><input type="range" min="0" max="100" id="dpghostKick"></label>
 <select id="dpornament" aria-label="Adorno de Snare"><option value="none">Sin adorno</option><option value="flam">Flam · 1</option><option value="drag">Drag · 2</option><option value="ruff">Ruff · 3</option></select>
 <select id="dpaccent" aria-label="Acentos"><option value="none">Acentos del patrón</option><option value="downbeat">En el pulso</option><option value="offbeat">Contratiempo</option><option value="clave">3 + 3 + 2</option></select>
 </div><div class="dp-row"><select id="dpLane" aria-label="Fila para microtiming"></select>
 <label>Microtiming · % de paso <output id="dpOffsetVal"></output><input id="dpOffset" type="range" min="-20" max="20"></label>
 <button id="dpStraight">Centrar fila</button></div>
 <small>Los adornos preceden a la caja principal. El desplazamiento se ajusta por fila y respeta los límites del compás.</small></details>
 <p id="dpGuide"></p>
 <small>Pulsa una celda para editar o el nombre para silenciar la fila. La altura indica la velocidad. Cambiar estilo, sección, groove o variación reinicia tus ediciones. Las muestras y capas se conservan.</small>
</div>
<div class="dp-row dp-bottom">
 <button class="main" id="dpPlay">▶ Escuchar</button>
 <button id="dpLoop" aria-label="Repetir patrón" aria-pressed="false">↻ Loop</button>
 <button id="dpTempo" aria-pressed="false" title="Alternar entre el tempo del proyecto y el sugerido. Solo para escucha.">BPM proyecto</button>
 <span role="status" id="dpStatus"></span>
 <button id="dpDrag" title="Arrastra a la pista del Drum Rack o a su Piano Roll">⠿ Arrastrar</button>
 <button id="dpAdd" class="main">+ Insertar MIDI</button>
</div><span id="dpHint"></span>`;
function mount(d,io,entries){
 const root=document.createElement('div');root.id='dp';root.innerHTML=markup;d.append(root);
 const $=id=>root.querySelector('#dp'+id),all=selector=>root.querySelectorAll(selector);
 const status=msg=>$('Status').textContent=msg;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 for(const key of styleOrder)$('style').add(new Option(styles[key][0]+' · '+styles[key][1],key));
 for(const [key,[name]] of Object.entries(sections))$('section').add(new Option(name,key));
 for(const n of [1,2,4,8,16,32])$('bars').add(new Option(n,n));
 for(const [id,name] of lanes)$('Lane').add(new Option(name,id));
 $('kit').add(new Option('Kit de la pista',''));
 for(const e of [...entries].sort((a,b)=>Number(!!b.design)-Number(!!a.design)))$('kit').add(new Option(e.title,e.id));
 let snap,config,pattern,bar=0,active=null,frame=0,loop=false,suggested=false,pending=false,drag=null,queue=Promise.resolve();
 let studio,loading;
 for(const btn of all('[data-studio]'))btn.onclick=async()=>{
  const session=snap;
  try{
   if(!window.VigilioDrumWorkshop)await (loading??=new Promise((ok,fail)=>{
    const script=document.createElement('script');script.src='./vigilio-drum-workshop.js';
    script.onload=ok;script.onerror=()=>fail(Error('No se pudo cargar el editor. Vuelve a intentar.'));document.head.append(script)
   }));
   if(!snap||session!==snap)return;
   studio??=window.VigilioDrumWorkshop($('Lab'),{io,status,stop,update,play,get data(){return {snap,config,pattern,bar}}});
   stop();studio.show(btn.dataset.studio)
  }catch(err){loading=null;status(err.message)}
 };
 function clearEdits(){config.edits={};config.hits={};config.slices={}}
 const rows=lanes.map(([key,label,,color])=>{
  const row=document.createElement('div');row.className='dp-line';row.style.setProperty('--tone',color);
  row.innerHTML='<button data-lane="'+key+'" title="Silenciar o recuperar '+label+'">'+label+'</button>'+'<i></i>'.repeat(16);
  row.firstChild.onclick=()=>{
   config.muted=config.muted.includes(key)?config.muted.filter(k=>k!==key):[...config.muted,key];
   update()
  };
  for(let pos=0;pos<16;pos++){
   const cell=row.children[pos+1];
   cell.tabIndex=pos===0?0:-1;
   cell.setAttribute('role','button');
   cell.setAttribute('aria-label',label+' · paso '+(pos+1));
   cell.onclick=()=>{
    if(pending||key==='loop'&&!config.audioBreak)return;
    if(studio?.pick(key,pos))return;
    const edits=config.edits??={};
    const changes=edits[bar]??=[];
    const velocity=cell.childElementCount?0:({kick:118,snare:114,ghost:37,ghostKick:36,brush:45,hat:76}[key]||89);
    config.muted=config.muted.filter(k=>k!==key);
    edits[bar]=changes.filter(c=>c.lane!==key||c.pos!==pos);
    edits[bar].push({lane:key,pos,velocity});
    update()
   }
  }
  $('Grid').append(row);return row
 });
 const laneIndex=new Map(lanes.map(([key],i)=>[key,i]));
 let cursor=-1;
 function highlight(i){
  if(i===cursor)return;
  for(const row of rows){
   if(cursor>=0)row.children[cursor+1].classList.remove('lit');
   if(i>=0)row.children[i+1].classList.add('lit')
  }
  cursor=i
 }
 function draw(b){
  bar=b;
  for(const [i,row] of rows.entries()){
   if(lanes[i][0]==='loop')row.style.display=config.audioBreak?'':'none';
   row.firstChild.setAttribute('aria-pressed',config.muted.includes(lanes[i][0]));
   for(let j=1;j<=16;j++){row.children[j].replaceChildren();row.children[j].setAttribute('aria-pressed','false')}
  }
  for(const n of pattern.notes){
   if(n.bar!==b)continue;
   const cell=rows[laneIndex.get(n.lane)].children[Math.floor(n.pos)+1],hit=document.createElement('b');
   hit.style.height=Math.max(12,n.v*.68)+'%';hit.style.opacity=.4+n.v*.0047;
   hit.style.width=n.pos%1||cell.childElementCount?'40%':'90%';
   if(cell.childElementCount)cell.firstChild.style.width='40%';
   if(n.pos%1){hit.style.left=Math.min(91,100*(n.pos%1))+'%';hit.style.width=Math.max(5,Math.min(40,96-100*(n.pos%1)))+'%'}
   hit.title=lanes[laneIndex.get(n.lane)][1]+' · Velocity '+n.v+' · '+(n.s-b*16+1).toFixed(2);
   cell.append(hit);cell.setAttribute('aria-pressed','true')
  }
  $('Part').textContent=sections[pattern.parts[b]][0];
  if(!active)studio?.sync();
  for(const [i,btn] of [...$('BarsNav').children].entries())btn.setAttribute('aria-pressed',i===b)
 }
 function ready(){
  $('Tempo').textContent=suggested?'Demo · '+pattern.bpm+' BPM':'BPM proyecto';
  $('Tempo').setAttribute('aria-pressed',suggested);
  try{
   const time=io.patternTarget(snap,pattern.bars);
   status('Insertar a '+time.bpm+' BPM · C. '+(time.start+1)+' · '+(config.kit?'Cambia el kit de esta página':'Conserva tu kit'))
  }catch(err){status(err.message)}
 }
 function stop(){
  const old=active;active=null;cancelAnimationFrame(frame);highlight(-1);
  if(old?.src){
   const t=old.src.context.currentTime;
   old.amp.gain.cancelScheduledValues(t);old.amp.gain.setTargetAtTime(0,t,.004);old.src.stop(t+.025)
  }
  $('Play').textContent='▶ Escuchar'
 }
 function update(){
  stop();
  const route=config.section==='route';
  const supportsGroove=['drop','second','variation','verse','chorus','fill','route'].includes(config.section);
  const selected=supportsGroove&&grooves[config.style]?.[config.groove];
  for(const k of ['ghostKick','ornament','accent'])$(k).value=config[k];
  $('GhostKVal').value=config.ghostKick+'%';
  $('Offset').value=config.offsets?.[$('Lane').value]||0;
  $('OffsetVal').value=$('Offset').value+'%';
  const minBars=route?8:selected&&config.groove==='switch'?4:1;
  config.bars=Math.max(minBars,config.bars);
  for(const opt of $('bars').options)opt.disabled=+opt.value<minBars;
  const choices=$('Grooves');
  choices.hidden=!supportsGroove||!grooves[config.style];
  if(choices.dataset.style!==config.style){
   choices.dataset.style=config.style;choices.replaceChildren();
   const entries=Object.entries({base:{label:'Groove original'},...grooves[config.style]});
   for(const [id,info] of entries){
    const btn=document.createElement('button');
    btn.textContent=info.label;btn.title=info.tip||styles[config.style][6];btn.dataset.groove=id;
    btn.onclick=()=>{
     if(config.groove===id)return;
     config.groove=id;config.feel='auto';clearEdits();bar=0;update()
    };
    choices.append(btn)
   }
  }
  for(const btn of choices.children)btn.setAttribute('aria-pressed',btn.dataset.groove===config.groove);
  for(const key of [...Object.keys(fields),...Object.keys(sliders),'feel','fill','ending'])$(key).value=config[key];
  const autoFill=['drop','second','variation','chorus','verse','route'].includes(config.section);
  $('fill').disabled=!autoFill;
  $('ending').disabled=config.section!=='fill'&&(!autoFill||!config.fill||config.fill>config.bars);
  $('feel').disabled=!supportsGroove||config.groove==='switch';
  for(const k in sliders)$('Val'+k).textContent=config[k]+'%';
  for(const btn of all('[data-take]'))btn.setAttribute('aria-pressed',+btn.dataset.take===config.variant);
  pattern=generate(config);
  $('Count').textContent=pattern.notes.length+' golpes';
  const feelTip={half:'Snare en 3 sin cambiar los BPM.',normal:'Snare en 2 y 4.',double:'Cuatro cajas a contratiempo por compás.'};
  $('Guide').textContent=sections[config.section][1]+(supportsGroove?' '+(feelTip[config.feel]||selected?.tip||styles[config.style][6]):'');
  if(autoFill&&config.fill>config.bars)$('Guide').textContent+=' El fill necesita al menos '+config.fill+' compases.';
  $('BarsNav').replaceChildren();
  for(const [i,part] of pattern.parts.entries()){
   const btn=document.createElement('button');btn.textContent=i+1;btn.title=sections[part][0];
   btn.onclick=()=>{stop();draw(i);ready()};$('BarsNav').append(btn)
  }
  $('Add').textContent=config.kit?'+ Kit y MIDI':'+ Insertar MIDI';
  $('Add').disabled=$('Play').disabled=$('Drag').disabled=pending||!pattern.notes.length;
  draw(Math.min(bar,pattern.bars-1));ready()
 }
 const entry=()=>entries.find(e=>e.id===config.kit)||entries[0];
 function play(mode='preview'){
  if(typeof mode!=='string')mode='preview';
  if(active){stop();ready();return}
  try{
   const bpm=pattern.bpm;
   const song=suggested&&!mode.startsWith('bass')?{bpm,duration:pattern.bars*240/bpm,at:s=>s*15/bpm}:io.patternTarget(snap,pattern.bars);
   const compare=['dry','wet','bassA','bassB'].includes(mode);
   const first=compare?2*Math.floor(bar/2):0,bars=compare?Math.min(2,pattern.bars-first):pattern.bars;
   const begin=song.at(first*16),at=s=>song.at(first*16+s)-begin;
   const timeline=compare?{start:song.start==null?undefined:song.start+first,bpm:Math.round(15/at(1)),at,duration:at(bars*16)}:song;
   const audition=compare?{...pattern,bars,notes:pattern.notes.filter(n=>n.bar>=first&&n.bar<first+bars).map(n=>({...n,s:n.s-16*first,bar:n.bar-first}))}:pattern;
   if(!audition.notes.length)throw Error('No hay golpes en este tramo.');
   if(mode==='midi'){status(io.savePattern(pattern,snap,timeline));return}
   const {ctx,target}=io.output(),resume=ctx.resume();
   const ticket=active={},e=entry(),rack=structuredClone(snap.current),useKit=config.kit;
   const {notes}=audition;
   $('Play').textContent='■ Parar';status('Preparando '+bars+' compases…');
   queue=queue.then(async()=>{
    await resume;
   if(active!==ticket)return;
    const buf=studio?await studio.render(mode,e,timeline,()=>active===ticket,audition,first):await io.render(e,{notes,timeline,rack},useKit?null:rack);
    if(active!==ticket)return;
    if(mode==='wav'){stop();status(io.savePattern(pattern,snap,timeline,buf));return}
    let peak=0;
    for(let c=0;c<buf.numberOfChannels;c++)for(const x of buf.getChannelData(c))peak=Math.max(peak,Math.abs(x));
    if(!(peak>.00001&&Number.isFinite(peak)))throw Error('Sin señal. Comprueba Mute y Solo en los pads.');
    const src=ctx.createBufferSource(),amp=ctx.createGain();
    Object.assign(ticket,{src,amp});src.buffer=buf;
    src.loop=loop;src.loopEnd=timeline.duration;
    src.connect(amp).connect(target);amp.gain.value=Math.min(1,.65/peak);
    src.onended=()=>{src.disconnect();amp.disconnect();if(active===ticket){stop();ready()}};
    const start=ctx.currentTime+.025;src.start(start);
    const times=Array.from({length:bars*16},(_,i)=>timeline.at(i));
    let index=0;draw(first);status(timeline.bpm+' BPM · '+pattern.title+(compare?' · C. '+(first+1)+'–'+(first+bars):''));
    function tick(){
     if(active!==ticket)return;
     const elapsed=Math.max(0,ctx.currentTime-start),t=loop?elapsed%timeline.duration:elapsed;
     if(t<times[index])index=0;
     while(index+1<times.length&&times[index+1]<=t)index++;
     if(first+(index>>4)!==bar)draw(first+(index>>4));
     highlight(t>=timeline.duration?-1:index%16);
     frame=requestAnimationFrame(tick)
    }
    tick()
   }).catch(err=>{if(ticket===active){stop();status(err.message)}})
  }catch(err){stop();status(err.message)}
 }
 async function insert(point){
  if(pending)return;
  stop();pending=true;
  const old=snap;
  try{
   root.inert=true;
   await io.load(snap,entry(),{pattern,point,kit:!!config.kit,finish:studio?.finish()});
   if(old===snap)d.close()
  }catch(err){status(err.message)}
  finally{pending=false;root.inert=false}
 }
 function cancel(){
  drag=null;d.classList.remove('dp-drag')
 }
 const handle=$('Drag');
 handle.onpointerdown=ev=>{
  if(ev.button!==0||drag)return;
  ev.preventDefault();stop();handle.setPointerCapture(ev.pointerId);
  drag={x:ev.clientX,y:ev.clientY,id:ev.pointerId}
 };
 handle.onpointermove=ev=>{
  if(drag?.id!==ev.pointerId)return;
  const point={x:ev.clientX,y:ev.clientY};
  if(!drag.moved&&Math.hypot(point.x-drag.x,point.y-drag.y)<5)return;
  drag.moved=true;d.classList.add('dp-drag');
  const hint=$('Hint');
  hint.style.left=Math.max(0,Math.min(innerWidth-265,point.x+10))+'px';
  hint.style.top=Math.max(0,point.y-62)+'px';
  try{const dest=io.patternTarget(snap,pattern.bars,point);hint.textContent=(dest.clip?'Piano Roll':'Arrangement')+' · Compás '+(dest.start+1)}
  catch(err){hint.textContent=err.message}
 };
 handle.onpointerup=ev=>{
  if(drag?.id!==ev.pointerId)return;
  const moved=drag.moved;cancel();
  if(moved)insert({x:ev.clientX,y:ev.clientY});
  else status('Mantén pulsado y arrastra al Drum Rack o a su Piano Roll.')
 };
 handle.onlostpointercapture=cancel;
 handle.onpointercancel=cancel;
 d.addEventListener('cancel',ev=>{if(drag||pending){ev.preventDefault();cancel()}});
 $('Add').onclick=()=>insert(null);$('Play').onclick=play;
 $('Tempo').onclick=()=>{const restart=!!active;stop();suggested=!suggested;ready();if(restart)play()};
 $('Loop').onclick=()=>{loop=!loop;$('Loop').setAttribute('aria-pressed',loop);if(active?.src)active.src.loop=loop};
 for(const btn of all('[data-take]'))btn.onclick=()=>{
  if(config.variant!==+btn.dataset.take){config.variant=+btn.dataset.take;clearEdits();update()}
 };
 $('Lane').onchange=()=>{const n=config.offsets?.[$('Lane').value]||0;$('Offset').value=n;$('OffsetVal').value=n+'%'};
 $('Offset').oninput=()=>{(config.offsets??={})[$('Lane').value]=+$('Offset').value;update()};
 $('Straight').onclick=()=>{$('Offset').value=0;$('Offset').oninput()};
 for(const k of [...Object.keys(fields),...Object.keys(sliders),'feel','fill','ending','accent','ornament','ghostKick']){
  $(k).oninput=()=>{
   if(k==='style'||k==='section'){clearEdits();bar=0;config.plan={}}
   if(k==='style'){config.groove='base';config.feel='auto'}
   config[k]=typeof config[k]==='number'?+$(k).value:$(k).value;update()
  }
 }
 $('Reset').onclick=()=>{bar=0;suggested=false;config={...defaults,kit:''};studio?.reset();update()};
 function keydown(ev){
  const cell=ev.target;
  if(!cell.matches('#dpGrid i'))return;
  if(ev.key===' '||ev.key==='Enter'){ev.preventDefault();if(!ev.repeat)cell.click();return}
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:16,ArrowUp:-16}[ev.key];
  if(delta){
   ev.preventDefault();const cells=[...all('#dpGrid i')],next=cells[cells.indexOf(cell)+delta];
   if(next){cell.tabIndex=-1;next.tabIndex=0;next.focus()}
  }
 }
 return {stop,keydown,close(){cancel();stop();studio?.release();snap=null},open(session,e,useKit){
  if(snap!==session){
   snap=session;bar=0;suggested=false;config={...defaults,kit:'',style:styles[e?.style]?e.style:'dnb'};studio?.reset();
  }
  if(useKit)config.kit=e.id;
  for(const [i,opt] of [...$('kit').options].entries())if(i)opt.textContent=(opt.value===e?.id?'★ ':'')+entries.find(item=>item.id===opt.value).title;
  update()
 }}
}
return {generate,kits,demo,styles,grooves,sections,defaults,lanes,mount,dnbStyles,styleOrder,breaks,extractGroove,hitKey};
})();
