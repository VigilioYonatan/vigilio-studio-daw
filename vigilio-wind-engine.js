/* Vigilio Wind Engine v219 */
window.VigilioWindEngine=(()=>{
'use strict';
const sharedControls={
 joinMs:['Enlace',0,95,0,'ms','Legato · 0 usa el tiempo natural de la familia'],
 swell:['Crecimiento',-100,100,0,'%','Crescendo o diminuendo durante la nota'],
 chiff:['Soplo inicial',0,200,100,'%','Ruido de aire en el ataque de lengua'],
 vibRise:['Entrada vib.',15,900,180,'ms','Tiempo de llegada al vibrato completo'],
 fallDepth:['Caída',0,150,100,'%','Recorrido del gesto Fall o Doit'],
 pressure:['Soplo',0,100,74,'%','Intensidad y apertura de los armónicos · CC2'],
 air:['Aire',0,100,18,'%','Ruido de la columna de aire'],
 attack:['Ataque',3,170,31,'ms','Tiempo de entrada relativo al instrumento'],
 tongue:['Lengua',0,100,54,'%','Acento y definición del inicio'],
 body:['Cuerpo',0,100,48,'%','Resonancia del registro medio'],
 bright:['Brillo',0,100,52,'%','Apertura del filtro · CC74'],
 lip:['Labios',0,100,43,'%','Flexión al atacar la nota'],
 vibrato:['Vibrato',0,100,23,'%','Profundidad · CC1'],
 rate:['Velocidad',3,8.5,5.4,'Hz','Frecuencia del vibrato'],
 delay:['Retardo',0,900,245,'ms','Tiempo hasta que empieza el vibrato'],
 growl:['Growl',0,100,0,'%','Rugosidad por modulación rápida'],
 bendTime:['Gesto',40,450,170,'ms','Duración de Scoop, Rip, Doit y Fall'],
 release:['Salida',12,480,87,'ms','Duración de la cola'],
 expression:['Expresión',0,100,95,'%','Nivel de la frase · CC11'],
 gain:['Ganancia',0,120,76,'%','Nivel de salida']
};
function create({pid,models,arts,defaultModel,overrides={},spectrum,register}){
 const controls={...sharedControls,...overrides};
const defaults={model:defaultModel,style:'sustain',natural:true,...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c[3]]))};
const spec={acousticDetail:true,natural:true,model:Object.keys(models),style:Object.keys(arts),...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.slice(1,3)]))};
const get=id=>Object.hasOwn(models,id)?models[id]:models[defaultModel];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function sanitize(params){
 const p={...params};
 for(const key in controls){
  const [,min,max,init]=controls[key];
  p[key]=Number.isFinite(p[key])?clamp(p[key],min,max):init;
 }
 if(!Object.hasOwn(models,p.model))p.model=defaults.model;
 if(!Object.hasOwn(arts,p.style))p.style=defaults.style;
 return p;
}
const cache=new WeakMap();
// Smooth changes by register. Velocity and CC2 stay continuous after this table.
function bore(m,h,frequency){
 const peak=(center,width)=>1/(1+((frequency-center)/width)**2);
 switch(m.family){
  case 'flute':return h===1?1:h===2?.82:1.3+.49*peak(2450,670);
  case 'sax':return (h===1?.91:h===2?1.19:h===3?1.46:h%2?.94:.77)
   *(.87+.5*peak(m.bell*1.35,300)+.31*peak(m.edge*.86,510));
  case 'clarinet':return 1+.42*peak(m.bell*1.6,390);
  case 'double':return (h===1?.87:1)*(.9+.52*peak(m.bell,360));
  default:return (h===1?.69:h===2?1.13:1)*(.87+.75*peak(m.bell,440)+.6*peak(m.edge*.8,660));
 }
}
function wave(ctx,m,midi,natural,detail){
 let bag=cache.get(ctx);
 if(!bag)cache.set(ctx,bag=new Map());
 const band=register?register(m,midi,natural):0;
 const note=Math.round(midi);
 const key=detail?m.name+'/'+band+'/'+note+'/detail'+(natural?'/n':''):register?m.name+'/'+band+(natural?'/n':''):m;
 if(!bag.has(key)){
  const re=new Float32Array(97),im=new Float32Array(97);
  for(let h=1;h<im.length;h++){
   let amplitude=spectrum?spectrum(m,h,band,natural):(h%2?1:m.even)*Math.pow(h,-m.slope);
   if(detail)amplitude*=bore(m,h,440*h*2**((note-69)/12));
   const phase=.56*Math.log(h)+.14*Math.sin(h*1.7)+(detail&&m.family==='sax'?.63*Math.sin(1.49*h):0);
   re[h]=amplitude*Math.sin(phase);
   im[h]=amplitude*Math.cos(phase);
  }
  if(bag.size>=192)bag.delete(bag.keys().next().value);
  bag.set(key,ctx.createPeriodicWave(re,im));
 }
 return bag.get(key);
}
// Piecewise envelopes resume at the current gate time on seek.
function ramp(param,points,start,offset){
 let i=0;
 while(i+1<points.length&&points[i+1][0]<=offset)i++;
 const [x,a]=points[i],next=points[i+1];
 param.setValueAtTime(next?a+(next[1]-a)*(offset-x)/(next[0]-x):a,start);
 for(i++;i<points.length;i++)param.linearRampToValueAtTime(points[i][1],start+points[i][0]-offset);
}
// A score position is stable across scheduling windows, preview and export.
// Live keys instead use their own strike counter. Never jitter the MIDI grid.
function variation(position,midi){
 let h=Math.imul(Math.round(position*960),0x9e3779b1)^Math.imul(midi,0x85ebca6b);
 h=Math.imul(h^(h>>>16),0x7feb352d);
 h=Math.imul(h^(h>>>15),0x846ca68b);
 return ((h^(h>>>16))>>>0)/2147483648-1;
}
function play(ctx,params,midi,vel,start,duration,out,opts,state,noise){
 const p=sanitize(params),m=get(p.model),v=clamp((vel??100)/127,0,1);
 const art=Object.hasOwn(arts,opts.art)?opts.art:opts.art==='slide'?'scoop':p.style;
 const elapsed=Math.max(0,opts.elapsed||0),gate=duration+elapsed;
 const short=art==='staccato',accent=art==='marcato',linked=art==='legato';
 const len=short?Math.min(.145,.6*gate):gate;
 const meta={pid,midi,vel,model:p.model,art};
 if(elapsed>=len)return {...meta,expired:true};
 const end=start+len-elapsed,tail=Math.min(short ? .047 : .48,p.release/1000),stop=end+tail;
 // A live gesture has no known end until key-up. Keep its state
 // separate from the arrangement, which can be scheduled ahead.
 const sustained=opts.held&&!short;
 const natural=p.natural===true;
 const key=opts.held?'windLive':'wind';
 const position=natural?(opts.held?(state.strikes=(state.strikes||0)+1):opts.position??start-elapsed):0;
 const strike=natural?variation(position,midi):0;
 const breath=natural?variation(position,midi+137):0;
 // Match the same voice of the previous chord, separately per MIDI channel.
 // Bound state to two chord onsets and do not join across channels.
 const channels=state[key]??=[],ch=(opts.channel??0)&15;
 let group=channels[ch];
 if(!group||Math.abs(group.start-start)>.001)group=channels[ch]={start,notes:[],prior:group?.notes};
 const prev=group.prior?.[group.notes.length];
 if(!opts.held){meta.gateEnd=end;meta.stop=stop;}
 const join=linked&&prev&&prev.model===p.model&&start>prev.start+.001&&(Math.abs(start-prev.end)<.075||prev.end===Infinity)&&elapsed===0;
 const current={start,end:sustained?Infinity:end,midi,model:p.model};
 const bind=(natural||p.joinMs>0)&&join;
 if(join)meta.linkedFrom=prev.midi;
 const transition=p.joinMs?p.joinMs*.001:(m.family==='clarinet'||m.family==='flute'?.013:.022);
 if(bind&&!opts.held)prev.joinNext?.(start,transition);
 group.notes.push(current);
 const hz=440*Math.pow(2,(midi-69)/12),muted=p.model==='mutedTrumpet';
 const baseAttack=p.attack*.001*m.rise*(1.32-.56*v)*(linked?.55:accent||short?.63:1);
 const attack=Math.min(len*.48,Math.max(.003,bind?transition:baseAttack*(1+.16*strike)));
 const tongue=linked?0:p.tongue*.01*(1+.13*breath);
 const sax=m.family==='sax',flute=m.family==='flute',brass=!m.family;
 const detail=p.acousticDetail===true;
 const tone=ctx.createOscillator(),filter=ctx.createBiquadFilter(),body=ctx.createBiquadFilter(),bell=ctx.createBiquadFilter();
 const gateAmp=ctx.createGain(),flow=ctx.createGain(),exp=ctx.createGain(),master=ctx.createGain();
 const sources=[tone];
 tone.setPeriodicWave(wave(ctx,m,midi,natural,detail));
 tone.frequency.value=hz;
 const trim=detail?(sax?.86:brass?1.17:flute?.89:1):1;
 const peak=(.06+.94*v**.81)*.49*(m.trim??1)*(1+.033*breath)*trim;
 const accentGain=1+tongue*(accent?.58:.22);
 const entrance=sax&&!join?[[attack*.53,peak*(.19+.23*v)]]:
  natural&&!bind?[[attack*.44,peak*(m.family==='flute'?.20:.34)]]:[];
 ramp(gateAmp.gain,[[0,0],...entrance,[attack,peak*accentGain],[Math.min(len,attack+.072),peak],...(sustained?[]:[[len,peak],[len+tail,0]])],start,elapsed);
 // The entrance pitch and the release gesture use separate detune offsets from MIDI bend.
 // Fingered changes generally settle quickly. Reserve wide glides for
 // explicit gestures instead of sweeping through every intervening pitch.
 const reach=bind?(sax?52:m.family?12:38):700;
 let cents=join?clamp((prev.midi-midi)*100,-reach,reach):-m.lip*p.lip*.02*(1+.35*strike);
 if(art==='scoop')cents=-180;
 if(art==='rip')cents=-690;
 const gesture=Math.min(len*.76,p.bendTime/1000);
 const finish=art==='fall'||art==='doit',endPitch=()=>(art==='fall'?-535:475)*p.fallDepth*.01;
 // A separate, rounded trill alternates between the played pitch and
 // its upper neighbour. Start at the lower note, including after a seek.
 const trill=art==='trillHalf'?50:art==='trillWhole'?100:0;
 const pitch=[[0,cents],[Math.min(finish?(len-gesture)*.85:len*.91,art==='rip'||art==='scoop'?gesture:bind?transition:join?.039:attack*1.64),0]];
 if(finish&&!sustained)pitch.push([len-gesture,0],[len,endPitch()]);
 if(sax&&!join&&!finish&&art!=='scoop'){
  // Lip tension settles from slightly below the note with a soft overshoot.
  pitch.splice(1,0,[pitch[1][0]*.67,Math.min(12,p.lip*.22)*v]);
 }
 if(trill){
  for(const point of pitch)point[1]+=trill;
  const mod=ctx.createOscillator(),amount=ctx.createGain(),rate=clamp(1350/p.bendTime,4,12);
  const phase=2*Math.PI*rate*elapsed;
  const re=new Float32Array(4),im=new Float32Array(4);
  for(const h of [1,3]){
   const a=h===1?-1.125:.125;
   re[h]=a*Math.cos(h*phase);im[h]=-a*Math.sin(h*phase);
  }
  mod.setPeriodicWave(ctx.createPeriodicWave(re,im,{disableNormalization:true}));
  mod.frequency.value=rate;amount.gain.value=trill;
  mod.connect(amount).connect(tone.detune);sources.push(mod);
 }
 ramp(tone.detune,pitch,start,elapsed);
 const bend=ctx.createConstantSource();sources.push(bend);bend.offset.value=0;bend.connect(tone.detune);
 const freq=x=>clamp(x,20,ctx.sampleRate*.47);
 body.type='peaking';body.frequency.value=freq(m.bell);body.Q.value=.88;
 bell.type='peaking';bell.frequency.value=freq(m.edge);bell.Q.value=muted?3.3:1.28;bell.gain.value=m.bite;
 filter.type='lowpass';filter.Q.value=-2;
 // The bore opens after the fundamental. A single contour drives
 // both the bright attack and the decay into the sustained tone.
 const lip=ctx.createGain();
 ramp(lip.gain,[[0,bind?-.09:-.64],[attack*.45,bind?-.03:-.39],[attack*1.13,bind?.03:.17+tongue*v*.49],
  [Math.min(len,attack+.094),0],...(sustained?[]:[[len,0],[len+tail,-.62]])],start,elapsed);
 const excite=ctx.createConstantSource();sources.push(excite);
 excite.offset.value=0;
 excite.connect(lip).connect(filter.frequency);
 tone.connect(body).connect(bell).connect(filter);
 if(muted){
  const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=920;hp.Q.value=-3;
  filter.connect(hp).connect(gateAmp);
 }else filter.connect(gateAmp);
 const air=ctx.createBufferSource(),band=ctx.createBiquadFilter(),hiss=ctx.createGain(),puff=ctx.createGain();
 air.buffer=noise(ctx);air.loop=true;sources.push(air);
 band.type='bandpass';band.frequency.value=freq(m.airHz??m.edge*1.12);band.Q.value=m.airQ??1.18;
 // A breath starts with a moving noise band. The bell responds later
 // than the pitch. These envelopes never overwrite pressure or CC74.
 if(detail){
  const base=band.frequency.value;
  const bite=bind?.12:tongue;
  const edge=brass?1.35:sax?.78:flute?.32:.51;
  ramp(band.frequency,[[0,freq(base*(1-.66*bite))],[attack,freq(base*(1+.23*bite))],[attack+.078,base]],start,elapsed);
  ramp(bell.detune,[[0,-620*bite],[attack*1.24,160*bite],[attack+.115,0]],start,elapsed);
  const contour=[[0,-edge*(bind?110:850)],[attack*1.4,edge*(65+315*bite)],
   [attack+.12,0],[attack+.39,-96*edge],[attack+.71,28*edge]];
  if(!sustained){
   while(contour.length>1&&contour.at(-1)[0]>=len)contour.pop();
   contour.push([len,Math.min(0,contour.at(-1)[1])],[len+tail,-940*edge]);
  }
  ramp(filter.detune,contour,start,elapsed);
 }
 const airAttack=tongue*p.chiff*.01;
 ramp(puff.gain,[[0,1+(m.chiff??6)*airAttack],[attack,1+4*airAttack],[Math.min(len,attack+.051),1]],start,elapsed);
 air.connect(band).connect(hiss).connect(puff).connect(gateAmp);
 flow.connect(exp).connect(master).connect(out);
 let inlet=flow,swell;
 if(p.swell||sustained){
  // Independent gesture envelope, so pressure zero and CC11 still silence the note.
  swell=ctx.createGain();
  const amount=.0075*Math.abs(p.swell);
  const top=sustained?1.25:len*.9;
  ramp(swell.gain,[[0,p.swell>0?1-amount:1],[top,p.swell<0?1-amount:1]],start,elapsed);
  swell.connect(flow);inlet=swell;
 }
 if(!natural&&!p.joinMs)gateAmp.connect(inlet);
 else{
  // Shape a breath independently from CC2, expression and note-off. A
  // muted note must always remain silent.
  const shape=ctx.createGain();
  gateAmp.connect(shape).connect(inlet);
  const swell=Math.min(.46+.09*breath,len*.55);
  const crest=swell*.28;
  const arc=[[0,bind?.98:.91],[crest,.96+.02*strike],[swell,1.045]];
  if(detail&&len>.8){
   // Relax after the tongue, rebuild air support, then taper the last
   // sustained syllable. The pitch and CC lanes remain independently editable.
   const end=sustained?1.45:len*.81;
   arc[1][1]=sax?.83:flute?.86:.92;
   arc.push([swell+.48*(end-swell),sax?.90:flute?.93:.97]);
  }
  if(sustained)arc.push([1.25,.986],[2.7,1]);
  else if(len>.2)arc.push([len*.81,.98],[len,detail&&len>.8?(sax?.72:.79):.92],[len+tail,.61]);
  if(!natural)arc.splice(0,arc.length,[0,1]);
  ramp(shape.gain,arc,start,elapsed);
  if(!opts.held){
   current.joinNext=(at,fade)=>{
    if(at>=stop||at<=start+.002)return;
    // Keep the release of the old pitch out of the next note's sustain.
    const gain=shape.gain;
    if(typeof gain.cancelAndHoldAtTime==='function')gain.cancelAndHoldAtTime(at);
    else{
     gain.cancelScheduledValues(at);
     ramp(gain,arc,at,at-start+elapsed);
     gain.cancelScheduledValues(at+.00001);
    }
    gain.linearRampToValueAtTime(0,Math.min(stop,at+fade));
   };
  }
 }
 // Breath turbulence also perturbs lip tension. Keep it slow and shallow.
 const motion=ctx.createBiquadFilter(),drift=ctx.createGain();
 motion.type='lowpass';motion.frequency.value=13;motion.Q.value=-3;
 air.connect(motion).connect(drift).connect(tone.detune);
 const vib=ctx.createOscillator(),depth=ctx.createGain(),onset=ctx.createGain();
 sources.push(vib);
 vib.connect(depth).connect(onset).connect(tone.detune);
 const wait=art==='shake'?0:p.delay/1000*(1+.14*strike)*(detail&&sax?1.19:1);
 ramp(onset.gain,[[0,0],[wait,0],[wait+(art==='shake'?.03:p.vibRise*.001),1]],start,elapsed);
 if(natural){
  // Low-level turbulence breathes through the bore and softly varies the
  // vibrato rate. Reuse the existing low-passed noise, without another LFO.
  const rateDrift=ctx.createGain(),colourDrift=ctx.createGain();
  rateDrift.gain.value=4.2;colourDrift.gain.value=m.family==='flute'?15:23;
  motion.connect(rateDrift).connect(vib.frequency);
  motion.connect(colourDrift).connect(body.gain);
 }
 if(detail){
  // Couple pressure, turbulence and vibrato to the tone before the
  // volume gates. A closed mouthpiece must remain completely silent.
  const roughness=ctx.createGain(),colour=ctx.createGain();
  roughness.gain.value=(flute?3600:sax?4600:2700)*Math.sqrt(ctx.sampleRate/48000);
  motion.connect(roughness).connect(filter.detune);
  colour.gain.value=art==='shake'?1.1:flute?12:sax?7:4;
  onset.connect(colour).connect(filter.detune);
  if(flute||sax){
   const flutter=ctx.createGain();
   flutter.gain.value=flute?.11:.052;
   onset.connect(flutter).connect(body.gain);
   // The shallow amplitude component of a flute vibrato is stronger
   // than its pitch component. Use a separate gain before the air gate.
   if(art!=='shake'){
    const pulse=ctx.createGain();
    pulse.gain.value=flute?.0085:.0026;
    onset.connect(pulse).connect(puff.gain);
   }
  }
 }
 if(m.shimmer){
  // Vibrato nudges the body resonance in dB, keeping the amplitude
  // envelope and both breath/level gates independent and silent at zero.
  const dynamic=ctx.createGain();
  dynamic.gain.value=m.shimmer;
  onset.connect(dynamic).connect(body.gain);
 }
 let roughUpdate;
 if(art==='flutter'||art==='growl'||p.growl>0||opts.liveSources){
  const rough=ctx.createOscillator(),buzz=ctx.createGain(),flutter=ctx.createGain();
  sources.push(rough);rough.frequency.value=art==='flutter'?24:49+m.lip*.49;
  rough.connect(buzz).connect(tone.detune);
  rough.connect(flutter).connect(master.gain);
  roughUpdate=(set)=>{const amount=art==='flutter'?.82:Math.max(art==='growl'?.72:0,p.growl*.01);
   set(buzz.gain,amount*(art==='flutter'?9:54));set(flutter.gain,amount*p.gain*.004)};
 }
 function setCutoff(set,force,bright){
  const cutoff=freq(hz*1.22+m.edge*(.05+.018*bright)*(.12+force**1.65*1.39)*(.42+v*.65));
  const opening=sax?freq(cutoff*(.55+.58*force)):cutoff;
  const toneCurve=brass?.49+v*1.14:sax?.65+.54*v:flute?.62+v*.46:.82+v*.32;
  const colour=opening*(1+.045*strike)*(detail?toneCurve:1);
  set(filter.frequency,colour);set(excite.offset,colour);
 }
 // Retarget held gestures from their current value. Do not retrigger the
 // tongue or the legato attack, and keep the separate CC11 gate intact.
 function retarget(param,now,value,until){
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(now);
  else{
   const current=param.value;
   param.cancelScheduledValues(now);param.setValueAtTime(current,now);
  }
  param.linearRampToValueAtTime(value,until);
 }
 function update(values,time,initial=false){
  Object.assign(p,values);
  const set=(param,value)=>initial?param.setValueAtTime(value,time):param.setTargetAtTime(value,time,.006);
  const force=p.pressure*.01;
  const changed=key=>initial||key in values;
  if(!initial&&sustained){
   if('swell' in values){
    const end=start+1.25,amount=.0075*clamp(p.swell,-100,100);
    const remaining=clamp((end-time)/1.25,0,1);
    const target=1-Math.abs(amount)*(amount>0?remaining:1-remaining);
    retarget(swell.gain,time,target,time+.012);
    if(time+.012<end)swell.gain.linearRampToValueAtTime(1+Math.min(0,amount),end);
   }
   if('vibRise' in values&&art!=='shake'){
    const from=Math.max(time,start+wait);
    retarget(onset.gain,from,1,Math.max(from+.012,start+wait+p.vibRise*.001));
   }
  }
  if(changed('pressure'))set(flow.gain,force**.82);
  if(changed('expression'))set(exp.gain,p.expression*.01);
  if(changed('gain'))set(master.gain,p.gain*.01);
  if(changed('bright')||changed('pressure'))setCutoff(set,force,p.bright);
  if(changed('pressure'))set(bell.gain,m.bite*(sax?.07+force*v*1.26:.42+force*.87));
  if(changed('lip'))set(drift.gain,(26+1.45*p.lip)*(m.drift??1));
  if(changed('body'))set(body.gain,(p.body-40)*.102+(m.resonance??0));
  if(changed('air'))set(hiss.gain,p.air*.00165*(m.breath??1)*(1+.18*breath)*(detail?(flute?3.1:sax?2.33:1.91)*Math.sqrt(ctx.sampleRate/48000):1));
  if(changed('vibrato'))set(depth.gain,art==='shake'?94:p.vibrato*(detail?(flute?.24:sax?.65:brass?.36:.42):.46));
  if(changed('rate'))set(vib.frequency,art==='shake'?8.3:p.rate*(detail?1+.045*breath:1));
  if(changed('bend'))set(bend.offset,p.bend||0);
  if(changed('growl')||changed('gain'))roughUpdate?.(set);
 }
 update(opts.input||{},start,true);
 const editable=opts.liveSources&&!opts.held;
 let firstPoint,filterEvents;
 if(opts.lanes){
  // Chase the last point of each lane before scheduling subsequent points.
  const events=[];
  for(const [lane,points] of Object.entries(opts.lanes)){
   if(!points?.length||!Object.hasOwn(maps,lane))continue;
   const index=opts.index(points,opts.from);
   for(let i=Math.max(0,index);i<points.length;i++){
    const [bar,val]=points[i],time=bar<=opts.from?start:opts.at(bar);
    if(time>=end)break;
    events.push([time,convert(lane,val)]);
   }
  }
  events.sort((a,b)=>a[0]-b[0]);
  if(editable&&events.length){
   firstPoint=new Map();
   for(const event of events){
    const key=Object.keys(event[1])[0];
    if(!firstPoint.has(key))firstPoint.set(key,event[0]);
    if(key==='pressure'||key==='bright')(filterEvents??=[]).push(event);
   }
  }
  const base=filterEvents&&{pressure:p.pressure,bright:p.bright};
  for(const [time,values] of events)update(values,time,time===start);
  // Scheduling later events must not leak a future CC value into a live edit.
  if(base)Object.assign(p,base);
 }
 if(elapsed>0){
  const fade=ctx.createGain();master.disconnect();master.connect(fade).connect(out);
  fade.gain.setValueAtTime(0,start);fade.gain.linearRampToValueAtTime(1,start+.004);
 }
 for(const src of sources){
  if(src===air)src.start(start,(midi*.037+(natural?.71*(1+strike):0)+elapsed)%air.buffer.duration);
  else src.start(start);
  if(!sustained)src.stop(stop);
  opts.liveSources?.push(src);
 }
 if(editable){
  Object.defineProperty(meta,'adjust',{value:values=>{
   const key=Object.keys(values)[0],now=Math.max(ctx.currentTime,start);
   if(now>=end||firstPoint?.get(key)<=now)return;
   if(!filterEvents||(key!=='pressure'&&key!=='bright')){
    update(values,now);
    return;
   }
   // CC2 and CC74 share one filter. Keep the other lane intact when
   // adjusting it, up to the next written point for the edited control.
   let i=0;
   while(i<filterEvents.length&&filterEvents[i][0]<=now)Object.assign(p,filterEvents[i++][1]);
   update(values,now);
   let {pressure,bright}=p;
   for(;i<filterEvents.length;i++){
    const [time,point]=filterEvents[i];
    if(key in point)break;
    pressure=point.pressure??pressure;
    bright=point.bright??bright;
    setCutoff((param,value)=>param.setTargetAtTime(value,time,.006),pressure*.01,bright);
   }
  }});
 }
 if(opts.held){
  Object.defineProperties(meta,{
   adjust:{value:values=>{
    update(values,ctx.currentTime);
    if(sustained)meta.fadeMs=p.release;
   }},
   release:{value:(t=ctx.currentTime,fade=meta.fadeMs/1000)=>{
    if(!sustained&&t>=end)return;
    current.end=t;
    const r=sustained?fade:Math.min(fade,stop-t);
    if(finish){
     tone.detune.cancelScheduledValues(t);
     tone.detune.setTargetAtTime(endPitch(),t,Math.min(p.bendTime/1000,r)*.42);
    }
    for(const src of sources)src.stop(t+r+.005);
   }}
  });
  meta.fadeMs=tail*1000;
 }
 return meta;
}
const maps={breath:'pressure',expression:'expression',wheel:'vibrato',timbre:'bright',pressure:'pressure',bend:'bend'};
function convert(lane,value){
 return {[maps[lane]]:lane==='bend'?(value-8192)*200/8192:value*100/127};
}
return {models,arts,controls,defaults,spec,get,play,convert};
}
return {create};
})();
