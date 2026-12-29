/* Vigilio Orchestral Strings v321 */
Object.defineProperty(window,'VigilioOrchestralStrings',{configurable:true,get(){
 const api=(()=>{
'use strict';
const pid='vorchestra',clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
// Sounding MIDI pitches. Ranges guide orchestration without clamping the score.
const models={};
function solo(id,name,alias,lo,hi,root,strings,slope,wood,bridge,attack,trim){
 models[id]={id,name,alias,lo,hi,root,strings,slope,wood,bridge,attack,trim,count:1};
}
solo('violin','Violín','violin fiddle',55,103,60,[55,62,69,76],.95,490,2910,.91,.98);
solo('viola','Viola','viola alto',48,88,60,[48,55,62,69],1.07,385,2220,1.04,1);
solo('cello','Violonchelo','cello violoncello chelo',36,81,48,[36,43,50,57],1.13,285,1800,1.2,1.03);
solo('doubleBass','Contrabajo','double bass upright bass',28,67,36,[28,33,38,43],1.22,148,1120,1.53,1.07);
solo('electricViolin','Violín eléctrico','electric violin pickup',55,103,60,[55,62,69,76],.84,740,3580,.73,.96);
for(const [id,base,name,alias] of [
 ['violins','violin','Sección de violines','violins'],['violas','viola','Sección de violas','violas'],
 ['cellos','cello','Sección de violonchelos','cellos'],['basses','doubleBass','Sección de contrabajos','double basses']
])models[id]={...models[base],id,name,alias:alias+' section ensemble',base,count:3};
models.orchestra={id:'orchestra',name:'Orquesta de cuerdas',alias:'full strings orchestra orquesta completa tutti',lo:28,hi:103,root:60,count:5};
const arts={sustain:'Sustain',legato:'Legato',staccato:'Staccato',spiccato:'Spiccato',pizzicato:'Pizzicato',tremolo:'Trémolo',portamento:'Portamento',glissando:'Glissando',harmonics:'Armónicos naturales',colLegno:'Col legno',ponticello:'Sul ponticello',tasto:'Sul tasto'};
const controls={
 players:['Intérpretes',0,8,0,'','0 conserva el tamaño del modelo. Solo para secciones.'],
 freedom:['Independencia',0,100,55,'%','Desfase de vibrato y afinación entre intérpretes'],
 rebow:['Reataque',0,100,0,'%','Al invertir el arco, aligera la presión y vuelve a agarrar la cuerda'],
 grip:['Mordida',0,100,36,'%','Ataque y fricción inicial del arco'],
 warmth:['Calidez',0,100,54,'%','Equilibrio entre cuerpo y armónicos superiores'],
 joinMs:['Enlace',5,85,38,'ms','Fundido del legato ligado'],
 pressure:['Presión',0,100,67,'%','Fuerza del arco. CC2 o presión de canal'],
 speed:['Velocidad',0,100,63,'%','Energía del movimiento del arco'],
 contact:['Posición',0,100,47,'%','Del diapasón al puente · CC74'],
 friction:['Fricción',0,100,22,'%','Ruido del arco, del dedo o de la madera'],
 body:['Cuerpo',0,100,59,'%','Resonancia de la caja'],
 attack:['Ataque',4,450,68,'ms','Entrada del arco en notas sostenidas'],
 release:['Salida',15,800,165,'ms','Cola al soltar una nota sostenida'],
 vibrato:['Vibrato',0,100,37,'%','Profundidad del vibrato · CC1'],
 rate:['Frecuencia',3,9,5.7,'Hz','Velocidad del vibrato'],
 glide:['Deslizar',25,700,195,'ms','Duración de portamento y glissando'],
 tremRate:['Trémolo',3,18,9.5,'Hz','Repeticiones por segundo con Trémolo'],
 spread:['Amplitud',0,100,64,'%','Apertura estéreo de las secciones y la orquesta'],
 bright:['Brillo',0,100,55,'%','Presencia de armónicos agudos'],
 expression:['Expresión',0,100,95,'%','Nivel de la frase · CC11'],
 gain:['Ganancia',0,120,75,'%','Nivel de salida']
};
const get=id=>Object.hasOwn(models,id)?models[id]:models.violin;
function audition(model,style){
 const m=get(model);
 const note=(p,s,d,v,art=style)=>({p,s,d,v,art});
 if(['legato','portamento','glissando'].includes(style)){
  return [note(m.root+2,0,3,92,'sustain'),note(m.root+9,3,7,99)];
 }
 if(['spiccato','staccato','pizzicato','colLegno'].includes(style)){
  return [note(m.root+2,0,2,100),note(m.root+5,2,2,78),note(m.root+9,4,4,92)];
 }
 if(style==='harmonics')return [note(section(m,m.root).strings[0]+12,0,8,98)];
 return [note(m.root+7,0,8,97)];
}
const defaults={bowMotion:false,divisi:false,takeMix:0,advanced:false,direction:'auto',model:'violin',style:'sustain',natural:true,...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v[3]]))};
const spec={bowMotion:true,divisi:true,takeMix:[0,100],acousticDetail:true,advanced:true,direction:['auto','down','up'],model:Object.keys(models),style:Object.keys(arts),natural:true,...Object.fromEntries(Object.entries(controls).map(([k,v])=>[k,v.slice(1,3)]))};
const cc={wheel:'vibrato',timbre:'contact',expression:'expression',pressure:'pressure',breath:'pressure',bend:'bend'};
function convert(lane,x){
 if(!Object.hasOwn(cc,lane)||!Number.isFinite(x))return {};
 return {[cc[lane]]:lane==='bend'?(x-8192)*200/(x<8192?8192:8191):x*100/127};
}
function section(m,n){
 if(m.id!=='orchestra')return models[m.base]||m;
 return n<36?models.doubleBass:n<48?models.cello:n<55?models.viola:models.violin;
}
// Natural partials 2–6. A fingered harmonic is represented at sounding pitch.
function partial(m,n){
 for(const open of section(m,n).strings)for(let h=2;h<=6;h++){
  if(open+Math.round(12*Math.log2(h))===n)return {open,h};
 }
 return null;
}
const cache=new WeakMap();
function wave(ctx,m,kind,seat,position=0,keyNote=null,moving=false){
 let bag=cache.get(ctx);
 if(!bag)cache.set(ctx,bag=new Map());
 const key=m.id+':'+kind+':'+seat+':'+position+':'+keyNote+':'+moving;
 if(!bag.has(key)){
  const re=new Float32Array(97),im=new Float32Array(97);
  // A fixed body responds to the actual partial frequencies. Resonance
  // peaks therefore move between harmonics as the left hand changes notes.
  const f0=keyNote===null?0:440*2**((keyNote-69)/12);
  for(let h=1;h<im.length;h++){
   let a=h**(-m.slope);
   if(kind==='pizzicato')a*=Math.sin(Math.PI*h*.21)*Math.exp(-h*.045);
   else if(kind==='colLegno')a*=Math.cos(h*.67)*Math.exp(-h*.024);
   else if(kind==='harmonics')a*=h===1?1:.53/h;
   else{
    // A bowed string has a strong fundamental. A moving contact point
    // suppresses subsets of upper partials, never the entire low register.
    const bow=position|| (kind==='tasto'?.205:kind==='ponticello'?.048:.108);
    const tilt=kind==='tasto'?.24:kind==='ponticello'?-.18:-.105;
    const notch=h<3?1:1-.76*Math.pow(Math.max(0,Math.cos(2*Math.PI*h*bow)),6);
    a*=h**(-tilt)*notch*(1+.14*Math.sin(1.79*h+seat*.67));
    if(m.id!=='electricViolin')a*=h===1?.67:h===2?.59:h<7?.93:1.26;
   }
   if(f0){
    const f=h*f0;
    const body=(center,width)=>1/(1+((f-center)/(center*width))**2);
    const plate=.57+.55*body(.59*m.wood,.14)+.88*body(.92*m.wood,.10)
     +.63*body(1.14*m.wood,.075)+.53*body(2.16*m.wood,.15)
     +.37*body(m.bridge,.18)-.24*body(.74*m.bridge,.085);
    a*=plate*(h===1?.86:h===2?1.33:h>9?.79:1)*(1+.17*Math.sin(h*3.8+seat*.6));
   }
   if(moving){
    // Tame the bridge peak in the upper register and give the core
    // harmonics room to change colour under pressure.
    a*=(h===1?.82:h===2?1.44:h<5?1.24:1)/(1+.34*(h*f0/m.bridge)**2);
   }
   const phase=h*seat*.88+.5*Math.sin(h*1.32+seat);
   re[h]=a*Math.sin(phase);im[h]=a*Math.cos(phase);
  }
  if(bag.size>=256)bag.delete(bag.keys().next().value);
  bag.set(key,ctx.createPeriodicWave(re,im));
 }
 return bag.get(key);
}
// Linear envelope with a seek offset. No timers on the audio path.
function envelope(param,points,start,skip){
 let i=0;
 while(points[i+1]&&points[i+1][0]<=skip)i++;
 const [t,x]=points[i],next=points[i+1];
 param.setValueAtTime(next?x+(next[1]-x)*(skip-t)/(next[0]-t):x,start);
 for(const [at,y] of points.slice(i+1))param.linearRampToValueAtTime(y,start+at-skip);
}
// Scores arrive in onset/pitch order. Keep only the current and previous
// chord on each channel, so a bass note never slides from the top voice.
function precedingVoice(state,opts,now){
 const channels=opts.held?(state.stringsLive??=[]):(state.stringsScore??=[]);
 const channel=(opts.channel??0)&15;
 let group=channels[channel];
 if(!group||Math.abs(now.start-group.start)>.002){
  group=channels[channel]={start:now.start,prior:group?.notes,notes:[]};
 }
 const prev=group.prior?.[group.notes.length];
 group.notes.push(now);
 return prev;
}
// Assign desks once per clip. Reserve sustained notes across later attacks,
// keep a player on each sounding pitch and prefer short moves between chords.
// If there are more notes than seats, share a desk as a double stop.
function divide(p,notes,accept=()=>true){
 const size=clamp(Math.round(p.players)||get(p.model).count,1,8);
 const plan=new Map(),channels=new Map();
 for(let i=0;i<notes.length;){
  const onset=notes[i].s,batch=new Map();
  const first=i;
  while(i<notes.length&&(i===first||notes[i].s-onset<.05)){
   const n=notes[i++];
   if(n.muted||!accept(n))continue;
   const ch=n.channel??0;
   if(!batch.has(ch))batch.set(ch,[]);
   batch.get(ch).push(n);
  }
  for(const [ch,group] of batch){
   if(!channels.has(ch))channels.set(ch,{last:[],active:[]});
   const state=channels.get(ch);
   state.active=state.active.filter(n=>n.s+n.d>onset+.05);
   const held=state.active,free=new Set(Array.from({length:size},(_,i)=>i));
   const target=Math.max(1,Math.floor(size/(held.length+group.length)));
   for(const n of held){
    const seats=plan.get(n);
    // The plan precedes playback, so reserve desks without cutting a bow.
    if(seats.length>target)seats.length=target;
    for(const id of seats)free.delete(id);
   }
   group.sort((a,b)=>a.p-b.p);
   for(const n of group)plan.set(n,[]);
   const available=free.size;
   for(let j=0;j<Math.max(available,group.length);j++){
    const rank=j%group.length,n=group[rank];
    const desired=(rank+.5)*size/group.length-.5;
    let best=Math.round(desired),cost=Infinity;
    for(const id of free){
     const d=Math.abs((state.last[id]??n.p)-n.p)+.37*Math.abs(desired-id);
     if(d<cost){cost=d;best=id}
    }
    free.delete(best);plan.get(n).push(best);state.last[best]=n.p;
   }
   held.push(...group);
  }
 }
 return plan;
}
// The live keyboard cannot look ahead. Crossfade only the desks whose
// assignment changes. A released key keeps its own note-off envelope.
function balance(keys,at){
 const chord=[...keys].sort((a,b)=>a.midi-b.midi);
 chord.forEach((k,i)=>{
  const size=k.seats.length;
  k.seats.forEach((g,j)=>{
   const on=chord.length>size?j===i%size:Math.floor(j*chord.length/size)===i;
   g.setTargetAtTime(on?1:0,at,.008);
  });
 });
}
// A four-stroke control loop, independent of wall-clock timers. Each pass
// changes pressure and speed smoothly, with a short dip at a bow reversal.
const gestures=new WeakMap();
// Read the return gesture from the existing bow clock. No free-running
// second oscillator, so pressure changes and direction remain aligned.
const turnCurve=Float32Array.from({length:257},(_,i)=>{
 const t=clamp((91-i)/84,0,1);
 return t*t*(3-2*t);
});
function gestureBuffer(ctx){
 if(gestures.has(ctx))return gestures.get(ctx);
 const b=ctx.createBuffer(1,4096,ctx.sampleRate),x=b.getChannelData(0);
 for(let i=0;i<x.length;i++){
  const t=i/1024,phase=t*Math.PI;
  x[i]=.57*Math.sin(phase)+.32*Math.sin(phase*1.5)+.17*Math.sin(phase*4)
   -1.65*Math.cos(phase)**96+.46*Math.sin(phase*2)**4;
 }
 gestures.set(ctx,b);
 return b;
}
function send(ctx,from,to,value){
 const gain=ctx.createGain();gain.gain.value=value;
 from.connect(gain).connect(to);return gain.gain;
}
// Bounded friction approximation. A steep sticking region falls towards
// sliding friction as the relative velocity grows. No recursive delay loop.
const rosin=Float32Array.from({length:2049},(_,i)=>{
 const u=(i-1024)/1024;
 return 5.4*u/(1+24*u*u);
});
function bowContact(ctx,mix,body,cut,a){
 const relative=ctx.createGain(),friction=ctx.createWaveShaper();
 friction.curve=rosin;friction.oversample='2x';
 const high=ctx.createBiquadFilter();
 high.type='highpass';high.frequency.value=a.wood*.78;
 mix.connect(relative).connect(friction).connect(high);
 const load=send(ctx,high,body,0);
 // Independent resonant paths for cavity, top plate and upper body.
 const modes=ctx.createGain();
 for(const [ratio,q,weight] of [[.59,7,.72],[.94,10,1],[1.14,14,.73]]){
  const mode=ctx.createBiquadFilter();
  mode.type='bandpass';mode.frequency.value=a.wood*ratio;mode.Q.value=q;
  mix.connect(mode);high.connect(mode);
  send(ctx,mode,modes,weight);
 }
 modes.connect(cut);
 return {velocity:relative.gain,load,body:modes.gain};
}
// Estimate headroom once at import, outside audio callbacks. The quiet
// layer remains quieter. Never raise a quiet room recording without bound.
function recordingTrim(left,right,sr,layer){
 let peak=0,sum=0;
 const count=Math.min(left.length,Math.round(sr*2));
 for(let i=0;i<left.length;i++){
  const l=left[i],r=right[i];
  peak=Math.max(peak,Math.abs(l),Math.abs(r));
  if(i<count)sum+=l*l+r*r;
 }
 const rms=Math.sqrt(sum/Math.max(1,count*2));
 return Math.min(1.65,.86/Math.max(.01,peak),(layer===1?.19:.245)/Math.max(.01,rms));
}
function mapTakes(zones){
 const groups=new Map();
 for(const z of zones){
  const key=z.model+'/'+z.art;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(z);
 }
 for(const list of groups.values())VigilioPiano.mapZones(list);
}
function recording(p,art,n,v,media,take){
 if(!media||!(p.takeMix>0)||!Array.isArray(p.zones))return;
 const hits=p.zones.filter(z=>z.model===p.model&&z.art===art&&Math.abs(n-z.rootMidi)<=4&&
  n>=z.loKey&&n<=z.hiKey&&v>=z.velLo&&v<=z.velHi&&media.get(z.assetId)?.channels?.[0]?.length&&!media.get(z.assetId).missing);
 if(!hits.length)return;
 hits.sort((a,b)=>a.rr-b.rr||String(a.name).localeCompare(String(b.name)));
 return hits[take%hits.length];
}
function play(ctx,params,midi,vel,start,duration,out,opts,state,noise,media,bufferForCtx){
 const p={...defaults,...params};
 for(const [k,[,min,max,def]] of Object.entries(controls))p[k]=Number.isFinite(p[k])?clamp(p[k],min,max):def;
 const m=get(p.model),a=section(m,midi),v=clamp((vel??100)/127,0,1);
 const art=Object.hasOwn(arts,opts.art)?opts.art:opts.art==='slide'?'portamento':Object.hasOwn(arts,p.style)?p.style:'sustain';
 const pizz=art==='pizzicato',stick=art==='colLegno',pluck=pizz||stick,short=art==='staccato'||art==='spiccato';
 const harmonic=art==='harmonics',trem=art==='tremolo',held=opts.held&&!pluck&&!short;
 const skip=Math.max(0,opts.elapsed||0),gate=duration+skip;
 const length=stick?Math.min(.115,gate):pizz?Math.min(.88*a.attack,gate):short?Math.min(art==='spiccato'?.097:.185,.69*gate):gate;
 const meta={pid,midi,vel,model:m.id,art};
 if(skip>=length)return {...meta,expired:true};
 const tail=short?.041:stick?.026:pizz?.105:p.release/1000;
 const end=start+length-skip,stop=end+tail;
 if(!held){meta.gateEnd=end;meta.stop=stop}
 const advanced=p.advanced===true&&!pluck&&!harmonic;
 const motion=p.bowMotion===true&&advanced&&p.acousticDetail===true&&a.id!=='electricViolin';
 const divisi=p.divisi===true&&m.count>1;
 const total=(advanced||divisi)&&m.count>1&&Math.round(p.players)?Math.round(p.players):m.count;
 // A per-note automation lane can shrink the ensemble after planning.
 // Fold the assigned desks into the new range without doubling a player.
 const assigned=divisi?opts.desks:null;
 const seats=assigned?.some(id=>id>=total)?[...new Set(assigned.map(id=>id%total))]:assigned;
 const voices=seats?.length||total;
 if(seats)meta.desks=seats;
 if(divisi)meta.players=voices;
 const now={midi,start,end:held?Infinity:end,id:m.id};
 const prev=precedingVoice(state,opts,now);
 const slide=art==='portamento'||art==='glissando';
 const join=!skip&&prev&&prev.id===m.id&&start>prev.start+.002&&(prev.end===Infinity||Math.abs(start-prev.end)<.085);
 const linked=join&&(slide||art==='legato');
 if(advanced){
  const turn=opts.held?(state.arc=(state.arc||0)+1):Math.round((opts.position??start)*16);
  now.up=p.direction==='auto'?(linked?!!prev.up:prev?!prev.up:!!(turn&1)):p.direction==='up';
  meta.bow=now.up?'up':'down';meta.players=voices;
 }
 const interval=linked?Math.abs(midi-prev.midi):0;
 const sameString=linked&&a.strings.some(open=>Math.min(prev.midi,midi)>=open&&Math.max(prev.midi,midi)<=open+7);
 const shift=motion&&linked&&art==='legato'?Math.min(1,interval/12+(sameString?0:.24)):0;
 const blendMs=advanced?p.joinMs*(motion&&linked&&art==='legato'?.61+shift*1.05:1):24;
 if(linked){
  meta.linkedFrom=prev.midi;
  if(motion)meta.joinMs=blendMs;
  if(!opts.held)prev.close?.(start,blendMs*.001);
 }
 const seed=opts.held?(state.bowCount=(state.bowCount||0)+1):opts.position??start-skip;
 const variation=p.natural?Math.sin(seed*283.45+midi*91.31):0;
 const freq=440*2**((midi-69)/12),limit=f=>clamp(f,24,.47*ctx.sampleRate);
 const strength=(.16+.84*v**.79)*a.trim*(1+.027*variation);
 const attack=Math.min(length*(pluck?.2:.45),pluck?.0027:short?(art==='spiccato'?.012:.024):linked?(advanced?blendMs*.00056:.018):p.attack*.001*a.attack*(1.35-v*.64)*(1+.11*variation));
 const offsets=total>1&&p.natural?new Map():null;
 const interactive=!!(opts.liveSources||opts.held);
 const hasLane=k=>opts.continuousKeys?.has(cc[k])||!!opts.lanes?.[k]?.length;
 const sources=[],node=(x)=>{sources.push(x);return x};
 // Merge constant gain stages only during offline bounces. Preserve independent
 // pressure and CC11 envelopes whenever the clip or player can change them.
 const amp=ctx.createGain(),release=ctx.createGain(),level=ctx.createGain();
 const pressure=interactive||hasLane('pressure')||hasLane('breath')?ctx.createGain():null;
 const volume=interactive||hasLane('expression')?ctx.createGain():null;
 // Match takes by instrument, articulation, pitch, velocity and round robin.
 // Only attenuate the native path while a usable recording is sounding.
 let sample,sampleOffset;
 if(p.takeMix>0&&p.zones?.length&&bufferForCtx){
  const turn=opts.take?.index??(opts.held?(state.stringTurn=(state.stringTurn??-1)+1):Math.round(seed*997));
  const z=recording(p,art,midi,vel??100,media,Math.abs(turn));
  if(z){
   const asset=media.get(z.assetId),rate=2**((midi-z.rootMidi)/12);
   const buffer=bufferForCtx(ctx,asset.channels,asset.sr,asset);
   const span=buffer.duration/rate;
   if(span>skip+.012){
    const wet=ctx.createGain(),dry=ctx.createGain(),amount=clamp(p.takeMix*.01,0,1);
    sample=ctx.createBufferSource();
    sample.buffer=buffer;sample.playbackRate.value=rate;sampleOffset=skip*rate;
    const edge=Math.min(.115,span*.32);
    // Blend unrelated signals at constant power, including the return
    // to synthesis at the end of an unlooped take. No onset during seek.
    const wetMix=Math.sin(Math.PI*.5*amount),dryMix=Math.cos(Math.PI*.5*amount);
    const trim=clamp(Number.isFinite(z.trim)?z.trim:1,.15,1.65);
    const fade=[[0,0],[Math.min(.004,span*.1),1],[span-edge,1],[span,0]];
    envelope(wet.gain,fade.map(([t,x])=>[t,x*wetMix*strength*trim]),start,skip);
    envelope(dry.gain,fade.map(([t,x])=>[t,1-x*(1-dryMix)]),start,skip);
    sample.connect(wet).connect(release);
    amp.connect(dry).connect(release);
    meta.recording=z.name;
   }
  }
 }
 if(!sample)amp.connect(release);
 let output=release;
 if(pressure)output=output.connect(pressure);
 if(volume)output=output.connect(volume);
 output.connect(level).connect(out);
 // Keep note release separate from the playing gesture and CC11.
 if(!held)envelope(release.gain,[[0,1],[length,1],[length+tail,0]],start,skip);
 if(!opts.held)now.close=(at,fade)=>{
  if(at>=stop)return;
  const current=clamp((stop-at)/tail,0,1);
  release.gain.cancelScheduledValues(at);
  release.gain.setValueAtTime(current,at);
  release.gain.linearRampToValueAtTime(0,Math.min(stop,at+fade));
 };
 const detail=p.acousticDetail===true&&!pluck&&!harmonic&&a.id!=='electricViolin';
 const resonant=total===1&&m.id!=='electricViolin'&&!stick&&!harmonic;
 const peak=strength*(stick?.55:pluck?.46:harmonic?.34:.4)*(resonant?.85:1);
 const contour=pluck?[[0,0],[attack,peak],[attack+.16*(length-attack),.53*peak],[attack+.47*(length-attack),.19*peak],[length,.018*peak]]:
 short?[[0,0],[attack,peak*1.2],[length*.72,peak*.72],[length,.18*peak]]:
 [[0,0],[attack*.45,peak*(linked?.65:.26)],[attack,peak],[Math.min(length,attack+.115),peak*.92],[Math.min(length,attack+.48),peak]];
 envelope(amp.gain,contour,start,skip);
 const mix=ctx.createGain(),body=ctx.createBiquadFilter(),bridge=ctx.createBiquadFilter(),cut=ctx.createBiquadFilter();
 body.type='peaking';body.frequency.value=a.wood;body.Q.value=1.5;
 bridge.type='peaking';bridge.frequency.value=a.bridge;bridge.Q.value=1;
 cut.type='lowpass';cut.Q.value=-3;
 // A second resonance below the bridge and a dip above the main body
 // keep the changing note independent from the instrument's fixed formants.
 const hollow=ctx.createBiquadFilter(),plate=ctx.createBiquadFilter();
 hollow.type='peaking';hollow.frequency.value=a.wood*1.56;hollow.Q.value=1.8;hollow.gain.value=a.id==='electricViolin'?-1:resonant?-3.8:-6.4;
 plate.type='peaking';plate.frequency.value=a.bridge*.59;plate.Q.value=2.5;plate.gain.value=a.id==='electricViolin'?1:resonant?2:3.3;
 const contact=motion?bowContact(ctx,mix,body,cut,a):null;
 mix.connect(body).connect(hollow).connect(plate).connect(bridge);
 // Bounded table bank for the initial contact point. A moving partial dip and
 // a shelf respond to continuous CCs without rebuilding a waveform mid-note.
 let notch,shelf;
 if(advanced){
  notch=ctx.createBiquadFilter();shelf=ctx.createBiquadFilter();
  notch.type='peaking';notch.Q.value=2.3;
  notch.gain.value=-3.8;shelf.type='highshelf';shelf.frequency.value=limit(a.bridge*.87);
  bridge.connect(notch).connect(shelf).connect(cut);
  const bite=linked?.08:p.grip*.01*(now.up?.76:1);
  envelope(notch.detune,[[0,-230*bite],[attack,64*bite],[attack+.095,0]],start,skip);
  envelope(shelf.frequency,[[0,limit(a.bridge*(.87-.35*bite))],[attack+.12,limit(a.bridge*.87)]],start,skip);
 }else bridge.connect(cut);
 if(detail){
  // A fresh stroke bites into the string. A linked note inherits bow motion.
  const grip=linked?.13:short?.62:advanced?.36+p.grip*.009:.86;
  const tilt=-1430+v*1280;
  const contour=[[0,tilt-920*grip],[attack*.87,tilt+410*grip],
   [attack+.083,tilt-85],[attack+.29,tilt+83],[attack+.65,tilt-120]];
  if(!held){
   while(contour.length>1&&contour.at(-1)[0]>=length)contour.pop();
   contour.push([length,tilt-125],[length+tail,tilt-1150]);
  }
  // Leave CC74 and contact independent of the pressure contour.
  const pressureTone=node(ctx.createConstantSource());
  pressureTone.connect(cut.detune);envelope(pressureTone.offset,contour,start,skip);
  envelope(plate.detune,[[0,-230*grip],[attack,125*grip],[attack+.12,0]],start,skip);
 }
 // Two early body reflections make different harmonics reinforce or cancel
 // as the player changes pitch. Feed-forward only, with no feedback tail.
 if(resonant){
  for(const [path,weight] of [[.63,-.56],[1.31,.44]]){
   const delay=ctx.createDelay(.015),tap=ctx.createGain();
   delay.delayTime.value=path/a.wood;
   tap.gain.value=weight;
   body.connect(delay).connect(tap).connect(hollow);
  }
 }
 if(pluck){
  // A plucked string sheds its higher modes well before its fundamental.
  const decay=ctx.createConstantSource();node(decay);
  envelope(decay.offset,[[0,980],[attack,600],[length*.28,-790],[length,-1920]],start,skip);
  decay.connect(cut.detune);
 }
 let repeat;
 if(trem){
  repeat=node(ctx.createOscillator());
  const depth=ctx.createGain(),pulse=ctx.createGain();
  pulse.gain.value=.68;depth.gain.value=.32;
  repeat.connect(depth).connect(pulse.gain);cut.connect(pulse).connect(amp);
 }else cut.connect(amp);
 const bend=interactive||hasLane('bend')||opts.input?.bend?node(ctx.createConstantSource()):null;
 if(bend){bend.offset.value=0;if(sample)bend.connect(sample.detune)}
 const delay=linked?.025:.087+.039*variation;
 let lfo,depth,vibratoOn;
 if(!pluck&&!short&&(interactive||p.vibrato||opts.input?.vibrato||hasLane('wheel'))){
  lfo=node(ctx.createOscillator());depth=ctx.createGain();
  const onset=vibratoOn=ctx.createGain();
  const vibratoArc=[[0,0],[delay,0],[delay+.22,motion?.83:1]];
  if(motion)vibratoArc.push([delay+.45,.63],[delay+.81,1.17],[delay+1.38,.83],[delay+2.05,1.08],[delay+2.56,.9]);
  else if(detail)vibratoArc.push([delay+.42,.76],[delay+.75,1.12],[delay+1.1,.91]);
  envelope(onset.gain,vibratoArc,start,skip);
  lfo.connect(onset).connect(depth);
  if(p.natural){
   // Small timbre movement follows the vibrato, including CC1 changes.
   const colour=ctx.createGain();colour.gain.value=.086;
   depth.connect(colour).connect(plate.gain);
  }
 }
 const hiss=node(ctx.createBufferSource()),bow=ctx.createBiquadFilter(),grain=ctx.createGain(),transient=ctx.createGain();
 hiss.buffer=noise(ctx);hiss.loop=true;
 bow.type='bandpass';bow.frequency.value=limit(stick?1750:a.bridge*1.32);bow.Q.value=stick?2:.82;
 envelope(transient.gain,[[0,stick?7:pluck?3:linked?.6:2.4],[attack,stick?5:pluck?1.9:linked?.72:1.6],[attack+.07,pluck?0:1]],start,skip);
 hiss.connect(bow).connect(grain).connect(transient).connect(amp);
 let tension;
 if(p.natural&&!pluck){
  // The initial stick-slip transient settles as the string starts to speak.
  // Use the same noise source, with a separate envelope for this brief gesture.
  const grab=ctx.createGain();
  const settle=Math.min(.14,attack*1.15);
  envelope(grab.gain,[[0,linked?.4:short?1.1:2.4],[settle*.48,linked?.28:1.25],[settle,0]],start,skip);
  grain.connect(grab).connect(amp);
  const drift=ctx.createBiquadFilter();tension=ctx.createGain();
  drift.type='lowpass';drift.frequency.value=22;drift.Q.value=-3;
  // Compensate the low-passed noise power at higher sample rates.
  const scale=Math.sqrt(ctx.sampleRate/48000);
  envelope(tension.gain,[[0,scale*(linked?215:780)],[settle,scale*(resonant?238:188)]],start,skip);
  hiss.connect(drift).connect(tension);
  if(resonant&&!short){
   // Pressure varies a little through a long stroke. At the start the
   // hair grips more strongly, then settles and relaxes into the note.
   const ripple=ctx.createGain();
   envelope(ripple.gain,[[0,0],[attack,peak*.8*scale],[attack+.1,peak*2.1*scale]],start,skip);
   drift.connect(ripple).connect(amp.gain);
  }
  const stress=ctx.createGain();stress.gain.value=52*scale;
  drift.connect(stress).connect(bridge.gain);
  if(detail){
   const drag=ctx.createGain();
   drag.gain.value=3600*scale;
   drift.connect(drag).connect(bow.detune);
   const grainMotion=ctx.createGain();
   grainMotion.gain.value=6.5*scale;
   drift.connect(grainMotion).connect(transient.gain);
  }
  if(lfo){
   const pulse=ctx.createGain();pulse.gain.value=(detail?14:8)*scale;
   drift.connect(pulse).connect(lfo.frequency);
  }
 }
 const kind=pluck||harmonic||art==='tasto'||art==='ponticello'?art:'bow';
 const pan=[],players=[],strokes=[],entries=[];
 const turns=motion&&(p.rebow||interactive||opts.continuousKeys?.has('rebow'))?[]:null;
 const liveSplit=divisi&&opts.held&&held;
 const sectionGain=total===1?1:1.08/Math.sqrt(total);
 const point=advanced?clamp((kind==='ponticello'?.055:kind==='tasto'?.19:.18-.0014*p.contact)+(now.up?.007:-.007),.035,.22):0;

 const parts=m.id==='orchestra'?['violin','viola','cello','doubleBass'].map(get).filter(f=>midi>=f.lo&&midi<=f.hi):[a];
 const finger=harmonic?partial(a,midi):null;
 const pitchStart=slide&&join?(prev.midi-midi)*100:art==='legato'&&join?Math.sign(prev.midi-midi)*(motion?7+shift*47:21):pluck?7:-8*(1+.35*variation);
 const glide=Math.min(length*.8,slide?p.glide/1000:linked?(motion?.012+.062*shift:.032):attack*1.15);
 const pitch=[[0,pitchStart]];
 if(art==='glissando'&&join&&pitchStart){
  const steps=Math.abs(prev.midi-midi);
  for(let i=1;i<=steps;i++){
   pitch.push([(i-.25)*glide/steps,pitchStart*(1-(i-1)/steps)],[i*glide/steps,pitchStart*(1-i/steps)]);
  }
 }else pitch.push([glide,0]);
 for(let i=0;i<voices;i++){
  const id=seats?.[i]??i;
  const instrument=parts[id%parts.length]||a;
  const osc=node(ctx.createOscillator()),side=total===1?0:2*id/(total-1)-1;
  const freedom=motion&&p.natural?p.freedom*.01:0;
  const personal=freedom*Math.sin(2.21*id+1.2*variation);
  const stroke=motion&&!short&&!trem&&(held||length>.21)?node(ctx.createBufferSource()):null;
  if(stroke){
   stroke.buffer=gestureBuffer(ctx);stroke.loop=true;
   const ratio=1024/ctx.sampleRate*(1+.19*personal+.028*variation);
   strokes.push({stroke,ratio,id});
   if(i===0){
    send(ctx,stroke,contact.velocity,.085);
    send(ctx,stroke,notch.detune,180);
    send(ctx,stroke,shelf.gain,2.8);
    send(ctx,stroke,plate.detune,125);
    send(ctx,stroke,bridge.gain,1.05);
    send(ctx,stroke,transient.gain,-.17);
    if(lfo&&p.natural){
     send(ctx,stroke,lfo.frequency,.32);
     send(ctx,stroke,vibratoOn.gain,.117);
    }
   }
  }
  const cents=side*(p.natural?(motion?6.4:10)+1.7*variation:6)*(advanced?.3+.012*p.freedom:1);
  if(id&&p.natural){
   const stagger=(.48+.45*Math.sin(id*7.19+variation+1.5))*(pluck?.007:short?.013:.029);
   offsets.set(osc,Math.max(0,Math.min(length*.29,stagger)-skip));
  }
  const touch=point?Math.round((point+personal*.019)*80)/80:0;
  osc.setPeriodicWave(wave(ctx,instrument,kind,id,touch,detail?Math.round(midi):null,motion));
  const natural=harmonic&&partial(instrument,midi);
  const pitchHz=natural?440*2**((natural.open-69)/12)*natural.h:freq;
  osc.frequency.value=pitchHz*2**(cents/1200);
  envelope(osc.detune,pitch,start,skip);
  bend?.connect(osc.detune);
  tension?.connect(osc.detune);
  if(depth){
   if(i&&advanced&&p.freedom){
    const vib=node(ctx.createOscillator()),amount=ctx.createGain(),fade=ctx.createGain();
    const lag=delay+.0009*p.freedom*(1+Math.sin(7.14*id+variation));
    if(stroke&&p.natural){
     send(ctx,stroke,vib.frequency,.27+.11*personal);
     send(ctx,stroke,fade.gain,.09);
    }
    envelope(fade.gain,[[0,0],[lag,0],[lag+.21,1]],start,skip);
    vib.connect(fade).connect(amount).connect(osc.detune);
    players.push({vib,amount,ratio:1+Math.sin(id*2.41+variation)*p.freedom*.0016});
   }else if(i&&p.natural){
    const player=ctx.createGain();player.gain.value=i%2?-.53:.71;
    depth.connect(player).connect(osc.detune);
   }else depth.connect(osc.detune);
  }
  let signal=osc;
  if(stroke){
   const intensity=ctx.createGain();
   intensity.gain.value=.975+.036*personal;
   send(ctx,stroke,intensity.gain,.094+.018*personal);
   if(turns){
    const reversal=ctx.createWaveShaper(),amount=ctx.createGain();
    reversal.curve=turnCurve;
    stroke.connect(reversal).connect(amount);
    send(ctx,amount,intensity.gain,-.31);
    send(ctx,amount,osc.detune,now.up?5:-5);
    if(!i){
     send(ctx,amount,shelf.gain,-3.2);
     send(ctx,amount,transient.gain,.86);
    }
    turns.push(amount.gain);
   }
   if(p.natural)send(ctx,stroke,osc.detune,3.4+personal);
   signal=osc.connect(intensity);
  }
  if(total===1)signal.connect(mix);
  else{
   const seat=ctx.createStereoPanner(),entry=ctx.createGain();
   envelope(entry.gain,[[0,0],[(offsets?.get(osc)||0)+.008,1+.06*personal]],start,skip);
   if(liveSplit){
    const desk=ctx.createGain();entries.push(desk.gain);
    signal=signal.connect(desk);
   }
   signal.connect(entry).connect(seat).connect(mix);pan.push([seat.pan,side]);
  }
 }
 let keys,key;
 if(liveSplit){
  const channel=(opts.channel??0)&15;
  keys=(state.desks??=[])[channel]??=new Set();
  key={midi,seats:entries};keys.add(key);balance(keys,start);
 }
 // Each independent CC owns one stage. Updating a knob never overwrites
 // automation of a different control. Keep pressure zero completely silent.
 const gesture={pressure:p.pressure,speed:p.speed,contact:p.contact,grip:p.grip,warmth:p.warmth};
 let friction=p.friction;
 function adjust(values,at,initial=false){
  const set=(param,x)=>initial?param.setValueAtTime(x,at):param.setTargetAtTime(x,at,.007);
  for(const [k,x] of Object.entries(values)){
   if(!Number.isFinite(x))continue;
   if(advanced){
    if(Object.hasOwn(gesture,k)){
     gesture[k]=x;
     if(contact){
      const speed=gesture.speed*.01,force=gesture.pressure*.01;
      set(contact.velocity,.33+.85*speed+gesture.contact*.002);
      set(contact.load,(.025+.19*force**1.4)*(.35+gesture.grip*.012));
      if(k==='speed')for(const seat of strokes)set(seat.stroke.playbackRate,seat.ratio*(.16+.42*speed));
     }
     set(shelf.gain,(gesture.speed-60)*.057+(gesture.pressure-58)*.065+(50-gesture.warmth)*.105+(now.up?-.5:.5));
     if(k==='contact')set(notch.frequency,limit(freq*(3+x*.105)));
    }
    if(k==='rate')for(const seat of players)set(seat.vib.frequency,x*seat.ratio);
    if(k==='vibrato')for(const seat of players)set(seat.amount.gain,x*.53);
   }
   switch(k){
    case 'pressure':if(pressure)set(pressure.gain,(x*.01)**.76);set(bridge.gain,(x-48)*.068+(art==='ponticello'?6:resonant?3.6:2.6));break;
    case 'rebow':if(turns)for(const g of turns)set(g,x*.01);break;
    case 'speed':set(mix.gain,(.31+.01095*x)*sectionGain);break;
    case 'body':set(body.gain,(x-37)*.091);if(contact)set(contact.body,x*.0026);break;
    case 'contact':set(cut.frequency,limit(freq*1.4+a.bridge*(.26+.027*x)*(art==='tasto'?.45:art==='ponticello'?1.57:1)*(pluck?.68:1)*(.67+.43*v)));break;
    case 'bright':set(cut.detune,(x-50)*21);break;
    case 'grip':case 'friction':
     if(k==='friction')friction=x;
     else if(!advanced)break;
     set(grain.gain,friction*(motion?2.22:detail?1.45:1)*(advanced?.65+gesture.grip*.009:1)*(stick?.0083:pluck?.0038:harmonic?.0011:resonant?.0064:.0034));break;
    case 'tremRate':if(repeat)set(repeat.frequency,x);break;
    case 'vibrato':if(depth)set(depth.gain,x*(harmonic?.18:resonant?(detail?.58:.73):.66));break;
    case 'rate':if(lfo)set(lfo.frequency,x*(1+.038*variation));break;
    case 'gain':set(level.gain,x*.01);break;
    case 'expression':if(volume)set(volume.gain,x*.01);break;
    case 'spread':for(const [param,side] of pan)set(param,side*x*.01);break;
    case 'bend':if(bend)set(bend.offset,x);break;
    case 'release':if(held)meta.fadeMs=x;break;
   }
  }
 }
 const initial={...p,...opts.input};
 if(!pressure)initial.gain*=(initial.pressure*.01)**.76;
 if(!volume)initial.gain*=initial.expression*.01;
 adjust(initial,start,true);
 opts.followAutomation?.(adjust,start,cc);
 const first=interactive&&opts.lanes?new Map():null;
 if(opts.lanes){
  const events=[];
  for(const [lane,points] of Object.entries(opts.lanes)){
   if(!Object.hasOwn(cc,lane)||!points?.length)continue;
   for(let i=Math.max(0,opts.index(points,opts.from));i<points.length;i++){
    const [bar,value]=points[i],at=bar<=opts.from?start:opts.at(bar);
    if(at>=end)break;
    events.push([at,lane,value,bar]);
   }
  }
  events.sort((x,y)=>x[0]-y[0]||x[3]-y[3]);
  for(const [at,lane,value] of events){
   adjust(convert(lane,value),at,at===start);
   if(first&&!first.has(cc[lane]))first.set(cc[lane],at);
  }
 }
 if(skip>0){
  const fade=ctx.createGain();level.disconnect();level.connect(fade).connect(out);
  fade.gain.setValueAtTime(0,start);fade.gain.linearRampToValueAtTime(1,start+.004);
 }
 // Keep a full-length source first for the live voice lifecycle.
 if(sample)sources.push(sample);
 for(const src of sources){
  if(src===hiss)src.start(start,(midi*.035+skip+.41*(variation+1))%hiss.buffer.duration);
  else if(src===sample)src.start(start,sampleOffset);
  else if(src.buffer){
   const seat=strokes.find(x=>x.stroke===src);
   const phase=(now.up?1:0)+.075+seat.id*.068*p.freedom*.01;
   src.start(start,(phase*1024/ctx.sampleRate+skip*seat.ratio*(.16+.0042*gesture.speed))%src.buffer.duration);
  }else src.start(start+(offsets?.get(src)||0));
  if(!held)src.stop(stop);
  opts.liveSources?.push(src);
 }
 if(interactive)Object.defineProperty(meta,'adjust',{value:values=>{
  const at=Math.max(start,ctx.currentTime);
  if(!held&&at>=end)return;
  if(!first?.size)return adjust(values,at);
  for(const [key,value] of Object.entries(values)){
   if(!(first.get(key)<=at))adjust({[key]:value},at);
  }
 }});
 if(opts.held){
  meta.fadeMs=tail*1000;
  Object.defineProperty(meta,'release',{value:(at=ctx.currentTime,fade=meta.fadeMs*.001)=>{
   now.end=Math.min(now.end,at);
   if(keys?.delete(key))balance(keys,at);
   if(held)for(const src of sources)src.stop(at+fade+.005);
  }});
 }
 if(opts.retireOutputs&&!held)opts.retireOutputs.add({level,stop});
 if(finger)meta.partial=finger;
 return meta;
}
function phrase(model,style='chamber'){
 const root=get(model).root;
 const notes=style==='score'?[[0,2,4,75],[4,5,3,88,'legato'],[7,9,5,102,'tremolo'],[12,7,4,90,'portamento']]:
 style==='pulse'?[[0,2,1,110],[2,9,1,85],[4,5,1.8,91,'pizzicato'],[7,7,1,100],[8,9,1.5,112],[11,12,1,92,'staccato'],[14,9,1.4,98]]:
 [[0,2,4,90],[4,5,2,77,'legato'],[6,7,3,86,'legato'],[9,9,3,101],[12,5,3.7,78,'legato']];
 return notes.map(([s,n,d,v,art])=>({s,p:root+n,d,v,...(art?{art}:{})}));
}
return {models,get,arts,controls,defaults,spec,convert,play,phrase,section,partial,audition,divide,mapTakes,recordingTrim};
})();
 Object.defineProperty(window,'VigilioOrchestralStrings',{configurable:true,writable:true,value:api});
 return api;
}});
