/* Vigilio Brass v191 */
window.VigilioBrass=(()=>{
'use strict';
// Sounding MIDI ranges are guidance, never pitch clamps. Resonances are design
// targets for a brass synthesizer, not measurements of a particular player.
function profile(name,alias,lo,hi,root,slope,even,bell,edge,bite,rise,lip){
 return {name,alias,lo,hi,root,slope,even,bell,edge,bite,rise,lip};
}
const models={
 trumpetBb:profile('Trompeta en Si♭','trumpet bb sib',52,82,60,.78,.94,1250,3050,4,1,26),
 trumpetC:profile('Trompeta en Do','trumpet c',54,84,60,.70,1,1450,3520,4.8,.84,19),
 mutedTrumpet:profile('Trompeta con sordina','muted trumpet',52,82,60,.90,.83,1570,2360,9,.91,29),
 tenorTrombone:profile('Trombón tenor','tenor trombone',40,70,48,.90,.98,680,2010,4,1.34,36),
 bassTrombone:profile('Trombón bajo','bass trombone',32,65,36,.77,.85,440,1530,4.6,1.54,41),
 tuba:profile('Tuba','tuba',28,58,36,1.16,1.19,265,910,2.9,1.95,51),
 horn:profile('Corno francés','french horn trompa',35,77,48,1.13,.75,670,1690,3.3,1.62,27),
 flugelhorn:profile('Fliscorno','flugelhorn',52,79,60,1.21,1.08,885,1990,2,1.37,34),
 cornet:profile('Corneta','cornet',52,82,60,.99,1.13,1050,2570,3.2,1.14,22),
 piccolo:profile('Trompeta piccolo','piccolo trumpet',64,94,72,.67,.83,1950,4360,5.1,.68,16),
 euphonium:profile('Bombardino','euphonium eufonio',34,70,48,1.09,1.22,495,1330,2.8,1.6,38)
};
const arts={sustain:'Sustain',staccato:'Staccato',marcato:'Marcato',legato:'Legato',scoop:'Scoop',fall:'Fall',doit:'Doit',growl:'Growl',flutter:'Flutter tongue',shake:'Shake',rip:'Rip'};
return VigilioWindEngine.create({pid:'vbrass',models,arts,defaultModel:'trumpetBb'});
})();
