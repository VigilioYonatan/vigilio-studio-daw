/* Vigilio Piano v326 */
// Shared by V-Piano and V-Sampler. Never bridge a velocity gap, key split or articulation.
// Restrict each transition to half of the narrower layer so a note needs at most two sources.
window.VigilioLayerBlend=function(zone,value,radius,zones,media){
 if(!radius||!zone||zone.bounceSlice||zone.keyUp)return null;
 const lo=zone.velLo??0,hi=zone.velHi??127;
 if(value<lo||value>hi)return null;
 const lower=value-lo<hi-value;
 const edge=lower?lo:hi,dist=Math.abs(value-edge)+.5;
 if(dist>=radius||dist>=(hi-lo+1)/2)return null;
 const hits=[];
 for(const z of zones){
  if(!z||z===zone||z.assetId===zone.assetId||z.keyUp||z.bounceSlice||
     (z.rootMidi??60)!==(zone.rootMidi??60)||(z.loKey??0)!==(zone.loKey??0)||(z.hiKey??127)!==(zone.hiKey??127)||
     (z.articulation||'')!==(zone.articulation||'')||z.bank!==zone.bank)continue;
  if(lower?z.velHi!==lo-1:z.velLo!==hi+1)continue;
  const asset=media.get(z.assetId);
  if(!asset?.missing&&asset?.channels?.[0]?.length)hits.push(z);
 }
 if(!hits.length)return null;
 const first=hits[0];
 if(hits.some(z=>z.velLo!==first.velLo||z.velHi!==first.velHi))return null;
 const span=Math.min(radius,(hi-lo+1)/2,((first.velHi??127)-(first.velLo??0)+1)/2);
 if(dist>=span)return null;
 const angle=(1-dist/span)*Math.PI/4;
 return {hits,main:Math.cos(angle),other:Math.sin(angle)};
};
Object.defineProperty(window,'VigilioPiano',{configurable:true,get(){
 const api=(()=>{
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const models={
 // spectral slope, decay at C4, attack noise, string stiffness, unison, body resonance
 concert:['Concert Grand','Acústico',.96,6.2,1,.00019,1,473],
 studio:['Studio Grand','Acústico',.85,4.9,1.08,.00024,.77,552],
 upright:['Upright','Acústico',1.12,3.8,1.42,.00042,1.65,380],
 felt:['Felt Piano','Acústico',1.49,4.8,.58,.00026,.7,329],
 cinema:['Cinematic Piano','Acústico',1.22,8.3,.73,.00018,1.28,425],
 honky:['Honky Tonk','Acústico',.91,3.15,1.7,.00048,7.5,615],
 tine:['Tine Electric','Eléctrico',1.8,5.7,.4,.00005,0,700],
 reed:['Reed Electric','Eléctrico',1.35,3.4,.7,.0001,0,930],
 egrand:['Electric Grand','Eléctrico',.83,4.1,.88,.00034,.85,855],
 digital:['Digital Piano','Digital',1.08,5.35,.08,0,0,1250],
 toy:['Toy Piano','Experimental',.82,1.55,1.55,.002,0,1650],
 prepared:['Prepared Piano','Experimental',1.21,1.95,2.3,.0011,.56,740]
};
const controls={
 bright:['Brillo',0,100,52],body:['Cuerpo',0,100,52],lid:['Tapa',0,100,63],decay:['Duración',20,160,100],gain:['Ganancia',0,120,72],
 dynamics:['Dinámica',0,100,74],hammer:['Dureza',0,100,53],strike:['Impacto',5,38,13],attack:['Ataque',1,65,3,'ms'],release:['Salida',35,1400,215,'ms'],
 stiffness:['Rigidez',0,100,50],unison:['Unísono',0,100,55],resonance:['Simpatía',0,100,44],stretch:['Stretch',-25,45,9,'ct'],tune:['La 4',415,466,440,'Hz'],
 action:['Martillo',0,100,28],keyNoise:['Teclas',0,100,18],damper:['Apagador',0,100,22],pedalNoise:['Pedal',0,100,14],half:['Medio pedal',0,100,60],
 width:['Estéreo',0,100,72],room:['Sala',0,100,22],distance:['Distancia',0,100,22],air:['Ambiente',0,100,24],balance:['Perspectiva',-100,100,0],
 pickup:['Pastilla',0,100,51],drive:['Drive',0,100,12],tremolo:['Trémolo',0,100,23],rate:['Velocidad',1,12,4.2,'Hz'],chorus:['Chorus',0,100,19],
 coupling:['Acople',0,100,0,'%'],registerBalance:['Registro',-6,6,0,'dB'],layerFade:['Cruce WAV',0,24,0,'vel'],
 sampleMix:['Muestras',0,100,70],touch:['Curva',-90,90,0]
};
const curves={normal:'Normal',soft:'Suave',hard:'Firme',custom:'Personalizada'};
const limits={32:'Eco · 32',64:'Balanced · 64',128:'High · 128',256:'Ultra · 256'};
const defaults={model:'concert',curve:'normal',poly:'64',repedal:true,...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c[3]]))};
const spec={acousticDetail:true,model:Object.keys(models),curve:Object.keys(curves),poly:Object.keys(limits),repedal:true,...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.slice(1,3)]))};
function params(input){
 const p={...defaults,...input};
 for(const [k,[,a,b,v]] of Object.entries(controls))p[k]=Number.isFinite(p[k])?clamp(p[k],a,b):v;
 for(const k of ['model','curve','poly'])if(!spec[k].includes(p[k]))p[k]=defaults[k];
 return p;
}
const electric=m=>['tine','reed','egrand','digital'].includes(m);
const velocity=(p,x)=>clamp(x,0,1)**({soft:.69,hard:1.49,normal:1,custom:2**(-p.touch/90)}[p.curve]||1);
function hz(p,n){
 const key=clamp(Number(p.tuning?.[n])||0,-100,100);
 return p.tune*2**((n-69+(key+p.stretch*((n-69)/42)**3)/100)/12);
}
const sets=[
 ['classical','Clásica',84,'concert studio upright concert studio concert upright concert','Nocturno|Preludio|Miniatura|Allegro|Invención|Largo|Estudio|Coda'],
 ['score','Cinemático',78,'cinema felt concert prepared cinema upright studio cinema','Orilla|Niebla|Horizonte|Umbral|Órbita|Memoria|Ascenso|Créditos'],
 ['emotive','Emocional',76,'felt upright concert felt cinema studio','Carta|Ausencia|Regreso|Latido|Lluvia|Amanecer'],
 ['poppiano','Pop',108,'studio digital egrand concert upright tine','Estribillo|Neón|Pulso|Balada|Balcón|Radio'],
 ['jazz','Jazz',112,'concert upright tine reed studio honky','Club|Trío|Medianoche|Blue Hour|Sesión|Salón'],
 ['house','House / EDM',128,'studio digital egrand tine digital concert','Festival|Garage|Sunrise|Deep Keys|Stabs|Anthem'],
 ['liquid','Liquid DnB',172,'felt tine digital studio cinema','Drift|Rain|Reflections|Glass|Afterglow'],
 ['ambient','Ambient',72,'cinema felt digital tine toy','Aurora|Nube|Cielo|Eco|Constelación'],
 ['lofi','Lo-Fi',87,'upright reed tine honky felt','Casete|Polvo|Terciopelo|Cinta|Diario'],
 ['experiment','Experimental',126,'prepared toy reed prepared egrand','Alambre|Reloj|Voltaje|Metal|Espejo']
];
function catalogue(){
 return sets.flatMap(([style,genre,bpm,ids,names],g)=>ids.split(' ').map((model,i)=>{
  const wide=[1,2,6,7].includes(g),punch=[3,5,9].includes(g);
  const patch={...defaults,model,bright:(wide?32:punch?62:42)+i*4,hammer:(wide?27:punch?66:40)+i*3,
   distance:(wide?38:10)+i*2,body:39+(g*13+i*7)%32,lid:wide?33+i*5:79-i*4,action:14+(i*9+g*3)%34,
   room:(wide?43:10)+i*3,air:wide?60:18+g,decay:(wide?124:punch?63:94)+i*3,release:(wide?390:125)+i*23,
   dynamics:(punch?43:67)+i*3,unison:g===8?79:43+i*4,width:wide?89:54+i*4,curve:wide?'soft':'normal',
   pickup:36+i*7,drive:punch?35:8+g,tremolo:10+i*4,rate:3.2+g*.3,chorus:15+i*5,stretch:g===8?17:7};
  return {id:'vpiano.'+style+'.'+(i+1),family:'vpiano',genre,style,index:i,model,title:names.split('|')[i]+' · '+models[model][0],bpm,part:0,params:patch};
 }));
}
function phrase(style='classical',i=0){
 const out=[],root=[50,48,45,52,55,53,57,50][i%8];
 const add=(s,p,d,v)=>out.push({s,p:root+p,d:Math.min(16-s,d),v:clamp(v+i,1,126)});
 if(['house','poppiano','liquid','lofi','jazz'].includes(style)){
  const jazz=style==='jazz',chord=jazz?[10,15,21]:[12,15,19];
  const pattern={house:[2,6,10,14],poppiano:[0,5,8,13],liquid:[0,3,7,10,14],lofi:[.15,6.15,10.1],jazz:[0,5.33,10.67,14]}[style];
  add(0,0,6,86);add(8,-5,6,74);
  pattern.forEach((s,k)=>chord.forEach((p,j)=>add(s+j*.033,p+(j===2&&k%2?2:0),style==='house'?1.3:2.6,94-6*k+j*3)));
 }else{
  const pattern={classical:[0,7,12,15,19,15,12,7],score:[0,12,19,26,24],emotive:[0,7,15,19,22,19],ambient:[0,14,19,22],experiment:[12,24,7,15,19,14,22,10,7]}[style]||[0,7,15,19];
  pattern.forEach((p,j)=>add(j*16/pattern.length,p,style==='experiment' ? .95:5.8,70+Math.round(18*Math.sin(j*.7))));
 }
 return out.sort((a,b)=>a.s-b.s||a.p-b.p);
}
// File names use scientific pitch. Layer numbers are ordered per key.
function parse(name){
 const key=name.match(/(?:^|[ _-])([a-g])([#b]?)([0-8])(?=$|[ _.-])/i);
 if(!key||!/[.](wav|flac)$/i.test(name))return null;
 const rootMidi=(+key[3]+1)*12+({C:0,D:2,E:4,F:5,G:7,A:9,B:11})[key[1].toUpperCase()]+(key[2]==='#'?1:key[2]?-1:0);
 if(rootMidi<21||rootMidi>108)return null;
 return {rootMidi,layer:clamp(+(name.match(/[_ -]v(\d+)/i)?.[1]||1),1,127),rr:clamp(+(name.match(/[_ -]rr(\d+)/i)?.[1]||1),1,32),keyUp:/[_ -](?:rel|release)(?:[_. -]|$)/i.test(name)};
}
function mapZones(zones){
 for(const keyUp of [false,true]){
  const group=zones.filter(z=>!!z.keyUp===keyUp);
  const roots=[...new Set(group.map(z=>z.rootMidi))].sort((a,b)=>a-b);
  for(const [i,n] of roots.entries()){
   const hits=group.filter(z=>z.rootMidi===n),layers=[...new Set(hits.map(z=>z.layer))].sort((a,b)=>a-b);
   for(const z of hits){
    const j=layers.indexOf(z.layer);
    z.loKey=i?Math.floor((roots[i-1]+n)/2)+1:21;
    z.hiKey=i===roots.length-1?108:Math.floor((n+roots[i+1])/2);
    z.velLo=1+Math.floor(127*j/layers.length);z.velHi=Math.floor(127*(j+1)/layers.length);
   }
  }
 }
}
function zone(p,n,v,up,turn,media){
 if(!Array.isArray(p.zones)||!p.zones.length)return null;
 const matches=p.zones?.filter(z=>z&&!!z.keyUp===up&&n>=z.loKey&&n<=z.hiKey&&v>=z.velLo&&v<=z.velHi&&!media.get(z.assetId)?.missing&&media.get(z.assetId)?.channels?.[0]?.length);
 if(!matches?.length)return null;
 matches.sort((a,b)=>a.rr-b.rr||String(a.name).localeCompare(String(b.name)));
 return matches[turn%matches.length];
}

// The MIDI timeline uses absolute bars. A pedal can span adjacent arrangement clips.
function timeline(proj,c,events){
 const clips=c.sessionOnly||!proj.clips?.includes(c)?[c]:proj.clips.filter(x=>x.track===c.track&&!x.muted&&!x.arrMuted&&!x.sessionOnly);
 return trackTimeline(clips,events);
}
function trackTimeline(clips,events){
 const byChannel=new Map();
 let last=0,holding=false;
 for(const clip of clips){
  if(clip.muted||clip.arrMuted)continue;
  last=Math.max(last,clip.start+clip.len);
  if(!clip.playMidiExpression)continue;
  for(const e of events(clip)){
   if(e.playbackDisabled||(e.status&240)!==176||![64,66,67,121].includes(e.data[0]))continue;
   if((e.data[0]===64||e.data[0]===66)&&e.data[1]>=64)holding=true;
   const ch=e.status&15;
   if(!byChannel.has(ch))byChannel.set(ch,[]);
   byChannel.get(ch).push([clip.start+e.bar,...e.data]);
  }
 }
 for(const seq of byChannel.values())seq.sort((a,b)=>a[0]-b[0]);
 return {byChannel,last,holding};
}
function gesture({byChannel,last},channel,start,off,at,repedal,depth=60){
 let soft=0,sustain=0,sost=false,caught=false,end=off,loss=0,half=0;
 for(const [t,cc,v] of byChannel.get(channel)||[]){
  const held=sustain>=64||caught;
  if(t>off&&!held){
   const gap=at(t)-at(end);
   if(!repedal||gap>.075||cc===121)break;
   // A different controller inside the catch window is not a new attack.
   if(cc!==64||v<64)continue;
   loss+=Math.max(0,gap)/(1+half/63*depth*.065);
  }
  if(cc===121){sustain=0;sost=caught=false;if(t<=start)soft=0}
  if(cc===67&&t<=start)soft=v;
  if(cc===64)sustain=v;
  if(cc===66){
   if(!sost&&v>=64)caught=t>=start&&t<=off;
   if(v<64)caught=false;
   sost=v>=64;
  }
  if(sustain<64&&!caught){
   half=sustain;
   if(held&&t>off)end=t;
  }
 }
 if(sustain>=64||caught)end=last;
 return {end,soft,half,loss};
}
const live=new WeakMap();
function channelState(track,channel=0){
 if(!live.has(track))live.set(track,new Map());
 const bank=live.get(track);
 if(!bank.has(channel))bank.set(channel,{64:0,66:0,67:0,voices:new Set()});
 return bank.get(channel);
}
function pedal(track,cc,v,channel=0){
 const state=channelState(track,channel),old=state[cc];
 if(cc===121){for(const n of [64,66,67])pedal(track,n,0,channel);return}
 state[cc]=clamp(v,0,127);
 if((old>=64)===(v>=64))return;
 let sounded=false;
 for(const m of state.voices){
  const t=m.now();
  const wasHeld=(cc===64?old:state[64])>=64||m.caught;
  if(cc===66)m.caught=v>=64&&m.down;
  if(m.down||cc===67)continue;
  if(cc===64&&v>=64&&!wasHeld&&m.repedal&&t-m.dampedAt<.075)m.catch(t);
  if(wasHeld&&!m.caught&&state[64]<64&&m.dampedAt===Infinity){
   m.damp(t,state[64],!sounded);sounded=true;
  }
 }
}
function snapshotPedals(track,record){
 for(const [channel,state] of live.get(track)||[]){
  for(const cc of [64,66,67])if(state[cc])record(track,cc,state[cc],channel);
 }
}
// Full offline graphs may span minutes. Connect only the audible window,
// using the host's sample-clock queue. Direct renderers keep normal routing.
const renders=new WeakMap();
function queueVoice(ctx,start,stop,pan,dest,retireOutputs){
 // The host already schedules windowed renders in small batches. Do not
 // retain their entire history in the separate whole-graph queue.
 if(retireOutputs){retireOutputs.add({level:pan,stop:stop+.1});return;}
 if(!renders.has(ctx))renders.set(ctx,[]);
 renders.get(ctx).push({start,stop,pan,dest});
}
function prepare(ctx){
 const pending=renders.get(ctx);
 renders.delete(ctx);
 if(!pending||pending.length<16||typeof ctx.suspend!=='function')return;
 const q=ctx.__s2AutoQueue??=[];
 for(const {start,stop,pan,dest} of pending){
  const on=Math.floor((start-.025)*2)/2,off=Math.ceil((stop+.08)*2)/2;
  if(on>0){pan.disconnect();q.push({t:on,fn:()=>pan.connect(dest)})}
  if(off<(ctx.length-256)/ctx.sampleRate)q.push({t:off,fn:()=>pan.disconnect()});
 }
}
// Relative partial amplitudes (0..255), sampled every minor third.
// Derived from Alexander Holm's Salamander Grand Piano V3, CC BY 3.0.
// See assets/piano/CREDITS.txt. No audio is loaded by this model.
const spectra=[
 [[8,7,174,98,132,65,55,5,16],[6,12,94,203,61,103,12,14,19],[8,92,132,100,156,33,57,6,12],[11,159,157,96,33,65,23,2,10],[8,157,169,51,82,29,39,3,11],[9,170,172,60,34,35,14,6,12],[118,198,70,53,48,29,26,3,16],[171,161,75,31,36,28,37,3,6],[174,143,81,37,49,54,24,4,19],[216,119,43,34,27,18,11,2,6],[187,122,104,45,18,33,25,4,19],[184,138,60,50,35,36,58,3,8],[183,155,63,49,23,19,11,3,5],[181,173,23,31,21,14,9,1,1],[183,165,50,27,21,11,24,6,1],[224,114,36,20,5,7,8,2,0],[248,54,23,9,4,4,3,2,0],[252,21,27,7,7,6,1,0,0],[253,27,7,6,5,1,0,0,0],[255,13,4,1,0,0,0,0,0],[253,30,3,1,0,0,0,0,0],[254,20,3,0,0,0,0,0,0],[255,3,3,0,0,0,0,0,0],[255,3,0,0,0,0,0,0,0],[255,11,1,0,0,0,0,0,0],[255,6,0,0,0,0,0,0,0],[255,2,0,0,0,0,0,0,0],[255,1,0,0,0,0,0,0,0],[255,1,0,0,0,0,0,0,0],[255,3,0,0,0,0,0,0,0]],
 [[3,9,176,100,128,64,56,5,18],[4,13,93,199,61,110,12,15,21],[6,94,130,95,155,36,67,7,15],[11,163,151,96,33,68,25,3,12],[5,163,163,49,81,31,43,3,12],[7,170,171,62,36,37,16,7,14],[112,203,69,50,46,30,27,3,19],[173,158,74,29,35,29,43,3,7],[166,143,88,39,47,62,29,5,27],[212,122,47,36,30,20,14,3,9],[183,124,105,46,19,34,29,5,24],[178,134,54,52,42,38,81,5,14],[165,160,74,60,36,27,29,8,20],[172,179,22,39,30,17,18,3,3],[172,170,50,35,28,15,39,14,2],[212,129,47,24,8,15,21,10,1],[242,70,32,15,7,9,8,7,0],[250,26,37,10,11,12,3,0,0],[252,32,10,10,9,1,0,0,0],[254,15,6,3,1,0,0,0,0],[248,57,8,7,0,0,0,0,0],[246,65,14,1,0,0,0,0,0],[255,10,7,1,0,0,0,0,0],[254,14,1,0,0,0,0,0,0],[254,17,2,0,0,0,0,0,0],[255,3,1,0,0,0,0,0,0],[255,3,0,0,0,0,0,0,0],[255,2,0,0,0,0,0,0,0],[255,2,0,0,0,0,0,0,0],[255,4,0,0,0,0,0,0,0]],
 [[10,10,175,98,129,64,59,5,18],[6,14,96,192,58,119,14,18,26],[16,98,129,93,152,37,70,8,17],[10,170,147,90,32,66,26,3,13],[8,172,156,45,75,32,49,4,15],[8,175,167,58,34,37,17,8,18],[103,210,67,47,41,28,27,3,22],[168,159,77,29,35,30,51,4,10],[161,139,97,40,41,68,35,7,37],[208,126,51,39,34,20,14,4,13],[177,129,106,48,20,32,31,6,32],[167,133,52,56,51,32,97,9,22],[145,159,81,64,52,28,46,16,45],[161,186,25,42,34,16,27,3,6],[168,171,46,40,29,19,44,21,4],[202,140,47,27,8,24,23,22,2],[238,78,37,16,10,11,11,12,0],[249,24,43,9,15,19,5,0,0],[250,40,19,14,15,4,0,0,0],[254,20,10,6,3,0,0,0,0],[240,82,15,24,0,0,0,0,0],[235,96,26,3,0,0,0,0,0],[254,19,16,3,0,0,0,0,0],[253,29,2,2,0,0,0,0,0],[253,30,4,1,0,0,0,0,0],[255,9,1,0,0,0,0,0,0],[255,6,0,0,0,0,0,0,0],[255,5,0,0,0,0,0,0,0],[255,5,0,0,0,0,0,0,0],[255,10,1,0,0,0,0,0,0]]
];
function measured(n,v,h){
 const key=clamp((n-21)/3,0,29),layer=clamp((v-.24)*2.85,0,2);
 const a=Math.min(28,Math.floor(key)),b=Math.min(1,Math.floor(layer));
 const interp=row=>row[a][h-1]*(a+1-key)+row[a+1][h-1]*(key-a);
 return (interp(spectra[b])*(b+1-layer)+interp(spectra[b+1])*(layer-b))/255;
}
const waves=new WeakMap();
function hammerWave(ctx,p,m,vel){
 let bank=waves.get(ctx);
 if(!bank)waves.set(ctx,bank=new Map());
 const color=Math.round((p.hammer+90*vel)/8),key=[p.model,color,p.strike].join('/');
 if(bank.has(key))return bank.get(key);
 const a=new Float32Array(49);
 for(let h=4;h<a.length;h++)a[h]=Math.sin(Math.PI*h*p.strike/100)*Math.exp(-h/(2+color*.62))/h**(m[2]*.76);
 const wave=ctx.createPeriodicWave(new Float32Array(a.length),a);
 if(bank.size>=96)bank.delete(bank.keys().next().value);
 bank.set(key,wave);
 return wave;
}
const distortions=new Map();
function saturate(drive){
 const k=Math.round(drive);
 if(!distortions.has(k)){
  const d=1+k*.055;
  distortions.set(k,Float32Array.from({length:2049},(_,i)=>Math.tanh(d*(i/1024-1))/Math.sqrt(d)));
 }
 return distortions.get(k);
}
function play(ctx,input,n,vel,start,duration,dest,opts,cache,noise,media,bufferForCtx,track){
 const p=params(input),m=models[p.model],ep=electric(p.model),freq=hz(p,n),elapsed=opts.elapsed||0;
 const held=opts.held?channelState(track,opts.channel):null;
 const soft=(held?.[67]??opts.pedal?.soft??0)/127;
 const v=velocity(p,vel/127)*(1-.28*soft),force=(.035+.965*v)**(.47+p.dynamics*.011);
 const acoustic=m[1]==='Acústico';
 const detail=acoustic&&p.acousticDetail===true;
 // Stable key-to-hammer variation on the arrangement clock, independent
 // of render chunk boundaries. Live presses use the per-track take count.
 const ordinal=detail?(opts.held?(cache.pianoPress=(cache.pianoPress||0)+1):opts.position??start-elapsed):0;
 const touch=detail?Math.sin(n*52.17+ordinal*137.32)*.043:0;
 const natural=clamp(m[3]*2**((60-n)/47)*p.decay/100,1,22);
 const release=half=>p.release*.001*(1+half/63*p.half*.065)*(n>=90&&!ep?5:1);
 const gateEnd=start+(held?natural:duration),tail=release(opts.pedal?.half||0);
 const stop=start+Math.min(natural-elapsed,gateEnd-start+tail+.09);
 const meta={pid:'vpiano',midi:n,vel,gateEnd,stop,art:m[0]};
 if(stop-start<.005)return {...meta,expired:true};
 const list=cache.piano??=[];
 for(let i=list.length-1;i>=0;i--)if(list[i].end<=start)list.splice(i,1);
 while(list.length>=+p.poly){
  let j=0;
  for(let i=1;i<list.length;i++)if(list[i].rank(start)<list[j].rank(start))j=i;
  list.splice(j,1)[0].steal(start);
 }
 const sources=[],gain=(value,to)=>{const g=ctx.createGain();g.gain.value=value;g.connect(to);return g};
 const filter=(type,f,q,to)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=clamp(f,18,ctx.sampleRate*.46);b.Q.value=q;b.connect(to);return b};
 const pan=ctx.createStereoPanner();pan.connect(dest);
 if(opts.offline&&ctx.length){
  queueVoice(ctx,start,stop,pan,dest,opts.retireOutputs);
 }
 // Reserve headroom for wide, forte chords without compressing the touch curve.
 const trim=ep ? .0012 : .00088;
 const position=clamp((n-60)/24,-1,1);
 const noteLevel=(volume,balance)=>volume*trim*10**(position*balance/20);
 const level=gain(noteLevel(p.gain,p.registerBalance),pan),cut=(x,lid=p.lid)=>Math.min(ctx.sampleRate*.455,freq*1.45+((300+16400*(.18+v*.82)*(1-soft*.65))*(x/55)**1.7)*(lid/125+.49)*(1-p.distance*.007));
 const shaping=opts.continuousKeys?.has('registerBalance')?gain(1,level):level;
 const tone=filter('lowpass',cut(p.bright),-.5,shaping);
 const body=filter('peaking',m[7],.85,tone);body.gain.value=(p.body-50)*.15;
 let inputNode=body;
 if(ep&&p.drive>0){
  const sat=ctx.createWaveShaper();sat.curve=saturate(p.drive);sat.oversample='2x';sat.connect(body);inputNode=sat;
 }
 const amp=gain(force,inputNode),gate=gain(1,amp),bus=gain(1,gate);
 const pos=(width,balance=p.balance)=>clamp((n-62)*width/6200+balance/100,-1,1);
 pan.pan.value=pos(p.width);
 const add=(node,at=start,offset=0,until=stop)=>{
  if(at>=until)return;
  sources.push(node);opts.liveSources?.push(node);
  if(node.buffer)node.start(at,offset);else node.start(at);
  node.stop(until);
 };
 const osc=(hz,output,wave)=>{
  const o=ctx.createOscillator();o.frequency.value=hz;if(wave)o.setPeriodicWave(wave);
  o.connect(output);return o;
 };
 function decay(target,a,tau,attack=p.attack*.001){
  const peak=Math.min(stop-.002,start+(elapsed ? .003 : attack));
  target.setValueAtTime(0,start);
  target.linearRampToValueAtTime(a*Math.exp(-elapsed/tau),peak);
  target.setTargetAtTime(0,peak,tau);
 }
 let turn=opts.take?.index??0;
 if(!opts.take&&p.zones?.length){
  const turns=cache.pianoTurns??=new Map();
  turn=turns.get(n)||0;turns.set(n,turn+1);
 }
 function sample(up,t){
  const value=Math.max(1,Math.round(127*v));
  const z=p.sampleMix&&zone(p,n,value,up,turn,media);
  if(!z||t>=stop)return 0;
  const c5=z.bank===c5Bank;
  if(c5&&!acoustic)return 0;
  const mix=p.sampleMix*.01;
  function emit(hit,weight){
   const a=media.get(hit.assetId),rate=freq/(440*2**((hit.rootMidi-69)/12)),offset=up?0:elapsed*rate;
   // Seeking past the last frame of a recording must not wake the synth.
   if(offset>=a.channels[0].length/a.sr||weight<=0)return;
   const src=ctx.createBufferSource();src.buffer=bufferForCtx(ctx,a.channels,a.sr,a);src.playbackRate.value=rate;
   const g=gain(0,up?amp:bus);
   const attack=(up||elapsed) ? .001:Math.max(.0004,p.attack*.00027);
   g.gain.setTargetAtTime(mix*weight*(up ? .55:c5?3.2:1.45),t,attack);
   src.connect(g);add(src,t,offset);
  }
  // Equal-power, narrow transitions avoid abrupt layer changes, while
  // preserving one source per note outside the two crossover regions.
  if(!c5&&!up&&p.layerFade){
   const pair=window.VigilioLayerBlend(z,value,p.layerFade,p.zones,media);
   if(pair){
    pair.hits.sort((a,b)=>a.rr-b.rr||String(a.name).localeCompare(String(b.name)));
    emit(z,pair.main);emit(pair.hits[turn%pair.hits.length],pair.other);return mix;
   }
  }
  const boundary=c5?[42.5,84.5].find(b=>Math.abs(value-b)<6):undefined;
  if(boundary!==undefined){
   const other=zone(p,n,value<boundary?Math.ceil(boundary):Math.floor(boundary),false,0,media);
   if(other&&other!==z){
    const angle=(6-Math.abs(value-boundary))*Math.PI/24;
    emit(z,Math.cos(angle));emit(other,Math.sin(angle));return mix;
   }
  }
  emit(z,1);return mix;
 }
 const synth=gain(1,bus);
 // Keep the longest source first for the transport's cancellation registry.
 const base=gain(0,synth),f0=osc(freq,base);add(f0);
 const mix=sample(false,start);synth.gain.value=1-mix;
 if(mix<1){
  const decayT=natural/7.6,partials=n<57||detail&&n<=76?9:6;
  const strike=clamp(v+(p.hammer-53)*.004+touch,0,1);
  const resonating=list.some(o=>o.gateEnd>start&&[0,5,7].includes(Math.abs(o.n-n)%12));
  for(let h=1;h<=partials;h++){
   let f=freq*h*Math.sqrt(1+m[5]*p.stiffness/50*(h*h-1));
   if(p.model==='prepared'&&h%2===0)f*=1.063;
   if(f>=ctx.sampleRate*.445)break;
   const baseAmplitude=h===1?(.45+.55*clamp((n-22)/30,0,1)):
     (.25+.93*v)*(.35+p.hammer*.011)*Math.abs(Math.sin(h*Math.PI*p.strike/100))*
     (ep?1.35:h===2?1.16:h===3 ? .93:1.4)/h**m[2];
   const profile=acoustic?measured(n,strike,h):0;
   const contact=h===1?1:.58+.48*Math.abs(Math.sin(h*Math.PI*p.strike/100));
   let a=acoustic?(.24*baseAmplitude+1.03*profile*contact*h**(.96-m[2])):baseAmplitude;
   if(detail&&h>1){
    // Soft felt suppresses the top end. A hard blow excites higher modes
    // before the lower modes have finished building.
    const hardness=clamp(strike*1.14-.12,0,1);
    a*=1+(.91*hardness-.32)*Math.min(1,(h-1)*.4);
   }
   const env=h===1?base:gain(0,synth),o=h===1?f0:osc(f,env);
   const ring=resonating&&h<=3?p.resonance*.006:0;
   const tau=decayT*(1+ring)/(1+(h-1)*.26);
   if(detail){
    // A coupled string has two loss rates. Anchor both stages on seek
    // so resuming in the decay cannot produce a second hammer blow.
    const hit=p.attack*.001+.005/h;
    const fast=.044+.056/h,slow=tau*(h<3?1.36:1.07);
    const weight=clamp(.32+.049*h+.08*strike,.37,.77);
    const at=t=>a*(weight*Math.exp(-t/fast)+(1-weight)*Math.exp(-t/slow));
    const peak=Math.min(stop-.002,start+(elapsed?.002:hit)),age=Math.max(0,elapsed-hit);
    const g=env.gain;
    g.setValueAtTime(0,start);g.linearRampToValueAtTime(at(age),peak);
    for(const t of [.027,.075,.156,.32])if(t>age&&peak+t-age<stop)g.linearRampToValueAtTime(at(t),peak+t-age);
    g.setTargetAtTime(0,peak+Math.max(0,.32-age),slow);
   }else decay(env.gain,a,tau,p.attack*.001+(ep?0:.004/h));
   if(!detail&&!ep&&h<5&&!elapsed&&stop>start+.135){
    // Coupled strings lose energy quickly at first, then ring more slowly.
    env.gain.setTargetAtTime(a*(h===1 ? .64:.48),start+.069,.026);
    env.gain.setTargetAtTime(0,start+.124,tau*1.21);
   }
   // Short pitch settling of the struck string, strongest on hard attacks.
   if(!elapsed&&!ep){
    o.detune.setValueAtTime((1+v*5)*Math.min(2,h*.5),start);
    o.detune.setTargetAtTime(0,start,.022);
   }
   if(h===1&&ep){
    const idx=gain(0,o.frequency),ratio={reed:1,tine:3,egrand:2,digital:5}[p.model];
    if(f*(1+2*ratio)<ctx.sampleRate*.46){
     decay(idx.gain,f*(.04+v*v*p.pickup*.025),p.model==='digital' ? .33:.14);
     add(osc(f*ratio,idx));
    }
   }
   if(h!==1)add(o);
  }
  // Couple common partials of the struck string and open dampers.
  // Two resonators per attack at most, zero on isolated keys or pure samples.
  if(acoustic&&p.coupling&&p.resonance&&list.length){
   let first,second;
   for(const other of list){
    if(other.gateEnd<=start||other.end<=start||other.n===n)continue;
    for(let h=1;h<=6;h++){
     const target=freq*h,mode=Math.round(target/other.freq);
     if(mode<1||mode>8||target>=ctx.sampleRate*.43)continue;
     const centre=mode*other.freq,err=1200*Math.log2(centre/target);
     if(Math.abs(err)>18)continue;
     const score=other.rank(start)/(Math.sqrt(h*mode)*(1+(err/8)**2));
     if(second&&score<=second.score)continue;
     const hit={centre,score,end:Math.min(stop,other.gateEnd),other};
     if(!first||score>first.score){second=first;first=hit}
     else second=hit;
     break;
    }
   }
   meta.coupled=0;
   for(const hit of [first,second]){
    if(!hit||hit.end-start<.015)continue;
    const ring=gain(0,gate);
    const peak=clamp(hit.score*.13,0,.32)*p.coupling*p.resonance*.0001;
    ring.gain.setValueAtTime(0,start);
    ring.gain.linearRampToValueAtTime(peak,Math.min(hit.end,start+.024));
    ring.gain.setTargetAtTime(0,hit.end,.012);
    if(held){
     const links=hit.other.links??=new Set();
     links.add(ring.gain);
     f0.addEventListener('ended',()=>links.delete(ring.gain),{once:true});
    }
    synth.connect(filter('bandpass',hit.centre,clamp(hit.centre*.12,18,95),ring));
    meta.coupled++;
   }
  }
  if((p.model==='tine'||p.model==='reed')&&p.pickup){
   // A short tine overtone or a reed's odd harmonics, excited by the strike.
   const tine=p.model==='tine',f=freq*(tine?6.26:3.006);
   if(f<ctx.sampleRate*.39){
    const edge=gain(0,synth);
    decay(edge.gain,(p.pickup/100)*(.11+.42*v*v),tine ? .27 : .12,.002);
    add(osc(f,edge));
   }
  }
  if(detail&&p.resonance){
   // Early soundboard reflection stays inside the synthetic path.
   // The dry signal and the reflection share pedal, note-off and steal.
   const plate=filter('bandpass',m[7]*(1.05+.17*position),1.17,synth);
   const reflection=ctx.createDelay(.012);
   reflection.delayTime.value=.0026+.0008*position;
   base.connect(reflection).connect(gain(.005*p.resonance,plate));
  }
  if(p.unison&&m[6]&&n>31){
   const g=gain(0,synth);
   decay(g.gain,acoustic ? .27*measured(n,strike,1):.39,decayT*1.28,.007);
   const cents=m[6]*p.unison/5500*(detail?1.64+.43*Math.sin(n*3.3):1);
   add(osc(freq*2**(cents/12),g));
   if(!ep&&n>=45&&freq*2<ctx.sampleRate*.42){
    const z=gain(0,synth);
    decay(z.gain,acoustic ? .34*measured(n,strike,2):.16,decayT*.87,.008);
    add(osc(2*freq*2**(-1.31*cents/12),z));
   }
  }
  if(freq*4<ctx.sampleRate*.42){
   const g=gain(0,synth),ring=p.model==='toy'||p.model==='prepared';
   if(detail)decay(g.gain,(.105+.55*strike**2)*p.hammer/57,.017+.024*strike,.0018);
   else decay(g.gain,(ep ? .18:acoustic ? .35:.51)*(.12+v)*p.hammer/57,ring ? .18:.017+decayT*.045);
   add(osc(freq,g,hammerWave(ctx,p,m,v)));
  }
 }
 const endFade=Math.max(start,stop-.035);
 level.gain.setValueAtTime(level.gain.value,endFade);level.gain.linearRampToValueAtTime(0,stop);
 function tick(t,amount,f,len){
  if(!amount||t>=stop-.005)return;
  const b=ctx.createBufferSource();b.buffer=noise(ctx);
  const g=gain(0,filter('bandpass',f,.75,amp));
  g.gain.setTargetAtTime(amount,t,.0006);g.gain.setTargetAtTime(0,t+.002,len*.16);
  const offset=detail&&t===start?Math.abs(n*.117+touch*8)%1:(n%17)*.05;
  b.connect(g);add(b,t,offset,Math.min(stop,t+len));
 }
 if(!elapsed){
  tick(start,m[4]*p.action*.008*(.34+v)*(1-mix),900+v*3300,.034);
  if(!ep){
   if(detail)tick(start,m[4]*p.action*.012*(1-mix)*(.3+v),m[7]*1.41,.093);
   tick(start,m[4]*p.action*.027*(.55+v)*(1-mix),190+freq*.48,.087);
   tick(start,m[4]*p.action*.026*(.46+v)*(1-mix),m[7]*.47,.055);
  }
 }
 let side;
 const reflection=(width,balance)=>clamp(pos(width,balance)+(n%2?1:-1)*width*.009,-1,1);
 if(!ep&&p.room&&p.resonance&&mix<1){
  const board=filter('bandpass',m[7]*.73,4,gate);
  const reflected=gain(.000077*p.room*p.resonance,board);
  synth.connect(reflected);
  // A short early reflection on the opposite side gives the body width.
  const early=ctx.createDelay(.08);side=ctx.createStereoPanner();
  early.delayTime.value=.011+.004*Math.sin(n*.53);
  side.pan.value=reflection(p.width,p.balance);
  side.connect(dest);
  level.connect(early);early.connect(gain(p.room*.0045,side));
  if(opts.offline&&ctx.length)queueVoice(ctx,start,stop,side,dest,opts.retireOutputs);
  else f0.addEventListener('ended',()=>side.disconnect(),{once:true});

 }
 if(p.room||ep&&p.chorus){
  const del=ctx.createDelay(.12),wet=gain(p.room*.0032+(ep?p.chorus*.004:0),gate);
  del.delayTime.value=(ep ? .013:.024)+p.distance*.00026;
  bus.connect(del);del.connect(filter('lowpass',1800+p.air*95,0,wet));
  if(ep&&p.chorus)add(osc(.68,gain(p.chorus*.000035,del.delayTime)));
 }
 if(ep&&p.tremolo){
  const depth=p.tremolo*.004;
  amp.gain.value=force*(1-depth);
  add(osc(p.rate,gain(force*depth,amp.gain)));
 }
 // Keep pedal and stolen-voice fades independent of timbre automation.
 const initialRegister=p.registerBalance;
 const controls=opts.followAutomation?{...p}:null;
 opts.followAutomation?.((x,t,initial)=>{
  if(t>=stop)return;
  const set=(param,value)=>initial?param.setValueAtTime(value,t):param.setTargetAtTime(value,t,.008);
  Object.assign(controls,x);
  if(x.bright!=null||x.lid!=null)set(tone.frequency,cut(controls.bright,controls.lid));
  if(x.body!=null)set(body.gain,(x.body-50)*.15);
  if(x.width!=null||x.balance!=null){
   set(pan.pan,pos(controls.width,controls.balance));
   if(side)set(side.pan,reflection(controls.width,controls.balance));
  }
  if(x.registerBalance!=null&&shaping!==level)set(shaping.gain,10**(position*(x.registerBalance-initialRegister)/20));
 },start);
 function damp(t,half,lift){
  if(t>=stop)return;
  gate.gain.cancelAndHoldAtTime(t);
  gate.gain.setTargetAtTime(0,t,release(half)/6);
  if(held){
   // Keep the source alive during the repedal window. Stop the graph once
   // the damped tail has ended, even if the key had a long natural decay.
   muteLinks(t);
   handle.dampedAt=voice.gateEnd=t;
   const until=Math.min(stop,t+release(half)+.095);
   voice.end=until;
   for(const src of sources)src.stop(until);
  }
  // Damper contact belongs to each string, but the lift is one pedal event
  // even when an entire chord ends together during sequenced playback.
  if(lift&&!held){
   const lifts=cache.pianoLifts??=new Set(),frame=Math.round(t*ctx.sampleRate);
   if(lifts.has(frame))lift=false;
   else{
    if(lifts.size>=64)lifts.delete(lifts.values().next().value);
    lifts.add(frame);
   }
  }
  tick(t,p.damper*.00078+(lift?p.pedalNoise*.0017:0),310,.062);
  sample(true,t);
 }
 function muteLinks(t){
  if(!voice.links)return;
  for(const param of voice.links){
   param.cancelAndHoldAtTime(t);
   param.setTargetAtTime(0,t,.012);
  }
  voice.links.clear();
 }
 const voice={n,freq,gateEnd,end:stop,rank:t=>(t<voice.gateEnd?2:0)+force*Math.exp((start-t)/natural*6),
  steal(t){muteLinks(t);level.gain.cancelScheduledValues(t);level.gain.setTargetAtTime(0,t,.002);
   for(const src of sources)try{src.stop(t+.014)}catch{}
   if(held)held.voices.delete(handle);
  }};
 list.push(voice);
 const handle={down:true,caught:false,dampedAt:Infinity,now:()=>ctx.currentTime,repedal:p.repedal,damp,
  catch(t){
   if(t>=stop)return;
   handle.dampedAt=Infinity;
   voice.gateEnd=voice.end=stop;
   for(const src of sources)src.stop(stop);
   // Keep only the remaining vibration. Raising a damper cannot add energy.
   gate.gain.cancelAndHoldAtTime(t);
  }};
 if(held){
  held.voices.add(handle);
  Object.defineProperty(meta,'onFinish',{value:fn=>f0.addEventListener('ended',fn,{once:true})});
  f0.addEventListener('ended',()=>{
   held.voices.delete(handle);pan.disconnect();
   const index=list.indexOf(voice);if(index>=0)list.splice(index,1);
  },{once:true});
  Object.defineProperty(meta,'release',{value:t=>{
   handle.down=false;
   if(t<stop)tick(t,p.keyNoise*.002,1170,.048);
   if(!handle.caught&&held[64]<64)damp(t,held[64],false);
  }});
 }else{
  if(opts.pedal?.loss){
   const catchAt=Math.max(start,opts.keyOff??start);
   gate.gain.setTargetAtTime(Math.exp(-6*opts.pedal.loss/release(0)),catchAt,.015);
  }
  if((opts.keyOff??gateEnd)>=start)tick(opts.keyOff??gateEnd,p.keyNoise*.002,1170,.048);
  damp(gateEnd,opts.pedal?.half||0,opts.keyOff<gateEnd);
 }
 Object.defineProperty(meta,'adjust',{value:x=>{
  const t=ctx.currentTime;
  if(t>=endFade)return;
  Object.assign(p,x);
  if('bright' in x||'lid' in x||'distance' in x)tone.frequency.setTargetAtTime(cut(p.bright),t,.012);
  if('width' in x||'balance' in x){
   pan.pan.setTargetAtTime(pos(p.width),t,.012);
   if(side)side.pan.setTargetAtTime(reflection(p.width,p.balance),t,.012);
  }
  if('body' in x)body.gain.setTargetAtTime((p.body-50)*.15,t,.012);
  if('gain' in x||'registerBalance' in x){
   const param=level.gain;
   param.cancelAndHoldAtTime(t);
   param.linearRampToValueAtTime(noteLevel(p.gain,p.registerBalance),Math.min(t+.012,endFade));
   param.setValueAtTime(noteLevel(p.gain,p.registerBalance),endFade);
   param.linearRampToValueAtTime(0,stop);
  }
 }});
 return meta;
}

// UI state stays outside the saved project.
const views=new WeakMap();
function view(tr){
 if(!views.has(tr))views.set(tr,{tab:0,n:60});
 return views.get(tr);
}
const note=n=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][n%12]+(Math.floor(n/12)-1);
function chord(ns){
 const pcs=[...new Set(ns.map(n=>n%12))];
 if(pcs.length<3)return '';
 for(const pc of pcs){
  const key=pcs.map(n=>(n+12-pc)%12).sort((a,b)=>a-b).join();
  const name={'0,4,7':'','0,3,7':'m','0,3,6':'dim','0,4,8':'+','0,4,7,10':'7','0,4,7,11':'maj7','0,3,7,10':'m7','0,5,7':'sus4'}[key];
  if(name!==undefined)return note(pc+60).slice(0,-1)+name;
 }
 return '';
}
function curvePath(p){
 return Array.from({length:33},(_,j)=>(j?'L':'M')+(j*4)+' '+(48-46*velocity(p,j/32)).toFixed(2)).join('');
}
function controlPage(key){
 if(key==='sampleMix'||key==='layerFade')return 4;
 if(key==='registerBalance')return 3;
 if(['width','room','distance','air','balance','touch'].includes(key))return 3;
 if(['tune','stretch','unison','stiffness','dynamics'].includes(key))return 2;
 if(['action','keyNoise','damper','pedalNoise','half'].includes(key))return 1;
 return 0;
}
const presetStore='vigilio.piano.user.v1';
function localBank(){
 try{
  const data=JSON.parse(localStorage.getItem(presetStore)||'[]');
  return Array.isArray(data)?data.filter(row=>typeof row?.name==='string'&&row.patch):[];
 }catch{return []}
}
function patchOf(p){
 const values=params(p);
 return {...Object.fromEntries(Object.keys(defaults).map(k=>[k,values[k]])),acousticDetail:values.acousticDetail===true};
}
function bankBar(ui){
 return '<details class="vp-bank" '+(ui.open?'open':'')+'><summary>Mis sonidos · A/B</summary><div class="vp-row"><button data-vp-copy>Guardar referencia</button><button data-vp-swap '+(ui.other?'':'disabled')+'>Escuchar '+(ui.b?'A':'B')+'</button><input data-vp-name aria-label="Nombre del sonido" maxlength="48" placeholder="Nombre del sonido"><button data-vp-save>Guardar</button><select aria-label="Mis sonidos" data-vp-presets><option value="">Mis sonidos</option></select></div><p>Guarda los controles en este navegador. La afinación por tecla y los archivos WAV se conservan en el proyecto.</p></details>';
}
// The optional C5 bank is imported on demand. Its audio follows normal
// Media Pool persistence, so reopening a package never requires a network.
const c5Bank='salamander-c5-v1';
const jobs=new WeakMap();
const bankUrl=new URL('assets/piano/'+c5Bank+'.zip',document.currentScript?.src||document.baseURI);
function c5Panel(tr,zones){
 const attached=zones.some(z=>z?.bank===c5Bank);
 const status=jobs.get(tr)?.status;
 return '<div class="vp-library"><div class="vp-row"><b>C5 Stereo</b>'+
  (status?'<button data-vp-cancel>Cancelar</button>':attached?'<span>90 tomas · activo en acústicos</span>':
   '<button data-vp-c5 '+(zones.length?'disabled':'')+'>Cargar · 10,3 MB</button><button data-vp-local '+(zones.length?'disabled':'')+'>Abrir ZIP</button>')+
  '<input type="file" hidden accept=".zip" data-vp-zip></div><output data-vp-progress aria-live="polite">'+
  (status||(zones.length&&!attached?'Desvincula tus zonas para cargar el C5.':'30 notas raíz · 3 intensidades · estéreo a 48 kHz'))+'</output>'+
  '<small>Salamander Grand Piano V3 · Alexander Holm · <a href="https://sfzinstruments.github.io/pianos/salamander/" target="_blank" rel="noopener noreferrer">fuente</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a> · recortes, nivel y MP3 VBR.</small></div>';
}
async function installC5(tr,api,file){
 if(jobs.has(tr)||tr.pluginParams?.zones?.length)return;
 const p=tr.pluginParams,controller=new AbortController(),job={controller,status:'Preparando C5…'};
 const check=()=>{
  if(controller.signal.aborted||!api.current()||tr.pluginParams!==p||p.zones?.length)throw new DOMException('Importación cancelada','AbortError');
 };
 jobs.set(tr,job);api.rerenderAll();
 try{
  // Reuse decoded media across tracks, keeping the mappings independent.
  if(!file){
   const source=api.tracks().find(t=>{
    const z=t.pluginParams?.zones;
    return t.pluginId==='vpiano'&&z?.length===90&&z.every(x=>x.bank===c5Bank&&api.pool.has(x.assetId));
   });
   if(source){
    const zones=source.pluginParams.zones.map(z=>({...z,id:'z_'+api.uid()}));
    mapZones(zones);
    api.pushHistory();
    p.zones=zones;p.sampleMix=100;p.model='concert';
    api.renderTrackHeads();api.scheduleAutosave();
    api.toast('C5 listo · audio compartido con otra pista');
    return;
   }
  }
  let blob=file;
  if(!blob){
   const r=await fetch(bankUrl,{signal:controller.signal});
   if(!r.ok)throw Error('Banco no disponible');
   blob=await r.blob();
  }
  check();
  if(blob.size>12*1024*1024)throw Error('Archivo inesperado');
  const names=[];
  for(let layer of [4,9,15])for(let rootMidi=21;rootMidi<=108;rootMidi+=3)names.push({rootMidi,layer,name:'C5_'+rootMidi+'_'+layer+'.mp3'});
  const allowed=new Set(['CREDITS.txt',...names.map(x=>x.name)]);
  const reader=await new api.Zip(blob,{allowPath:name=>allowed.has(name)}).open();
  if(reader.entries.size!==allowed.size)throw Error('Banco incompleto');
  const ctx=new OfflineAudioContext(2,1,48000),assets=[],zones=[];
  const decode=async row=>{
   const {name,rootMidi,layer}=row;
   const bytes=await reader.readBytes(name,512*1024);
   const original=new Blob([bytes],{type:'audio/mpeg'});
   const ab=await ctx.decodeAudioData(bytes.slice().buffer);
   if(ab.numberOfChannels!==2||ab.duration<.15||ab.duration>7.15)throw Error('Toma inválida');
   const channels=[ab.getChannelData(0),ab.getChannelData(1)],id='aud_c5_'+api.uid();
   assets.push({id,name,sr:ab.sampleRate,channels,duration:ab.duration,peaks:api.computePeaks(channels,256),origBlob:original,origName:name,origMime:original.type});
   zones.push({id:'z_'+api.uid(),assetId:id,rootMidi,layer,rr:1,name,bank:c5Bank});
  };
  for(let i=0;i<names.length;i+=3){
   check();
   await Promise.all(names.slice(i,i+3).map(decode));
   job.status='Decodificando · '+assets.length+' / 90';
   for(const el of document.querySelectorAll('[data-vi-track="'+CSS.escape(tr.id)+'"] [data-vp-progress]'))el.textContent=job.status;
  }
  check();
  // Commit only when every sample decoded and the initiating track still exists.
  zones.sort((a,b)=>a.rootMidi-b.rootMidi||a.layer-b.layer);
  mapZones(zones);
  api.pushHistory();
  for(const a of assets)api.pool.set(a.id,a);
  p.zones=zones;p.sampleMix=100;p.model='concert';
  api.renderPoolList();api.renderTrackHeads();api.scheduleAutosave();
  api.toast('C5 listo · guarda el paquete para conservar el banco');
 }catch(e){
  api.toast(e.name==='AbortError'?'Carga de C5 cancelada':'No se cargó C5. Usa Abrir ZIP con assets/piano/salamander-c5-v1.zip');
 }finally{
  jobs.delete(tr);
  if(api.current())api.rerenderAll();
 }
}
function panel(tr,input,{vk,vsw,keys}){
 const p=params(input),ui=view(tr),m=models[p.model],isEP=electric(p.model);
 const sel=(k,items)=>'<select aria-label="'+({model:'Piano',curve:'Respuesta',poly:'Polifonía'})[k]+'" data-visel="'+k+'">'+Object.entries(items).map(([v,a])=>'<option value="'+v+'" '+(v===p[k]?'selected':'')+'>'+(Array.isArray(a)?a[0]:a)+'</option>').join('')+'</select>';
 const knobs=str=>'<div class="vp-controls">'+str.split(' ').map(k=>{
  const [name,min,max,,unit]=controls[k],fine=k==='tune'||k==='rate';
  return vk(name,k,min,max,fine ? .1:1,unit||'',fine?1:0,min<0);
 }).join('')+'</div>';
 const bars=Array.from({length:88},(_,i)=>'<i style="--h:'+Math.round(86-i*.69+Math.cos(i*.064)*10)+'%"></i>').join('');
 const pedals=[[67,'Soft'],[66,'Sostenuto'],[64,'Sustain']].map(([cc,title])=>'<button data-vp-cc="'+cc+'" title="CC'+cc+' · '+title+'" aria-pressed="'+(channelState(tr)[cc]>=64)+'">'+title+'</button>').join('');
 const tabs=['Sonido','Mecánica','Afinación','Espacio','Muestras'];
 const tune='<select aria-label="Nota a afinar" data-vp-key>'+Array.from({length:88},(_,i)=>'<option value="'+(i+21)+'" '+(i+21===ui.n?'selected':'')+'>'+note(i+21)+'</option>').join('')+'</select>';
 const zones=Array.isArray(p.zones)?p.zones:[];
 const sections=[
  ()=>knobs('bright body lid decay gain')+(isEP?knobs('pickup drive tremolo rate chorus'):knobs('hammer strike attack release resonance')),
  ()=>knobs('action keyNoise damper pedalNoise half')+knobs(isEP?'hammer strike attack release resonance':'dynamics stiffness unison touch gain'),
  ()=>knobs('tune stretch stiffness unison dynamics')+'<div class="vp-row">Ajuste por nota '+tune+'<input data-vp-cents aria-label="Cents" type="number" step="1" min="-100" max="100" value="'+clamp(+p.tuning?.[ui.n]||0,-100,100)+'"> ct <button data-vp-reset>Restablecer nota</button></div>',
  ()=>knobs('width room distance air balance')+
   knobs(m[1]==='Acústico'?'touch coupling registerBalance release gain':'touch dynamics registerBalance release gain')+
   (m[1]==='Acústico'?'<small>Acople · resonancia entre teclas sostenidas. Ajusta Simpatía en Sonido. Solo síntesis e híbrido.</small>':''),
  ()=>c5Panel(tr,zones)+'<div class="vp-row"><button data-vp-import '+(jobs.has(tr)||zones.some(z=>z?.bank===c5Bank)?'disabled':'')+'>+ WAV / FLAC</button><input hidden type="file" accept=".wav,.flac,audio/wav,audio/flac"  multiple data-vp-files><b>'+zones.length+' zonas</b><button data-vp-clear '+(!zones.length?'disabled':'')+'>Desvincular</button></div><p>Usa C4_v1_rr1.wav y C4_v2_rr2.wav. C4 = MIDI 60. Añade _rel para la salida. Las capas se ordenan por velocidad y las tomas rr se alternan. Sin archivo disponible suena el modelo.</p>'+knobs(zones.some(z=>z?.bank===c5Bank)?'sampleMix attack release gain':'sampleMix layerFade attack release gain')+
  (zones.length?'<details><summary>Mapa de notas</summary><div class="vp-map">'+zones.filter(Boolean).map(z=>note(z.rootMidi)+' · '+note(z.loKey)+'–'+note(z.hiKey)+' · V '+(+z.velLo)+'–'+(+z.velHi)+' · RR '+(+z.rr)+(z.keyUp?' · Salida':'')).join('<br>')+'</div></details>':'')
 ];
 return '<div class="vp-shell">'+VigilioInstrumentArt.header('vpiano')+'<div class="vp-row">'+sel('model',models)+sel('poly',limits)+'<button data-vp-demo>▶ Frase</button></div>'+
 '<div class="vp-stage"><div class="vp-display">'+VigilioInstrumentArt.draw('vpiano',p.model,m,p)+'<div class="vp-frame"><div class="vp-strings">'+bars+'</div><b>'+(zones.some(z=>z?.bank===c5Bank)&&m[1]==='Acústico'&&p.sampleMix?'C5 STEREO':m[1].toUpperCase())+' &nbsp; / &nbsp; '+m[0]+'</b><output data-vp-notes>A0 — C8</output></div></div>'+
 '<div class="vp-touch"><svg viewBox="0 0 128 52" aria-label="Curva de velocidad"><path d="M0 24H128M64 0V50M0 48L128 2" stroke="#534739" fill="none"/><path data-vp-curve d="'+curvePath(p)+'" stroke="#eec481" stroke-width="2" fill="none"/><circle data-vp-dot cx="2" cy="48" r="3" fill="#74ffdb"/></svg>'+sel('curve',curves)+'</div></div>'+
 '<div class="vp-row">'+pedals+vsw('repedal','Repedal')+(models[p.model][1]==='Acústico'?vsw('acousticDetail','Detalle acústico'):'')+'</div><div class="vp-tabs">'+tabs.map((t,i)=>'<button aria-pressed="'+(i===ui.tab)+'" data-vp-tab="'+i+'">'+t+'</button>').join('')+'</div>'+
 sections[ui.tab]()+bankBar(ui)+'<details><summary>Cómo tocar</summary><p>Soft suaviza el ataque. Sostenuto recoge solo las teclas que ya pulsaste. Sustain prolonga todas las notas. Dibuja CC64 de 1 a 63 para medio pedal o desde 64 para sostener. Repedal permite recuperar una cola en 75 ms. Usa Curva en Espacio con respuesta Personalizada. El límite de voces se aplica por pista.</p></details>'+keys+'</div>';
}
function visual(host,tr,active,last,info={}){
 const label=host.querySelector('[data-vp-notes]');
 if(!label)return;
 const notes=[...(active||[])].sort((a,b)=>a-b);
 if(last!=null&&!notes.includes(last))notes.push(last);
 const v=clamp((info.vel??info.meta?.vel??0)/127,0,1);
 label.textContent=notes.length?[chord(notes),notes.slice(0,6).map(note).join(' '),v?'V '+Math.round(v*127):''].filter(Boolean).join(' · '):'A0 — C8';
 const bars=host.querySelector('.vp-strings');
 bars.querySelectorAll('.hit').forEach(el=>el.classList.remove('hit'));
 for(const n of notes)bars.children[n-21]?.classList.add('hit');
 const dot=host.querySelector('[data-vp-dot]');
 dot.setAttribute('cx',2+124*v);dot.setAttribute('cy',48-46*velocity(tr.pluginParams,v));
}
function lights(track,channel=0){
 const state=channelState(track,channel);
 document.querySelectorAll('[data-vi-track="'+CSS.escape(track.id)+'"] [data-vp-cc]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.vpCc]>=64)));
}
function bind(host,tr,api){
 const ui=view(tr),p=tr.pluginParams,find=q=>host.querySelector('[data-vp-'+q+']');
 host.querySelectorAll('[data-vp-tab]').forEach(b=>b.onclick=()=>{ui.tab=+b.dataset.vpTab;api.rerenderAll()});
 host.querySelectorAll('[data-vp-cc]').forEach(b=>b.onclick=()=>{
  const cc=+b.dataset.vpCc;
  const value=channelState(tr)[cc]>=64?0:127;
  api.recordPianoPedal(tr,cc,value);pedal(tr,cc,value);lights(tr);
 });
 if(!find('demo'))return;
 const bank=localBank(),select=find('presets');
 bank.forEach(({name},i)=>select.add(new Option(name,String(i))));
 const apply=patch=>{
  api.pushHistory();Object.assign(p,patchOf(patch));api.renderTrackHeads();api.scheduleAutosave();api.rerenderAll();
 };
 host.querySelector('.vp-bank').ontoggle=e=>{ui.open=e.target.open};
 find('save').onclick=()=>{
  const name=find('name').value.trim();
  if(!name)return api.toast('Escribe un nombre para tu sonido');
  if(bank.some(x=>x.name===name))return api.toast('Ese nombre ya existe. Prueba otro.');
  bank.push({name,patch:patchOf(p)});
  try{localStorage.setItem(presetStore,JSON.stringify(bank))}
  catch{bank.pop();return api.toast('No se pudo guardar en este navegador')}
  select.add(new Option(name,String(bank.length-1)));select.value=String(bank.length-1);
  api.toast('Sonido guardado');
 };
 select.onchange=()=>{if(select.value!=='')apply(bank[+select.value].patch)};
 find('copy').onclick=()=>{
  ui.other=patchOf(p);ui.b=true;ui.open=true;api.rerenderAll();
 };
 find('swap').onclick=()=>{
  if(!ui.other)return;
  const next=ui.other;ui.other=patchOf(p);ui.b=!ui.b;ui.open=true;apply(next);
  api.playNativeDemo('track',tr.id,{tr,notes:phrase(),bpm:96});
 };
 find('demo').onclick=()=>api.playNativeDemo('track',tr.id,{tr,notes:phrase(electric(p.model)?'jazz':'classical'),bpm:96});
 if(find('key')){
  find('key').onchange=e=>{ui.n=+e.target.value;api.rerenderAll()};
  function setCents(v){
   api.pushHistory();p.tuning={...p.tuning};
   if(v)p.tuning[ui.n]=clamp(Math.round(v),-100,100);else delete p.tuning[ui.n];
   api.scheduleAutosave();api.rerenderAll();
  }
  find('cents').onchange=e=>setCents(+e.target.value);
  find('reset').onclick=()=>setCents(0);
 }
 if(find('files')){
  if(find('c5'))find('c5').onclick=()=>location.protocol==='file:'?find('zip').click():installC5(tr,api);
  if(find('cancel'))find('cancel').onclick=()=>jobs.get(tr)?.controller.abort();
  if(find('local'))find('local').onclick=()=>find('zip').click();
  find('zip').onchange=e=>{if(e.target.files.length)installC5(tr,api,e.target.files[0])};
  find('import').onclick=()=>find('files').click();
  find('files').onchange=e=>api.loadFilesIntoVSampler(tr,e.target.files);
  find('clear').onclick=()=>{api.pushHistory();p.zones=[];api.scheduleAutosave();api.rerenderAll()};
 }
 const touch=host.querySelector('[data-vip="touch"]');
 touch?.addEventListener('input',()=>find('curve').setAttribute('d',curvePath({...p,touch:+touch.value})));
}
return {prepare,queueVoice,controlPage,models,controls,defaults,spec,params,velocity,hz,catalogue,phrase,parse,mapZones,zone,timeline,trackTimeline,gesture,play,pedal,snapshotPedals,bind,panel,visual,lights};
})();
 Object.defineProperty(window,'VigilioPiano',{configurable:true,writable:true,value:api});
 return api;
}});
