/* Vigilio Instrument Art v320 */
Object.defineProperty(window,'VigilioInstrumentArt',{configurable:true,get(){
 const api=(()=>{
'use strict';
// All artwork is local. Gradients have instance-specific IDs because the dock,
// detached editor and browser can show the same model simultaneously.
let serial=0;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const palettes={
 gold:['#673213','#d68121','#ffda75','#fffae6'],
 rose:['#692114','#d6663b','#ffae67','#fff4cc'],
 steel:['#343c51','#7c96ab','#ccdce5','#ffffff'],
 ebony:['#090d14','#222935','#526075','#b7c1cd'],
 maple:['#3e1816','#9a4220','#ed9551','#ffd897']
};
function gradient(id,colors,vertical=false){
 const [shadow,mid,light,shine]=colors;
 return `<linearGradient id="${id}" x2="${vertical?1:0}" y2="${vertical?0:1}">${[shadow,light,shine,light,mid,shadow,mid,light].map((color,i)=>`<stop offset="${[0,.12,.24,.32,.55,.76,.92,1][i]}" stop-color="${color}"/>`).join('')}</linearGradient>`;
}
function draw(pid,key,model,p={},preview=false){
 const id='va'+ ++serial;
 const silver=key==='trumpetC'||key==='euphonium'||['flute','piccoloFlute','bassClarinet','sopranoSax'].includes(key);
 const copper=['cornet','bassTrombone','flugelhorn','tenorSax'].includes(key);
 const palette=silver?palettes.steel:copper?palettes.rose:palettes.gold;
 const [shade,base,lit,spec]=palette;
 const url=k=>'url(#'+id+k+')',metal=url('m'),vertical=url('v'),chrome=url('s'),wood=url('w'),dark=url('d');
 const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
 const line=(d,color,width=1)=>path(d,'none',color,width);
 const circ=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
 const box=(x,y,w,h,fill,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const group=(t,s)=>`<g transform="${t}">${s}</g>`;
 const tube=(d,w=7,silver=false)=>{
  const [low,body,high,white]=silver?palettes.steel:palette;
  return line(d,low,w+1)+line(d,body,w-1)+group('translate(0 -0.8)',line(d,high,w*.45)+line(d,white,w*.14));
 };
 const bell=(x,y,w,h,r=5)=>group(`translate(${x} ${y})`,
  path(`M0 -${r}Q${w*.75} -${r} ${w} -${h}V${h}Q${w*.75} ${r} 0 ${r}Z`,metal,shade)+
  `<ellipse cx="${w}" rx="${h*.23}" ry="${h}" fill="${shade}" stroke="${lit}" stroke-width="2"/>
   <ellipse cx="${w+1}" cy="1" rx="${h*.15}" ry="${h*.8}" fill="#180e13" opacity=".6"/>`+
  line(`M3 -2Q${w*.74} -3 ${w-2} -${h*.7}`,spec,1.5));
 const mouth=(x,y)=>group(`translate(${x} ${y})`,path('M0 -6H5L12 -2H22V2H12L5 6H0Z',chrome,'#645645')+box(0,-7,3,14,chrome));
 const valves=(x,y,n=3,h=39)=>repeat(n,i=>group(`translate(${x+i*13} ${y})`,
  box(-2,-12,4,15,chrome)+box(-5.5,-14,11,4,chrome,2)+box(-4,0,8,h,vertical,2)+
  [0,7,h-5].map(j=>box(-5,j,10,3,chrome)).join('')));
 function brass(){
  if(key==='horn'){
   return tube('M25 18Q79 17 75 46C73 69 122 71 126 49S92 31 85 55S103 95 135 78',6)+mouth(10,18)+
    tube('M130 48C160 116 39 118 59 46C72 4 152 11 154 49Q154 67 164 63',10)+
    tube('M131 41C163 91 54 107 70 49C76 28 96 23 119 29',6)+
    tube('M91 49Q112 93 137 52L133 26',5)+
    group('translate(151 63) rotate(-18)',bell(0,0,57,39,8))+
    repeat(3,i=>circ(99+i*13,48,6,chrome,shade)+line(`M${99+i*13} 48l-3-17`,spec,2)+box(91+i*13,29,10,4,metal));
  }
  if(key==='tuba'||key==='euphonium'){
   const big=key==='tuba';
   return group(big?'translate(3 0)':'translate(16 5) scale(.86)',
    tube('M92 54V75C92 108 157 111 157 72V40',17)+
    tube('M73 56V76C73 111 142 104 142 77V49Q142 33 125 33H89',10)+
    tube('M47 29H65Q81 29 81 43V73Q81 88 101 88H125Q137 86 137 64V50',6)+mouth(28,29)+
    group('translate(157 54) rotate(-90)',bell(0,0,41,big?46:32,10))+
    tube('M86 68Q108 76 126 65M88 50H124',5)+valves(92,41,big?4:3,40));
  }
  if(key==='tenorTrombone'||key==='bassTrombone'){
   const bass=key==='bassTrombone';
   return tube('M54 54H25C5 54 5 22 25 22H113',8)+
    (bass?tube('M42 29H84Q97 29 97 38T84 47H42Q30 47 30 38T42 29',5)+circ(72,51,9,vertical,shade)+circ(92,50,8,vertical,shade):'')+
    tube('M70 54H211C235 54 235 84 211 84H51',5,true)+tube('M43 54H151M46 84H151',7)+
    line('M65 22V84M144 54V84',lit,4)+mouth(24,84)+bell(105,22,66,bass?21:17,5);
  }
  const small=key==='piccolo',muted=key==='mutedTrumpet';
  if(key==='cornet'){
   // Compact wrap and curved leadpipe distinguish the cornet.
   return mouth(19,40)+tube('M39 40C63 40 43 74 71 74H132Q156 74 156 58T133 42H75',7)+
    tube('M94 48H70C37 48 41 91 72 91H131Q148 91 148 77V67',9)+
    tube('M91 60H82Q70 60 70 73T87 84H117V70',5,true)+tube('M73 39H147',9)+
    bell(133,39,65,31)+valves(91,27,3,50);
  }
  if(key==='flugelhorn')return mouth(12,35)+tube('M31 35H127Q165 35 165 63T130 93H66Q33 93 33 65T66 36H130',11)+
   tube('M80 64H61C43 65 47 82 62 82H118V72',6)+bell(119,35,86,33,7)+valves(80,23,3,49);
  return group(small?'translate(28 8) scale(.8)':key==='trumpetC'?'translate(10 3) scale(.92)':'',
   tube('M24 44H152C178 44 178 78 152 78H56Q34 78 34 61T56 44H147',7)+mouth(6,44)+
   tube('M80 62H59C45 62 45 89 60 89H104Q120 89 120 70V56',5,true)+
   tube('M92 51H143Q156 51 156 60T144 69H110',5)+line('M69 44V77M132 44V77',lit,2)+
   bell(132,44,muted?55:78,small?24:31)+valves(80,27,small?4:3,47)+
   (muted?path('M181 44L217 26V62Z',chrome,'#393435')+box(214,25,6,38,vertical,2):''));
 }
 function winds(){
  const f=key==='flute',pic=key==='piccoloFlute',soprano=key==='sopranoSax';
  const keys=(x,y,n,delta,offset=0)=>group(`translate(${x} ${y})`,
   box(0,-9,delta*(n-1),2,chrome)+repeat(n,i=>{
    const px=i*delta,py=i%3===2?offset:0;
    const lever=line(`M${px} -8V${py}`,'#bcb39e',1.5)+circ(px,py,3.6,chrome,'#443d36')+circ(px,py,1.45,'#685542');
    return (f||pic)&&!preview?`<g data-fl-key="${i}">${lever}</g>`:lever;
   }));
  if(f||pic)return group(pic?'translate(42 3) rotate(-13 73 50) scale(.75 1)':'rotate(-11 119 55)',
   box(15,49,208,13,pic?dark:chrome,4)+box(16,49,54,13,chrome)+
   [13,62,71,188,219].map(x=>box(x,48,4,15,chrome)).join('')+
   box(29,47,16,10,chrome,4)+box(33,50,8,4,'#24232a',2)+keys(87,52,pic?9:12,pic?14:11,4)+line('M82 64H190',lit,1.5));
  if(model.family==='sax'&&!soprano){
   const bari=key==='baritoneSax',tenor=key==='tenorSax';
   const crook=bari?'M53 16H97C118 16 116 34 92 31C71 27 80 7 102 10Q116 11 116 29':
    tenor?'M45 19Q62 9 80 24C97 39 100 7 114 27':'M50 24Q79 -4 107 27';
   return group(bari?'translate(0 -1)':tenor?'translate(-3 3) rotate(-6 117 52)':'translate(19 4) scale(.87)',
    path(bari?'M26 16L58 9L60 19L27 21Z':tenor?'M21 24L47 12L50 22L21 28Z':'M23 31L51 17L56 25L24 34Z',dark,'#c9aa6b')+
    tube(crook,7)+tube(bari?'M119 32L132 78C137 108 185 107 178 71L173 57':'M111 32L130 78C140 111 182 101 175 70L167 57',bari?20:15)+
    path(bari?'M109 24L125 23L142 83L122 85Z':'M102 25L114 21L139 79L123 85Z',vertical,shade)+
    group('translate(170 68) rotate(-105)',bell(0,0,36,bari?26:22,9))+
    group(bari?'translate(114 30) rotate(75)':'translate(106 28) rotate(68)',keys(0,0,7,8,4))+
    circ(144,82,6,metal,shade)+circ(159,79,7,vertical,shade)+line('M124 62L163 56',lit,2));
  }
  if(key==='bassoon')return group('rotate(-8 120 54)',
   box(28,56,155,18,wood,6)+box(27,38,109,15,wood,5)+box(21,38,22,36,chrome,7)+
   tube('M132 43Q167 49 164 29T187 21',4,true)+box(182,18,20,5,'#dfad5a')+
   keys(48,56,10,11,6)+keys(53,39,6,12)+box(166,55,5,20,chrome)+path('M166 56L213 52V78L166 74Z',wood)+box(210,51,6,28,'#f7dcac'));
  if(key==='bassClarinet')return group('rotate(-6 120 56)',
   tube('M26 23Q52 7 56 35Q58 52 79 52',6,true)+path('M10 35L27 16L34 23L15 38Z',dark)+box(65,43,122,18,dark,4)+
   keys(74,49,10,11,6)+[65,125,180].map(x=>box(x,42,4,20,chrome)).join('')+
   tube('M186 52C229 52 227 93 183 86',11,true)+group('translate(189 86) rotate(200)',bell(0,0,24,13,6)));
  const english=key==='englishHorn',reed=english||key==='oboe';
  return group('rotate(-13 120 55)',
   (reed?line(english?'M19 40Q22 54 48 54':'M16 54H48','#c78942',4)+box(35,51,18,6,chrome):
    path('M13 54L33 48H51V60H33L13 56Z',dark,'#947756'))+
   path('M42 48L176 45V63L42 60Z',soprano?metal:dark,'#080c13')+
   (english?path('M173 45Q188 45 196 39Q219 32 218 55Q218 78 196 69Q188 63 173 63Z',dark,'#b9a49a'):
    soprano?bell(171,54,47,23,9):path('M172 45Q199 45 216 35V73Q199 63 172 63Z',dark)+box(213,35,4,38,chrome))+
   [43,59,114,171].map(x=>box(x,45,3,18,soprano?vertical:chrome)).join('')+
   keys(68,51,reed?12:9,reed?8.7:11,6)+line('M86 63H154',soprano?lit:'#b0b8c9',1.6));
 }
 function strings(){
  const baseKey=model.base||key,electric=key==='electricViolin',bass=baseKey==='doubleBass',large=bass||baseKey==='cello';
  const contour=bass?'M88 55L118 23Q127 16 137 18L145 14Q133 38 165 25L168 14C233 -10 233 120 168 96L165 85Q133 72 145 96L137 92Q127 94 118 87Z':
   'M90 55C90 27 108 15 132 21L140 17C133 36 164 35 162 17L170 19C230 -11 230 121 170 91L162 93C164 75 133 74 140 93L132 89C108 95 90 83 90 55Z';
  const tint=electric?'#48b9dd':varnish;
  const bridge=box(170,39,3,32,'#fac582')+path('M182 44L217 51V59L182 66Z',dark,'#bd7632');
  const shape=electric?path('M96 54Q113 21 135 34L173 14C227 1 228 112 173 96L139 72Q113 97 96 54Z',dark,tint,3)+
   path('M113 49L181 25Q203 20 206 48H175L155 35Z M121 62L177 87Q205 93 206 64H170L155 76Z','#0e1520',tint):
   path(contour,url('varnish'),'#ffbd74',1.7)+repeat(2,i=>group(`translate(162 ${i?72:38}) scale(1 ${i?1:-1})`,path('M-14-4Q-14-9-10-6Q-4 0 5 0T16 6Q11 9 10 4Q7 1 0 2T-14-4','#31110e')));
  const neck=path('M21 48L148 44V66L21 62Z',dark,'#bc8b5a')+circ(16,55,8,wood,'#ffc382')+circ(16,55,3,wood)+
   repeat(4,i=>line(`M${27+i*6} 55v${i%2?12:-12}`,'#cca379',2)+circ(27+i*6,i%2?67:43,3.3,dark,'#846045'));
  const main=shape+neck+bridge+(large?box(213,53.5,23,3,chrome)+circ(236,55,2.8,chrome):'')+
   repeat(4,i=>`<path ${preview?'':'data-os-string="'+i+'"'} d="M25 ${60-i*3.3}L184 ${63-i*5.4}" stroke="#ffe4be" stroke-width=".9"/>`);
  const bow=`<g ${preview?'':'data-os-bow'} transform="translate(${bowX(p.contact)} 0)">${line('M1 5L-3 105','#fff3c9',2)+path('M1 5Q-6 1-7 103','none','#d08857',2)+box(-10,91,8,12,dark)+box(-10,92,8,3,chrome)}</g>`;
  if(model.count===1)return group(baseKey==='violin'?'translate(7 7) scale(.97 .88)':baseKey==='viola'?'translate(5 2) scale(.99 .95)':'translate(0 1)',main+bow);
  const n=model.count===5?4:2;
  return repeat(n,i=>group(`translate(${10+i*4} ${-11+8*i}) scale(${.78+i*.035} .7)`,path(contour,wood,tint)+neck+bridge))+
   group('translate(25 25) scale(.85 .78)',main+bow);
 }
 function piano(){
  const grand=['concert','studio','cinema','prepared','egrand'].includes(key),toy=key==='toy',ep=['digital','tine','reed'].includes(key);
  const color=({studio:'#844b32',upright:'#944b25',honky:'#c17b38',felt:'#507574',cinema:'#643746',prepared:'#713c28',toy:'#b23d30',reed:'#9d4b30',tine:'#565f70',digital:'#264653',egrand:'#345875'})[key]||'#24252c';
  const kb=(x,y,n,w)=>group(`translate(${x} ${y})`,box(-4,-2,n*w+8,17,'#120e0e')+
    repeat(n,i=>box(i*w,0,w-.45,13,'#fff4d9',.5))+repeat(n-1,i=>[2,6].includes(i%7)?'':box((i+1)*w-w*.32,0,w*.64,8,'#17151b',.45)));
  if(grand)return path('M25 63V97H31L36 65M147 65V97H153L157 63M204 44V82H210L213 45',dark,'#c59250')+
   path('M24 48L62 36Q134 36 174 26Q216 19 221 42L221 53Q214 61 157 71L23 70Z',color,'#be915c')+
   path('M31 48L88 25Q146 32 187 27Q222 26 218 40Q211 50 153 55Z',metal,'#c69655')+
   repeat(8,i=>line(`M${50+i*13} 49l37 -13`,'#8a512b'))+
   path('M29 47L42 9Q80 3 133 14Q185 29 215 22L200 36L145 51Z',color,'#c9ad85',1.6)+line('M32 43L143 47L196 34','#ffffff58',2)+
   (key==='prepared'?repeat(9,i=>line(`M${46+i*11} 18l-6 19`,lit)+box(40+i*11,24+i%3*4,7,4,chrome)):'')+
   box(18,46,143,29,dark,3)+kb(24,56,36,3.65)+line('M83 76V91H100V76',chrome,2)+box(84,90,15,4,metal);
  if(ep)return group('translate(0 2)',line(key==='digital'?'M54 66L173 100M180 66L63 100':'M45 58L32 98M195 58L208 98',chrome,4)+
   box(10,23,220,49,color,6)+box(16,27,208,17,dark,3)+box(45,31,28,9,key==='digital'?'#5fc5da':metal)+
   repeat(key==='tine'?4:8,i=>circ(92+i*11,35,3,chrome))+kb(17,49,52,4)+box(14,67,212,2,chrome));
  return group(toy?'translate(50 14) scale(.57 .84)':'translate(19 2)',box(22,11,158,77,color,4)+box(27,16,148,38,dark,2)+box(31,20,140,30,color)+
   line('M38 25H164M38 46H164','#ffdca059',2)+
   box(14,54,174,28,wood,2)+box(18,78,10,25,color)+box(172,78,10,25,color)+box(93,88,18,5,metal)+
   kb(23,59,toy?15:36,toy?10.4:4.35));
 }
 const varnish=({viola:'#af5525',doubleBass:'#643521',cello:'#9d3016',orchestra:'#b75121'})[model.base||key]||'#e78129';
 const parts=pid==='vbrass'?brass():pid==='vwoodwinds'?winds():pid==='vorchestra'?strings():piano();
 const name=pid==='vpiano'?model[0]:model.name;
 return `<svg class="va-art" viewBox="0 0 240 112" role="img" aria-label="${name}" stroke-linecap="round" stroke-linejoin="round">
  <defs>${gradient(id+'m',palette)+gradient(id+'v',palette,true)+gradient(id+'s',palettes.steel)+gradient(id+'d',palettes.ebony)+gradient(id+'w',palettes.maple)}
  <radialGradient id="${id}varnish"><stop stop-color="#ffc673"/><stop offset=".65" stop-color="${varnish}"/><stop offset="1" stop-color="#5b1b12"/></radialGradient></defs>
  ${(key==='flute'||key==='piccoloFlute')&&!preview?'<title>Indicador de altura de grave a agudo · digitación ilustrativa</title>':''}${parts}</svg>`;
}
// The buttons use the same note map in both views. Ira/Arca stereo
// alternation is an engine event, independent of the pitch layout.
const windModels={
 quena:{name:'Quena',root:67,notes:[67,78,76,74,72,71,69]},
 quenacho:{name:'Quenacho',root:62,notes:[62,72,71,69,67,65,64]},
 zampona:{name:'Zampoña',rows:[[69,71,72,74,76,77,79],[70,73,75,78,81,83]]},
 antara:{name:'Antara',rows:[[69,70,71,72,73,74,75,76,77,78,79,81,83]]},
 toyo:{name:'Toyo',rows:[[38,41,43,45,48,50],[40,42,47,49,52,55]]}
};
function windPreview(key){
 const m=windModels[key];
 let body='';
 if(m.root){
  const h=key==='quena'?24:31;
  body=`<g transform="translate(${key==='quena'?26:9} 55) rotate(-9)">
    <rect width="${key==='quena'?180:215}" height="${h}" rx="4" fill="url(#reed)"/>
    <path d="M0 7Q18 ${h/2} 0 ${h-7}" fill="#141922"/>
    ${[21,32,key==='quena'?157:188].map(x=>`<rect x="${x}" width="6" height="${h}" fill="#492416" stroke="#eab876"/>`).join('')}
    ${repeat(6,i=>`<circle cx="${54+i*(key==='quena'?17:22)}" cy="${h/2}" r="5" fill="#24120b" stroke="#e8ac64"/>`)}
   </g>`;
 }else{
  const w=key==='toyo'?20:16;
  body=m.rows.map((row,j)=>`<g transform="translate(${120-row.length*w/2+j*6} ${6+j*23})">
   ${row.map((_,i)=>`<rect x="${i*w}" width="${w-1}" height="${(key==='antara'?100:78)-i*(key==='antara'?5:7)}" rx="3" fill="url(#reed)"/><ellipse cx="${(i+.5)*w}" cy="3" rx="${w/2-2}" ry="2.6" stroke="#ffd9a3" fill="#412615"/>`).join('')}
   <rect y="15" width="${w*row.length}" height="10" fill="#9d3521" stroke="#eba158"/>
   ${repeat(row.length,i=>`<path d="M${i*w} 20l7-5 7 5-7 5Z" fill="#ecc178"/>`)}</g>`).join('');
 }
 const id='reed'+ ++serial;
 return `<svg class="va-art" viewBox="0 0 240 112" aria-hidden="true"><defs>${gradient(id,palettes.maple,!m.root)}</defs>${body.replaceAll('url(#reed)','url(#'+id+')')}</svg>`;
}
function windStage(key,note){
 const m=windModels[key]||windModels.quena;
 const label=m.root?'Bisel · '+note(m.root):m.rows.length===1?'Hilera única':'Doble hilera';
 const openings=m.root?`<div class="va-reed">
  ${m.notes.map((n,i)=>`<button type="button" class="vd-vw-hole${i?'':' thumb'}" data-vwh="${i}" data-note-trigger="${n}" aria-label="${i?'Orificio '+(7-i):'Pulgar'} · ${note(n)}" title="${i?'Orificio '+(7-i):'Pulgar posterior'} · ${note(n)}"><span>${i?7-i:'T'}</span></button>`).join('')}
 </div>`:`<div class="va-banks">${m.rows.map(row=>`<div class="va-pipes" style="--count:${row.length}">${row.map((n,i)=>`<button type="button" class="va-cane" style="--drop:${Math.round(39*(n-row[0])/(row.at(-1)-row[0]))}%" data-vwtube="${n}" data-note-trigger="${n}" title="${note(n)} · MIDI ${n}"><span>${note(n)}</span></button>`).join('')}</div>`).join('')}</div>`;
 return `<div class="vd-vw-stage va-wind" data-wind="${key}">
  <div class="va-winfo"><b>${m.name}</b><span>${label}</span>
   <span class="va-breath" title="Intensidad de la nota y ajuste de aire">Soplo <i><i data-vw-breathfill></i></i></span>
   <output data-vw-read>En reposo</output></div>
  ${openings}
  <div class="va-guides">${m.root?'T · Pulgar &nbsp; ○ Abierto &nbsp; ◐ Medio &nbsp; ● Cerrado · Guía':'Toca los tubos o desliza para encadenar notas'}
  <span class="vd-vw-hocket" title="Alternancia estéreo"><span data-vw-side="ira">IRA L</span><span data-vw-side="arca">ARCA R</span></span></div>
 </div>`;
}
function stringStage(pid,key,models,harpNotes){
 const id='plucked'+ ++serial;
 const wood=`url(#${id}w)`,steel=`url(#${id}s)`;
 const harp=key==='arpa',char=pid==='vstrings'&&!harp,bass=pid==='vbass',acoustic=char||key==='spanish';
 const n=bass?4:char?5:6;
 const color=({clean:'#166cab',chicha:'#be3919',psychedelic:'#7241cc',muted:'#49546c',finger:'#b85115',pick:'#0f8879',synth:'#43268f'})[key]||'#b25412';
 const name=models.find(([k])=>key===k)?.[1]||models[0][1];
 const body=acoustic?'M240 52C234 16 258 11 278 21C299 32 307 2 337 7C387 13 387 92 337 97C306 100 295 74 277 83C253 97 233 83 240 52Z':
  'M246 49C279 30 194 12 234 9Q250 7 277 19C315 37 322 -2 358 16Q384 32 369 75C353 114 313 74 283 86C234 105 250 83 259 76Q275 60 246 56Z';
 const drawing=harp?`
  <path d="M44 85L298 26L306 46L88 100Z" fill="${wood}" stroke="#ecb371"/>
  ${harpNotes.map(({m},i)=>`<path data-va-harp="${m}" stroke="${m%12===0?'#ff7566':m%12===5?'#6cc8ff':'#ffde9c'}" stroke-width="2" d="M${88+i*10} ${16+Math.round(Math.sin(i*.27)*8)}V${81-i*2.3}"/>`).join('')}
  <path d="M72 89L60 12Q118 29 176 16T298 23" fill="none" stroke="${wood}" stroke-width="14" stroke-linejoin="round"/>
  <path d="M71 84L61 10Q118 26 176 13T298 20" fill="none" stroke="#f6cf7e" stroke-width="2"/>
  <path d="M41 81L78 84L88 98H36Z M288 18L307 17L327 38L304 49Z" fill="${wood}" stroke="#ffc277"/>
  ${repeat(20,i=>`<circle cx="${88+i*10}" cy="${16+Math.round(Math.sin(i*.27)*8)}" r="2" fill="${steel}"/>`)}`:`
  <path d="${body}" fill="url(#${id}b)" stroke="#ffc888" stroke-width="1.5"/>
  ${acoustic?`<circle cx="288" cy="52" r="24" fill="#da8b44" stroke="#663313"/><circle cx="288" cy="52" r="20" fill="#1b100d" stroke="#ffda7d" stroke-dasharray="3 2" stroke-width="4"/>`:
  `<path d="M251 32Q286 33 307 24L331 29L316 51L341 86Q317 74 285 76L262 70Z" fill="#f5e7cc"/><circle cx="344" cy="75" r="5" fill="${steel}"/>
  ${repeat(bass?2:3,i=>`<rect x="${256+i*25}" y="35" width="10" height="34" rx="4" fill="#202127" stroke="#737578"/>`)}`}
  <path d="M64 43L254 37V67L64 61Z" fill="#422716" stroke="#b17740"/>
  ${repeat(19,i=>`<path d="M${66+i*14-i*i*.23} ${43-i*.31}v${18+i*.62}" stroke="#cca981"/>`)}
  <path d="M64 43L27 35Q10 35 11 45V60Q11 70 27 69L64 61Z" fill="${wood}" stroke="#ecbf84"/>
  ${repeat(char?10:n,i=>`<rect x="${17+Math.floor(i/2)*(char?9:13)}" y="${i%2?65:30}" width="6" height="9" rx="2" fill="${steel}"/>`)}
  <rect x="329" y="29" width="12" height="46" rx="3" fill="${acoustic?'#351b13':steel}"/>
  ${repeat(n,i=>`<path data-va-string="${i}" d="M28 ${45+i*14/(n-1)}L335 ${39+i*26/(n-1)}${char?'m0 2L28 '+(47+i*14/(n-1)):''}" stroke="#fff2cb" stroke-width="${.7+i*.15}" fill="none"/>`)}`;
 return `<div class="va-strings"><svg viewBox="0 0 390 104" aria-hidden="true">
  <defs>${gradient(id+'w',palettes.maple)+gradient(id+'s',palettes.steel)}<radialGradient id="${id}b"><stop stop-color="#ffe199"/><stop offset=".7" stop-color="${color}"/><stop offset="1" stop-color="#351c18"/></radialGradient></defs>
  ${drawing}</svg><div><b>${name}</b><output data-va-playing>En reposo</output>
  ${char?'<button type="button" data-vgstrum="down" aria-label="Rasgueo descendente">↓ Rasgueo</button> <button type="button" data-vgstrum="up" aria-label="Rasgueo ascendente">↑ Rasgueo</button>':''}</div></div>`;
}

function percussion(group){
 const id='kit'+ ++serial;
 const drum=(x,y,r,h,color)=>`<g transform="translate(${x} ${y})">
  <path d="M-${r} 0L-${r*.78} ${h}q${r*.78} 10 ${r*1.56} 0L${r} 0Z" fill="url(#${id+color})" stroke="#8b6952"/>
  ${repeat(5,i=>`<path d="M${r*(i-2)*.42} 5L${r*(i-2)*.34} ${h}" stroke="#26323f" stroke-width="2"/><circle cx="${r*(i-2)*.42}" cy="10" r="2" fill="#ffcf87"/>`)}
  <ellipse rx="${r}" ry="8" fill="#e1c293" stroke="url(#${id}s)" stroke-width="4"/>
  <ellipse rx="${r-6}" ry="5" fill="#ffe7b8"/></g>`;
 const bodies=[
  drum(40,23,32,31,'s')+drum(104,25,28,28,'s'),
  `<g transform="rotate(-20 70 35)"><rect x="14" y="18" rx="15" width="110" height="30" fill="url(#${id}w)"/>${repeat(15,i=>`<path d="M${39+i*5} 22v21" stroke="#492112" stroke-width="2"/>`)}<path d="M60 9l67 22" stroke="#e5bb7a" stroke-width="4"/></g>`,
  drum(32,12,23,48,'w')+drum(78,17,21,43,'w')+drum(119,31,18,22,'w'),
  drum(38,19,29,37,'w')+`<path d="M78 17H97L111 54H69Z" fill="url(#${id}s)"/><ellipse cx="90" cy="54" rx="21" ry="4" fill="#201917" stroke="#e3bd76"/><path d="M119 22L129 63" stroke="#ba743a" stroke-width="6"/><ellipse cx="116" cy="20" rx="13" ry="17" fill="url(#${id}w)"/>`
 ];
 return `<svg class="va-drum" viewBox="0 0 144 72" aria-hidden="true"><defs>${gradient(id+'s',palettes.steel,true)+gradient(id+'w',palettes.maple,group!==1)}</defs>${bodies[group]}</svg>`;
}
const keysModels={
 m1piano:{name:'M1 Piano',tone:'#76e9ce',panel:'#37434e',engine:'PIANO · FM'},
 organ:{name:'Organ',tone:'#ffbb70',panel:'#80442b',engine:'ÓRGANO'},
 accordion:{name:'Acordeón',tone:'#ff909a',panel:'#941c35',engine:'FUELLE'},
 brass:{name:'Brass',tone:'#ffd670',panel:'#96632a',engine:'DOBLE SIERRA'},
 lead:{name:'Villera Lead',tone:'#5cd7ff',panel:'#1d537b',engine:'LEAD · 3 OSC'},
 strings:{name:'Strings',tone:'#c4afff',panel:'#59427e',engine:'ENSAMBLE'}
};
function keysArt(key){
 const {tone,panel}=keysModels[key],id='kc'+ ++serial;
 const paint=k=>'url(#'+id+k+')';
 const rect=(x,y,w,h,c,r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const metal=paint('s'),dark=paint('d'),wood=paint('w'),pearl=paint('p'),ivory=paint('i');
 const keys=(x,y,w,h,n)=>`<g transform="translate(${x} ${y})">${rect(-1,-2,n*7*w+2,h+4,'#08080b')}
  ${repeat(n*7,i=>`<rect data-kpc="${[0,2,4,5,7,9,11][i%7]}" x="${w*i}" y="0" width="${w-.65}" height="${h}" rx="1" fill="${ivory}"/>`)}
  ${repeat(n*7,i=>[2,6].includes(i%7)?'':`<rect data-kpc="${[1,3,0,6,8,10,0][i%7]}" x="${w*(i+.66)}" y="0" width="${w*.61}" height="${h*.63}" rx=".9" fill="${dark}"/>`)}</g>`;
 const display=(x,y,w,h)=>rect(x-2,y-2,w+4,h+4,'#080c0f',3)+rect(x,y,w,h,tone)+
  `<path d="M${x+4} ${y+3}h${w*.58}m-${w*.58} 3h${w*.37}" stroke="#172e36" stroke-width="2"/>`+
  repeat(14,i=>rect(x+4+i*(w-7)/14,y+h-5,(w-9)/18,2,'#124043'));
 const dial=(x,y,r)=>dot(x,y+1,r+1,'#090c10')+dot(x,y,r,metal)+dot(x,y,r-1,'#262730')+rect(x-.65,y-r,1.3,4,tone);
 const bank=(x,y,n)=>repeat(n,i=>rect(x+i*8,y,6,4,i===1?tone:'#89919b')+rect(x+i*8,y+6,6,4,'#11151a'));
 let art;
 if(key==='accordion'){
  art=`<g transform="translate(19 0)">
   <g class="kc-folds">${rect(63,13,142,78,'#260b15',4)}
    ${repeat(18,i=>`<path d="M${65+i*7.7} 14l3 5v64l-3 7 7.4-5V18z" fill="#a42841" stroke="#e87d79" stroke-width=".8"/>`)}
    ${repeat(3,i=>rect(65,23+27*i,138,3,'#2d121b'))}
    <path fill="none" stroke="#ebc5a1" stroke-width="1.5" d="M70 24l64 51 64-51M70 76l64-51 64 51"/>
   </g>
   <g class="kc-manual">${rect(4,6,71,91,pearl,10)+rect(9,10,33,83,metal,3)}
    <g transform="translate(39 12) rotate(90)">${keys(0,0,5.6,27,2)}</g>
    ${rect(45,11,23,81,'#37161d',8)+repeat(12,i=>rect(48,16+i*6,17,2,metal))}
    ${repeat(3,i=>rect(51,32+i*14,10,11,ivory,3)+dot(56,37+i*14,2,'#5e2827'))}
   </g>
   ${rect(198,6,60,91,pearl,10)+rect(207,10,42,83,'#411621',8)+repeat(5,i=>repeat(10,j=>dot(212+i*8,17+j*7.3+(i%2)*3,2.65,ivory)))}
  </g>`;
 }else{
  const organ=key==='organ',piano=key==='m1piano',side=organ||key==='strings'?wood:dark;
  let controls;
  if(organ){
   controls=repeat(8,i=>rect(26+10*i,19,8,20,i<3?'#eb6b32':ivory)+rect(27+10*i,30,6,2,'#311410'))+
    repeat(5,i=>rect(125+i*12,14,7,27,'#241b19')+`<g data-kbar="${i}">${rect(124+i*12,15,9,10,i===2?dark:ivory)}</g>`)+
    dial(204,28,10)+dot(249,28,17,'#180f0e')+
    `<g class="kc-rotor">${repeat(6,i=>`<path transform="rotate(${60*i} 249 28)" d="M249 28q-4-9 5-13l6 5z" fill="${metal}"/>`)}${dot(249,28,4,tone)}</g>`;
  }else if(piano){
   controls=bank(28,21,9)+display(116,17,62,20)+bank(195,21,6)+dial(260,27,11);
  }else if(key==='lead'){
   controls=repeat(4,i=>dial(38+i*22,26,8))+display(126,16,46,20)+bank(189,21,6)+
    repeat(3,i=>rect(248+i*10,15,4,23,'#11161a')+rect(246+i*10,18+i*5,8,5,metal));
  }else{
   controls=repeat(6,i=>rect(31+i*10,15,4,23,'#161017')+rect(29+i*10,16+(i*7)%15,8,5,ivory))+
    (key==='brass'?repeat(4,i=>dial(113+i*22,26,9)):bank(110,21,9))+repeat(7,i=>rect(206+i*10,17,8,19,i%3?ivory:tone));
  }
  art=rect(8,9,284,89,'#08090e',6)+rect(14,9,272,38,panel,4)+rect(15,10,270,1,'#ffffff70')+
   rect(16,43,268,2,tone)+rect(6,7,12,90,side,4)+rect(282,7,12,90,side,4)+
   repeat(2,i=>dot(12+276*i,15,1.8,metal)+dot(12+276*i,89,1.8,metal))+
   controls+rect(21,53,19,35,'#18191f',3)+repeat(2,i=>rect(24+8*i,57,5,25,dark,2)+rect(24+8*i,74-i*10,5,2,tone))+
   keys(43,50,11.2,42,3);
 }
 return `<svg class="va-art kc-art" viewBox="0 0 300 104" aria-hidden="true">
 <defs>${gradient(id+'s',palettes.steel)+gradient(id+'d',['#08090b','#131519','#303741','#535860'])+gradient(id+'w',palettes.maple,true)+gradient(id+'p',['#52091c','#a3152c','#e54656','#ffc1b1'],true)}
 <linearGradient id="${id}i" x2="0" y2="1"><stop stop-color="#837870"/><stop offset=".18" stop-color="#e8ddd0"/><stop offset=".91" stop-color="#fffbed"/><stop offset="1" stop-color="#988b7d"/></linearGradient></defs>
 ${art}</svg>`;
}
function bowX(contact=47){return 150+.18*contact}
const names={vkeys:'V-Cumbia Keys',vwinds:'V-Andes Winds',vbrass:'V-Brass',vwoodwinds:'V-Woodwinds',vorchestra:'V-Orchestral Strings',vpiano:'V-Piano'};
function header(pid){
 return `<div class="va-head"><strong>${names[pid]}</strong><button type="button" data-va-browse aria-expanded="false"><svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>Galería</button></div><div class="va-gallery" hidden></div>`;
}
// Render cards on demand. A selection follows the host's undo and save path.
function bind(host,pid,models){
 const toggle=host.querySelector('[data-va-browse]'),gallery=host.querySelector('.va-gallery'),select=host.querySelector('[data-visel=model]');
 if(!toggle||!gallery||(!select&&pid!=='vwinds'&&pid!=='vkeys'))return;
 const selected=()=>select?.value??host.querySelector('[data-vimod].active')?.dataset.vimod;
 function close(){
  gallery.hidden=true;gallery.replaceChildren();
  toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>{
  if(!gallery.hidden)return close();
  gallery.innerHTML=Object.entries(models).map(([key,m])=>{
   const name=pid==='vpiano'?m[0]:m.name;
   return `<button type="button" data-va-model="${key}" aria-label="${name}" aria-pressed="${selected()===key}">${pid==='vwinds'?windPreview(key):pid==='vkeys'?keysArt(key):draw(pid,key,m,{},true)}<span>${name}</span></button>`;
  }).join('');
  gallery.hidden=false;
  toggle.setAttribute('aria-expanded','true');
  const current=gallery.querySelector('[aria-pressed=true]')||gallery.firstElementChild;
  current.focus({preventScroll:true});gallery.scrollTop=current.offsetTop-gallery.clientHeight/2;
 };
 gallery.onclick=e=>{
  const key=e.target.closest('[data-va-model]')?.dataset.vaModel;
  if(!key)return;
  close();
  if(key!==selected()){
   if(!select)return host.querySelector(`[data-vimod="${key}"]`)?.click();
   select.value=key;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
 };
 gallery.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
}
return {draw,header,bind,bowX,stringStage,percussion,windStage,windModels,keysArt,keysModels};
})();
 Object.defineProperty(window,'VigilioInstrumentArt',{configurable:true,writable:true,value:api});
 return api;
}});
