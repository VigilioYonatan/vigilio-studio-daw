/* Vigilio drum-designer v325 */
window.VigilioDrumDesigner=(()=>{
'use strict';
// Modal voices, shaped noise and short bursts. IDs and synthesis revision are
// serialized instead of PCM. All layers are summed before the parallel drive.
const groups=[
 ['kick','Kick',[
  ['Punch',53,185,193,.08],['Deep',42,125,321,.03],['Short',58,201,119,.08],['Skin',66,82,230,.2],
  ['Neuro',50,232,153,.13],['Grit',48,129,253,.24],['Ghost',71,64,94,.15],['Sub',38,99,474,.02]]],
 ['snare','Snare',[
  ['Fat',168,86,237,.65],['Tight',228,89,122,.66],['Studio',184,62,206,.78],['Ghost',236,34,103,.68],
  ['Alloy',258,148,251,.58],['Crack',204,181,142,.81],['Brush',158,28,352,.95],['Half-time',152,114,307,.77],
  ['Rim',344,97,89,.24],['Clap',285,42,204,.96]]],
 ['hat','Hi-Hat',[
  ['Closed',5700,13,59,.83],['Open',4500,28,265,.69],['Pedal',3500,12,91,.62],['Steel',6900,52,143,.47],
  ['Silk',4600,23,116,.96],['Tick',7900,32,41,.58],['Loose',4100,81,186,.82]]],
 ['metal','Cymbal',[
  ['Ride',2580,43,483,.47],['Crash',3920,70,1070,.88],['Splash',5150,32,398,.82],['China',1860,81,782,.72]]],
 ['tom','Tom',[
  ['Floor',87,72,418,.13],['Mid',144,87,287,.11],['High',202,68,210,.18],['Electronic',176,218,312,.04]]],
 ['perc','Percussion',[
  ['Rimshot',489,88,110,.25],['Shaker',4820,65,97,.98],['Bongo',236,56,175,.07],['Wood',785,25,101,.16],
  ['Bell',923,13,296,.06],['Conga',193,77,249,.16],['Clave',1460,103,84,.08],['Tambourine',3600,64,201,.76]]],
 ['foley','Foley sintético',[
  ['Glass',1810,36,314,.09],['Keys',2730,127,179,.42],['Water',650,590,154,.14],['Paper',3240,95,172,.99],
  ['Stones',470,174,164,.38],['Chain',1730,186,286,.43],['Brushwood',720,47,226,.72],['Vinyl',2490,160,129,.9]]],
 ['fx','FX',[
  ['Reverse',264,174,387,.73],['Impact',58,269,787,.51],['Glitch',917,595,197,.26],['Sweep',385,827,578,.65],
  ['Laser',130,1720,323,.06],['Air',5140,74,742,.99]]]
];
// Five voicings change resonances, sweep, envelope, noise balance and spectral tilt.
const colors=[
 ['Core',1,1,1,1,1],['Dusk',.84,.72,1.22,.79,.62],['Glass',1.21,1.37,.87,1.18,1.32],
 ['Dry',1.08,.58,.57,1.08,.91],['Wide Tail',.94,1.16,1.53,.91,1.12]
];
const sounds=[];
for(const [family,category,set] of groups)for(const [j,[name,hz,bend,ms,noise]] of set.entries()){
 for(const [i,[color,ratio,sweep,length,air,tone]] of colors.entries()){
  const id=family+'.'+j+'.'+i;
  sounds.push({id,family,category,name,title:name+' · '+color,hz:hz*ratio,bend:bend*sweep,
   ms:Math.round(ms*length),noise:Math.min(.99,noise*air),tone,profile:i,seed:sounds.length+107})
 }
}
const byId=new Map(sounds.map(x=>[x.id,x]));
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const num=(v,lo,hi,fallback)=>Number.isFinite(v)?clamp(v,lo,hi):fallback;
const fields={
 gain:['Nivel','dB',-36,6,0],tune:['Pitch','st',-24,24,0],shift:['Alinear','ms',-25,25,0,.1],
 body:['Body','%',0,160,100],attack:['Transient','%',0,160,100],noise:['Noise','%',0,160,100],tail:['Tail','%',0,160,100],
 sweep:['Pitch Env','%',-150,180,100],bendMs:['Pitch decay','ms',1,160,20],rise:['Attack','ms',0,90,0],
 length:['Decay','%',15,170,100],cutoff:['Low-pass','Hz',200,20000,18000],env:['Filter Env','%',-100,100,0],
 filterMs:['Filter decay','ms',4,420,72],min:['Vel mín.','',1,127,1],max:['Vel máx.','',1,127,127]
};
function layer(id,changes={}){
 const l={id,reverse:!!changes.reverse,invert:!!changes.invert,mute:!!changes.mute};
 for(const [key,[,,lo,hi,value]] of Object.entries(fields))l[key]=num(changes[key],lo,hi,value);
 l.max=Math.max(l.min,l.max);return l
}
function patch(id){return {v:1,rr:3,velocity:57,drive:4,wet:18,layers:[layer(id)]}}
function clean(d){
 if(!d||d.v!==1||!Array.isArray(d.layers)||!d.layers.length||d.layers.length>8||!d.layers.every(l=>byId.has(l?.id)))return null;
 return {v:1,rr:Math.round(num(d.rr,1,6,1)),velocity:num(d.velocity,0,100,0),drive:num(d.drive,0,24,0),wet:num(d.wet,0,100,0),layers:d.layers.map(l=>layer(l.id,l))}
}
const cache=new Map(),ceiling=24*1024*1024;
let used=0;
function cached(key,make){
 if(cache.has(key)){const hit=cache.get(key);cache.delete(key);cache.set(key,hit);return hit}
 const pcm=make();
 while(cache.size&&(used+pcm.byteLength>ceiling||cache.size>=384)){
  const k=cache.keys().next().value;used-=cache.get(k).byteLength;cache.delete(k)
 }
 used+=pcm.byteLength;cache.set(key,pcm);return pcm
}
function voice(s,l,sr,ratio,soft,turn){
 let seed=(s.seed+turn*104729)|0;
 function rnd(){seed=Math.imul(seed,1664525)+1013904223|0;return seed/2147483648}
 const cym=s.family==='hat'||s.family==='metal',skin=s.family==='snare'||s.family==='tom',kick=s.family==='kick';
 const glass=cym||['Glass','Keys','Alloy','Bell','Chain','Tambourine'].includes(s.name);
 const rising=s.name==='Sweep'||s.name==='Water';
 const f=s.hz*ratio*2**(l.tune/12)*(1+rnd()*(kick?.002:.012)-soft*.025);
 const n=Math.max(32,Math.round(sr*.001*s.ms*l.length*.01*(1-.18*soft)));
 const pcm=new Float32Array(n),dt=1/sr,rad=Math.PI*2*dt;
 const decay=Math.exp(-1000*dt/l.bendMs),pole=Math.exp(-1000*dt/l.filterMs);
 const sweep=s.bend*l.sweep*.01,body=l.body*.01*(1-s.noise*.82),air=s.noise*l.noise*.01;
 const cutoff=l.cutoff*(1-soft*.65),attack=l.attack*.01*(1-soft*.55);
 const noiseLP=1-Math.exp(-rad*Math.min(sr*.43,(kick?3500:skin?8400:13800)*s.tone));
 const noiseHP=1-Math.exp(-rad*(cym?Math.min(9500,f*.73):skin?1100:480));
 const harmonic=glass?1.393+s.profile*.038:skin?1.72+s.profile*.04:1.5+s.profile*.09;
 const onset=Math.max(1,l.rise*sr*.001),mode=s.family==='foley'||s.name==='Glitch';
 const taps=s.name==='Clap'?[.008,.016,.023]:mode&&s.name!=='Water'?[.009,.025,.041,.071].map(t=>t*(1+rnd()*.17)):[];
 let phase=0,lo=0,base=0,out=0,pe=1,fe=1,burst=1,j=0;
 const fast=Math.exp(-dt*(kick?470:skin?330:220));
 const rel=Math.exp(-(skin?6.5:4.8)/n),airRel=Math.exp(-(cym?4.6:5.6)/n);
 let env=1,envAir=1;
 const reversed=(s.name==='Reverse')!==l.reverse;
 for(let i=0;i<n;i++){
  const t=i*dt,u=i/n,r=rnd();
  if(j<taps.length&&t>=taps[j]){burst=.95-j*.1;j++}
  const hz=clamp(f+sweep*(rising?1-pe:pe),18,sr*.42);
  phase+=rad*hz;
  lo+=noiseLP*(r-lo);base+=noiseHP*(lo-base);
  const hiss=lo-base;
  let tone=Math.sin(phase);
  if(hz*harmonic<sr*.45)tone+=Math.sin(phase*harmonic)*(.19+Number(glass)*.26)*envAir;
  if(glass&&hz*2.37<sr*.45)tone+=.34*Math.sin(phase*2.37)*envAir;
  if(kick&&s.name==='Grit')tone=Math.tanh(tone*2.5);
  const raw=body*tone*env*(mode?.55+.45*burst:1)+air*hiss*envAir*(mode?.3+1.1*burst:1)+
   attack*burst*(.24*hiss+.13*r*env);
  const freq=clamp(cutoff*(1+.01*l.env*fe),80,sr*.45);
  out+=(1-Math.exp(-rad*freq))*(raw-out);
  const amp=Math.min(1,i/onset,(n-i-1)/Math.min(100,n*.2))*(1+(l.tail*.01-1)*Math.min(1,u*4));
  pcm[reversed?n-1-i:i]=out*amp;
  pe*=decay;fe*=pole;burst*=fast;env*=rel;envAir*=airRel
 }
 return pcm
}
function duration(d){
 return clamp(Math.round(Math.max(...d.layers.map(l=>byId.get(l.id).ms*l.length/100))),20,1800)
}
function render(raw,sr=44100,vel=105,take=0,pitch=0,reverse=false,ms=null){
 const d=clean(raw);if(!d)return null;
 if(ms!=null){
  const ratio=num(ms,20,1800,200)/duration(d);
  for(const l of d.layers)l.length=clamp(l.length*ratio,5,210)
 }
 const layers=d.layers.filter(l=>!l.mute&&vel>=l.min&&vel<=l.max);
 const soft=d.velocity*.01*(vel<42?1:vel<75?.66:vel<103?.3:0);
 const turn=take%d.rr;
 const key=JSON.stringify([sr,layers,soft,turn,pitch,reverse,d.drive,d.wet]);
 return cached(key,()=>{
  const start=Math.min(0,...layers.map(l=>l.shift));
  const voices=layers.map(l=>({
   pcm:voice(byId.get(l.id),l,sr,2**(num(pitch,-24,24,0)/12),soft,turn),
   offset:Math.round((l.shift-start)*sr/1000),gain:10**(l.gain/20)*(l.invert?-1:1)
  }));
  const out=new Float32Array(Math.max(64,...voices.map(v=>v.pcm.length+v.offset)));
  for(const {pcm,offset,gain} of voices)for(let i=0;i<pcm.length;i++)out[offset+i]+=pcm[i]*gain;
  let peak=0;
  const gain=10**(d.drive/20),wet=d.wet*.01;
  for(let i=0;i<out.length;i++){
   const x=out[i]*.66;
   out[i]=x*(1-wet)+Math.tanh(gain*x)*wet*.83;
   peak=Math.max(peak,Math.abs(out[i]))
  }
  if(peak>.91)for(let i=0;i<out.length;i++)out[i]*=.91/peak;
  return reverse?out.reverse():out
 })
}
// Drum Rack offsets. Use the same MIDI assignments in the designer and in Patterns.
const families={
 dnb:['Pulse','kick.0.0','snare.0.0','hat.0.0','snare.2.3'],
 neuro:['Neuro','kick.4.0','snare.5.0','hat.3.3','snare.4.3'],
 half:['Half-time','kick.1.0','snare.7.0','hat.4.0','snare.9.0']
};
function kit(style,note){
 const [,k,s,h,extra]=families[style];
 const id=[k,'perc.0.0',s,'snare.9.0','kick.7.4','tom.0.0',h,'snare.3.0','perc.1.0','tom.1.0','hat.1.0','fx.4.0','tom.2.0','metal.1.0','fx.1.0','metal.0.0'][note];
 if(!id)return null;
 const d=patch(id);
 if(note===0)d.layers.push(layer('kick.2.3',{gain:-10,body:15,attack:125,tail:0,min:72}));
 if(note===2){
  d.layers[0].min=66;
  d.layers.push(layer(extra,{gain:-8,shift:1.5,min:66}),layer('snare.3.0',{max:65,gain:-1}));
  d.velocity=74
 }
 if(note===6)d.layers.push(layer('foley.3.3',{gain:-14,shift:2,min:72}));
 if(style==='neuro'){d.drive=9;d.wet=31}
 return d
}
const designerFields={rr:['Round Robin','',1,6],velocity:['Vel → Timbre','%',0,100],drive:['Drive','dB',0,24],wet:['Parallel Mix','%',0,100]};
const css=`
#vdLab{--line:var(--vd-border);--hi:var(--vd-hl);--fg:var(--vd-text);--soft:color-mix(in srgb,var(--hi) 12%,var(--vd-panel));color:var(--fg);background:var(--vd-panel);width:min(960px,96vw);height:min(760px,96dvh);max-width:100vw;max-height:100dvh;padding:0;border:1px solid var(--line);border-radius:14px;box-shadow:0 22px 80px #0009;font:13px/1.4 system-ui}
#vdLab[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}
#vdLab::backdrop{background:#030912bd}
#vdLab *{box-sizing:border-box;min-width:0}
#vdLab :is(button,select,input){font:inherit;color:inherit;padding:6px 9px;border:1px solid var(--line);border-radius:6px;background:var(--vd-panel);cursor:pointer}
#vdLab button:hover,#vdLab [aria-pressed=true]{background:var(--soft);color:var(--hi);border-color:var(--hi)}
#vdLab button:disabled{opacity:.44;cursor:default}
#vdLab .ds-accent{background:var(--hi);color:var(--vd-bg);font-weight:700}
#vdLab :is(header,footer,.ds-row){display:flex;gap:7px;align-items:center;flex-wrap:wrap}
#vdLab header,#vdLab footer{padding:11px 16px}
#vdLab header{border-bottom:1px solid var(--line)}
#vdLab footer{border-top:1px solid var(--line)}
#vdLab strong{font-size:16px}
#vdLab :is(small,label,output){font-size:12px}
#vdLab :is(small,label){color:var(--vd-muted)}
#vdLab output{float:right;color:var(--fg);font-variant-numeric:tabular-nums}
#vdLab .ds-grow{flex:1 1 100px;overflow-wrap:anywhere}
#vdLab .ds-body{display:grid;grid-template-columns:224px 1fr;min-height:0}
#vdLab aside{display:grid;grid-template-rows:auto auto auto minmax(0,1fr);gap:8px;padding:12px;border-right:1px solid var(--line);min-height:0}
#vdLab #dsList{overflow:auto;overscroll-behavior:contain}
#vdLab #dsList button{display:block;text-align:left;width:100%;border-color:transparent;padding:7px 8px}
#vdLab #dsList button[aria-pressed=true]{border-left:3px solid var(--hi)}
#vdLab .ds-editor{overflow:auto;overscroll-behavior:contain;padding:14px 16px}
#vdLab canvas{display:block;width:100%;height:82px;background:var(--vd-bg);border-radius:7px;margin-bottom:9px}
#vdLab .ds-group{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px 14px;padding:12px 0;margin:10px 0;border-block:1px solid var(--line)}
#vdLab input[type=range]{accent-color:var(--hi);display:block;padding:0;border:none;width:100%;height:17px;margin:4px 0 0}
#vdLab #dsLayers{display:flex;gap:5px;flex-wrap:wrap;margin-block:10px}
#vdLab #dsLayers button{flex:1 1 115px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#vdLab #dsMsg{flex:1 1 130px}
#vdLab #dsHead{color:var(--hi)}
@media(max-width:740px){
 #vdLab{width:100vw;height:100dvh;border-radius:0;font-size:12px}
 #vdLab .ds-body{display:block;overflow:auto}
 #vdLab .ds-group{grid-template-columns:repeat(2,minmax(0,1fr))}
 #vdLab aside{grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto;padding:8px}
 #vdLab #dsList{grid-column:1/-1;display:flex;max-width:100%}
 #vdLab #dsList button{flex:none;white-space:nowrap;width:auto}
 #vdLab :is(header,footer,.ds-editor){padding:8px}
 #vdLab #dsMsg{flex-basis:100%}
}
`;
let dialog,io,active,design,selected,turn,source,request=0;
function stop(){
 request++;
 if(!source)return;
 const {src,amp}=source;source=null;
 const t=src.context.currentTime;amp.gain.setTargetAtTime(0,t,.004);src.stop(t+.03)
}
function open(session){
 if(!dialog)init();
 stop();io=session;selected=0;turn=0;
 design=clean(io.pad.drumDesign)||kit('dnb',io.offset)||patch(sounds[0].id);
 active=design.layers[0].id;
 const locked=io.pad.wavAssetId||io.pad.layers?.length;
 $('Apply').disabled=!!locked;
 $('Head').textContent='Pad · '+io.pad.name;
 $('Category').value=byId.get(active).family;$('Search').value='';$('Velocity').value=110;
 $('Msg').textContent=locked?'Muestras protegidas. Puedes resamplear al Pool.':'Escucha la fuente antes de los FX del pad.';
 dialog.showModal();refresh();$('Search').focus()
}
const $=k=>dialog.querySelector('#ds'+k);
function paint(){
 const vel=+$('Velocity').value,pcm=render(design,io.sr,vel,0),cv=$('Wave'),g=cv.getContext('2d');
 const w=cv.width,h=cv.height;g.clearRect(0,0,w,h);
 g.fillStyle=getComputedStyle(dialog).getPropertyValue('--hi');let peak=0;
 for(let x=0;x<w;x++){
  let low=0,high=0;
  for(let i=Math.floor(x*pcm.length/w);i<(x+1)*pcm.length/w;i++){
   low=Math.min(low,pcm[i]);high=Math.max(high,pcm[i])
  }
  peak=Math.max(peak,high,-low);
  g.fillRect(x,(1-high)*h/2,1,Math.max(1,(high-low)*h/2))
 }
 $('Info').textContent=Math.round(pcm.length*1000/io.sr)+' ms · '+(peak>0?(20*Math.log10(peak)).toFixed(1)+' dBFS':'Sin señal')+' · Vel '+vel;
 $('Pool').disabled=peak===0
}
async function audition(before=false,solo=false){
 stop();const ticket=request;
 try{
  const {ctx,target}=io.output();
  await ctx.resume();if(ticket!==request||!dialog.open)return;
  const l=design.layers[selected],v=+$('Velocity').value;
  const vel=solo?clamp(v,l.min,l.max):v,take=turn%design.rr;
  let buf;
  if(before)buf=io.before(vel);
  else{
   const patch=solo?{...design,layers:[{...l,mute:false}]}:design;
   const pcm=render(patch,io.sr,vel,take);
   if(!pcm.some(x=>x))throw Error('Sin señal a esta velocidad. Revisa los rangos y Mute.');
   turn++;
   buf=ctx.createBuffer(1,pcm.length,io.sr);buf.copyToChannel(pcm,0)
  }
  const src=ctx.createBufferSource(),amp=ctx.createGain();
  src.buffer=buf;amp.gain.value=.65*vel/127;src.connect(amp).connect(target);
  src.onended=()=>{src.disconnect();amp.disconnect();if(source?.src===src)source=null};
  source={src,amp};src.start();
  $('Msg').textContent=before?'A · Fuente de la pista':solo?'Solo · Capa '+(selected+1)+' · Vel '+vel:'B · Diseño · toma '+(take+1)
 }catch(err){$('Msg').textContent=err.message}
}
function button(text,action,on){
 const b=document.createElement('button');b.textContent=text;b.onclick=action;
 if(on!==undefined)b.setAttribute('aria-pressed',on);return b
}
function list(){
 const category=$('Category').value,q=$('Search').value.trim().toLowerCase();
 const matches=sounds.filter(s=>(!category||s.family===category)&&(s.category+' '+s.title).toLowerCase().includes(q));
 $('Count').textContent=matches.length+' de '+sounds.length+' sonidos';
 $('List').replaceChildren(...matches.map(s=>button(s.title,()=>{
  const l=design.layers[selected],vel=+$('Velocity').value;
  active=s.id;l.id=s.id;turn=0;refresh();audition(false,l.mute||vel<l.min||vel>l.max)
 },s.id===active)))
}
function controls(host,spec,data){
 host.replaceChildren();
 for(const [key,[label,unit,min,max,,step]] of Object.entries(spec)){
  const row=document.createElement('label'),out=document.createElement('output'),input=document.createElement('input');
  input.type='range';input.min=min;input.max=max;input.step=step||1;input.value=data[key];input.dataset.param=key;
  const show=()=>out.value=data[key]+(unit?' '+unit:'');
  input.oninput=()=>{
   data[key]=+input.value;
   if(key==='min'&&data.max<data.min)data.max=data.min;
   if(key==='max'&&data.min>data.max)data.min=data.max;
   if(key==='min'||key==='max')for(const k of ['min','max']){
    const other=host.querySelector('[data-param="'+k+'"]');other.value=data[k];other.previousSibling.value=data[k]
   }
   show();paint()
  };
  show();row.append(label,out,input);host.append(row)
 }
}
function refresh(){
 const l=design.layers[selected];active=l.id;
 list();paint();
 $('Layers').replaceChildren(...design.layers.map((v,i)=>button((v.mute?'M ':'')+(i+1)+' · '+byId.get(v.id).name,()=>{
  selected=i;$('Category').value=byId.get(v.id).family;$('Search').value='';refresh()
 },i===selected)));
 $('Add').disabled=design.layers.length>=8;$('Remove').disabled=design.layers.length===1;
 for(const k of ['reverse','invert','mute'])$(k).setAttribute('aria-pressed',l[k]);
 $('Title').textContent='Capa '+(selected+1)+' · '+byId.get(active).title;
 controls($('Params'),fields,l);controls($('Master'),designerFields,design)
}
function init(){
 const style=document.createElement('style');style.textContent=css;document.head.append(style);
 dialog=document.createElement('dialog');dialog.id='vdLab';dialog.setAttribute('aria-label','Drum Designer');
 dialog.innerHTML=`<header><strong>Drum Designer</strong><span class="ds-grow" id="dsHead"></span>
 <select id="dsRecipe" aria-label="Punto de partida"><option value="">Diseños del pad</option></select>
 <button id="dsClose" aria-label="Cerrar">✕</button></header>
 <div class="ds-body"><aside><select id="dsCategory" aria-label="Familia"><option value="">Todas las familias</option></select>
 <input id="dsSearch" type="search" placeholder="Buscar en la familia…" aria-label="Buscar sonidos"><small id="dsCount"></small><div id="dsList"></div></aside>
 <div class="ds-editor"><canvas id="dsWave" width="960" height="100"></canvas>
 <div class="ds-row"><small id="dsInfo" class="ds-grow"></small><label>Velocity <input id="dsVelocity" type="range" min="1" max="127" value="110"></label>
 <button id="dsSoft">Ghost</button><button id="dsHard">Accent</button></div>
 <div id="dsLayers"></div><div class="ds-row"><b id="dsTitle" class="ds-grow"></b><button id="dsAdd">+ Capa</button>
 <button id="dsRemove">Quitar</button><button id="dsSolo" title="Escuchar la capa dentro de su rango de velocidad, incluso en Mute">▶ Solo</button><button id="dsmute">Mute</button><button id="dsinvert">Ø Invertir</button><button id="dsreverse">Reverse</button></div>
 <div class="ds-group" id="dsParams"></div>
 <b>Salida · saturación paralela</b><div class="ds-group" id="dsMaster"></div>
 <small>Elige una capa y pulsa un sonido para cambiar su fuente. Alinear ajusta el inicio relativo entre capas. Los rangos de velocidad activan capas distintas. Resample guarda la primera toma a la velocidad elegida antes de los FX del pad.</small>
 </div></div><footer><button id="dsBefore">▶ A · Pad</button><button class="ds-accent" id="dsPlay">▶ B · Diseño</button><button id="dsStop">■</button>
 <small role="status" id="dsMsg"></small><button id="dsPool">Resample → Pool</button><button id="dsApply" class="ds-accent">Aplicar al pad</button></footer>`;
 document.body.append(dialog);
 for(const [key,label,set] of groups)$('Category').add(new Option(label+' · '+set.length*5,key));
 for(const [key,[label]] of Object.entries(families))$('Recipe').add(new Option(label,key));
 $('Recipe').onchange=()=>{
  const next=kit($('Recipe').value,io.offset);
  if(next){design=next;selected=0;$('Category').value=byId.get(next.layers[0].id).family;$('Search').value='';refresh()}
  $('Recipe').value=''
 };
 $('Search').oninput=list;$('Category').onchange=()=>{$('Search').value='';list()};
 $('Velocity').oninput=paint;
 for(const [id,vel] of [['Soft',38],['Hard',120]])$(id).onclick=()=>{$('Velocity').value=vel;paint();audition()};
 $('Before').onclick=()=>audition(true);$('Play').onclick=()=>audition();
 $('Solo').onclick=()=>audition(false,true);
 $('Stop').onclick=stop;$('Close').onclick=()=>dialog.close();
 $('Add').onclick=()=>{design.layers.push(layer(active,{gain:-9}));selected=design.layers.length-1;refresh()};
 $('Remove').onclick=()=>{design.layers.splice(selected,1);selected=Math.max(0,selected-1);refresh()};
 for(const k of ['reverse','invert','mute'])$(k).onclick=()=>{design.layers[selected][k]=!design.layers[selected][k];refresh()};
 for(const action of ['Apply','Pool'])$(action).onclick=()=>{
  try{
   const name=byId.get(design.layers[0].id).title;
   if(action==='Apply'){
    if(design.layers.every(l=>l.mute))throw Error('Activa al menos una capa.');
    io.apply(design,name);dialog.close()
   }else{
    io.resample(render(design,io.sr,+$('Velocity').value),name);$('Msg').textContent='Guardado en el Media Pool'
   }
  }catch(err){$('Msg').textContent=err.message}
 };
 dialog.onclose=()=>{stop();io=null};
 window.addEventListener('keydown',ev=>{if(dialog.open)ev.stopImmediatePropagation()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)stop()})
}
return {sounds,groups,layer,fields,patch,render,clean,families,kit,duration,open,stop,bytes:()=>used};
})();
