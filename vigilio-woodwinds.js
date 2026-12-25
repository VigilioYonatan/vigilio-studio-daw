/* Vigilio Woodwinds v231 */
window.VigilioWoodwinds=(()=>{
'use strict';
// Concert MIDI guides and synthesis targets. The range never clamps a note.
const families={
 sax:{airQ:1.05,breath:1.75,chiff:6,drift:1.65,resonance:3.7,shimmer:.007},
 flute:{airQ:.82,breath:2.5,chiff:9,drift:.92,resonance:1.2,shimmer:.012},
 clarinet:{airQ:1.25,breath:1,chiff:4,drift:.52,resonance:1.8,shimmer:.004},
 double:{airQ:1.45,breath:1.22,chiff:4.5,drift:1,resonance:4.1,shimmer:.006}
};
function profile(family,name,alias,lo,hi,root,split,slope,bell,edge,bite,airHz,rise,lip,trim){
 return {...families[family],family,name,alias,lo,hi,root,split,slope,bell,edge,bite,airHz,rise,lip,trim};
}
const models={
 altoSax:profile('sax','Saxofón alto','alto sax saxophone saxo',49,80,60,65,.97,820,2450,4,4050,.93,27,.96),
 tenorSax:profile('sax','Saxofón tenor','tenor sax saxophone saxo',44,75,48,60,.91,640,2030,4.6,3600,1.17,32,1),
 baritoneSax:profile('sax','Saxofón barítono','baritone bari sax saxophone saxo',36,68,48,53,.86,450,1570,5.1,2870,1.42,36,1.03),
 sopranoSax:profile('sax','Saxofón soprano','soprano sax saxophone saxo',56,87,60,72,1.06,1100,3120,4.7,4900,.8,20,.92),
 flute:profile('flute','Flauta traversa','travesera transverse concert flute',60,96,72,77,1.8,1220,3950,1.6,5700,1.18,13,.85),
 clarinet:profile('clarinet','Clarinete','bb clarinet sib',50,91,60,69,1.13,950,2740,2.5,3850,.86,12,.87),
 bassClarinet:profile('clarinet','Clarinete bajo','bass clarinet',34,72,48,53,1.22,510,1820,3.6,3000,1.32,18,.94),
 piccoloFlute:profile('flute','Piccolo','flautín piccolo flute flauta',74,108,84,88,2.1,2230,5470,1.4,7600,.79,10,.69),
 oboe:profile('double','Oboe','oboe double reed',58,91,60,73,1.04,1420,2900,4.9,4180,.84,15,.76),
 bassoon:profile('double','Fagot','bassoon double reed',34,75,48,54,1.26,490,1600,4.7,2720,1.36,22,.96),
 englishHorn:profile('double','Corno inglés','english horn cor anglais double reed',52,83,60,66,1.16,985,2190,4.5,3370,1.12,17,.84)
};
// Cross the register break gradually. Bound the cache to nine shapes per
// profile even when the host feeds fractional note numbers.
const register=(m,note,natural)=>natural?Math.min(2,Math.max(0,Math.round(note-m.split+4)/4)):
 note<m.split-3?0:note<m.split+4?1:2;
function spectrum(m,h,band,natural){
 if(h===1)return 1;
 const a=h**(-m.slope);
 if(natural){
  switch(m.family){
   case 'clarinet':return a*(h%2?1.37-.13*band:band<=1?.09+.33*band:.42+.44*(band-1));
   case 'flute':return a*(h===2?1.06+.27*band:.45+.21*band)*Math.exp(-.095*h);
   case 'double':return a*(h<=5?1.64:.95)*(h===3?1.21:1)*(.92+.09*band);
   case 'sax':return a*(h%2?1:1.2)*(h<=4?1.27:1.07)*(.9+.1*band);
  }
 }
 switch(m.family){
  case 'clarinet':return a*(h%2?1.37-.13*band:[.09,.42,.86][band]);
  case 'flute':return a*(h===2?.72+.21*band:.32+.16*band)*Math.exp(-.095*h);
  case 'double':return a*(h<=5?1.64:.95)*(h===3?1.21:1)*(.92+.09*band);
  case 'sax':return a*(h%2?1:1.21)*(h<=4?1.37:.84)*(.93+.09*band);
 }
}
const arts={sustain:'Sustain',legato:'Legato',staccato:'Staccato',marcato:'Marcato',scoop:'Scoop',fall:'Fall',growl:'Growl',flutter:'Frullato',trillHalf:'Trino · ½ tono',trillWhole:'Trino · 1 tono',doit:'Doit'};
const overrides={
 air:['Aire',0,100,23,'%','Ruido del soplo y definición del ataque'],
 lip:['Embocadura',0,100,36,'%','Flexión inicial y variación sutil de afinación'],
 bendTime:['Gesto',40,450,170,'ms','Duración del deslizamiento. En trinos, un valor menor acelera la alternancia'],
 vibrato:['Vibrato',0,100,21,'%','Profundidad del vibrato · CC1'],
 release:['Salida',12,480,92,'ms','Tiempo de salida al soltar la tecla']
};
function phrase(model,style='jazz'){
 const root=models[model]?.root??60;
 const line=style==='chamber'?[[0,0,4,76],[4,2,2,82],[6,4,4,94,'trillHalf'],[10,2,2,79],[12,0,3.6,71]]:
 style==='fun'?[[0,0,1,109],[3,3,1,92],[5,5,1.3,104],[7,7,2.8,113,'growl'],[11,10,.9,90],[13,7,2.5,106,'fall']]:
 [[0,0,2,94],[2,3,1.7,83,'legato'],[5,5,2.8,96,'scoop'],[8,7,3,102],[11,5,1,87,'legato'],[12,3,3.3,90,'fall']];
 return line.map(([s,n,d,v,art])=>({s,p:root+n,d,v,...(art?{art}:{})}));
}
return {...VigilioWindEngine.create({pid:'vwoodwinds',models,arts,defaultModel:'altoSax',overrides,spectrum,register}),phrase};
})();
