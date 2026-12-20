/* Vigilio Instrument Art v192 */
window.VigilioInstrumentArt=(()=>{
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
    return line(`M${px} -8V${py}`,'#bcb39e',1.5)+circ(px,py,3.6,chrome,'#443d36')+circ(px,py,1.45,'#685542');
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
  ${parts}</svg>`;
}
function bowX(contact=47){return 150+.18*contact}
const names={vbrass:'V-Brass',vwoodwinds:'V-Woodwinds',vorchestra:'V-Orchestral Strings',vpiano:'V-Piano'};
function header(pid){
 return `<div class="va-head"><strong>${names[pid]}</strong><button type="button" data-va-browse aria-expanded="false"><svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>Galería</button></div><div class="va-gallery" hidden></div>`;
}
// Render cards on demand. A selection follows the host's undo and save path.
function bind(host,pid,models){
 const toggle=host.querySelector('[data-va-browse]'),gallery=host.querySelector('.va-gallery'),select=host.querySelector('[data-visel=model]');
 if(!toggle||!gallery||!select)return;
 function close(){
  gallery.hidden=true;gallery.replaceChildren();
  toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});
 }
 toggle.onclick=()=>{
  if(!gallery.hidden)return close();
  gallery.innerHTML=Object.entries(models).map(([key,m])=>{
   const name=pid==='vpiano'?m[0]:m.name;
   return `<button type="button" data-va-model="${key}" aria-label="${name}" aria-pressed="${select.value===key}">${draw(pid,key,m,{},true)}<span>${name}</span></button>`;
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
  if(key!==select.value){
   select.value=key;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
 };
 gallery.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}};
}
return {draw,header,bind,bowX};
})();
