/* Vigilio Synth · Factory Collection 1 · v325
 * No dependencies or audio files. Only decode the catalogue on first access.
 * Each line: slug / name / voice / WT / position / cutoff / sweep / clock
 * / character / drive / articulation / search tags. Stable IDs, independent of order.
 */
(function(){
'use strict';
const genres={
 dnb:['DnB Essentials',174,41],dance:['Dancefloor DnB',174,43],jump:['Jump Up',175,41],
 liquid:['Liquid DnB',172,45],neuro:['Neurofunk',174,41],half:['Halftime',86,39],
 dub:['Dubstep',140,41],riddim:['Riddim',145,40],colour:['Colour Bass',150,43],latin:['Reggaetón',94,45]
};
const score=`
#dnb
pure Pure_Sub sub 0 0 48 4 1 0 0 deep limpio seno
classic Classic_Reese reese 0 67 53 17 2 26 18 leg cálido ancho
rolling Rolling_Bass roller 1 44 44 26 8 25 22 roll profundo rodante
fm FM_Bass fm 3 18 54 21 4 27 20 roll metálico fm
jungle Jungle_Sub glide 0 7 41 7 2 18 5 deep redondo dub
short Short_Bass stab 1 57 40 34 8 21 13 hit seco percusivo
hoover Hoover hoover 0 78 69 28 4 32 17 riff rave clásico
rave Rave_Stab brass 4 40 51 39 8 17 14 chop rave acorde
organ Organ_Bass organ 1 24 52 23 2 19 8 hit redondo garage
pluck DnB_Pluck pluck 0 65 38 46 8 22 5 pick brillante melódico
deep Deep_Pad pad 1 36 44 14 1 18 0 bloom envolvente oscuro
square Square_Lead lead 3 96 66 12 2 9 12 riff cuadrado arcade
splice Sub_Splice glide 0 11 36 20 2 17 7 leg glide profundo
orbit Orbit_Stab comb 3 56 53 26 4 27 19 stab hueco sincopado
deck Tape_Horns horn 1 45 48 31 2 34 14 hit cálido vintage
#dance
festival Festival_Supersaw saw 0 67 83 12 2 36 8 big supersaw himno ancho
anthem Anthem_Lead lead 4 37 75 16 4 24 14 riff melódico brillante
reese Dancefloor_Reese reese 0 65 61 16 2 37 22 leg ancho agresivo
punch Punch_Bass stab 4 31 43 45 4 29 26 hit percusivo fuerte
bright Bright_Pluck pluck 4 47 52 40 8 29 6 pick brillante arp
clean Clean_Drop_Sub sub 0 1 51 9 1 3 0 leg seno limpio
wide Wide_Chords chord 0 72 69 18 4 27 4 big acorde ancho
womp FM_Womp fm 2 41 48 37 4 46 30 roll fm elástico
saw Saw_Stab pluck 0 67 54 37 4 34 18 chop saw corto
melodic Melodic_Arp arp 1 67 49 39 8 17 8 pick cristal secuencia
brass Synth_Brass brass 4 29 57 35 4 26 19 riff himno brillante
emotion Emotional_Pad pad 0 61 57 12 1 39 2 bloom ancho cálido
glare Neon_Run arp 4 69 56 33 16 31 9 pick brillante rítmico
flight Flight_Hook lead 0 52 65 22 4 24 15 riff ancho
summit Summit_Bass pulse 3 79 42 38 4 34 22 roll cuadrado
#jump
foghorn Foghorn horn 1 80 55 31 2 39 32 leg sirena oscuro
womp Jump_Up_Womp form 2 60 47 41 4 37 24 roll elástico vocal
screech Screech_Bass blade 3 87 67 32 8 56 36 stab chillón metálico
bounce Bouncy_Bass roller 4 50 53 33 4 18 19 hit rebote elástico
yoy Dirty_Yoy yoink 0 92 38 55 8 45 39 hit nasal vocal
horn Horn_Stab horn 4 55 52 44 4 21 20 stab brass corto
donk Metallic_Donk fm 0 15 47 43 8 37 28 hit metálico fm
dirty Dirty_Sub sub 0 11 54 13 4 28 21 deep sucio saturado
honks Brass_Honk horn 2 77 41 47 8 45 40 chop vocal agresivo
spring Spring_Coil comb 3 67 51 34 4 38 28 hit flexible metálico
stutter Stutter_Step glitch 1 85 58 42 16 32 33 roll digital rápido
#liquid
warm Warm_Sub sub 0 5 39 6 1 9 4 deep redondo cálido
reese Liquid_Reese reese 1 38 45 14 1 17 9 leg suave cálido
electric Soft_Electric_Keys keys 0 12 58 24 4 10 4 keys piano suave
dream Dream_Pad pad 4 57 49 20 1 23 0 bloom aire amplio
soul Soul_Chords chord 1 42 51 18 2 14 7 keys soul cálido acorde
atmos Atmospheric_Pluck pluck 3 46 40 34 8 11 0 pick aire dulce
analog Analog_Bass roller 0 53 37 18 2 11 8 leg suave redondo
deep Deep_Sine sub 0 0 35 5 2 2 0 leg seno profundo
velvet Velvet_Pad pad 3 28 42 12 2 14 3 swell suave seda
glass Glass_Bell bell 0 7 74 18 8 26 0 bell cristal fm
air Airy_Lead flute 1 25 61 12 4 9 0 riff aire suave
rain Rain_Texture dust 2 20 57 31 8 45 2 swell ambiente ruido
tape Tape_Keys keys 3 39 47 20 2 19 14 keys retro saturado
organ Soft_Organ organ 0 22 52 14 1 15 6 big soul suave
swell Ambient_Swell drone 1 59 51 27 1 27 3 swell atmósfera largo
arp Emotional_Arp arp 4 33 44 35 8 24 0 pick melódico arp
dawn Dawn_Chimes bell 1 17 65 18 4 21 5 bell cristal
rush Tide_Roller roller 0 44 39 21 2 25 11 roll suave
cotton Cotton_Sky spectral 1 72 47 16 1 37 3 swell espectral
#neuro
reactor Neuro_Reese reese 0 67 49 27 2 26 35 leg oscuro profundo
talk Talking_Growl form 2 54 48 38 4 43 33 roll vocal áspero
predator FM_Predator fm 2 36 51 30 8 59 40 roll metálico fm agresivo
notch Notch_Reese notch 0 71 51 44 2 39 26 leg barrido fase
roller Neuro_Roller roller 2 50 47 27 8 29 30 roll profundo continuo
sub Clean_Neuro_Sub sub 0 2 40 5 1 4 0 deep limpio mono
mech Mechanical_Growl comb 2 69 49 27 8 45 39 roll metálico robot
stab Metallic_Stab metal 1 66 60 39 8 50 27 stab corto metálico fm
acid Acid_Neuro pulse 0 73 34 53 8 31 32 hit ácido resonante
wet Wet_Reese notch 1 75 40 29 4 22 28 leg líquido húmedo
mid Distorted_Mid_Bass blade 4 86 60 25 4 47 47 leg saturado agresivo
horn Neuro_Horn horn 1 62 58 31 4 51 36 deep sirena brass
glitch Glitch_Bass glitch 2 39 57 34 16 43 36 roll digital cortado
laser Laser_Growl yoink 4 60 39 46 8 51 24 stab láser vocal
comb Comb_Monster comb 3 92 57 35 2 60 35 leg peine metálico
mutation Bode_Mutation bode 1 80 59 32 4 41 33 leg inarmónico metálico
narrow Narrow_Reese reese 1 65 43 18 4 13 21 deep estrecho oscuro
wide Wide_Reese reese 4 34 63 21 1 46 27 big ancho estéreo
insect Insect_Bass glitch 3 66 51 24 16 63 21 hit rápido insecto
hollow Hollow_Neuro fm 3 31 53 18 2 33 19 deep hueco fm
drone Dark_Drone drone 2 61 39 16 1 32 32 swell industrial atmósfera
pluck Neuro_Pluck pluck 2 36 40 52 8 45 31 pick percusivo fm
scream Metallic_Screech blade 2 77 72 28 2 69 43 riff metálico chillón
machine Atmospheric_Machine dust 4 84 47 32 2 56 22 bloom industrial ruido
reactor2 Ion_Throat form 2 50 39 41 8 53 37 chop vocal ácido
hydro Hydraulic_Reflex metal 4 47 56 32 16 43 35 roll mecánico robot
vortex Vortex_Rake notch 3 77 57 37 4 42 32 hit fase agresivo
#half
elastic Elastic_Bass roller 3 53 52 39 4 31 24 leg elástico swing
organic Organic_Growl form 1 44 49 25 2 34 28 deep vocal madera
deep Deep_Wobble roller 0 58 39 23 2 22 15 deep lento profundo
sub Halftime_Sub glide 0 3 40 7 2 26 2 deep profundo limpio
rubber FM_Rubber_Bass fm 0 21 43 34 4 40 21 hit elástico fm
creature Granular_Creature grain 2 51 56 28 8 46 21 roll granular mutante
glitch Glitch_Stab glitch 4 67 56 35 16 34 23 stab digital cortado
metal Metallic_Pluck pluck 1 61 55 28 8 64 17 pick metálico fm
mutate Mutating_Reese notch 2 48 46 42 2 28 22 leg fase oscuro
liquid Liquid_Bass form 3 59 53 26 4 27 18 leg vocal húmedo
broken Broken_Machine bode 2 54 62 33 8 51 24 hit inarmónico robot
pluck Rubber_Pluck pluck 3 41 37 35 4 33 10 chop flexible corto
pad Dusty_Pad pad 1 48 43 14 2 31 10 bloom vintage cálido
bell Dark_Bell bell 3 21 62 20 4 35 12 bell fm cristal oscuro
drone Atmospheric_Drone drone 0 47 40 22 1 41 6 swell ambiente oscuro
texture Digital_Texture grain 4 71 59 18 4 57 14 swell granular digital
air Slow_Air dust 0 46 44 16 1 37 5 swell aire cálido
flux Magnet_Bass fm 1 27 49 29 2 57 26 leg metálico
knock Knock_Code pulse 3 61 42 31 8 42 24 stab hueco
#dub
growl FM_Growl fm 2 46 54 37 4 52 40 roll vocal agresivo
talking Talking_Monster form 3 67 47 38 2 48 29 leg vocal gutural
yoi Yoi_Bass yoink 2 31 45 48 4 38 31 chop vocal agudo
screech Screech_Lead blade 4 81 72 20 8 32 24 riff brillante afilado
sustain Sustain_Bass reese 2 59 60 21 2 41 43 leg ancho sostenido
heavy Heavy_Sub sub 0 14 44 12 4 12 9 deep sólido limpio
metal Metallic_Growl metal 3 62 62 35 4 47 34 roll robot metálico
laser Laser_Bass pulse 1 75 64 32 8 56 18 hit rápido láser
wobble Wobble_Classic roller 0 75 43 39 4 12 26 roll clásico redondo
saw Distorted_Saw saw 0 67 73 18 4 27 47 big brillante ancho
tear Tearout_Stab stab 2 83 65 40 8 56 44 stab sucio corto
robot Robotic_Bass bode 2 39 57 29 4 52 28 chop robot inarmónico
jaw Jaw_Resonance comb 4 74 46 37 4 43 33 chop metálico
chase Rift_Chaser glitch 1 71 61 32 16 38 29 roll digital
siren Siren_Horn horn 2 36 63 25 2 49 31 leg vocal
#riddim
square Square_4_Style pulse 0 100 58 18 4 32 23 roll cuadrado hueco
metal Metallic_Yoink metal 2 67 55 42 4 64 36 chop metálico
og OG_Riddim comb 0 87 56 22 4 37 25 hit clásico hueco
quarter Quarter_Wobble roller 3 55 42 31 4 27 16 roll sincopado
hollow Hollow_Bass notch 3 25 50 22 2 33 21 leg oscuro
sub Riddim_Sub sub 0 3 39 8 4 4 4 deep mono
comb Comb_Riddim comb 2 42 45 33 8 39 28 roll peine
robot Robot_Stab glitch 4 52 53 39 8 44 24 hit robot digital
laser Laser_Yoink yoink 3 71 56 35 4 50 21 chop vocal láser
triplet Triplet_Wobble roller 0 89 40 39 4 33 29 roll tresillo
sustain Sustain_Square pulse 0 96 64 12 2 17 27 leg sostenido
deep Deep_Riddim form 3 32 38 21 2 31 17 deep oscuro
clock Clock_Donk fm 1 34 51 26 4 64 23 hit donk
goo Goo_Valve yoink 2 32 33 46 2 39 19 chop vocal
spine Spine_Line notch 0 97 48 32 8 26 20 roll hueco
#colour
prism Prism_Bass prism 1 57 62 26 4 32 18 roll armónico cristal
crystal Crystal_Growl fm 4 63 53 33 4 33 17 chop cristal
glass Liquid_Glass bell 3 35 66 25 4 36 7 bell líquido
harmonic Harmonic_Reese reese 1 69 54 22 2 32 17 leg ancho
rainbow Rainbow_Wobble prism 4 48 51 39 8 31 16 roll brillante
stab Colour_Stab stab 1 54 45 38 4 39 13 stab acorde corto
spectral Spectral_Bloom spectral 4 61 65 27 2 51 8 bloom espectral
bubble Bubble_Bass form 1 27 46 34 4 28 10 chop burbuja vocal
shimmer Shimmer_Bass prism 3 69 63 24 8 35 12 leg aire
metal Metallic_Chords chord 3 75 66 21 4 47 12 keys afilado fm
future Future_Riddim comb 4 62 53 31 4 44 15 roll brillante
hyper Hyper_Lead lead 4 78 67 19 8 36 13 riff brillante ancho
pluck Glass_Pluck pluck 1 39 51 33 8 31 9 pick cristal
bell Digital_Bell bell 2 27 75 16 4 41 7 bell fm digital
dream Dream_Chords chord 1 43 58 18 2 29 5 keys suave
aurora Aurora_Pad pad 4 34 49 24 1 38 5 bloom ancho suave
pearl Pearl_Cascade arp 4 53 52 32 16 35 6 pick armónico
halo Halo_Refract spectral 1 45 57 31 2 44 4 swell cristal
spray Chromatic_Spray grain 4 23 57 29 8 42 14 roll granular
#latin
pluck Latin_Pluck pluck 0 60 43 31 4 26 5 pick tropical
perreo Perreo_Bass glide 0 34 36 23 4 18 14 chop grave seco
sub Reggaetón_Sub sub 0 6 40 14 2 9 3 deep limpio
marimba Tropical_Marimba bell 1 22 44 32 4 17 5 pick madera
dark Dark_Bell_Urbana bell 3 37 50 21 2 24 8 bell urbano oscuro
808 Latin_808 glide 0 8 43 12 4 12 11 leg profundo glide
brass Analog_Brass brass 0 66 47 29 4 27 10 stab cálido
romance Romantic_Keys keys 1 30 55 17 2 18 6 keys suave
caribe Caribbean_Lead flute 0 48 66 24 4 32 7 riff aire
saw Perreo_Saw saw 0 64 59 27 8 22 19 big ancho
neo Neoperreo_Reese reese 3 49 46 31 4 29 25 roll oscuro
space Space_Pluck pluck 4 44 52 36 8 28 7 pick eco
flute Digital_Flute flute 1 31 68 16 4 35 4 riff aire
summer Summer_Pad pad 1 38 55 21 2 25 3 bloom cálido
arp Bell_Arp arp 3 43 61 24 8 34 8 pick rítmico
night Dark_Atmosphere drone 2 26 42 22 1 32 6 swell oscuro
sol Sol_de_Noche chord 1 44 52 14 2 18 7 keys cálido
chicle Chicle_Bass roller 0 53 38 23 4 23 16 roll flexible
palm Palma_Corta pluck 3 52 47 37 8 35 11 chop tropical
#liquid
tideglass Tide_Glass pluck 3 34 58 35 4 29 8 chop mseg cristal doble
drift Drift_Canopy chord 1 40 57 13 2 18 4 big mseg aire arco
#dnb
dash Dash_Roller roller 1 50 45 22 8 23 15 roll mseg doble percusión
wake Night_Wake reese 0 62 49 21 2 34 14 leg mseg ola ancho
#neuro
axis Axis_FM fm 3 20 53 27 4 31 18 hit mseg metálico rebote
gasket Gasket_Pluck pluck 2 61 48 36 8 42 15 chop mseg síncopa
`;

const art={
 deep:[6,335,86,108], leg:[7,320,77,145], roll:[4,147,71,83], hit:[3,177,27,68],
 riff:[10,265,70,155], chop:[4,152,48,95], pick:[3,212,14,167], bloom:[330,870,74,900],
 big:[17,400,82,290], stab:[4,243,32,123], keys:[11,690,47,440], bell:[3,790,17,615], swell:[550,960,63,1140]
};
const types={sub:'Sub',glide:'Sub',organ:'Teclas',brass:'Acorde',pluck:'Pluck',pad:'Pad',lead:'Lead',saw:'Lead',chord:'Acorde',arp:'Arp',keys:'Teclas',bell:'Campana',flute:'Lead',dust:'Textura',drone:'Atmósfera',spectral:'Pad'};
const tech={fm:'FM',bell:'FM',metal:'RM',glitch:'RM',grain:'Granular',spectral:'Espectral',comb:'Comb',bode:'Bode',notch:'Notch',prism:'Morph',form:'Formante',yoink:'Formante',reese:'Unísono',saw:'Unísono',glide:'Glide'};
const lockNames={sub:'Sub',pitch:'Afinación',volume:'Nivel',osc:'Osciladores',envelope:'Envolventes',mod:'Modulación',fx:'Filtro y FX'};
const aliases={neuro:'neurofonk',half:'half time',colour:'color bass',latin:'reggaeton regueton regaton reggaeton perreo'};
function references(genre,model){
 const words=[];
 if(['dnb','dance','jump','liquid','neuro'].includes(genre))words.push('drum and bass drum bass');
 if(genre==='neuro'&&['reese','notch','fm','form','comb'].includes(model))words.push('noisia');
 if(['neuro','half'].includes(genre)&&['glitch','grain','metal','bode','pluck','spectral'].includes(model))words.push('koan sound');
 if(genre==='colour')words.push(['prism','pluck','bell','stab','chord'].includes(model)?'chime':'au5');
 return words.join(' ')
}
const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function hash(str){
 let n=2166136261;
 for(const c of str)n=Math.imul(n^c.charCodeAt(0),16777619);
 return n>>>0;
}
function rng(str){
 let n=hash(str);
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
let catalogue;
function list(){
 if(catalogue)return catalogue;
 let genre;const result=[];
 for(const line of score.trim().split('\n')){
  if(line[0]==='#'){genre=line.slice(1).trim();continue;}
  const [slug,title,model,w,pos,cut,sweep,clock,tone,drive,env,...tags]=line.trim().split(/\s+/);
  const [style,bpm,root]=genres[genre],id=genre+'.'+slug+'.01',label=title.replaceAll('_',' ');
  let kind=types[model]||'Bajo';
  if((model==='organ'&&genre==='dnb')||(model==='blade'&&env!=='riff'))kind='Bajo';
  if(model==='blade'&&env==='riff')kind='Lead';
  if(genre==='colour'&&model==='stab')kind='Acorde';
  const bass=kind==='Bajo'||kind==='Sub',chords=['Teclas','Pad','Acorde'].includes(kind);
  const technique=tech[model]||'WT',role=kind==='Sub'?'Base':bass||env==='big'?'Drop':chords||env==='swell'?'Fondo':'Melodía';
  const cpu=['saw','grain','spectral','bode','pad','hoover'].includes(model)?'Alta':chords||['reese','notch','fm','prism','lead','metal','glitch'].includes(model)?'Media':'Baja';
  const search=normalize([label,id,style,kind,technique,role,...tags,references(genre,model),aliases[genre]||'',bass?'bass':''].join(' '));
  result.push(Object.freeze({id,genre,style,bpm,root,label,model,w:+w,pos:+pos,cut:+cut,sweep:+sweep,clock:+clock,tone:+tone,drive:+drive,env,tags:tags.join(' '),kind,bass,chords,technique,role,cpu,search}));
 }
 return catalogue=Object.freeze(result);
}
function find(id){return list().find(e=>e.id===id);}
function search({query='',genre,kind,tag,cpu,role,technique}={}){
 const words=normalize(query).split(' ');
 return list().filter(e=>(!genre||genre===e.genre||normalize(genre)===normalize(e.style))&&
  (!kind||kind===e.kind)&&(!cpu||cpu===e.cpu)&&(!role||role===e.role)&&(!technique||technique===e.technique)&&
  (!tag||e.tags.split(' ').includes(tag))&&words.every(x=>e.search.includes(x)));
}
// Patterns use sixteenth notes, irrespective of playback tempo.
const rhythm={
 dnb:[[0,3,6,10,12],[0,4,7,10,14]],dance:[[0,4,6,10,12,15],[0,3,7,8,12]],
 jump:[[0,2,6,10,11,14],[0,6,8,11,14]],liquid:[[0,3.1,7,11,14],[0,6,9.1,12]],
 neuro:[[0,3,5,6,10,13,15],[0,2,6,9,10,14]],half:[[0,3.15,7,10,14],[0,5,6,10,13.12]],
 dub:[[0,3,4,7,10,12,14],[0,4,6,8,14]],riddim:[[0,4,8,12],[0,4,8,10,12,15]],
 colour:[[0,3,6,8,11,14],[0,4,7,10,12,15]],latin:[[0,3,6,8,11,14],[0,3,7,10,12,14]]
};
function demo(e){
 const rnd=rng(e.id+' phrase'),take=arr=>arr[Math.floor(rnd()*arr.length)];
 const long=e.env==='bloom'||e.env==='swell',latin=e.genre==='latin';
 let steps=long?[0]:e.chords?[0,latin?6:8,latin?11:13]:e.kind==='Arp'?[0,2,4,6,8,10,12,14]:take(rhythm[e.genre]||rhythm.dnb);
 if(e.id==='riddim.triplet.01')steps=[0,8/3,16/3,8,32/3,40/3];
 if(e.env==='leg'||e.env==='deep')steps=[0,take([5,6,7]),10,14];
 // Keep downbeats and triplets intact. Phrase endings and pickups depend on the patch.
 if(!long&&e.id!=='riddim.triplet.01'&&steps.length>2){
  const rhythms=rng(e.id+' pickups');
  steps=steps.map((s,i)=>{
   if(!i||s%4===0&&e.genre==='riddim')return s;
   const shift=[-1,0,0,.5,1][Math.floor(rhythms()*5)];
   return Math.min(15.5,Math.max(steps[i-1]+.75,Math.min((steps[i+1]??16)-.75,s+shift)))
  }).sort((a,b)=>a-b).filter((s,i,a)=>!i||s-a[i-1]>=.5);
 }
 const offsets=e.bass?[0,0,3,5,7,12,-2]:[0,3,5,7,10,12,15],notes=[];
 const base=e.root+(e.kind==='Sub'?-12:e.bass||e.env==='swell'?0:e.chords?12:24);
 steps.forEach((s,i)=>{
  const span=(steps[i+1]??16)-s;
  const d=long?15:Math.max(.35,span*(e.env==='leg'||e.env==='deep'?.99:e.env==='hit'||e.env==='pick'?.56:.76+.17*rnd()));
  const shift=i===0?0:e.chords?[0,-2,-5][i]:take(offsets);
  const voicing=e.chords?(i===0?take([[0,3,7],[0,7,15],[0,3,10]]):[0,4,7]):[0];
  for(const interval of voicing)notes.push([s,+d.toFixed(3),base+shift+interval,Math.round((i?86:103)+rnd()*18)]);
 });
 return notes;
}
const macroLabels={noiseLevel:'Ruido',noisePitch:'Tono N',noisePan:'Pan N',noiseWidth:'Ancho N',noiseColor:'Color N',F1cut:'Filtro',Apos:'Onda',F1res:'Reso',F1fat:'Cuerpo',F1drive:'Drive',F1pan:'Pan',F1mix:'Mezcla',Aamount:'Warp',AmorphAmt:'Morph',AsmpPos:'Grano',Adet:'Detune',Alevel:'Nivel',F1level:'Salida',Blevel:'Capa B',bModADepth:'Cruce',lfoDepth:'Pulso',reverb:'Sala',delay:'Eco',dist:'Furia',bodeMix:'Bode',chorus:'Ancho'};
function macros(state){
 return Array.from({length:8},(_,i)=>{
  const id='M'+(i+1),target=state.routes.find(r=>r[0]===id)?.[1];
  return {id,target,label:macroLabels[target]||target||'Libre',value:state.patch['macro'+(i+1)]};
 });
}
function options(input={}){
 const {seed=1,variation=0,lock=['sub','pitch','volume'],macros:values={}}=input;
 if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295||![0,10,25,50,80].includes(variation))throw Error('Semilla o intensidad inválida');
 if(!Array.isArray(lock)||lock.length>7||lock.some(x=>typeof x!=='string'||!Object.hasOwn(lockNames,x)))throw Error('Bloqueo desconocido');
 if(!values||typeof values!=='object'||Array.isArray(values)||Object.entries(values).some(([k,v])=>!/^m[1-8]$/i.test(k)||!Number.isInteger(v)||v<0||v>100))throw Error('Macros M1 a M8 de 0 a 100');
 return {seed,variation,lock,macros:values};
}
function vary(p,e,o){
 if(!o.variation)return;
 const delta=(group,key,spread)=>{
  if(o.lock.includes(group))return;
  const spec=window.s3SerumApi.D[key],r=rng(e.id+'|'+o.seed+'|'+key)();
  const adjust=Math.round((r*2-1)*spread*o.variation/100);
  p[key]=Math.min(spec.max,Math.max(spec.min,p[key]+adjust));
 };
 const protectedSub=e.kind==='Sub'&&o.lock.includes('sub');
 if(p.subOn)delta('sub','subLevel',12);
 delta('pitch','Afine',9);delta('volume','master',6);
 if(!protectedSub)delta('osc',p.Amode===2?'AsmpPos':'Apos',30);
 if(p.Auni>1)delta('osc','Adet',14);
 if(p.Bon)delta('osc','Bpos',24);
 delta('envelope','decay',p.decay*.55);delta('envelope','release',p.release*.4);
 delta('mod','lfoDepth',30);delta('mod','lfoPhase',122);
 delta('fx','F1cut',26);delta('fx','F1res',16);delta('fx','F1drive',12);
}
// Individual output trims are calibrated against the native offline renderer.
const trims={
 'dnb.splice.01':40,'dnb.orbit.01':57,'dnb.deck.01':84,
 'dance.glare.01':42,'dance.flight.01':50,'dance.summit.01':32,
 'jump.honks.01':84,'jump.spring.01':67,'jump.stutter.01':35,
 'liquid.dawn.01':30,'liquid.rush.01':34,'liquid.cotton.01':29,
 'neuro.reactor2.01':76,'neuro.hydro.01':84,'neuro.vortex.01':56,
 'half.air.01':48,'half.flux.01':35,'half.knock.01':51,
 'dub.jaw.01':47,'dub.chase.01':36,'dub.siren.01':71,
 'riddim.clock.01':37,'riddim.goo.01':84,'riddim.spine.01':58,
 'colour.pearl.01':46,'colour.halo.01':29,'colour.spray.01':54,
 'latin.sol.01':27,'latin.chicle.01':47,'latin.palm.01':36,
 'dnb.pure.01':51,'dnb.classic.01':45,'dnb.rolling.01':39,'dnb.fm.01':37,'dnb.jungle.01':36,
 'dnb.short.01':45,'dnb.hoover.01':41,'dnb.rave.01':40,'dnb.organ.01':51,'dnb.pluck.01':65,
 'dnb.deep.01':88,'dnb.square.01':47,'dance.festival.01':88,'dance.anthem.01':57,'dance.reese.01':37,
 'dance.punch.01':45,'dance.bright.01':49,'dance.clean.01':49,'dance.wide.01':31,'dance.womp.01':27,
 'dance.saw.01':42,'dance.melodic.01':44,'dance.brass.01':33,'dance.emotion.01':52,'jump.foghorn.01':63,
 'jump.womp.01':75,'jump.screech.01':51,'jump.bounce.01':46,'jump.yoy.01':88,'jump.horn.01':88,
 'jump.donk.01':46,'jump.dirty.01':29,'liquid.warm.01':37,'liquid.reese.01':37,'liquid.electric.01':26,
 'liquid.dream.01':87,'liquid.soul.01':26,'liquid.atmos.01':88,'liquid.analog.01':29,'liquid.deep.01':52,
 'liquid.velvet.01':53,'liquid.glass.01':61,'liquid.air.01':75,'liquid.rain.01':54,'liquid.tape.01':21,
 'liquid.organ.01':22,'liquid.swell.01':67,'liquid.arp.01':88,'neuro.reactor.01':34,'neuro.talk.01':70,
 'neuro.predator.01':25,'neuro.notch.01':46,'neuro.roller.01':27,'neuro.sub.01':49,'neuro.mech.01':27,
 'neuro.stab.01':88,'neuro.acid.01':43,'neuro.wet.01':41,'neuro.mid.01':37,'neuro.horn.01':65,
 'neuro.glitch.01':36,'neuro.laser.01':87,'neuro.comb.01':35,'neuro.mutation.01':34,'neuro.narrow.01':32,
 'neuro.wide.01':35,'neuro.insect.01':48,'neuro.hollow.01':35,'neuro.drone.01':35,'neuro.pluck.01':42,
 'neuro.scream.01':38,'neuro.machine.01':41,'half.elastic.01':32,'half.organic.01':68,'half.deep.01':34,
 'half.sub.01':38,'half.rubber.01':57,'half.creature.01':47,'half.glitch.01':52,'half.metal.01':43,
 'half.mutate.01':50,'half.liquid.01':80,'half.broken.01':65,'half.pluck.01':56,'half.pad.01':40,
 'half.bell.01':36,'half.drone.01':68,'half.texture.01':61,'dub.growl.01':27,'dub.talking.01':72,
 'dub.yoi.01':88,'dub.screech.01':55,'dub.sustain.01':27,'dub.heavy.01':36,'dub.metal.01':88,
 'dub.laser.01':49,'dub.wobble.01':34,'dub.saw.01':30,'dub.tear.01':30,'dub.robot.01':44,
 'riddim.square.01':38,'riddim.metal.01':88,'riddim.og.01':59,'riddim.quarter.01':46,'riddim.hollow.01':40,
 'riddim.sub.01':38,'riddim.comb.01':40,'riddim.robot.01':49,'riddim.laser.01':88,'riddim.triplet.01':41,
 'riddim.sustain.01':25,'riddim.deep.01':65,'colour.prism.01':86,'colour.crystal.01':47,'colour.glass.01':30,
 'colour.harmonic.01':43,'colour.rainbow.01':84,'colour.stab.01':31,'colour.spectral.01':24,'colour.bubble.01':88,
 'colour.shimmer.01':74,'colour.metal.01':25,'colour.future.01':48,'colour.hyper.01':51,'colour.pluck.01':45,
 'colour.bell.01':41,'colour.dream.01':24,'colour.aurora.01':48,'latin.pluck.01':59,'latin.perreo.01':59,
 'latin.sub.01':42,'latin.marimba.01':53,'latin.dark.01':34,'latin.808.01':39,'latin.brass.01':44,
 'latin.romance.01':28,'latin.caribe.01':37,'latin.saw.01':57,'latin.neo.01':46,'latin.space.01':49,
 'latin.flute.01':46,'latin.summer.01':43,'latin.arp.01':54,'latin.night.01':76,
};
const gestures={
 'liquid.tideglass.01':[[0,0,0],[4,.92,-.5],[95,.23,-.6],[157,.52,.35],[455,.06,-.4]],
 'liquid.drift.01':[[0,0,0],[70,.78,-.3],[230,.62,.4],[630,.95,.3],[1080,.7,-.5]],
 'dnb.dash.01':[[0,0,0],[6,.94,-.5],[74,.3,-.1],[91,.85,.2],[217,.55,-.45]],
 'dnb.wake.01':[[0,0,0],[18,.75,-.6],[180,.48,.45],[380,.92,-.3],[700,.62,.3]],
 'neuro.axis.01':[[0,0,0],[3,.96,-.3],[41,.26,-.5],[66,.71,.4],[170,.15,-.35]],
 'neuro.gasket.01':[[0,0,0],[7,.87,-.45],[57,.19,-.3],[123,.24,0],[135,.72,.55],[270,.09,-.3]]
};
function state(e,input){
 if(!e)throw Error('Preset desconocido');
 const o=options(input),s=window.s3SerumApi.initialSynthState(),p=s.patch,r=s.routes;
 const {model:m,env,w,pos,cut,sweep,clock,tone,drive,bass,chords}=e;
 const has=(...names)=>names.includes(m),sub=e.kind==='Sub',air=env==='bloom'||env==='swell';
 const [attack,decay,sustain,release]=art[env];
 const lp=has('form','yoink','horn')?4:has('comb')?5:has('notch')?3:has('metal','prism')?6:0;
 const lit=has('saw','hoover','lead','pad','reese','notch','brass','blade','drone');
 const unison=m==='saw'?7:m==='hoover'?5:lit?3:1;
 Object.assign(p,{
  oscQuality:1,wtInterpolation:1,outputClean:1,driveOversampling:drive>30?2:1,
  Aon:1,Awave:w,Apos:pos,Auni:unison,Adet:lit?tone:0,Awidth:lit?(e.tags.includes('estrecho')?24:bass?62:94):0,
  Ablend:lit?72:0,Alevel:sub?82:chords?55:68,Arand:chords?17:0,Aphase:bass?0:35,
  F1on:1,F1type:lp,F1cut:cut,F1res:sub?4:Math.min(48,9+Math.round(tone*.59)),F1mix:lp?74:100,
  F1drive:Math.round(drive*.52),F1fat:sub?0:Math.round(drive*.31),
  subOn:+(bass&&!sub),subDirect:1,subOct:-1,subLevel:bass&&!sub?38:0,
  attack,decay,sustain,release,e2a:air?285:4,e2d:Math.round(decay*.81),e2s:air?47:9,e2r:release,
  lfoSync:1,lfoRate:clock,lfoTrip:+(e.id==='riddim.triplet.01'),lfoDepth:sub?16:58,
  lfoShape:has('pulse','glitch')?2:has('roller','comb','arp')?1:0,
  mono:+bass,poly:bass?1:chords?8:5,legato:+(env==='leg'||m==='glide'),glide:m==='glide'?84:env==='leg'?39:0,
  master:trims[e.id]??(chords?28:35)
 });
 if(has('fm','metal','bell','glitch')||e.id==='colour.metal.01'){
  Object.assign(p,{Bon:1,Bwave:has('metal','glitch')?3:0,Bpos:has('bell')?0:19,Blevel:has('bell')?12:7,
   Boct:has('bell')?2:1,Bsemi:has('metal')?6:7,Bfine:has('bell','glitch')?11:0,
   bModAMode:has('metal','glitch')?2:1,bModADepth:tone});
  r.push(['ENV2','bModADepth',has('bell')?27:17]);
 }else if(has('prism','keys','organ','hoover','horn','brass','drone')){
  Object.assign(p,{Bon:1,Bwave:has('prism','hoover')?4:0,Bpos:has('brass','hoover')?64:15,
   Boct:has('hoover','drone')?-1:1,Bsemi:has('prism','organ')?7:0,Blevel:has('horn')?30:22,Bfine:has('keys','brass')?-6:0});
  if(m==='prism')Object.assign(p,{AmorphMode:1,AmorphAmt:tone,AmorphPos:42});
 }else if(has('yoink','blade','form','pulse','comb','roller','pluck','arp')){
  Object.assign(p,{Awarp:has('yoink','blade')?2:1,Aamount:tone});
  r.push(['ENV2','Aamount',17]);
 }
 if(has('dust','flute','drone'))Object.assign(p,{noiseOn:1,noiseLevel:has('dust')?27:6,noiseColor:1,noiseRoute:1});
 if(m==='spectral')Object.assign(p,{Amode:3,AspectralSource:0,AmorphMode:2,AmorphAmt:tone});
 if(m==='grain')Object.assign(p,{Amode:2,AsmpName:'Vigilio · Núcleo granular',AsmpPos:pos,AgrnDens:19,AgrnLen:106,AgrnSpread:tone,AsampleRoot:48,Bon:1,Bwave:1,Bpos:28,Blevel:19});
 if(has('bode'))Object.assign(p,{fxBodeOn:1,bodeShift:tone*2,bodeMix:33,bodeFeed:9,bodeSingleSide:1,bodeAlignSsb:1});
 if(has('horn','hoover','glide','stab'))r.push(['ENV2','Apitch',m==='glide'?5:12]);
 if(has('notch','prism','reese','glitch','dust','spectral')){
  Object.assign(p,{lfo2Sync:1,lfo2Rate:clock===1?2:1,lfo2Depth:44,lfo2Phase:53});
  r.push(['LFO2',m==='prism'||m==='spectral'?'AmorphAmt':'Apos',22]);
 }
 const moving=bass&&!sub&&env!=='hit';
 r.push(['LFO1','F1cut',moving||air?sweep:Math.max(3,Math.round(sweep*.27))],
  ['ENV2','F1cut',moving?9:sweep],['VEL','F1cut',sub?3:9]);
 const wave=m==='grain'?'AsmpPos':'Apos';
 if(moving||air)r.push(['LFO1',wave,m==='roller'?-18:16]);
 if(drive>=10&&!sub){
  Object.assign(p,{dist:drive,distType:has('blade','metal')?2:0,distMix:42});
  s.fxChain.push('DISTORTION');
 }
 if(m==='bode')s.fxChain.push('BODE');
 if(chords||has('saw','flute','lead','prism','hoover')){
  p.chorus=air?26:13;s.fxChain.push('CHORUS');
 }
 if(!bass){
  if(!chords){p.delay=env==='pick'?17:11;p.delayTime=Math.round(45000/e.bpm);p.feedback=19;s.fxChain.push('DELAY');}
  p.reverb=air?32:chords?18:13;s.fxChain.push('CONVOLVE');
 }
 const texture=p.bModAMode?'bModADepth':p.Awarp?'Aamount':p.AmorphMode?'AmorphAmt':lit?'Adet':p.Bon?'Blevel':'F1fat';
 const targets=['F1cut',wave,'F1res',texture,'F1drive','F1mix',m==='bode'?'bodeMix':p.dist?'dist':p.chorus?'chorus':p.delay?'delay':'F1level',bass?'Alevel':'reverb'];
 const amt=[e.cut>67?-29:28,pos>=66?-36:32,23,20,22,-35,17,bass?-25:26];
 targets.forEach((target,i)=>r.push(['M'+(i+1),target,target==='F1level'?-20:amt[i]]));
 vary(p,e,o);
 const points=gestures[e.id];
 if(points)p.lab={...p.lab,mseg:{ENV1:{on:true,points:points.map(pt=>pt.slice()),tail:-.25}}};
 for(const [k,v] of Object.entries(o.macros))p['macro'+k[1]]=v;
 return s;
}
// A one-second synthetic grain source. No project asset IDs, network, or PCM in presets.
const grains=new WeakMap();
function grain(c){
 if(!grains.has(c)){
  const b=c.createBuffer(1,c.sampleRate,c.sampleRate),out=b.getChannelData(0);
  for(let i=0;i<out.length;i++){
   const t=i/c.sampleRate,a=2*Math.PI*130.812783*t;
   out[i]=.48*Math.sin(a+(2+1.7*Math.sin(t*12))*Math.sin(3*a))+.23*Math.sin(2*a)+.13*Math.sin(7*a);
  }
  grains.set(c,b);
 }
 return grains.get(c);
}
function describe(e){
 const {id,label,style,kind,bpm,cpu,role,technique,tags}=e;
 return {id,label,style,kind,bpm,cpu,role,technique,tags};
}
function detail(e,input={}){
 const s=state(e,input);
 return {...describe(e),macros:macros(s),routes:s.routes,fx:s.fxChain,demo:demo(e),locks:Object.keys(lockNames)};
}
function macroName(key,routes){
 if(!routes?.length)return;
 const m='M'+key.slice(5),r=routes.find(x=>x[0]===m&&!x[4]);
 return r&&Object.hasOwn(macroLabels,r[1])?m+' '+macroLabels[r[1]]:undefined;
}
let stop=()=>{};
// Keep the personal bank portable. Media-linked patches belong in a VDAWPACK.
function requireValid(ok,msg='El banco contiene datos no válidos.'){
 if(!ok)throw Error(msg);
}
function validateState(raw){
 const api=window.s3SerumApi,init=api.initialSynthState(),matrix=api.productionMatrix();
 const p=raw?.patch,out=init.patch,range=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
 requireValid(p&&typeof p==='object'&&!Array.isArray(p)&&Object.hasOwn(p,'Aon'));
 for(const [k,v] of Object.entries(p)){
  if(Object.hasOwn(api.D,k)){
   const d=api.D[k];requireValid(range(v,d.min,d.max)&&(!(d.step===1)||Number.isInteger(v)),'Parámetro inválido · '+k);
   out[k]=v;
  }else if(k==='lab'){
   out.lab=window.VigilioSynthLab.clean(v);
   requireValid(out.lab&&!window.VigilioSynthLab.refs(out).length,'Usa .vdawpack para transferir zonas de audio.');
  }else if(k==='modPatch'){
   const rack=api.readModPatch(v);requireValid(rack,'Conexiones modulares no válidas.');out[k]=rack;
  }else if(k==='oscMap'){
   for(const id of ['A','B','C','noise','sub']){
    const a=v?.[id];requireValid(Array.isArray(a)&&a.length===4&&a.every(x=>Number.isInteger(x)&&range(x,0,127)));
   }
   out[k]=api.normalizeOscMap(v);
  }else if(k==='modCurves'){
   const curves={};
   for(const [name,a] of Object.entries(v)){
    requireValid(/^(lfo[1-6]|velo|note)$/.test(name)&&Array.isArray(a)&&a.length===17&&a.every(x=>range(x,0,1)));
    curves[name]=a.slice();
   }
   out[k]=curves;
  }else if(/^[ABCN](smpId|wtId)$/.test(k)){
   requireValid(v==='','Este preset usa archivos externos. Guarda el proyecto como VDAWPACK para incluirlos.');
  }else if(/^[ABCN](smpName|wtName)$/.test(k)){
   requireValid(typeof v==='string'&&(v===''||v==='Vigilio · Núcleo granular'));out[k]=v;
  }else if(/^[ABCN](smpRev|wtNorm|wtFrames)$/.test(k)){
   requireValid(Number.isInteger(v)&&range(v,0,256));out[k]=v;
  }else throw Error('Dato de preset no admitido · '+k.slice(0,40));
 }
 requireValid(Array.isArray(raw.routes)&&raw.routes.length<=64);
 init.routes=raw.routes.map(r=>{
  requireValid(Array.isArray(r)&&r.length<=5&&matrix.sources.includes(r[0])&&matrix.destinations.includes(r[1])&&Number.isInteger(r[2])&&range(r[2],-100,100));
  const a=r.slice(0,3);
  if(r[3]!=null){
   requireValid(Array.isArray(r[3])&&r[3].length>=2&&r[3].length<=64);
   a[3]=r[3].map(pt=>{
    requireValid(range(pt?.x,0,1)&&range(pt?.y,0,1)&&range(pt.c??0,-.95,.95));
    return {x:pt.x,y:pt.y,c:pt.c??0};
   });
  }
  if(r[4])a[4]=1;
  return a;
 });
 const fx=raw.fxChain;
 requireValid(Array.isArray(fx)&&fx.length<=8&&new Set(fx).size===fx.length&&fx.every(x=>['DISTORTION','BODE','CHORUS','EQ','COMPRESSOR','DELAY','CONVOLVE','FILTER FX'].includes(x)));
 init.fxChain=fx.slice();
 return init;
}
const prefix='vigilio.synth.browser.1.';
function readStored(key,fallback){
 try{return JSON.parse(localStorage.getItem(prefix+key)??'null')??fallback;}catch{return fallback;}
}
function persist(key,data){
 try{localStorage.setItem(prefix+key,JSON.stringify(data));}
 catch{throw Error('Sin espacio local. Exporta tus sonidos y libera almacenamiento.');}
}
function savedEntry(item){
 requireValid(typeof item?.label==='string'&&item.label.trim().length>0&&item.label.length<=60);
 const label=item.label.trim(),local=validateState(item.state);
 const id='local.'+hash(JSON.stringify([label,local])).toString(36);
 return {...list()[0],id,label,local,style:'Mi banco',genre:'local',kind:'Personal',role:'Personal',cpu:'—',technique:'Synth',tags:'',search:normalize('personal '+label),bpm:item.bpm>=40&&item.bpm<=240?Math.round(item.bpm):120,root:48,bass:false,env:'riff'};
}
function encode(items){
 return {format:'vigilio.synth-bank',version:1,items:items.map(e=>({label:e.label,state:e.local,bpm:e.bpm}))};
}
function decode(data){
 requireValid(data?.format==='vigilio.synth-bank'&&data.version===1&&Array.isArray(data.items)&&data.items.length<=96);
 return data.items.map(savedEntry);
}
function differences(a,b){
 const diffs=[];
 for(const key of Object.keys(window.s3SerumApi.D)){
  if(a.patch[key]!==b.patch[key])diffs.push([key,a.patch[key],b.patch[key]]);
 }
 for(const k of ['oscMap','modCurves','modPatch','lab']){
  if(JSON.stringify(a.patch[k]||{})!==JSON.stringify(b.patch[k]||{}))diffs.push([k,'Mapa','Modificado']);
 }
 if(JSON.stringify(a.fxChain)!==JSON.stringify(b.fxChain))diffs.push(['FX',a.fxChain.join(' · ')||'—',b.fxChain.join(' · ')||'—']);
 const routeMap=s=>Object.fromEntries(s.routes.map((r,i)=>[i,r[0]+' → '+r[1]+' '+r[2]+(r[4]?' OFF':'')+(r[3]?' · curva':'')]));
 const x=routeMap(a),y=routeMap(b);
 for(let i=0;i<Math.max(a.routes.length,b.routes.length);i++){
  if(JSON.stringify(a.routes[i])!==JSON.stringify(b.routes[i]))diffs.push(['Ruta '+(i+1),x[i]||'—',y[i]||'—']);
 }
 return diffs;
}
function audition(io,onStatus){
 // One render at a time, with only the latest request allowed to start playback.
 let generation=0,queued=Promise.resolve(),active=null,busy=false,cache=new Map();
 function halt(){
  generation++;busy=false;
  if(active){
   const {node,amp,ctx}=active,t=ctx.currentTime;active=null;
   amp.gain.cancelScheduledValues(t);
   amp.gain.setValueAtTime(amp.gain.value,t);amp.gain.linearRampToValueAtTime(0,t+.015);
   node.stop(t+.02);
  }
  onStatus(false,'');
 }
 async function play(s,notes,bpm,name){
  halt();
  const token=generation;
  busy=true;onStatus(true,'Preparando · '+name);
  try{
   const {ctx,target}=io.output();
   if(ctx.state!=='running')await ctx.resume();
   if(token!==generation)return;
   const key=JSON.stringify([s,notes,bpm]);
   const start=async()=>{
    if(token!==generation)return;
    let b=cache.get(key);
    if(!b){
     const bars=Math.max(1,Math.min(2,Math.ceil(Math.max(...notes.map(n=>n[0]+n[1]))/16)));
     b=await window.s3SerumApi.render(s.patch,s.routes,notes,bpm,bars,s.fxChain);
     if(token!==generation)return;
     if(cache.size===2)cache.delete(cache.keys().next().value);
     cache.set(key,b);
    }
    let peak=0;
    for(let c=0;c<b.numberOfChannels;c++){
     const data=b.getChannelData(c);for(const v of data)peak=Math.max(peak,Math.abs(v));
    }
    requireValid(Number.isFinite(peak)&&peak>.00001,'Sin señal. Prueba otra octava u otro preset.');
    const node=ctx.createBufferSource(),amp=ctx.createGain(),now=ctx.currentTime;
    node.buffer=b;node.connect(amp).connect(target);
    amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(Math.min(.8,.45/peak),now+.004);
    node.onended=()=>{
     node.disconnect();amp.disconnect();
     if(token===generation){active=null;busy=false;onStatus(false,'');}
    };
    node.start();active={node,amp,ctx};onStatus(true,'Escuchando · '+name);
   };
   queued=queued.catch(()=>{}).then(start);
   await queued;
  }catch(err){if(token===generation){busy=false;onStatus(false,err.message);}}
 }
 return {halt,play,get busy(){return busy;},clear(){halt();cache.clear();}};
}

const styles=`
#vdBank{--bg:var(--vd-bg);--base:var(--vd-panel);--edge:var(--vd-border);--ink:var(--vd-text);--dim:var(--vd-muted);--a:var(--vd-hl);--soft:color-mix(in srgb,var(--a) 12%,var(--base));--lift:color-mix(in srgb,var(--ink) 4%,var(--base));--accent:color-mix(in srgb,var(--a) 75%,var(--ink));box-sizing:border-box;background:var(--base);color:var(--ink);padding:0;margin:auto;position:fixed;inset:0;width:min(1020px,96vw);max-width:none;height:min(650px,94dvh);max-height:none;border:1px solid var(--edge);border-radius:14px;box-shadow:0 20px 90px #0008;font:12px/1.45 system-ui,sans-serif;overflow:hidden}
#vdBank::backdrop{background:rgba(3,7,14,.65)}
#vdBank[open]{display:flex;flex-direction:column}
#vdBank *{box-sizing:border-box;min-width:0}
#vdBank [hidden]{display:none!important}
#vdBank :is(button,select,input){font:inherit;color:inherit;max-width:100%;border-radius:6px;min-height:32px;margin:0;padding:5px 9px;background:var(--lift);border:1px solid var(--edge);white-space:nowrap}
#vdBank option{color:var(--ink);background:var(--base)}
#vdBank button{cursor:pointer;font-weight:550;display:inline-flex;align-items:center;justify-content:center;gap:6px}
#vdBank :is(button,select):disabled{opacity:.48;cursor:default}
#vdBank button:hover:not(:disabled),#vdBank [aria-pressed=true],#vdBank .chosen{background:var(--soft);color:var(--accent);border-color:var(--a)}
#vdBank :focus-visible{outline:2px solid var(--a);outline-offset:-2px}
#vdBank .bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#vdBank header,#vdBank footer,#vdBank .tools{padding:13px 16px;flex:none;border-bottom:1px solid var(--edge)}
#vdBank header{gap:12px}
#vdBank .logo{width:34px;height:34px;display:grid;place-items:center;color:var(--accent);border-radius:9px;background:var(--soft)}
#vdBank .grow{flex:1}
#vdBank b,#vdBank strong{font-weight:650}
#vdBank .faint,#vdBank small{font-size:11px;color:var(--dim)}
#vdBank .headline{font-size:15px;font-weight:670;letter-spacing:-.35px}
#vdBank .cut{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
#vdBank .box{position:relative}
#vdBank .float{position:absolute;right:0;top:calc(100% + 10px);width:min(320px,83vw);padding:14px;background:var(--base);color:var(--ink);border:1px solid var(--edge);border-radius:10px;z-index:4;box-shadow:0 10px 30px #0006}
#vdBank .float .bar{margin:10px 0}
#vdBank .float input{width:100%}
#vdBank .tools{display:grid;grid-template-columns:1.6fr repeat(5,1fr);gap:7px;background:var(--lift);padding-block:10px}
#vdBank .tools :is(select,input){width:100%;background:var(--base);text-overflow:ellipsis}
#vdBank .layout{display:grid;grid-template-columns:178px minmax(255px,1fr) minmax(326px,1.12fr);min-height:0;flex:1;overflow:hidden}
#vdBank nav,#vdBank aside,#vdBank #sbResults{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:9px}
#vdBank nav{border-right:1px solid var(--edge)}
#vdBank nav button{min-height:28px;padding-block:4px;width:100%;justify-content:space-between;background:transparent;border-color:transparent;font-weight:500}
#vdBank nav .sect,#vdBank .cap{font-weight:650;text-transform:uppercase;letter-spacing:.09em;font-size:10px;color:var(--dim)}
#vdBank nav .sect{padding:16px 9px 6px}
#vdBank .center{display:flex;flex-direction:column;min-height:0;background:var(--bg)}
#vdBank .center>.bar{padding:9px 14px 3px}
#vdBank #sbResults{padding:5px 6px 8px 10px;flex:1}
#vdBank .result{display:grid;grid-template-columns:1fr 34px;align-items:center;gap:4px;border:1px solid transparent;border-radius:7px;margin:2px 0;padding:2px 4px}
#vdBank .result:hover{background:var(--lift)}
#vdBank .result.chosen{border-color:color-mix(in srgb,var(--a) 52%,var(--edge));background:var(--soft)}
#vdBank .result button{background:none;border:none;color:inherit}
#vdBank .result .sound{display:grid;grid-template-columns:26px 1fr 58px;gap:6px;text-align:left;padding:4px}
#vdBank .sound small{display:block;font-weight:400}
#vdBank .sound .kind{justify-self:end;font-size:10px;opacity:.87}
#vdBank .star{font-size:17px;color:var(--dim)}
#vdBank .star[aria-pressed=true]{color:#e8a329}
#vdBank .wave{display:flex;align-items:center;justify-content:center;gap:2px;height:22px;color:var(--accent)}
#vdBank .wave i{display:block;background:currentColor;width:2px;border-radius:3px}
#vdBank aside{padding:17px 16px 26px;border-left:1px solid var(--edge)}
#vdBank .detailName{font-weight:700;font-size:20px;letter-spacing:-.6px;overflow-wrap:anywhere;line-height:1.24;margin:4px 0}
#vdBank .muted{color:var(--dim)}
#vdBank .accent{color:var(--accent)}
#vdBank #sbPhrase{display:block;width:100%;height:62px;background:var(--bg);border-radius:6px;margin:11px 0 5px}
#vdBank .macrogrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:10px 0}
#vdBank .macrogrid label{display:block;border-radius:6px;background:var(--lift);padding:5px 6px;font-size:10px;cursor:help}
#vdBank .macrogrid output{float:right;color:var(--accent);font-variant-numeric:tabular-nums}
#vdBank input[type=range]{accent-color:var(--a);width:100%;height:14px;min-height:0;display:block;margin:4px 0 0;cursor:pointer;border:none;padding:0;background:none}
#vdBank input[type=checkbox]{width:14px;height:14px;min-height:14px;padding:0;accent-color:var(--a)}
#vdBank details{border-top:1px solid var(--edge);padding:9px 0}
#vdBank summary{font-weight:600;cursor:pointer;line-height:23px}
#vdBank .checks{display:flex;gap:8px 12px;flex-wrap:wrap;margin-top:9px}
#vdBank .checks label,#vdBank .check{display:flex;align-items:center;gap:6px;font-size:11px;cursor:pointer}
#vdBank .diff{display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:4px;word-break:break-word;font-size:11px;padding:4px 0;border-bottom:1px solid var(--edge)}
#vdBank footer{border-top:1px solid var(--edge);border-bottom:0;padding-block:10px}
#vdBank .primary,#vdBank .primary:hover:not(:disabled){background:var(--a);border-color:var(--a);color:var(--bg);font-weight:700}
#vdBank .listen{min-width:96px;color:var(--accent)}
#vdBank #sbStatus{min-height:16px;margin-top:6px;font-size:11px;overflow-wrap:anywhere}
#vdBank .empty{padding:18px;line-height:1.8}
@media(max-width:900px){
 #vdBank .layout{grid-template-columns:minmax(240px,1fr) minmax(285px,1fr);grid-template-rows:auto minmax(0,1fr)}
 #vdBank nav{display:flex;grid-column:1/-1;gap:3px;border:0;border-bottom:1px solid var(--edge);padding:6px}
 #vdBank nav button{width:auto;min-height:32px;flex:none}
 #vdBank nav .sect{display:none}
 #vdBank .tools{grid-template-columns:repeat(3,minmax(0,1fr))}
}
@media(max-width:620px),(max-height:480px){
 #vdBank{width:100vw;height:100dvh;border:0;border-radius:0;font-size:11px}
 #vdBank header,#vdBank footer,#vdBank .tools{gap:5px;padding:7px 9px}
 #vdBank .logo,#vdBank .hint{display:none}
 #vdBank .headline{font-size:13px}
 #vdBank .layout{grid-template-columns:1fr;grid-template-rows:auto clamp(155px,30dvh,210px) auto;overflow:auto}
 #vdBank aside{overflow:visible;padding:12px;border-left:0}
 #vdBank .center>.bar{padding:5px 12px}
 #vdBank .float{right:-32px;max-height:calc(100dvh - 75px);overflow:auto}
 #vdBank footer .bar>*{flex:auto}
 #vdBank footer .bar>.grow{display:none}
 #vdBank footer{padding-bottom:max(8px,env(safe-area-inset-bottom))}
 #vdBank #sbResults{padding:1px 7px}
 #vdBank :is(button,input,select){padding:5px 6px}
}
@media(max-height:480px){#vdBank[open]{display:block;overflow:auto}#vdBank .layout{overflow:visible}#vdBank footer{position:sticky;bottom:0;background:var(--base);z-index:1}}
`;

const markup=`
<header class="bar">
 <span class="logo"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9v6m4-9v12m5-15v18m5-14v10m4-8v6"/></svg></span>
 <div class="grow"><div class="headline" id="sbHeading">Vigilio Synth · Banco</div><small id="sbOwner" class="cut"></small></div>
 <div class="box">
  <button id="sbMore" aria-expanded="false" aria-controls="sbMenu">Mi banco ▾</button>
  <section id="sbMenu" class="float" hidden>
   <label for="sbSaveName"><b>Nombre del preset</b></label>
   <div class="bar"><input id="sbSaveName" maxlength="60" placeholder="Mi sonido"></div>
   <div class="bar"><button id="sbSave">Guardar pista</button><button id="sbSaveB">Guardar selección</button></div>
   <small>Guarda el Synth de la pista o el sonido B con sus ajustes. Para sonidos con archivos externos usa VDAWPACK.</small>
   <div class="bar"><button id="sbImport">Importar JSON</button><button id="sbExport">Exportar mi banco</button></div>
   <input type="file" id="sbFile" hidden accept=".json,application/json">
   <button id="sbDelete" hidden>Quitar de mi banco</button>
  </section>
 </div>
 <button id="sbClose" aria-label="Cerrar banco" title="Cerrar (Esc)">✕</button>
</header>
<div class="tools">
 <input id="sbSearch" type="search" aria-label="Buscar sonido" placeholder="Buscar Reese, FM…" autocomplete="off">
 <select id="sbKind" aria-label="Tipo de sonido"></select><select id="sbTag" aria-label="Carácter"></select>
 <select id="sbTech" aria-label="Técnica"></select><select id="sbRole" aria-label="Uso"></select>
 <select id="sbCpu" title="Coste aproximado según voces y efectos, sin medir el procesador" aria-label="Carga estimada"></select>
</div>
<div class="layout">
 <nav aria-label="Colecciones y estilos"></nav>
 <section class="center">
  <div class="bar"><span class="cap grow" id="sbCount"></span><label class="check"><input type="checkbox" id="sbAuto">Oír al elegir</label></div>
  <div id="sbResults" aria-label="Presets"></div>
 </section>
 <aside aria-label="Detalle del sonido">
  <div class="cap accent" id="sbMeta"></div>
  <div id="sbName" class="detailName"></div>
  <div class="muted" id="sbTags"></div>
  <svg id="sbPhrase" viewBox="0 0 320 62" preserveAspectRatio="none" role="img" aria-label="Frase MIDI de preescucha"></svg>
  <div class="bar faint"><span id="sbMidiInfo" class="grow"></span><span id="sbLoadInfo"></span></div>
  <div id="sbMacros" class="macrogrid"></div>
  <details id="sbBuild"><summary>Cómo está hecho</summary>
   <p class="muted" id="sbRecipe"></p>
   <select id="sbComparison" aria-label="Comparar valores"><option>INIT → Selección</option><option>Preset → Tus ajustes</option><option>Selección → Pista actual</option></select>
   <div id="sbChanges"></div>
  </details>
  <details id="sbVary"><summary>Variación con semilla</summary>
   <div class="bar"><select id="sbAmount" aria-label="Intensidad"><option value="0">Original</option><option value="10">10 %</option><option value="25">25 %</option><option value="50">50 %</option><option value="80">80 %</option></select>
    <input class="grow" id="sbSeed" type="number" value="1" min="0" max="4294967295" aria-label="Semilla">
    <button id="sbRandom">Otra semilla</button>
   </div>
   <div class="checks" id="sbLocks"></div>
   <small>Conserva los grupos marcados al variar. Las macros son ajustes manuales.</small>
  </details>
  <div class="checks" id="sbExtras">
   <label><input id="sbInsert" type="checkbox"><span id="sbBar"></span></label>
   <label><input id="sbFx" type="checkbox"><span id="sbFxLabel"></span></label>
  </div>
 </aside>
</div>
<footer>
 <div class="bar">
  <button id="sbPlay" class="listen" aria-pressed="false">▶ Escuchar</button>
  <button id="sbCompare" title="A es el sonido actual de la pista. B es tu selección." aria-pressed="false">B · Selección</button>
  <button id="sbMine" aria-pressed="false">Mi MIDI</button>
  <span class="grow"></span><button id="sbLoad" class="primary">Cargar en pista ↵</button>
 </div>
 <div role="status" id="sbStatus" class="muted"></div>
</footer>
`;
function element(tag,cls,text){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 return el;
}
function attach(io){
 const open=io.openButton;
 if(!open)return;
 open.hidden=false;
 let browser;
 open.addEventListener('click',()=>{
  const snapshot=io.snapshot();if(!snapshot)return;
  if(!browser)browser=createBrowser(io);
  browser(snapshot);
 });
}
function createBrowser(io){
 const dialog=element('dialog');dialog.id='vdBank';dialog.setAttribute('aria-labelledby','sbHeading');
 const style=element('style','',styles);
 document.head.append(style);dialog.innerHTML=markup;document.body.append(dialog);
 const el=id=>dialog.querySelector('#sb'+id);
 const nav=dialog.querySelector('nav'),side=dialog.querySelector('aside'),layout=dialog.querySelector('.layout');
 const fields=['Kind','Tag','Tech','Role','Cpu'];
 const names=['Tipo','Carácter','Técnica','Uso','CPU est.'];
 const keys=['kind','tags','technique','role','cpu'];
 fields.forEach((id,i)=>{
  const values=new Set(list().flatMap(e=>id==='Tag'?e.tags.split(' '):[e[keys[i]]]));
  el(id).add(new Option(names[i],''));
  for(const v of [...values].sort((a,b)=>a.localeCompare(b,'es')))el(id).add(new Option(v,v));
 });
 const defaultLocks=options().lock;
 for(const [k,name] of Object.entries(lockNames)){
  const label=element('label'),input=element('input');input.type='checkbox';input.value=k;
  input.checked=defaultLocks.includes(k);label.append(input,name);el('Locks').append(label);
 }
 let snap,selected,current,original,local=[],favorite=[],recent=[],rows=[],section='all',aSide=false,mine=false;
 let saving=false,deletePending=false,macroValues={},session=0;
 const status=message=>el('Status').textContent=message||'↑ ↓ Elegir · ← → Género · Espacio Escuchar · F Favorito · Esc Cerrar';
 const sound=audition(io,(busy,text)=>{
  el('Play').setAttribute('aria-pressed',String(busy));
  el('Play').textContent=busy?'■ Detener':'▶ Escuchar';status(text);
 });
 stop=sound.halt;
 const keyList=name=>{
  const data=readStored(name,[]);return Array.isArray(data)?data.filter(x=>typeof x==='string').slice(0,240):[];
 };
 function selectMenu(open){
  el('Menu').hidden=!open;el('More').setAttribute('aria-expanded',String(open));
  deletePending=false;el('Delete').textContent='Quitar de mi banco';
  if(open){
   el('SaveName').value='';el('SaveName').placeholder=selected?.label||snap.label;
   el('SaveB').disabled=!selected;el('Export').disabled=!local.length;el('Delete').hidden=!selected?.local;
  }
 }
 function getOptions(){
  return options({seed:Number(el('Seed').value),variation:Number(el('Amount').value),
   lock:[...el('Locks').querySelectorAll(':checked')].map(c=>c.value),macros:macroValues});
 }
 function getNotes(){return mine?snap.midi:demo(selected);}
 function bpm(){return mine?Math.min(240,Math.max(40,Math.round(snap.bpm))):selected.bpm;}
 function preview(){
  if(!selected)return;
  sound.play(aSide?snap.state:current,getNotes(),bpm(),aSide?'A · '+snap.label:'B · '+selected.label);
 }
 function controls(){
  el('Compare').setAttribute('aria-pressed',String(aSide));
  el('Compare').textContent=aSide?'A · Pista':'B · Selección';
  el('Mine').setAttribute('aria-pressed',String(mine));
  el('Load').textContent=el('Insert').checked||el('Fx').checked?'Cargar + extras ↵':'Cargar en pista ↵';
  el('Load').disabled=aSide||!selected||saving;
 }
 function phrase(){
  const notes=getNotes(),pitches=notes.map(n=>n[2]),lo=Math.min(...pitches)-1,hi=Math.max(...pitches)+1;
  const steps=Math.max(16,Math.ceil(Math.max(...notes.map(n=>n[0]+n[1]))/16)*16);
  const svg=el('Phrase');svg.replaceChildren();
  function rect(x,y,w,h,opacity){
   const r=document.createElementNS('http://www.w3.org/2000/svg','rect');
   for(const [k,v] of Object.entries({x,y,width:w,height:h,rx:1,fill:'var(--accent)',opacity}))r.setAttribute(k,String(v));
   svg.append(r);
  }
  for(let i=0;i<steps;i+=4)rect(320*i/steps,0,1,62,.16);
  for(const [s,d,p,v] of notes)rect(2+s*316/steps,3+(hi-p)*51/(hi-lo),Math.max(2,d*316/steps-1),4,.44+.56*v/127);
  el('MidiInfo').textContent=(mine?'Mi MIDI':'Demo')+' · '+bpm()+' BPM · '+notes.length+' notas';
 }
 function drawChanges(){
  if(!el('Build').open||!selected)return;
  const init=window.s3SerumApi.initialSynthState();
  const base=el('Comparison').selectedIndex;
  const [from,to]=base===0?[init,current]:base===1?[original,current]:[current,snap.state];
  const out=el('Changes');out.replaceChildren();
  const changes=differences(from,to);
  if(!changes.length)out.append(element('p','muted','Sin cambios de parámetros.'));
  for(const [key,a,b] of changes){
   const row=element('div','diff');row.append(element('b','',key),element('span','muted',a),element('span','accent',b));
   out.append(row);
  }
 }
 function updateState(){
  current=selected.local?structuredClone(original):state(selected,getOptions());
  for(const [id,v] of Object.entries(macroValues))current.patch['macro'+id[1]]=v;
  drawChanges();
 }
 function edit(){
  const replay=sound.busy;
  sound.halt();aSide=false;controls();updateState();
  if(replay)preview();
 }
 function detailView(){
  const e=selected;
  original=e.local||state(e);updateState();
  el('Name').textContent=e.label;el('Meta').textContent=e.style+' · '+e.kind;
  el('Tags').textContent=e.local?'Preset local · '+e.bpm+' BPM':[e.technique,e.role,e.tags].join('  ·  ');
  el('LoadInfo').textContent=e.local?'':('CPU est. '+e.cpu);
  el('FxLabel').textContent=e.genre==='colour'?'Añadir Colour Resonator y guía MIDI en '+(snap.start+1):'Añadir Saturator';
  el('Bar').textContent='Insertar demo en '+(snap.start+1);
  el('Extras').hidden=el('Vary').hidden=!!e.local;
  el('Recipe').textContent=(e.local?'Sonido guardado':e.technique+' · '+e.role+' · '+e.id)+'  /  '+(current.fxChain.join(' → ')||'Sin FX internos')+'  /  '+current.routes.length+' rutas. '+(e.genre==='colour'?'La guía opcional crea una tríada menor y una pista MIDI. ':'')+'La escucha incluye solo el Synth y sus FX internos, antes del Master.';
  phrase();const grid=el('Macros');grid.replaceChildren();
  for(const m of macros(current)){
   const label=element('label'),slider=element('input'),value=element('output','',m.value);
   slider.type='range';slider.min=0;slider.max=100;slider.value=m.value;slider.disabled=!m.target;
   label.title=m.id+' → '+(m.target||'Sin asignar');slider.setAttribute('aria-label',label.title);
   label.append(value,m.label,slider);grid.append(label);
   slider.oninput=()=>{value.textContent=slider.value;macroValues[m.id]=Number(slider.value);updateState();};
   slider.onchange=edit;
  }
  side.scrollTop=0;
 }

 function choose(e,hear=false,reveal=false){
  sound.halt();selected=e;aSide=false;macroValues={};
  el('Fx').checked=false;el('Insert').checked=false;
  el('Amount').value='0';el('Seed').value='1';el('Comparison').selectedIndex=0;
  side.hidden=!e;
  for(const k of ['Play','Compare'])el(k).disabled=!e;
  el('Mine').disabled=!e||!snap.midi.length;
  controls();
  for(const row of el('Results').children){
   const on=row.dataset.id===e?.id&&!!e;
   row.classList.toggle('chosen',on);
   const button=row.querySelector('.sound');
   if(button){button.setAttribute('aria-pressed',String(on));button.tabIndex=on?0:-1;}
   if(on&&reveal)row.scrollIntoView({block:'nearest'});
  }
  if(!e){status('Cambia los filtros para ver otros resultados.');return;}
  detailView();if(hear)preview();
 }
 function drawNav(){
  const scroll=nav.scrollLeft;nav.replaceChildren();
  function add(id,name,count){
   const b=element('button','',name);b.append(element('small','',count));
   b.dataset.shelf=id;b.setAttribute('aria-pressed',String(id===section));
   b.onclick=()=>{section=id;refresh();nav.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});};
   nav.append(b);
  }
  const ids=new Set([...list(),...local].map(e=>e.id));
  add('all','Todos',list().length);add('favorite','★  Favoritos',favorite.filter(id=>ids.has(id)).length);
  add('recent','Recientes',recent.filter(id=>ids.has(id)).length);add('local','Mi banco',local.length);
  nav.append(element('div','sect','Género'));
  for(const [id,[name]] of Object.entries(genres))add(id,name,list().filter(e=>e.genre===id).length);
  nav.scrollLeft=scroll;
 }
 function toggleFavorite(e){
  if(!e)return;
  const next=favorite.includes(e.id)?favorite.filter(x=>x!==e.id):[e.id,...favorite];
  try{persist('favorites',next);favorite=next;}catch(err){status(err.message);return;}
  if(section==='favorite'){refresh();return;}
  drawNav();
  const row=[...el('Results').children].find(r=>r.dataset.id===e.id);
  if(row)paintStar(row.querySelector('.star'),e);
 }
 function paintStar(star,e){
  const on=favorite.includes(e.id);
  star.setAttribute('aria-pressed',String(on));star.textContent=on?'★':'☆';
  star.title=(on?'Quitar de favoritos':'Añadir a favoritos')+' · '+e.label;
  star.setAttribute('aria-label',star.title);
 }
 function refresh(prefer){
  drawNav();
  const query=el('Search').value;
  const [kind,tag,technique,role,cpu]=fields.map(k=>el(k).value);
  const genre=Object.hasOwn(genres,section)?section:null;
  rows=search({genre,query,kind,tag,technique,role,cpu});
  if(!genre&&section!=='all'){
   const saved=local.filter(e=>normalize(query).split(' ').every(q=>e.search.includes(q)));
   if(section==='local')rows=saved;
   else{
    const index=new Map(rows.concat([kind,tag,technique,role,cpu].some(Boolean)?[]:saved).map(e=>[e.id,e]));
    rows=(section==='recent'?recent:favorite).map(id=>index.get(id)).filter(Boolean);
   }
  }
  for(const f of fields)el(f).disabled=section==='local';
  el('Count').textContent=rows.length+(rows.length===1?' sonido':' sonidos');
  const results=el('Results');results.replaceChildren();
  if(!rows.length){
   const msg=element('div','empty muted',section==='local'?'Guarda o importa un sonido desde «Mi banco».':'Sin sonidos aquí. Prueba otra colección o limpia los filtros.');
   const reset=element('button','','Ver todos');reset.onclick=()=>resetView('all');
   msg.append(document.createElement('br'),reset);results.append(msg);
  }
  const frag=document.createDocumentFragment();
  for(const e of rows){
   const row=element('div','result'),pick=element('button','sound'),star=element('button','star');
   row.dataset.id=e.id;
   const wave=element('span','wave');wave.setAttribute('aria-hidden','true');
   const phrase=demo(e);wave.title='Dinámica de la frase MIDI';for(let j=0;j<5;j++){const bar=element('i');bar.style.height=(2+Math.max(0,...phrase.filter(n=>Math.floor(n[0]*5/16)===j).map(n=>n[3]))/8)+'px';wave.append(bar);}
   const desc=element('span','cut');desc.append(element('b','cut',e.label),element('small','cut',e.style+' · '+e.technique));
   pick.append(wave,desc,element('span','kind cut',e.kind));
   pick.title=e.label+' · '+e.tags;pick.onclick=()=>{if(selected?.id!==e.id)choose(e,el('Auto').checked);else if(!el('Auto').checked)preview();};
   paintStar(star,e);star.onclick=()=>toggleFavorite(e);
   row.append(pick,star);frag.append(row);
  }
  results.append(frag);results.scrollTop=0;
  choose(rows.find(e=>e.id===prefer)||rows[0],false,!!prefer);
 }
 function resetView(s,prefer){
  section=s;el('Search').value='';for(const f of fields)el(f).value='';refresh(prefer);
 }
 function storeLocal(entries,id){
  const bank=[...new Map(entries.map(e=>[e.id,e])).values()];
  requireValid(bank.length<=96,'Máximo de 96 sonidos en Mi banco.');
  persist('local',encode(bank));local=bank;selectMenu(false);resetView('local',id);
 }
 function save(fromTrack){
  try{
   const item=savedEntry({label:el('SaveName').value.trim()||(fromTrack?snap.label:selected.label),state:fromTrack?snap.state:current,bpm:fromTrack?snap.bpm:selected.bpm});
   storeLocal([...local,item],item.id);status('Guardado localmente · '+item.label);
  }catch(err){status(err.message);}
 }
 el('Save').onclick=()=>save(true);el('SaveB').onclick=()=>save(false);
 el('Import').onclick=()=>el('File').click();
 el('File').onchange=async()=>{
  const file=el('File').files[0],id=session;el('File').value='';if(!file)return;
  try{
   requireValid(file.size<=2*1024*1024,'Límite de 2 MiB por banco.');
   const data=await file.text();if(id!==session)return;
   const items=decode(JSON.parse(data));requireValid(items.length);
   storeLocal([...local,...items],items[0].id);status('Banco validado · '+local.length+' sonidos personales');
  }catch(err){status(err.message);}
 };
 el('Export').onclick=()=>{
  const a=element('a');a.download='Vigilio-Synth.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(encode(local))],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
 el('Delete').onclick=()=>{
  if(!selected?.local)return;
  if(!deletePending){deletePending=true;el('Delete').textContent='Confirmar eliminación';return;}
  try{storeLocal(local.filter(e=>e!==selected));}catch(err){status(err.message);}
 };
 el('Load').onclick=async()=>{
  if(!selected||saving||aSide)return;
  saving=true;sound.halt();controls();
  const entry=selected;
  try{
   await io.load(snap,{entry,opts:getOptions(),insert:el('Insert').checked,fx:el('Fx').checked});
   recent=[entry.id,...recent.filter(id=>id!==entry.id)].slice(0,24);
   try{persist('recent',recent);}catch{/* the project edit already succeeded */}
   dialog.close();
  }catch(err){status(err.message);}
  finally{saving=false;controls();}
 };
 el('More').onclick=()=>selectMenu(el('Menu').hidden);
 dialog.addEventListener('pointerdown',e=>{if(!e.target.closest('.box'))selectMenu(false);});
 el('Play').onclick=()=>sound.busy?sound.halt():preview();
 el('Compare').onclick=()=>{aSide=!aSide;controls();preview();};
 el('Mine').onclick=()=>{mine=!mine;controls();phrase();preview();};
 el('Insert').onchange=el('Fx').onchange=controls;
 el('Build').ontoggle=drawChanges;el('Comparison').onchange=drawChanges;
 el('Search').oninput=()=>refresh();for(const f of fields)el(f).onchange=()=>refresh();
 el('Seed').onchange=()=>{el('Seed').value=String(Math.max(0,Math.min(4294967295,Math.round(+el('Seed').value)||0)));edit();};
 el('Amount').onchange=edit;el('Locks').onchange=edit;
 el('Random').onclick=()=>{
  if(!+el('Amount').value)el('Amount').value='25';
  el('Seed').value=String(crypto.getRandomValues(new Uint32Array(1))[0]);edit();
 };
 el('Close').onclick=()=>dialog.close();
 dialog.onclose=()=>{session++;sound.clear();snap=current=original=selected=null;};
 window.addEventListener('pagehide',()=>sound.clear());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)sound.halt();});
 function keyboard(e){
  if(!dialog.open)return;
  e.stopImmediatePropagation();
  if(e.type==='keyup'||e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
  const k=e.key;
  if(k==='Escape'){e.preventDefault();if(el('Menu').hidden)dialog.close();else selectMenu(false);return;}
  if(!el('Menu').hidden||e.target.matches('select,input:not([type=search])'))return;
  if(e.target===el('Search')&&!['ArrowDown','ArrowUp','Enter'].includes(k))return;
  if(['ArrowDown','ArrowUp'].includes(k)&&rows.length){
   const i=Math.max(0,Math.min(rows.length-1,rows.indexOf(selected)+(k==='ArrowDown'?1:-1)));
   choose(rows[i],el('Auto').checked,true);el('Results').querySelector('.chosen .sound')?.focus({preventScroll:true});
  }else if(k==='ArrowLeft'||k==='ArrowRight'){
   const shelves=['all',...Object.keys(genres)],i=shelves.indexOf(section);
   section=shelves[(Math.max(0,i)+(k==='ArrowRight'?1:-1)+shelves.length)%shelves.length];refresh();
   nav.querySelector('.chosen,[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  }else if(k===' '){if(!e.repeat)el('Play').click();}
  else if(k==='Enter'){
   if(e.target.closest('button:not(.sound),summary'))return;
   if(!e.repeat)el('Load').click();
  }else if(k.toLowerCase()==='f'){if(!e.repeat)toggleFavorite(selected);}
  else return;
  e.preventDefault();
 }
 window.addEventListener('keydown',keyboard,true);
 window.addEventListener('keyup',keyboard,true);
 return snapshot=>{
  snap=snapshot;session++;mine=false;local=[];selectMenu(false);
  favorite=keyList('favorites');recent=keyList('recent');
  let warning='';
  try{local=decode(readStored('local',encode([])));}catch{warning='Banco personal incompatible. Revisa tu copia JSON.';}
  el('Owner').textContent='A · '+snap.t.name+' / '+snap.label;
  el('Mine').title=snap.midi.length?'Primeras 24 notas activas, hasta 32 pasos · '+snap.midiLabel:'Selecciona un clip MIDI con notas en Arrangement.';
  el('Auto').checked=false;
  el('Build').open=el('Vary').open=false;
  dialog.showModal();layout.scrollTop=0;
  const id=snap.t.parameterPresetId;
  if(id==='bank:local')resetView('local',local.find(x=>x.label===snap.label)?.id);
  else resetView('all',typeof id==='string'&&id.startsWith('bank:')?id.slice(5):undefined);
  if(warning)status(warning);
  el('Results').querySelector('.chosen .sound')?.focus({preventScroll:true});
 };
}

window.VigilioSynthBank=Object.freeze({list,find,search,describe,detail,state,demo,macros,grain,options,attach,macroName,validateState,stop:()=>stop()});
})();
