/* Vigilio · Bancos nativos v325. No PCM or project data in catalogue entries. */
window.VigilioNativeBank=(()=>{
'use strict';
const norm=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const names={dyneq:'Dynamic EQ Pro',transient:'V-Transient · Pro',multidyn:'V-Multiband Dynamics',gluebus:'V-Glue Bus',vguitarpro:'V-Guitar Pro',vpiano:'V-Piano',vorchestra:'V-Orchestral Strings',vwoodwinds:'V-Woodwinds',vbrass:'V-Brass',bassharm:'V-Bass Harmonics',rider:'V-Rider',vguitar:'V-Chicha Guitar',vwinds:'V-Andes Winds',vstrings:'V-Andes Strings',vkeys:'V-Cumbia Keys',vbass:'V-Latin Bass',vperc:'V-Percussion',vsampler:'V-Sampler',drum:'Drum Rack',amp:'V-Amp',eq8:'EQ Eight',comp:'V-Compressor',gate:'Gate',deesser:'V-De-Esser',sat:'Saturator',trans:'V-Transient · Classic',mb:'V-Multiband Drive',trackfx:'Delay y reverb',util:'Utility',shaper:'Shaper',colour:'Colour Resonator'};
const styles={
 score:['Cinemático',78],pulse:['Pulso orquestal',118],jazz:['Jazz',112],chamber:['Música de cámara',82],
 ch:['Chicha peruana',100],sel:['Cumbia amazónica',108],nor:['Cumbia norteña',98],hu:['Huayno',98],aya:['Huayno ayacuchano',92],cus:['Carnaval cusqueño',112],pun:['Sikuri · Puno',104],yar:['Yaraví',72],and:['Fusión andina',96],car:['Carnaval andino',115],rom:['Cumbia romántica',94],bac:['Bachata',128],bol:['Bolero',84],fun:['Funk latino',106],vil:['Cumbia villera',92],sal:['Salsa',103],mer:['Merengue',132],reg:['Reggaetón',94],pop:['Pop latino',105],cumb:['Cumbia peruana',102],
 dnb:['DnB',174],dance:['Dancefloor DnB',174],neuro:['Neurofunk',174],liquid:['Liquid DnB',172],half:['DnB · Half-time',174],jump:['Jump Up',175],jungle:['Jungle',166],dub:['Dubstep',140],rid:['Riddim',145],col:['Colour Bass',150],house:['House',128],tech:['Techno',134]};
const brassNames=Object.fromEntries(Object.entries(window.VigilioBrass?.models||{}).map(([id,m])=>[id,m.name]));
const stringIds=Object.keys(window.VigilioOrchestralStrings?.models||{});
const woodIds=Object.keys(window.VigilioWoodwinds?.models||{});
const models={...brassNames,...Object.fromEntries(stringIds.map(id=>[id,window.VigilioOrchestralStrings.get(id).name])),...Object.fromEntries(woodIds.map(id=>[id,window.VigilioWoodwinds.get(id).name])),quena:'Quena',quenacho:'Quenacho',zampona:'Zampoña',toyo:'Toyo',antara:'Antara',chicha:'Chicha',clean:'Limpia',spanish:'Española',psychedelic:'Psicodélica',muted:'Apagada',charango:'Charango',arpa:'Arpa',organ:'Órgano',m1piano:'Piano',accordion:'Acordeón',brass:'Metales',lead:'Lead',strings:'Cuerdas',pick:'Púa',finger:'Dedos',synth:'Sintético',quena_multi:'Quena',charango_multi:'Charango',strat_multi:'Strat',cumbia_perc_multi:'Güiro y timbal'};
// Each row defines a repertoire, available models and performance profiles.
const repertoire={
 ...(stringIds.length?{vorchestra:['chamber','score','pulse'].map(style=>[style,stringIds.length,...stringIds].join(' '))}:{}),
 ...(woodIds.length?{vwoodwinds:['jazz','chamber','fun'].map(style=>[style,woodIds.length,...woodIds].join(' '))}:{}),
 ...(Object.keys(brassNames).length?{vbrass:['sal','bol','fun'].map(style=>[style,Object.keys(brassNames).length,...Object.keys(brassNames)].join(' '))}:{}),
 vguitar:['ch 12 chicha clean','sel 10 psychedelic chicha','nor 8 clean muted','hu 8 spanish clean','rom 6 clean spanish','bac 6 spanish muted','bol 4 spanish','fun 6 muted clean'],
 vwinds:['hu 12 quena quenacho zampona','aya 6 quena quenacho','cus 6 antara quena','pun 8 zampona toyo','car 6 zampona antara','yar 6 quenacho quena','and 6 quena antara toyo'],
 vstrings:['hu 10 charango arpa','aya 8 arpa charango','cus 6 charango arpa','car 6 charango arpa','cumb 4 charango arpa','and 6 arpa charango'],
 vkeys:['cumb 12 organ m1piano accordion brass','nor 8 brass m1piano organ strings','vil 10 lead accordion','sel 6 organ lead brass','ch 6 organ strings m1piano','hu 6 lead strings accordion','sal 3 m1piano brass','mer 3 brass m1piano','reg 3 lead m1piano','pop 3 strings m1piano'],
 vbass:['cumb 6 finger pick','ch 6 pick finger','hu 4 finger pick','sal 5 finger','mer 4 pick finger','bac 4 finger','reg 6 synth finger','fun 5 pick finger','pop 5 finger synth'],
 vperc:['cumb 8','ch 8','sel 7','hu 7','car 6','sal 7','mer 5','bac 6','reg 6'],
 vsampler:['hu 6 quena_multi','car 6 charango_multi','ch 6 strat_multi','cumb 6 cumbia_perc_multi'],
 drum:['dnb 5','dance 6','neuro 8','liquid 5','half 5','jump 4','jungle 4','dub 4','rid 4','col 4','reg 5','house 3','tech 3']};
const profiles={
 vguitar:['Punteo','Contratiempo','Trémolo','Arpegio','Respuesta','Repique'],
 vwinds:['Llamada','Respuesta','Aire suave','Trino'],
 vstrings:['Bordoneo','Repique','Arpegio','Acentos','Remate'],
 vkeys:['Contratiempo','Melodía','Acordes','Respuesta'],
 vbass:['Raíz y quinta','Anticipado','Caminante','Corto','Sincopado'],
 vsampler:['Abierto','Cálido','Íntimo','Presencia','Velado','Brillo'],
 drum:['Núcleo','Corto','Profundo','Metálico','Seco','Aire','Pesado','Roto']};
const grooveNames=['Base','Respuesta','Contratiempo','Repique','Rueda','Entrada','Cierre','Redoble'];
const rhythm={
 ch:'0368ac',sel:'023679ce',nor:'0269be',hu:'0234678ac',aya:'03478ac',cus:'024568ace',pun:'02468ace',yar:'058c',and:'0369ce',car:'0124678abcde',rom:'0368be',bac:'023568abce',bol:'036ad',fun:'13679be',vil:'0268ade',sal:'036aef',mer:'02468ace',reg:'0368be',pop:'0478ac',cumb:'0268abce'};
const lines=[[0,3,5,7,10,7,5,3],[7,10,12,10,7,5,3,0],[3,5,7,3,0,3,5,7],[12,10,7,5,7,5,3,0],[0,7,10,12,7,5,3,5],[5,3,0,3,7,10,5,3]];
const steps=str=>[...str].map(x=>parseInt(x,16));
function phrase(e,take=0){
 if(e.params?.designerKit)return window.VigilioDrumPatterns.generate({style:e.style,bars:1,variant:take+1,energy:87,ghost:56,human:19}).notes.map(({p,s,d,v})=>({p,s,d,v}));
 if(e.design&&e.family==='drum')return window.VigilioDrumPatterns.demo(e,take);
 const {family:f,style:g,model:m,index:i,part:k}=e,notes=[];
 function add(s,p,d,v,art){
  const hit=notes.find(n=>n.s===s&&n.p===p);
  if(hit){hit.v=Math.max(hit.v,v);return}
  notes.push({s,p,d:Math.min(16-s,d),v,...(art?{art}:{})})}
 function hits(pattern,p,v,d=.55){steps(pattern).forEach((s,j)=>add(s,p,d,v-(j%2)*12+(s%3)))}
 if(f==='vguitarpro')return window.VigilioGuitar.phrase(g,i);
 if(f==='vpiano')return window.VigilioPiano.phrase(g,i);
 if(f==='vorchestra')return window.VigilioOrchestralStrings.phrase(m,g);
 if(f==='vwoodwinds')return window.VigilioWoodwinds.phrase(m,g);
 if(f==='vbrass'){
  const root=window.VigilioBrass.get(m).root;
  const phrase=g==='sal'?[[0,0,1.7,109],[3,4,1,94],[6,7,1.8,115],[9,9,1.6,97],[12,7,3.6,115,'fall']]:
   g==='bol'?[[0,7,4,86,'scoop'],[4,5,2,93],[6,4,4,85],[10,2,2,76],[12,0,3.9,94]]:
   [[0,0,1,109],[2,3,1,87],[4,5,2,110,'growl'],[7,7,1,94],[10,10,1.5,108],[12,7,3.5,111,'doit']];
  for(const [s,step,d,v,art] of phrase)add(s,root+step,d,v,art);
  return notes;
 }
 if(f==='drum'){
  const [kick,snare]={
   dnb:['0a','4c'],dance:['0a','4c'],neuro:['09','4c'],liquid:['0a','4c'],jump:['0a','4c'],jungle:['069','4c'],half:['0b','8'],dub:['0a','8'],rid:['04c','8'],col:['06','8'],reg:['048c','36be'],house:['048c','4c'],tech:['048c','4c']
  }[g];
  const j=2*i+take;
  hits(kick,36,118,1.1);hits(snare,38,115);
  hits(['268e','0268ace','1269ae','026ae','246ace','02368abe','0268ce','0369ce'][j%8],42,g==='liquid'?72:87);
  hits(['7','3e','6b','79','2f','37b','a','5f'][j%8],43,51);
  if(take)hits(['f','6','d','2','b','e','7','9'][i],46,83,1.25);
  if(j>=8)hits(['27','5d','7e','3b','15','ae','26','ad'][j-8],44,67);
  if(g==='jungle')hits('35bf',37,70);
  if(g==='neuro'&&take)hits('57',45,68);
  if(g==='dance'||g==='col')hits('0',49,59);
  if(g==='tech')hits('13579bdf',44,53);
  if(g==='liquid')hits('59d',51,52);
  if(g==='jump')hits('c',39,83);
  if(g==='rid')hits('26ae',37,60);
  if(g==='dub')hits('8',39,80);
 }else if(f==='vperc'||m==='cumbia_perc_multi'){
  if(['hu','car'].includes(g)){hits(g==='hu'?'048c':'0368b',36,108);hits('26ae',37,76);hits(i%2?'0234678abcef':'02468ace',51,84)}
  else{
   const map={sal:['036ae',49,'67ef',45],mer:['02468ace',49,'37bf',39],bac:['02468ace',48,'37bf',46],reg:['048c',36,'36be',41],ch:['048c',42,'2367abef',43],sel:['048c',42,'36be',45],cumb:['048c',42,'2367abef',44]};
   const [a,b,c,d]=map[g];hits(a,b,94);hits(c,d,83);
  }
  hits(['3b','7f','26ae','bdef','39e','012','6acf','9bdef'][i],['hu','car'].includes(g)?37:[45,40,49,38,48,47,39,41][i],91);
 }else{
  const bass=f==='vbass',arp=m==='arpa',wind=f==='vwinds'||m==='quena_multi';
  const chord=(f==='vkeys'&&m!=='lead'&&k!==1)||(m==='charango'&&k!==2)||(f==='vguitar'&&k===1);
  const ticks=steps(bass?({sal:'36be',reg:'06be',hu:'048c',mer:'0268ae',fun:'03679be',bac:'0378be',ch:'067ae',pop:'047bc'}[g]||['068e','037b','047ac','0268ce','369e'][k]):chord?(g==='sal'?'036aef':m==='strings'?'08':({hu:'02468ace',ch:'26ad',nor:'236ae',reg:'36be',pop:'047c',cus:'0348bc',aya:'048ac',car:'0268ce',and:'36ac',sel:'267ae'}[g]||'26ae')):rhythm[g]);
  const melody=lines[(i+Object.keys(styles).indexOf(g))%lines.length];
  const root=bass?33:m==='toyo'?45:m==='quenacho'?62:wind?69:arp?57:chord?57:m==='charango'||m==='charango_multi'?69:57;
  ticks.forEach((s,j)=>{
   const len=(ticks[j+1]??16)-s,v=(s%4===0?105:84)+(j*7+i)%13;
   if(chord){
    const a=s<8?[0,3,7]:[-2,2,5];
    if(m==='charango'&&j%2)a.reverse();
    a.forEach((n,q)=>add(s,root+n,len*(m==='strings'?.96:.52),v-q*6));
   }else{
    const n=bass?[[0,7,0,7],[0,7,12,7],[0,3,5,7],[0,12,7,0],[7,0,3,5]][k][j%4]:arp?[0,7,12,15,19,15,12,7][j%8]:melody[j%8];
    const art=wind?(j===0?'chiff':k===3&&j===2?'trino':j===ticks.length-1&&k===1?'fall':''):bass&&k===3?'palmMute':f==='vguitar'?(k===4&&j===2?'slide':j%2?'up':'down'):'';
    add(s,root+n,len*(wind?(j===ticks.length-1?.52:.88):bass?.68:.79),v,art)
   }
  })
 }
 return notes.sort((a,b)=>a.s-b.s||a.p-b.p)
}

function settings(e){
 const {family:f,model:m,style:g,index:i,part:k}=e;
 const warm=['bol','rom','aya','yar','liquid'].includes(g),bright=['sel','car','fun','mer'].includes(g);
 const color=Object.keys(styles).indexOf(g);
 const tone=(warm?39:bright?67:53)+i*3+(color%6-2);
 switch(f){
 case 'vorchestra':{
  const api=window.VigilioOrchestralStrings,model=api.get(m),low=model.root<60;
  const preset=g==='pulse'?{style:'spiccato',pressure:79,speed:78,contact:64,friction:33,attack:16,release:67,vibrato:11}:
   g==='score'?{style:'sustain',pressure:71,contact:38,body:69,attack:128,release:310,spread:88,vibrato:47,glide:244}:
   {style:'legato',pressure:62,contact:46,friction:17,attack:51,release:145,vibrato:31,spread:61};
  return {...api.defaults,model:m,advanced:true,bowMotion:true,acousticDetail:true,divisi:true,rate:low?4.9:5.7,bright:low?61:51,...preset};
 }
 case 'vwoodwinds':{
  const {family}=window.VigilioWoodwinds.get(m);
  const [attack,air,bright,vibrato]=({sax:[23,23,59,35],clarinet:[19,12,42,10],flute:[32,31,49,40],double:[27,17,43,26]})[family];
  return {...window.VigilioWoodwinds.defaults,acousticDetail:true,windMotion:true,model:m,attack,air,bright,vibrato,...(g==='chamber'?
   {style:'legato',attack:attack+13,bright:bright-10,pressure:64,delay:275,release:135,tongue:27}:
   g==='fun'?{style:'staccato',attack:attack-8,bright:bright+17,pressure:88,vibrato:10,release:48,tongue:83}:
   {style:'sustain',pressure:76,tongue:48,delay:185,air:air+5})};
 }
 case 'vbrass':return {...window.VigilioBrass.defaults,acousticDetail:true,windMotion:true,model:m,...(g==='sal'?
  {style:'marcato',tongue:77,attack:16,bright:64,pressure:82,vibrato:12,release:57}:
  g==='bol'?{style:'legato',tongue:26,attack:45,bright:39,pressure:66,vibrato:48,delay:310,air:28,release:128}:
  {style:'staccato',attack:11,bright:74,tongue:84,pressure:91,growl:16,release:42})};
 case 'vguitar':return {model:m,pickup:m==='spanish'?0:g==='ch'||g==='nor'?2:i%3,pickBright:tone,sustain:[72,36,85,64,58,47][k],strumMs:k===1?15:5+i,tremolo:k===2?64:g==='ch'?25:0,vibrato:warm?42:k===4?36:12+i,stringNoise:10+i,pluckPrecision:true,pickSnap:tone};
 case 'vwinds':return {model:m,breath:(warm?43:22)+i*3+({hu:0,aya:3,cus:6,pun:9,car:12,yar:-4,and:-5}[g]??0),chiff:k===2?17:bright?73:46+i,vibrato:m==='toyo'?5:warm?52-i:18+3*i,glide:m==='zampona'?0:warm?36:5+i,trill:false,hocket:m==='zampona'||g==='pun'};
 case 'vstrings':return {model:m,strumPattern:['huayno','repique','pluck','cumbia','repique'][k],detune:24+4*i+color,body:warm?82:70-i*3,bright:tone,gliss:m==='arpa'&&k===4};
 case 'vkeys':return {model:m,...(m==='organ'?{keysHarmonics:false}:{}),cutoff:2300+tone*88,musette:m==='accordion'?55+i*3:18+i,chorus:warm?45:8+i*2,attack:m==='strings'?66+i:3+i,release:m==='strings'?680:120+i*23+color*8};
 case 'vbass':return {model:m,pickup:warm?28:48+i*6,pickAtk:m==='pick'?76:28+i*5,tone:750+(bright?2400:600)+i*270+color*55,decay:[640,420,380,190,460][k],subBoost:g==='reg'?55:20+i*4};
 case 'vperc':return {tune:(color%5)-2,humanize:[12,23,18,25,30,8,16,22][i],punch:({cumb:46,ch:54,sel:60,hu:39,car:63,sal:51,mer:66,bac:35,reg:58}[g]??43)+i*4,gain:80+i};
 case 'vsampler':return {useStarter:true,bank:m,filterCut:[12600,3900,2250,6100,1450,10200][k],filterRes:[.8,1.2,.6,2.2,1.4,3][k]};
 case 'drum':{
  const [fund,body,length]={
   dnb:[52,193,195],dance:[55,205,215],neuro:[49,208,175],liquid:[51,171,238],jump:[55,224,162],half:[41,161,360],jungle:[61,187,148],dub:[46,177,298],rid:[47,203,226],col:[54,198,220],reg:[50,216,302],house:[48,179,342],tech:[46,168,395]
  }[g];
  return {kick:[fund+[0,4,-5,3,2,1,-3,5][i],126+i*11,g==='liquid'?12:24+i*5],snare:[body+4*i,51+5*i,36+3*i],hat:[3600+tone*34,26+i*8,tone],decay:Math.round(length*[1,.67,1.26,.9,.75,1.15,1.19,.81][i])}
 }
 }
}
// Audition curves and applied controls share the same values. No source IDs in FX patches.
const recipes={
 dyneq:['Voz · eses|Bajo · resonancia|Lead · dureza|Caja de guitarra',i=>({b1freq:[6800,114,3100,265][i],b1q:[2,4,1.8,2.4][i],b1range:[-6,-4,-3,-3][i],b1threshold:[-34,-21,-28,-26][i],b1attack:[1,14,4,8][i],b1release:[70,190,105,150][i]})],
 transient:['Kick · pegada|Snare · corta|Púa suave|Percusión abierta',i=>({punch:[38,20,-30,12][i],body:[-14,-40,6,25][i],length:[45,30,32,70][i],mix:[75,82,90,65][i]})],
 multidyn:['Sub estable|Voz · detalle|Platos suaves|Bus ligero',i=>({xLow:[112,185,210,155][i],xHigh:[2600,4500,5800,3100][i],b0ratio:[3,1,1,1.5][i],b1ratio:[1,2,1,1.5][i],b2ratio:[1,1.4,3,1.5][i],b0threshold:-24,b1threshold:-23,b2threshold:-32,b1lift:i===1?24:0,amount:[85,68,78,34][i]})],
 gluebus:['Drum bus|Mezcla suave|Paralela|Teclas juntas',i=>({ratio:[4,2,8,2][i],attack:[24,30,3,15][i],release:[95,250,74,160][i],threshold:[-20,-14,-32,-23][i],range:[5,2,15,4][i],mix:[82,100,32,80][i],detHP:[85,110,62,100][i]})],
 bassharm:['DnB Sub|Liquid Warm|Neuro Reese|Halftime Deep|Dancefloor|Dubstep|Reguetón|808',i=>({frequency:[95,90,115,75,105,125,110,85][i],amount:[23,18,33,26,28,37,32,21][i],even:[68,92,42,77,60,25,73,55][i],listen:0})],
 rider:['Bajo estable|Reese suave|Voz al frente|Diálogo|Instrumento|Solo recorte',i=>({targetDb:[-18,-20,-19,-21,-22,-18][i],rise:[2,2,4,5,3,0][i],cut:[4,3,6,7,4,6][i],response:[170,290,120,95,220,140][i],floorDb:[-48,-49,-48,-45,-52,-52][i],mix:100})],
 amp:['Chicha limeña|Selva wah|Trujillo clean|Fuzz vintage|Estudio|Bachata corta|Bolero de sala|Chicha eco|Funk wah|Selva profunda',i=>({preset:['Chicha Limena','Selvatica Psicodelica','Trujillo Clean','Fuzz 70s','Clean Studio'][i%5],ampBright:[65,60,77,46,52,72,34,57,79,47][i],springMix:[25,31,12,14,4,8,28,34,6,44][i],delayMix:[23,29,8,13,0,6,14,38,5,27][i],wahOn:[1,3,8,9].includes(i),wahRate:[1,3,8,9].includes(i)?1+i*.11:0})],
 eq8:['Voz · barro|Kick · caja|Sub · limpieza|Guitarra · ataque|Quena · aire|Snare · cuerpo|Piano · espacio|Reese · presencia|Hat · dureza|Bus · suave',i=>({hp:[76,27,22,90,125,87,89,48,410,25][i],hz:[290,380,180,2300,7900,203,420,1120,7600,330][i],db:[-3,-4,-2,2,1.5,2,-2,3,-3,-1][i]})],
 comp:['Drums · glue|Voz · suave|Bajo · firme|Percusión · ataque|Guitarra · nivel|Pads · lento|Bus · ligero|Snare · paralelo|Kick · control|Reese · denso',i=>({threshold:[-18,-24,-21,-16,-19,-28,-12,-30,-15,-24][i],ratio:[3,2,4,4,2,2,1.5,7,5,4][i],attack:[20,6,8,25,12,40,30,4,15,6][i],release:60+15*i,makeup:1,mix:i===7?36:83})],
 sat:['Sub armónicos|Guitarra cálida|Snare grano|Voz suave|Lead filo|Kick clip|Bus cálido|Reese drive|Neuro metal|Bass paralelo',i=>({mode:[0,0,1,0,2,1,0,2,3,1][i],drive:[4,6,9,2,12,8,3,14,18,21][i],wet:25+i*5,outDb:-2,autoGain:1})],
 trans:['Kick|Snare|Congas|Timbales|Pluck|Hat suave|Bombo|Break|Click suave|Guitarra',i=>({attack:[38,46,19,24,35,-23,15,28,-35,12][i],sustain:[-16,9,-12,-21,-30,12,25,-26,15,-5][i],freq:650+350*i,mix:75})],
 mb:['Sub limpio|Reese|Percusión|Drum Bus|Guitarra|Bajo eléctrico|Voz|Lead|Neuro|Pads',i=>({xLow:[98,135,192,145,260,115,210,280,159,320][i],xHigh:2050+i*330,lowG:i%3-1,midD:[0,7,3,4,5,2,1,6,11,2][i],highG:i%4-2,outDb:-1})],
 util:['Sub mono|Kick centro|Bajo 90|Bajo 120|Pads ancho|Teclas estéreo|Lead centro|Drums compactos|Bus estrecho|Referencia mono',i=>({width:[0,15,72,83,132,117,55,88,67,100][i],mono:i===0||i===9,bassMono:i<9,bassHz:60+15*i,gainDb:i===9?-3:0})],
 trackfx:['Slap corto|Doblado|Eco tropical|Selva|Balada|Arpa larga|Voz ambiente|Dub|Pluck corto|Nube',i=>({dlTime:[82,41,210,278,365,481,139,520,175,650][i],dlFb:12+4*i,dlMix:14+i,revMix:[5,3,16,24,18,34,22,10,6,43][i],hiCut:3500+480*i})],
 gate:['Kick|Snare|Voz|Room|Break|Guitarra|Percusión|Hat|Bajo|FX',i=>({threshold:-27-i*2,floorDb:-40+i*2,attack:1+i,release:50+i*23,hpf:30+i*21})],
 deesser:['Voz grave|Voz media|Voz alta|Aire|Doblaje|Rap|Coros|Sibilancia|Hat|Platos',i=>({freq:[4200,5400,6800,8800,5900,5100,7300,7900,9100,9800][i],threshold:-32+i,amount:27+i*4,listen:false})],
 shaper:['Bombeo leve|Corte rápido|Filtro lento|Espacio|Bombeo profundo|Stutter|Barrido|Vaivén|Respirar|Pulso',i=>({preset:['duck','gate16','fltSweep','panStereo'][i%4],depth:42+6*i,mix:75,trigMode:'transport',syncMode:'sync'})],
 colour:['Cristal|Prisma|Voces|Acordes|Niebla|Campanas|Luz|Titanio|Coral|Bruma',i=>({colourMode:i%2?'harmonic':'resonator',resonance:3+i,lowCut:90+i*22,mix:20+i*5})]
};
function varied(e,strength=0,seed=1,locks=[]){
 if(![0,10,25,50,80].includes(strength)||!Number.isInteger(seed)||seed<0||seed>4294967295||!Array.isArray(locks)||locks.some(k=>!Object.hasOwn(e.params,k)))throw Error('Variación inválida');
 const params=structuredClone(e.params);
 if(strength){
  const limits={breath:100,chiff:100,vibrato:100,glide:100,pickBright:100,tremolo:100,sustain:100,stringNoise:100,detune:100,body:100,bright:100,musette:100,chorus:100,pickAtk:100,punch:100,humanize:100};
  for(const key in params)if(Object.hasOwn(limits,key)&&!locks.includes(key)&&!e.fx){
   let h=seed;for(const c of e.id+key)h=Math.imul(h^c.charCodeAt(),16777619);
   params[key]=Math.max(0,Math.min(100,params[key]+Math.round(((h>>>0)/2147483648-1)*strength*.42)))
  }
 }
 return params
}
let entries;
function list(){
 if(entries)return entries;
 entries=[];
 for(const [family,groups] of Object.entries(repertoire)){
  for(const row of groups){
   const [style,count,...modelsHere]=row.split(' '),[genre,bpm]=styles[style];
   for(let i=0;i<+count;i++){
    const model=modelsHere[i%modelsHere.length]||'',part=Math.floor(i/(modelsHere.length||1));
    const title=family==='vorchestra'?models[model]+' · '+({chamber:'Cámara',score:'Horizonte',pulse:'Pulso'})[style]:
     family==='vwoodwinds'?models[model]+' · '+({jazz:'Club',chamber:'Cámara',fun:'Síncopa'})[style]:
     family==='vbrass'?models[model]+' · '+({sal:'Acento',bol:'Cantabile',fun:'Cortes'})[style]:[models[model],(profiles[family]||grooveNames)[part]].filter(Boolean).join(' · ');
    const e={id:family+'.'+style+'.'+(i+1),family,genre,bpm,style,model,index:i,part,title};
    const params=settings(e);
    const gain={vguitar:49,vwinds:63,vstrings:58,vkeys:36,vbass:49,vperc:29,vsampler:50}[family];
    if(gain)params.gain=gain;
    entries.push({...e,params})
   }
  }
 }
 if(window.VigilioDrumPatterns)entries.push(...window.VigilioDrumPatterns.kits);
 if(window.VigilioDrumDesigner)for(const [style,[name]] of Object.entries(window.VigilioDrumDesigner.families)){
  const [genre,bpm]=styles[style];
  entries.push({id:'drum.stack.'+style,title:'Stack · '+name,genre,bpm,style,family:'drum',params:{designerKit:style},design:true})
 }
 if(window.VigilioGuitar)entries.push(...window.VigilioGuitar.catalogue());
 if(window.VigilioPiano)entries.push(...window.VigilioPiano.catalogue());
 for(const [family,[labels,fn]] of Object.entries(recipes))labels.split('|').forEach((title,i)=>{
  entries.push({id:family+'.fx.'+(i+1),family,genre:names[family],title,fx:true,bpm:100,params:fn(i)})
 });
 // Titles are presentation only. Keep saved IDs, synthesis settings and order intact.
 const counts=new Map(),key=e=>e.family+'|'+e.title;
 for(const e of entries)counts.set(key(e),(counts.get(key(e))||0)+1);
 for(let i=0;i<entries.length;i++){
  const e=entries[i];
  if(counts.get(key(e))>1)entries[i]={...e,title:e.title+' · '+e.genre};
 }
 return entries
}
const drumBassStyles=new Set(['dnb','dance','neuro','liquid','jump','jungle','roller','minimal','half']);
function search({family,query='',genre}={}){
 const words=norm(query).replace(/\bhalf time\b/g,'halftime').replace(/\bdrum (and )?bass\b/g,'dnb').split(' ');
 function drumTags(e){
  if(e.family!=='drum')return '';
  const dnb=drumBassStyles.has(e.style);
  return 'batería drums '+(dnb?'dnb ':'')+(e.style==='half'?'halftime half time':'')
 }
 const oldHalf=/^half ?time$/.test(norm(genre||''));
 return list().filter(e=>(!family||family===e.family)&&(!genre||e.style===genre||norm(genre)===norm(e.genre)||
  e.family==='drum'&&(oldHalf&&e.style==='half'||genre==='all-dnb'&&drumBassStyles.has(e.style)))&&
 words.every(w=>norm([e.title,e.genre,names[e.family],e.style,e.family==='vorchestra'?'cuerdas arco '+window.VigilioOrchestralStrings.get(e.model).alias:'',e.family==='vwoodwinds'?'maderas vientos '+window.VigilioWoodwinds.get(e.model).alias:e.family==='vbrass'?'metales '+window.VigilioBrass.get(e.model).alias:'',e.family==='vwinds'?'flauta peruana vientos andinos':'',drumTags(e)].join(' ')).includes(w)))
}
function find(id){const e=list().find(x=>x.id===id);if(!e)throw Error('Preset de banco desconocido');return e}
function detail(e,take=0){return {...e,notes:e.fx?[]:phrase(e,take)}}

const sets={'Huayno instrumental':['vwinds.hu.1','vstrings.hu.1','vstrings.hu.6','vbass.hu.1','vperc.hu.1'],'Chicha peruana':['vguitar.ch.1','vguitar.ch.4','vkeys.ch.1','vbass.ch.1','vperc.ch.1'],'Neurofunk':['drum.neuro.1','s:neuro.sub.01','s:neuro.reactor.01']};
let io,stop=()=>{};


const css=`
button.vd-library-launch{display:inline-flex;align-items:center;gap:5px;width:max-content;align-self:flex-start;flex:none;color:var(--vd-hl);padding:4px 9px;margin:3px 5px;border-color:color-mix(in srgb,var(--vd-hl) 42%,var(--vd-border));font-size:11px}
#nb{--line:var(--vd-border);--a:var(--vd-hl);--ink:var(--vd-text);--dim:var(--vd-muted);--bg:var(--vd-panel);--soft:color-mix(in srgb,var(--a) 11%,var(--bg));--tile:color-mix(in srgb,var(--ink) 4%,var(--bg));color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:14px;box-shadow:0 24px 96px #0008;position:fixed;inset:0;padding:0;margin:auto;width:min(916px,96vw);height:min(610px,94dvh);max-height:100dvh;max-width:100vw;font:13px/1.4 system-ui}
#nb::backdrop{background:#050911aa}
#nb[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto}
#nb *{box-sizing:border-box;min-width:0}
#nb :is(button,input,select){font:inherit;min-height:34px;padding:5px 9px;border:1px solid var(--line);border-radius:7px;background:var(--tile);color:inherit;cursor:pointer}
#nb :is(button,summary):hover,#nb [aria-pressed=true]{background:var(--soft);color:var(--a)}
#nb button:disabled{opacity:.52;cursor:default}
#nb :focus-visible{outline:2px solid var(--a);outline-offset:-2px}
#nb option{color:var(--ink);background:var(--bg)}
#nb .bar{display:flex;gap:8px;align-items:center;padding:10px 15px;flex-wrap:wrap}
#nb strong{font-size:15px}#nb .grow{flex:1}
#nb #nbSearch{flex:2 1 140px;cursor:text}
#nb .panes{display:grid;grid-template-columns:39% 1fr;border-block:1px solid var(--line);min-height:0}
#nb .list,#nb article{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}
#nb .list{border-right:1px solid var(--line);padding:5px}
#nb .list button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;width:100%;background:none;border:1px solid transparent;border-radius:6px;gap:2px;padding:8px 10px;white-space:normal}
#nb .list button[aria-pressed=true]{background:var(--soft);border-left:3px solid var(--a)}
#nb .list button:hover{background:var(--tile)}
#nb small,#nb .muted{font-size:12px;color:var(--dim)}
#nb article{padding:18px}
#nb h2{font-size:21px;margin:0 0 2px}
#nb .notes{width:100%;height:66px;background:var(--vd-bg);border:1px solid var(--line);border-radius:7px;margin:12px 0 5px;color:var(--a)}
#nb .actions{padding:10px 0}
#nb .main{background:var(--a);color:var(--vd-bg);font-weight:700}
#nb details{border-top:1px solid var(--line);padding-block:9px}
#nb summary{cursor:pointer;font-weight:600}
#nb .diff{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;padding:5px 0;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
#nb .diff span{color:var(--a)}
#nb #nbMsg{font-size:12px;color:var(--dim);flex:1 1 120px}
#nb [hidden]{display:none!important}
#nb input[type=checkbox]{min-height:0;vertical-align:middle;accent-color:var(--a)}
#nb #nbSeed{width:80px}
@media(max-width:670px),(max-height:455px){
 #nb{width:100vw;height:100dvh;border-radius:0;font-size:12px}
 #nb .bar{padding:5px 8px;gap:5px}#nb article{padding:10px}
 #nb .list button{padding:7px 5px}#nb h2{font-size:16px}
 #nb #nbMsg{flex-basis:100%;max-height:36px;overflow:auto}
 #nb #nbSearch{flex-basis:100%}#nb .bar select{max-width:53%}
 #nb .notes{height:52px}#nb .list small{font-size:10px}
}
@media(max-height:455px){#nb #nbSearch,#nb #nbMsg{flex-basis:100px}#nb .bar{padding:3px 7px}}
`;
const markup=`
<div class="bar"><strong class="grow" id="nbHeading"></strong><button id="nbSounds" hidden>Sonidos</button><button id="nbKits" hidden>Kits</button><button id="nbPatterns" hidden>▥ Patrones</button><button id="nbStar" title="Favorito" aria-label="Favorito">☆</button><button id="nbClose" aria-label="Cerrar">✕</button></div>
<div class="bar" style="padding-top:0"><input type="search" id="nbSearch" aria-label="Buscar en banco" placeholder="Buscar sonido o estilo…"><select id="nbGenre" aria-label="Género"></select><select id="nbShelf" aria-label="Colección"><option value="all">Todos</option><option value="fav">Favoritos</option><option value="recent">Recientes</option><option value="saved">Mis variantes</option></select></div>
<div class="panes">
<div class="list" id="nbList" aria-label="Sonidos"></div>
<article id="nbDetail">
<h2 id="nbTitle"></h2><div class="muted" id="nbMeta"></div>
<svg class="notes" id="nbNotes" viewBox="0 0 320 60" preserveAspectRatio="none" role="img" aria-label="Frase MIDI"></svg>
<details id="nbMonitorBox" hidden><summary>Comparar efecto</summary>
<div class="bar"><select aria-label="Señal de prueba" id="nbMonitor"><option value="wet">Procesada</option><option value="dry">Original</option><option value="delta">Δ Diferencia</option></select>
<label><input type="checkbox" id="nbKeepMix"> Conservar mezcla</label></div>
<p>Δ resta la entrada a la salida en la misma frase de prueba. Incluye cambios de fase y nivel. Se compensa la latencia declarada. La escucha ajusta el volumen y no modifica tu pista.</p></details>
<div class="bar actions"><button id="nbPlay" class="main">▶ Escuchar</button><button id="nbCompare">A/B · Pista</button><button id="nbMine">Mi MIDI</button><button id="nbTake">Groove A</button><button id="nbUseKit" hidden>Probar en Patrones →</button></div>
<p id="nbTip" class="muted"></p>
<details id="nbVar"><summary>Variar y guardar</summary>
<div class="bar actions"><select id="nbAmount" aria-label="Intensidad de variación"><option>0</option><option>10</option><option>25</option><option>50</option><option>80</option></select>% <input type="number" aria-label="Semilla" min="0" max="4294967295" id="nbSeed" value="1"><button id="nbDice">Otra</button><button id="nbSave">Guardar variante</button></div>
<small>Marca los controles que quieres conservar. El modelo y el nivel siempre se mantienen.</small><div id="nbLocks" class="bar actions"></div></details>
<details><summary>Ver ingeniería · actual → propuesta</summary><div id="nbChanges"></div></details>
<details><summary>Crear conjunto en pistas nuevas</summary><p class="muted">Añade un bus con instrumentos y clips de un compás en el cursor. Conserva el tempo del proyecto.</p><div class="bar actions"><select id="nbSet" aria-label="Conjunto"></select><button id="nbAdd">+ Crear conjunto</button></div></details>
</article></div>
<div class="bar"><span id="nbMsg" role="status"></span><select id="nbMode" aria-label="Contenido"><option value="sound">Solo sonido</option><option value="both">Sonido + demo MIDI</option><option value="midi">Solo demo MIDI</option></select><button class="main" id="nbApply">Cargar en pista</button></div>`;

const hints={
 dyneq:'Busca primero la frecuencia con Filtro solo. Mueve el umbral hasta que solo actúe sobre los picos molestos.',
 transient:'Escucha el ataque y después la cola. Compara a igual volumen.',
 multidyn:'Aísla una banda para decidir sus cruces y vuelve al conjunto para ajustar Cantidad.',
 gluebus:'Ajusta Umbral a la señal del bus. Evita compensar demasiado con Makeup.',
 bassharm:'La prueba usa V-Latin Bass. Escucha Δ para reconocer los armónicos añadidos y vuelve a Procesada para juzgar el cuerpo.',
 rider:'Compara los niveles entre ataques. El objetivo orienta la corrección RMS, sin limitar los picos.',
 comp:'La prueba usa el detector interno. Verifica el sidechain externo en tu mezcla.',
 trackfx:'Conservar mezcla mantiene Delay Mix y Rev Mix. Escucha la cola entre frases.',
 vguitar:'Compara el ataque de la púa y el tiempo de rasgueo. Puedes sumar V-Amp desde la cadena de efectos.',
 vguitarpro:'Prueba el rasgueo y las articulaciones del Piano Roll. Cambia de cuerda en Tab.',
 vpiano:'Escucha el ataque con distintas velocidades. Prueba CC64, CC66 y CC67 para los tres pedales.',
 vorchestra:'Cámara para líneas ligadas, Cinemático para crescendos y Pulso para spiccato. Combina gestos en Art y dibuja CC11 en el Piano Roll.',
 vwoodwinds:'Tono real. Jazz para frases con caída, Cámara para ligar y trinar o Funk para ataques cortos. CC2 controla el soplo y CC11 el nivel.',
 vbrass:'Tono real. Elige Salsa para ataques, Bolero para legato o Funk para cortes. Edita el gesto por nota con Art.',
 vwinds:'Chiff controla el soplo inicial. Deja espacio para respirar. En zampoña, hocket reparte las entradas entre voces.',
 vstrings:'En charango, cambia el rasgueo y escucha las cuerdas dobles. En arpa, compara el bordoneo y los agudos.',
 vkeys:'Escucha cuánto duran los acordes entre golpes. Ajusta el corte del filtro y la cola.',
 vbass:'Distingue ataque y duración. Deja espacio para el bombo antes de subir el subgrave.',
 vperc:'La frase distribuye los golpes entre articulaciones. Humanize varía los ataques entre repeticiones.',
 vsampler:'Usa un instrumento Starter. Las zonas existentes se conservan y dejan de sonar hasta volver al modo WAV.',
 drum:'Los pads con muestras o capas se conservan. La demo B utiliza el kit de fábrica. Solo demo MIDI mantiene tus sonidos.'
};
function attach(host){
 io=host;
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 let show;
 document.addEventListener('click',ev=>{
  const button=ev.target.closest('[data-nb],#vdPrPatterns');if(!button)return;
  try{const snap=io.open(button);show??=browser();show(snap)}
  catch(err){io.error(err.message)}
 },true)
}
function browser(){
 const d=document.createElement('dialog');d.id='nb';d.setAttribute('aria-labelledby','nbHeading');d.innerHTML=markup;
 document.body.append(d);
 const el=k=>d.querySelector('#nb'+k),msg=t=>el('Msg').textContent=t;
 const dataKey='vigilio.native.favorites.v1';
 let prefs={fav:[],recent:[],saved:{}};
 try{const p=JSON.parse(localStorage.getItem(dataKey));if(Array.isArray(p?.fav)&&Array.isArray(p.recent)&&p.saved)prefs=p}catch{}
 const save=()=>{try{localStorage.setItem(dataKey,JSON.stringify(prefs))}catch{msg('Sin espacio para guardar preferencias.')}};
 let snap,rows,e,token=0,playing=null,busy=false,mine=false,take=0,pending=false,queue=Promise.resolve(),patterns;
 function tab(active,useKit=false){
  stop();
  d.classList.toggle('patterns',active);
  el('Kits').setAttribute('aria-pressed',!active);
  el('Patterns').setAttribute('aria-pressed',active);
  if(active){
   patterns??=window.VigilioDrumPatterns.mount(d,io,search({family:'drum'}));
   patterns.open(snap,e,useKit)
  }
 }
 el('Patterns').onclick=()=>{if(!pending&&!d.classList.contains('patterns'))tab(true)};
 el('UseKit').onclick=()=>{if(!pending&&e)tab(true,true)};
 el('Kits').onclick=()=>tab(false);
 el('Sounds').onclick=()=>{if(!pending){stop();d.close();document.getElementById('vdDrumLab')?.click()}};
 stop=()=>{
  patterns?.stop();
  token++;busy=false;
  if(playing){const {src,amp}=playing,t=src.context.currentTime;playing=null;
   amp.gain.cancelScheduledValues(t);amp.gain.setTargetAtTime(0,t,.004);src.stop(t+.025)}
  el('Play').textContent='▶ Escuchar';el('Compare').textContent='A/B · Pista'
 };
 function options(){return {keepMix:!!e?.fx&&el('KeepMix').checked,take,mode:el('Mode').value,variation:+el('Amount').value,seed:+el('Seed').value,lock:[...el('Locks').querySelectorAll(':checked')].map(c=>c.value)}}
 function params(){return e.fx?io.params(e,options().keepMix):varied(e,options().variation,options().seed,options().lock)}
 function sync(){
  const demo=e.fx?[]:mine?snap.mine:phrase(e,take);
  const bpm=mine?snap.bpm:e.bpm;
  el('Meta').textContent=e.genre+'  ·  '+bpm+' BPM  ·  '+(e.fx?'Señal de prueba':(mine?'Mi MIDI':'Demo')+' · '+demo.length+' notas');
  const svg=el('Notes');svg.toggleAttribute('hidden',!!e.fx);
  const pitches=demo.map(n=>n.p),lo=Math.min(...pitches),hi=Math.max(...pitches);
  const scale=Math.max(16,...demo.map(n=>n.s+n.d));
  svg.innerHTML=Array.from({length:16},(_,j)=>'<path stroke="currentColor" opacity="'+(j%4?.07:.24)+'" d="M'+20*j+' 0v60"/>').join('')+demo.map(n=>'<rect fill="currentColor" rx="1" opacity="'+(.25+n.v/175)+'" x="'+(320*n.s/scale)+'" y="'+(3+49*(hi-n.p)/Math.max(1,hi-lo))+'" width="'+Math.max(1,320*n.d/scale-1)+'" height="5"/>').join('');
  el('Mine').setAttribute('aria-pressed',mine);
  el('Take').textContent='Groove '+(take?'B':'A');
  const out=el('Changes');out.replaceChildren();
  const show=v=>Array.isArray(v)?v.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' · '):String(v??'—');
  const kit=e.family==='drum';
  for(const [key,value] of kit?io.kitChanges(snap.current,params()):Object.entries(params())){
   const prev=snap.current?.[key];if(JSON.stringify(value)===JSON.stringify(prev))continue;
   const line=document.createElement('div'),a=document.createElement('b'),b=document.createElement('span');
   line.className='diff';a.textContent=key;b.textContent=e.family==='drum'?show(value):show(prev)+' → '+show(value);line.append(a,b);out.append(line)
  }
  if(!out.childElementCount)out.textContent='Mismos ajustes'
 }
 function preview(compare=false){
  stop();const id=token,entry=e,session=snap;
  const opts={...options(),...(entry.fx?{base:session.current,monitor:el('Monitor').value}:{}),...(entry.family==='drum'?{rack:session.current}:{}),...(mine?{notes:snap.mine,bpm:snap.bpm}:{})};
  busy=true;msg('Preparando…');
  const label=(compare?'A · Actual':'B · '+e.title)+(entry.fx?' · '+el('Monitor').selectedOptions[0].textContent:'');
  el(compare?'Compare':'Play').textContent='■ Detener';
  try{
   const {ctx,target}=io.output();
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   queue=queue.then(async()=>{
    if(token!==id)return;
    const buf=await io.render(entry,opts,compare?session.current:null);
    if(token!==id)return;
    let peak=0,sum=0;
    for(let c=0;c<buf.numberOfChannels;c++)for(const x of buf.getChannelData(c)){peak=Math.max(peak,Math.abs(x));sum+=x*x}
    if(!(peak>.00001&&Number.isFinite(peak)))throw Error(opts.monitor==='delta'&&peak<=.00001?'Sin diferencia audible en la frase.':'Sin señal. Comprueba las notas y los pads.');
    const gain=Math.min(.55/peak,.076/Math.sqrt(sum/(buf.length*buf.numberOfChannels)),3);
    const src=ctx.createBufferSource(),amp=ctx.createGain(),t=ctx.currentTime;
    src.buffer=buf;src.connect(amp).connect(target);
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(gain,t+.006);
    amp.gain.setValueAtTime(gain,t+buf.duration-.035);amp.gain.linearRampToValueAtTime(0,t+buf.duration);
    playing={src,amp,compare};msg(label+' · nivel de escucha ajustado');
    src.onended=()=>{src.disconnect();amp.disconnect();if(token===id){playing=null;stop();msg('Escucha finalizada')}};
    src.start(t)
   }).catch(err=>{if(id===token){stop();msg(err.message)}})
  }catch(err){stop();msg(err.message)}
 }
 function select(entry){
  stop();e=entry;msg('');take=0;mine=false;
  for(const key of ['Detail','Star','Mode','Apply'])el(key).hidden=!e;
  if(!e){msg('Sin resultados. Cambia el filtro.');return}
  for(const item of el('List').children)item.setAttribute('aria-pressed',item.dataset.id===e.id);
  el('Title').textContent=e.title;el('Detail').scrollTop=0;
  el('Star').textContent=prefs.fav.includes(e.id)?'★':'☆';
  el('Mine').hidden=!!e.fx;el('Mine').disabled=!snap.mine.length;
  el('Take').hidden=e.family!=='drum';el('Mode').hidden=!!e.fx;
  el('UseKit').hidden=e.family!=='drum'||!window.VigilioDrumPatterns;
  el('Tip').textContent=hints[e.family]||'A/B usa la misma frase de prueba en ambas versiones. El ajuste cambia esta instancia, conserva el ruteo y puede necesitar otro nivel en tu mezcla.';
  const opt=el('Shelf').value==='saved'?prefs.saved[e.id]:null;
  el('Amount').value=opt?.variation||0;el('Seed').value=opt?.seed??1;
  el('Locks').replaceChildren();
  for(const key of Object.keys(e.params)){
   if(!['breath','chiff','vibrato','glide','pickBright','tremolo','sustain','stringNoise','detune','body','bright','musette','chorus','pickAtk','punch','humanize'].includes(key)||e.fx)continue;
   const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=key;c.checked=!!opt?.lock?.includes(key);l.append(c,key);el('Locks').append(l)
  }
  el('Var').hidden=!el('Locks').childElementCount;
  sync()
 }
 function refresh(){
  const shelf=el('Shelf').value;
  rows=search({family:snap.family,genre:el('Genre').value,query:el('Search').value}).filter(r=>shelf==='all'||(shelf==='saved'?prefs.saved[r.id]:prefs[shelf].includes(r.id)));
  if(snap.family==='drum')rows.sort((a,b)=>Number(!!b.design)-Number(!!a.design));
  if(shelf==='recent')rows.sort((a,b)=>prefs.recent.indexOf(a.id)-prefs.recent.indexOf(b.id));
  const list=el('List');list.replaceChildren();
  for(const r of rows){
   const button=document.createElement('button'),label=document.createElement('b'),meta=document.createElement('small');
   button.dataset.id=r.id;label.textContent=r.title;meta.textContent=r.genre+' · '+r.bpm+' BPM';button.append(label,meta);
   button.onclick=()=>{if(e!==r)select(r);preview()};list.append(button)
  }
  list.scrollTop=0;select(rows[0])
 }
 async function load(ensemble){
  if(pending||!e)return;
  const session=snap,entry=e;
  try{
   stop();pending=true;el('Apply').disabled=el('Add').disabled=true;
   await io.load(session,entry,{...options(),ensemble});
   if(!ensemble){prefs.recent=[entry.id,...prefs.recent.filter(k=>k!==entry.id)].slice(0,60);save()}
   if(snap===session)d.close()
  }catch(err){msg(err.message)}
  finally{pending=false;el('Apply').disabled=el('Add').disabled=false}
 }
 for(const name of Object.keys(sets))el('Set').add(new Option(name,name));
 el('Search').oninput=el('Genre').onchange=el('Shelf').onchange=refresh;
 el('Star').onclick=()=>{const a=prefs.fav;if(a.includes(e.id))a.splice(a.indexOf(e.id),1);else a.push(e.id);save();el('Star').textContent=a.includes(e.id)?'★':'☆';if(el('Shelf').value==='fav')refresh()};
 el('Monitor').onchange=()=>{stop();msg('Pulsa Escuchar o A/B para comparar.')};
 el('KeepMix').onchange=()=>{stop();sync();msg('Los niveles de mezcla se conservan al cargar si marcas la casilla.')};
 el('Play').onclick=()=>{if(busy&&!playing?.compare){stop();msg('')}else preview()};
 el('Compare').onclick=()=>{if(playing?.compare){stop();msg('')}else preview(true)};
 el('Mine').onclick=()=>{mine=!mine;sync();preview()};
 el('Take').onclick=()=>{mine=false;take=1-take;sync();preview()};
 el('Save').onclick=()=>{prefs.saved[e.id]=options();msg('Variante guardada en este navegador');save()};
 el('Var').onchange=()=>{el('Seed').value=Math.min(4294967295,Math.max(0,Math.floor(+el('Seed').value)));stop();sync()};
 el('Dice').onclick=()=>{el('Seed').value=crypto.getRandomValues(new Uint32Array(1))[0];if(!+el('Amount').value)el('Amount').value=25;sync();preview()};
 el('Apply').onclick=()=>load();el('Add').onclick=()=>load(el('Set').value);
 el('Close').onclick=()=>d.close();d.onclose=()=>{if(!d.open){stop();patterns?.close();snap=e=null}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&d.open)stop()});
 window.addEventListener('keydown',ev=>{
  if(!d.open)return;
  ev.stopImmediatePropagation();
  if(d.classList.contains('patterns')){patterns.keydown(ev);return}
  if(ev.target.matches('input,select,summary')||!e)return;
  if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
   ev.preventDefault();const i=Math.max(0,Math.min(rows.length-1,rows.indexOf(e)+(ev.key==='ArrowDown'?1:-1)));select(rows[i]);el('List').children[i].focus()
  }else if(ev.key===' '&&el('List').contains(ev.target)){ev.preventDefault();if(!ev.repeat)el('Play').click()}
 },true);
 return session=>{
  el('Patterns').hidden=el('Kits').hidden=session.family!=='drum'||!window.VigilioDrumPatterns;
  el('Sounds').hidden=el('Kits').hidden||session.fromRoll||!window.VigilioDrumDesigner;
  if(!el('Sounds').hidden)el('Sounds').textContent='Sonidos · '+window.VigilioDrumDesigner.sounds.length;
  if(!el('Kits').hidden)el('Kits').textContent='Kits · '+search({family:'drum'}).length;
  tab(false);
  snap=session;el('MonitorBox').hidden=!session.dev;el('MonitorBox').open=false;
  el('Monitor').value='wet';el('KeepMix').checked=false;el('Heading').textContent=names[snap.family]+' · Banco';
  el('Search').value='';el('Mode').value='sound';el('Shelf').value='all';
  el('Genre').replaceChildren(new Option('Todos los estilos',''));
  if(snap.family==='drum')el('Genre').add(new Option('DnB · Todos','all-dnb'));
  for(const genre of new Set(search({family:snap.family}).map(x=>x.genre)))el('Genre').add(new Option(genre,genre));
  el('Genre').hidden=el('Genre').length<3;
  refresh();d.showModal();
  if(session.fromRoll){tab(true);d.querySelector('#dpstyle').focus()}
  else el('List').firstChild?.focus()
 }
}

return Object.freeze({list,find,search,detail,varied,sets,attach,has:key=>Object.hasOwn(names,key),render:(...args)=>io.render(...args),stop:()=>stop()});
})();
