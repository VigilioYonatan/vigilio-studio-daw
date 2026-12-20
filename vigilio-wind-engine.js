/* Vigilio Wind Engine v185 */
window.VigilioWindEngine=(()=>{
'use strict';
const sharedControls={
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
const defaults={model:defaultModel,style:'sustain',...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c[3]]))};
const spec={model:Object.keys(models),style:Object.keys(arts),...Object.fromEntries(Object.entries(controls).map(([k,c])=>[k,c.slice(1,3)]))};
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
function wave(ctx,m,midi){
 let bag=cache.get(ctx);
 if(!bag)cache.set(ctx,bag=new Map());
 const band=register?register(m,midi):0;
 const key=register?m.name+band:m;
 if(!bag.has(key)){
  const re=new Float32Array(97),im=new Float32Array(97);
  for(let h=1;h<im.length;h++){
   const amplitude=spectrum?spectrum(m,h,band):(h%2?1:m.even)*Math.pow(h,-m.slope);
   const phase=.56*Math.log(h)+.14*Math.sin(h*1.7);
   re[h]=amplitude*Math.sin(phase);
   im[h]=amplitude*Math.cos(phase);
  }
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
 const key=opts.held?'windLive':'wind';
 const prev=state[key];
 if(!opts.held){meta.gateEnd=end;meta.stop=stop;}
 const join=linked&&prev&&prev.model===p.model&&start>prev.start+.001&&(Math.abs(start-prev.end)<.075||prev.end===Infinity)&&elapsed===0;
 const current={start,end:sustained?Infinity:end,midi,model:p.model};
 state[key]=current;
 const hz=440*Math.pow(2,(midi-69)/12),muted=p.model==='mutedTrumpet';
 const attack=Math.min(len*.48,Math.max(.003,p.attack*.001*m.rise*(1.32-.56*v)*(linked?.55:accent||short?.63:1)));
 const tongue=linked?0:p.tongue*.01;
 const sax=m.family==='sax';
 const tone=ctx.createOscillator(),filter=ctx.createBiquadFilter(),body=ctx.createBiquadFilter(),bell=ctx.createBiquadFilter();
 const gateAmp=ctx.createGain(),flow=ctx.createGain(),exp=ctx.createGain(),master=ctx.createGain();
 const sources=[tone];
 tone.setPeriodicWave(wave(ctx,m,midi));
 tone.frequency.value=hz;
 const peak=(.06+.94*v**.81)*.49*(m.trim??1);
 const accentGain=1+tongue*(accent?.58:.22);
 const entrance=sax&&!join?[[attack*.53,peak*(.19+.23*v)]]:[];
 ramp(gateAmp.gain,[[0,0],...entrance,[attack,peak*accentGain],[Math.min(len,attack+.072),peak],...(sustained?[]:[[len,peak],[len+tail,0]])],start,elapsed);
 // The entrance pitch and the release gesture use separate detune offsets from MIDI bend.
 let cents=join?clamp((prev.midi-midi)*100,-700,700):-m.lip*p.lip*.02;
 if(art==='scoop')cents=-180;
 if(art==='rip')cents=-690;
 const gesture=Math.min(len*.76,p.bendTime/1000);
 const finish=art==='fall'||art==='doit';
 // A separate, rounded trill alternates between the played pitch and
 // its upper neighbour. Start at the lower note, including after a seek.
 const trill=art==='trillHalf'?50:art==='trillWhole'?100:0;
 const pitch=[[0,cents],[Math.min(finish?(len-gesture)*.85:len*.91,art==='rip'||art==='scoop'?gesture:join?.039:attack*1.64),0]];
 if(finish&&!sustained)pitch.push([len-gesture,0],[len,art==='fall'?-535:475]);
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
 ramp(lip.gain,[[0,-.64],[attack*.45,-.39],[attack*1.13,.17+tongue*v*.49],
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
 ramp(puff.gain,[[0,1+(m.chiff??6)*tongue],[attack,1+4*tongue],[Math.min(len,attack+.051),1]],start,elapsed);
 air.connect(band).connect(hiss).connect(puff).connect(gateAmp);
 gateAmp.connect(flow).connect(exp).connect(master).connect(out);
 // Breath turbulence also perturbs lip tension. Keep it slow and shallow.
 const motion=ctx.createBiquadFilter(),drift=ctx.createGain();
 motion.type='lowpass';motion.frequency.value=13;motion.Q.value=-3;
 air.connect(motion).connect(drift).connect(tone.detune);
 const vib=ctx.createOscillator(),depth=ctx.createGain(),onset=ctx.createGain();
 sources.push(vib);
 vib.connect(depth).connect(onset).connect(tone.detune);
 const wait=art==='shake'?0:p.delay/1000;
 ramp(onset.gain,[[0,0],[wait,0],[wait+(art==='shake'?.03:.18),1]],start,elapsed);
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
  set(filter.frequency,opening);set(excite.offset,opening);
 }
 function update(values,time,initial=false){
  Object.assign(p,values);
  const set=(param,value)=>initial?param.setValueAtTime(value,time):param.setTargetAtTime(value,time,.006);
  const force=p.pressure*.01;
  const changed=key=>initial||key in values;
  if(changed('pressure'))set(flow.gain,force**.82);
  if(changed('expression'))set(exp.gain,p.expression*.01);
  if(changed('gain'))set(master.gain,p.gain*.01);
  if(changed('bright')||changed('pressure'))setCutoff(set,force,p.bright);
  if(changed('pressure'))set(bell.gain,m.bite*(sax?.07+force*v*1.26:.42+force*.87));
  if(changed('lip'))set(drift.gain,(26+1.45*p.lip)*(m.drift??1));
  if(changed('body'))set(body.gain,(p.body-40)*.102+(m.resonance??0));
  if(changed('air'))set(hiss.gain,p.air*.00165*(m.breath??1));
  if(changed('vibrato'))set(depth.gain,art==='shake'?94:p.vibrato*.46);
  if(changed('rate'))set(vib.frequency,art==='shake'?8.3:p.rate);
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
  if(src===air)src.start(start,(midi*.037+elapsed)%air.buffer.duration);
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
     tone.detune.setTargetAtTime(art==='fall'?-535:475,t,Math.min(p.bendTime/1000,r)*.42);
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
