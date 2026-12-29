/* Vigilio Guitar Pro v320 */
Object.defineProperty(window,'VigilioGuitar',{configurable:true,get(){
 const api=(()=>{
'use strict';
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pid='vguitarpro';
const keys=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const note=n=>keys[n%12]+(Math.floor(n/12)-1);
const names=a=>Object.fromEntries(a.map(k=>[k,k]));
// Family, string count, frets, spectral slope, decay in seconds at A3,
// main body resonance, pickup aperture, nominal attack and excitation.
const models={
 'Vintage Single Coil':['Electric',6,21,.97,6,218,2,2,.16],
 'Modern Single Coil':['Electric',6,22,.87,6.6,243,2,1,.14],
 'Classic Humbucker':['Electric',6,22,1.12,7.4,190,6,3,.19],
 'Modern Humbucker':['Electric',6,24,.91,7.9,210,5,2,.14],
 'Vintage Twang':['Electric',6,21,.78,5.3,286,1,1,.09],
 'Semi Hollow':['Electric',6,22,1.19,6.2,166,6,3,.25],
 'Hollow Body':['Electric',6,20,1.31,5.8,138,7,4,.28],
 'Active Metal':['Electric',6,24,.79,8.2,176,4,1,.11],
 'Seven String':['Electric',7,24,.91,7.6,154,5,1,.13],
 'Eight String':['Electric',8,24,.93,7.4,121,5,1,.14],
 'Chicha Vintage':['Electric',6,21,.78,5,278,2,2,.18],
 'Selva Psychedelic':['Electric',6,21,.9,7.5,315,2,2,.23],
 'Surf Electric':['Electric',6,22,.81,5.8,255,1,1,.12],
 'Steel String':['Acoustic',6,20,.92,6,112,0,2,.19],
 Dreadnought:['Acoustic',6,20,1.05,7,95,0,2,.21],
 Auditorium:['Acoustic',6,20,1.02,6.4,109,0,3,.23],
 Parlor:['Acoustic',6,19,1.14,4.9,129,0,2,.2],
 'Twelve String':['Acoustic',6,20,.96,6.5,107,0,2,.18],
 'Electro Acoustic':['Acoustic',6,21,.86,5.6,140,1,1,.16],
 'Acoustic Fingerstyle':['Acoustic',6,20,1.25,6.3,116,0,6,.29],
 'Classical Nylon':['Nylon',6,19,1.42,5.6,103,0,5,.28],
 Flamenco:['Nylon',6,19,1.02,3.7,127,0,2,.15],
 'Latin Nylon':['Nylon',6,19,1.3,5.2,118,0,4,.24],
 'Andean Guitar':['Nylon',6,19,1.14,5,142,0,3,.21]
};
const tunings={Standard:[64,59,55,50,45,40],'Drop D':[64,59,55,50,45,38],'Drop C':[62,57,53,48,43,36],
 'Drop B':[61,56,52,47,42,35],'Half Step Down':[63,58,54,49,44,39],'Whole Step Down':[62,57,53,48,43,38],
 'Open G':[62,59,55,50,43,38],'Open D':[62,57,54,50,45,38],DADGAD:[62,57,55,50,45,38],Custom:[64,59,55,50,45,40]};
const arts={down:'↓ Púa',up:'↑ Púa',alternate:'Alternada',finger:'Dedos',palmMute:'Palm mute',dead:'✕ Cuerdas apagadas',ghost:'Ghost',hammer:'Hammer-on',pull:'Pull-off',slide:'Slide',legato:'Legato',bend:'Bend',prebend:'Pre-bend',return:'Bend + release',vib:'Vibrato',harmonic:'Armónico',pinch:'Pinch harmonic',roll:'Tremolo picking',scrape:'Pick scrape',stop:'Cortar cuerda',ring:'Let ring',tap:'Tapping',bodyTap:'Golpe de tapa',flamenco:'Rasgueado'};
const amps={
 'Direct Input':[0,0,0,0,0],'American Clean':[1,-3,3,1,0],'Vintage Combo':[2,2,1,2,.12],
 'Jazz Solid':[0,-1,1,.6,0],'British Crunch':[1,3,1,4,.16],'British Lead':[0,4,2,6,.22],
 'Modern High Gain':[3,-2,3,11,.08],'Vintage Boutique':[1,1,2,2.5,.2],'Tropical Bright':[-1,1,4,1.4,.1],
 'Acoustic Preamp':[-1,-2,2,.5,0]};
const cabs={Off:null,'1×10':[128,4200,1.4],'1×12':[98,4700,2.1],'2×12':[88,5300,2.6],'4×12':[73,4400,3.5],'Open Back':[115,5950,1.1],'Closed Back':[82,4950,4],IR:null};
const rates={'1/4':1,'1/8':2,'1/8T':3,'1/16':4,'1/16T':6,'1/32':8};
const choices={model:models,tuning:tunings,picking:{auto:'Auto',...arts},sensor:names(['Model','Single Coil','Humbucker','P90','Piezo']),position:names(['Neck','N+M','Middle','M+B','Bridge']),engine:names(['Physical','Hybrid','Sample']),quality:names(['Eco','Balanced','High','Ultra']),division:rates,amp:amps,cab:cabs};
const gestureKeys=['hardness','angle','damping','variation','bendTime','vibDelay','feedback'];
const controls={
 hardness:['Dureza',0,100,53,'%'],angle:['Ángulo',0,85,25,'°'],damping:['Freno',0,100,47,'%'],
 bendTime:['Tiempo bend',25,900,255,'ms'],vibDelay:['Vib. inicio',0,700,145,'ms'],feedback:['Armónico',0,100,0,'%'],
 variation:['Variación',0,100,35,'%'],layerFade:['Cruce WAV',0,24,0,'vel'],
 tone:['Tono',0,100,70],sustain:['Sustain',10,180,100,'%'],release:['Release',20,1100,170,'ms'],gain:['Nivel',0,120,75,'%'],
 pick:['Púa',0,100,45],attack:['Ataque',0,100,44],body:['Cuerpo',0,100,52],noise:['Roce',0,100,22],
 resonance:['Simpatía',0,100,21],width:['Estéreo',0,100,36],tension:['Tensión',0,35,6,'ct'],capo:['Capo',0,12,0],
 bend:['Bend',-12,12,2,'st'],slide:['Slide',15,1200,170,'ms'],vibrato:['Vibrato',0,100,12],speed:['Velocidad',1,12,5,'Hz'],
 tremolo:['Repiques',0,100,0],accent:['Acento',0,100,38],strumMs:['Rasgueo',0,50,11,'ms'],mute:['Apagado',0,100,58],
 ampTrem:['Amp trem',0,100,0],rate:['Frecuencia',1,14,5,'Hz'],drive:['Drive',0,100,20],sag:['Sag',0,100,20],bias:['Bias',-50,50,0],
 bass:['Graves',-12,12,0,'dB'],mid:['Medios',-12,12,0,'dB'],treble:['Agudos',-12,12,0,'dB'],presence:['Presencia',-12,12,0,'dB'],depth:['Resonancia',0,100,35],
 mic:['Mic · eje',0,100,44],distance:['Distancia',0,100,20],mix:['Muestras',0,100,66,'%'],height:['Altura',0,100,46],cable:['Cable',0,100,35],hum:['Hum',0,100,0],master:['Master',0,120,90,'%']
};
const defaults={stringMotion:false,advanced:false,...Object.fromEntries(Object.entries(choices).map(([k,x])=>[k,Object.keys(x)[0]])),position:'N+M',quality:'Balanced',division:'1/16',split:false,invert:false,
 ...Object.fromEntries(Object.entries(controls).map(([k,x])=>[k,x[3]]))};
const spec={anticipate:true,stringMotion:true,acousticDetail:true,advanced:true,...Object.fromEntries(Object.entries(choices).map(([k,x])=>[k,Object.keys(x)])),split:true,invert:true,
 ...Object.fromEntries(Object.entries(controls).map(([k,x])=>[k,x.slice(1,3)]))};
function profile(p){return Object.hasOwn(models,p.model)?models[p.model]:Object.values(models)[0]}
function strings(p){
 const m=profile(p),arr=Object.hasOwn(tunings,p.tuning)?tunings[p.tuning]:tunings.Standard;
 return [...arr,35,30].slice(0,m[1]).map((n,i)=>clamp(Math.round(p.tuning==='Custom'?Number(p.open?.[i])||n:n),24,84)+(p.capo||0));
}
function positions(p,n){
 const limit=profile(p)[2]-(p.capo||0);
 return strings(p).flatMap((root,i)=>n>=root&&n<=root+limit?[{string:i+1,fret:n-root}]:[]);
}
const connected=new Set(['slide','pull','hammer','legato']);
function locate(p,n,hand=3,used=new Set(),prev){
 const pos=positions(p,n.p),requested=pos.find(x=>x.string===n.string);
 if(requested)return {...requested,conflict:used.has(requested.string)};
 const cost=x=>(x.fret?Math.abs(x.fret-hand):.8)+x.fret*.09+(connected.has(n.art)&&x.string===prev?.string?-20:0);
 return pos.filter(x=>!used.has(x.string)).sort((a,b)=>cost(a)-cost(b))[0]||{...pos[0],conflict:true};
}
// Plan equal-time notes together, including a fallback when the fingering is
// impossible. Never rewrite the user's pitch or discard a note in the process.
// Solve simultaneous notes as a grip, with fixed strings, sounding notes
// and a four-finger stretch. Bound work on impossible or very dense scores.
function grip(p,notes,held,hand,s,next){
 if(notes.length>profile(p)[1])return;
 let budget=700,best,cost=Infinity;
 const options=notes.map(n=>positions(p,n.p).filter(x=>{
  if(n.string&&n.string!==x.string)return false;
  const old=held.get(x.string);
  return !old||old.end<=s+.0001||connected.has(n.art||p.picking);
 }).map(x=>{
  const prev=held.get(x.string),leg=connected.has(n.art||p.picking);
  const same=prev&&prev.end>=s-.25;
  // Prefer a string that can also play the next slur. A prescribed
  // string remains binding. Do not discard a playable present chord.
  const future=next?.get(x.string);
  const travel=next?(future?Math.abs(future.fret-x.fret)*.19:6):0;
  const price=travel+(x.fret?Math.abs(x.fret-hand)*.64:.77)+(leg&&!same?12:0)+
   (same?Math.abs(n.p-prev.pitch)*.16:0);
  return {...x,price};
 }).sort((a,b)=>a.price-b.price));
 const selected=[];
 function visit(i,mask,score){
  if(--budget<0||score>=cost)return;
  if(i===notes.length){
   const frets=selected.map(x=>x.fret);
   for(const [str,x] of held)if(x.end>s+.0001&&!(mask&(1<<str)))frets.push(x.fret);
   const stopped=frets.filter(Boolean);
   if(new Set(stopped).size>4||Math.max(...stopped)-Math.min(...stopped)>4)return;
   cost=score;best=selected.slice();return;
  }
  for(const x of options[i]){
   if(mask&(1<<x.string))continue;
   selected[i]=x;visit(i+1,mask|(1<<x.string),score+x.price);
  }
 }
 visit(0,0,0);
 return best;
}
function plan(p,ns){
 const out=new Map(),groups=new Map(),held=new Map();let hand=3,last;
 for(const n of ns){
  if(n.muted)continue;
  const at=Math.round(n.s*10000);
  if(!groups.has(at))groups.set(at,[]);
  groups.get(at).push(n);
 }
 const ordered=[...groups.values()].sort((a,b)=>a[0].s-b[0].s);
 for(const [index,notes] of ordered.entries()){
  const used=new Set(),s=notes[0].s;
  for(const [k,v] of held)if(v.end>s+.0001&&!connected.has(notes[0].art))used.add(k);
  const queue=notes.slice().sort((a,b)=>!!b.string-!!a.string||positions(p,a.p).length-positions(p,b.p).length||a.p-b.p);
  const following=ordered[index+1],next=following?.[0];
  let preferred;
  if(p.anticipate&&p.advanced&&p.stringMotion&&notes.length===1&&following?.length===1&&
    next.s<=s+notes[0].d+.25&&connected.has(next.art||p.picking)){
   preferred=new Map(positions(p,next.p).filter(x=>!next.string||next.string===x.string).map(x=>[x.string,x]));
  }
  const match=p.stringMotion&&grip(p,queue,held,hand,s,preferred);
  for(const [i,n] of queue.entries()){
   const x=match?.[i]||locate(p,n,hand,used,last),old=held.get(x.string);
   if(p.stringMotion&&!match)x.conflict=true;
   if(p.stringMotion&&old&&old.end>=s-1)x.shift=x.fret-old.fret;
   x.from=n.from??(old&&old.end>=s-.25?old.pitch:undefined);
   if(x.string){held.set(x.string,{pitch:n.p,end:n.s+n.d,fret:x.fret});used.add(x.string)}
   out.set(n,x);
  }
  last=out.get(queue[0]);if(last.fret)hand=last.fret;
 }
 return out;
}
const patterns={Chicha:'D·UDXUDU',Cumbia:'D·XU·UDU','Cumbia amazónica':'A·UXD·UU',Huayno:'AUXUADDU',Saya:'D·UA·UXU',Bachata:'BUDUXUDU',Bolero:'B·U·D·UU','Vals peruano':'BDUDDU',Andino:'ADUXDU',Balada:'B·DU·UDU',Pop:'D·DU·UDU',Rock:'A·DUD·DU',Metal:'PPAPPPAP',Funk:'XUXDXUAX',Reggae:'·X·U·X·U',Blues:'D·UD·UD·UD·U',Jazz:'B·U·B·U·',Indie:'DUDUAUDU',Fingerstyle:'B123B321',Flamenco:'FUXUADUX'};
const chords={'':[0,4,7],m:[0,3,7],'5':[0,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus2:[0,2,7],sus4:[0,5,7],dim:[0,3,6],aug:[0,4,8],add9:[0,4,7,14],m9:[0,3,7,10,14],'9':[0,4,7,10,14]};
const rhythm={root:9,quality:'m',inversion:0,position:0,style:'Pop',steps:patterns.Pop,bars:1,swing:0,human:0,grid:'1/8'};
function readPattern(p){
 const r={...rhythm,...p.pattern};
 if(!Object.hasOwn(chords,r.quality))r.quality='m';
 if(!Object.hasOwn(rates,r.grid))r.grid='1/8';
 if(!/^[DUAVXPSFRTB123·]{1,32}$/.test(r.steps)||typeof r.steps!=='string')r.steps=patterns.Pop;
 for(const [k,max] of Object.entries({root:11,inversion:chords[r.quality].length-1,position:12,swing:100,human:100,bars:8})){
  r[k]=clamp(Math.round(Number(r[k])||0),k==='bars'?1:0,max);
 }
 return r;
}
function chordLabel(r){return Array.isArray(r.frets)?'Manual':keys[r.root]+r.quality}
function progression(r){
 return (Array.isArray(r.sequence)?r.sequence:[]).slice(0,8).filter(x=>x&&Number.isInteger(x.root)&&x.root>=0&&x.root<12&&Object.hasOwn(chords,x.quality));
}
function shape(p,r){
 const open=strings(p),pcs=chords[r.quality].map(i=>(i+r.root)%12),bass=pcs[r.inversion%pcs.length];
 if(Array.isArray(r.frets)){
  return open.flatMap((n,i)=>{
   const f=r.frets[i];
   return Number.isInteger(f)&&f>=0&&f<=profile(p)[2]-p.capo?[{p:n+f,string:i+1,fret:f}]:[];
  }).reverse();
 }
 let best=[],score=-1e6;
 for(let pos=r.position;pos<=Math.min(profile(p)[2]-p.capo,r.position+9);pos++){
  // Open chords often skip the lowest string. Try each viable bass
  // rather than forcing the root onto string six.
  for(let bottom=open.length-1;bottom>=1;bottom--){
  const grip=[],seen=new Set();
  for(let j=bottom;j>=0;j--){
   let options=[];
   for(let f=pos;f<=Math.min(pos+4,profile(p)[2]-p.capo);f++){
    const pitch=open[j]+f,k=pitch%12;
    if(pcs.includes(k)&&(!grip.length?k===bass:pitch>grip.at(-1).p))options.push({p:pitch,string:j+1,fret:f});
   }
   options.sort((a,b)=>Number(seen.has(a.p%12))-Number(seen.has(b.p%12))||a.fret-b.fret);
   if(!options.length)break;
   seen.add(options[0].p%12);grip.push(options[0]);
  }
  const frets=grip.map(x=>x.fret).filter(Boolean);
  const span=frets.length?Math.max(...frets)-Math.min(...frets):0;
  const val=seen.size*55+grip.length*3-pos*2-frets.reduce((a,x)=>a+(x-pos)*.9,0)-span*2;
  if(span>3||new Set(frets).size>4)continue;
  if(val>score){best=grip;score=val}
  }
 }
 return best;
}
function pattern(p,r,bpm,spb){
 const seq=progression(r),step=4/rates[r.grid],out=[];
 const grips=seq.length?seq.map(x=>shape(p,x)):[shape(p,r)];
 for(let bar=0;bar<r.bars;bar++){
  const grip=grips[bar%grips.length];
  for(let i=0;i*step<spb-.001;i++){
   const k=i%r.steps.length,c=r.steps[k],over=r.detail?.[k]||{};
   if(c==='·')continue;
   const up=c==='U'||c==='V',dead=c==='X'||c==='S'||c==='T',finger='123'.includes(c);
   const hit=up?[...grip].reverse():grip;
   const matches=x=>!over.mask||String(over.mask).includes(String(x.string));
   const row=dead?hit.filter(matches).slice(0,1):c==='B'?hit.slice(0,1):finger?hit.slice(-Number(c))[0]?[hit.slice(-Number(c))[0]]:[]:hit;
   const art=({X:'dead',P:'palmMute',S:'stop',T:'bodyTap',F:'flamenco',R:'ring',B:'finger'})[c]||(finger?'finger':up?'up':'down');
   const offset=(i%2?r.swing/300:0)*step+Math.sin(i*12+bar)*r.human*.00065;
   const v=Number(over.velocity)||('AV'.includes(c)?113:c==='X'?80:91);
   const selected=row.filter(matches);
   const first=clamp(i*step+offset,0,spb-.02);
   const available=Math.max(0,Math.min(step*.73,(i+1)*step-first-.01,spb-first-.02));
   const lag=Math.min(clamp(Number(over.gap??p.strumMs)||0,0,50)*bpm/15000,available/Math.max(1,selected.length-1));
   selected.forEach((x,j)=>{
    const at=first+j*lag;
    const d=dead?.39:c==='R'?step*2:step*.96;
    out.push({s:bar*spb+at,p:x.p,string:x.string,art,d:Math.min(d,spb-at),v:clamp(Math.round(v-j*2+Math.sin(i*7+j)*r.human*.05),1,127)});
   });
  }
 }
 return out;
}
function phrase(style='gtr',i=0){
 const root=[45,48,50,52][i%4];
 return [0,7,12,15,19,15,12,7].map((k,j)=>({s:j*2,p:root+k,d:j===4?1.96:1.74,v:[104,79,89,97,110,84,92,71][j],art:j===5?'slide':j%2?'up':'down',...(j===5?{from:root+19}:{})}));
}
function catalogue(){
 return Object.entries(models).flatMap(([model,m],i)=>['Natural','Stage','Night'].map((variant,j)=>{
  const electric=m[0]==='Electric',heavy=/Metal|Seven|Eight/.test(model);
  const amp=j===0?'Direct Input':!electric?'Acoustic Preamp':heavy?'Modern High Gain':/Chicha|Surf|Selva/.test(model)?'Tropical Bright':j===2?'British Lead':'American Clean';
  const params={...defaults,stringMotion:true,advanced:true,acousticDetail:true,model,amp,cab:j&&electric?heavy?'4×12':'2×12':'Off',tone:74-j*12,body:38+j*14,vibrato:10+j*9,position:['N+M','Bridge','Neck'][j],drive:heavy?32:12+j*6};
  return {id:pid+'.'+i+'.'+j,family:pid,genre:m[0],style:'gtr',index:i*3+j,model,title:model+' · '+variant,bpm:heavy?135:104,part:0,params};
 }));
}

// One waveshaper and cabinet per strip, after all strings have been summed.
const curves=new Map();
function shapeDrive(p,drive){
 const key=drive+'/'+p.bias;
 if(curves.has(key))return curves.get(key);
 const b=p.bias/95,d=drive,dc=Math.tanh(b);
 const curve=Float32Array.from({length:4097},(_,i)=>(Math.tanh((i/2048-1)*d+b)-dc)/Math.sqrt(d));
 if(curves.size>=48)curves.delete(curves.keys().next().value);
 curves.set(key,curve);return curve;
}
const irCache=new WeakMap();
function impulse(ctx,a,buffer){
 if(a.sr===ctx.sampleRate)return buffer(ctx,a.channels,a.sr,a);
 if(!irCache.has(ctx))irCache.set(ctx,new WeakMap());
 const cached=irCache.get(ctx);
 if(cached.has(a))return cached.get(a);
 const ratio=a.sr/ctx.sampleRate;
 const result=ctx.createBuffer(a.channels.length,Math.max(1,Math.round(a.channels[0].length/ratio)),ctx.sampleRate);
 // Windowed sinc with reduced cutoff when downsampling short user IRs.
 const cutoff=Math.min(1,1/ratio);
 for(let ch=0;ch<a.channels.length;ch++){
  const src=a.channels[ch],dst=result.getChannelData(ch);
  for(let j=0;j<dst.length;j++){
   const x=j*ratio,k=Math.floor(x);
   let sum=0;
   for(let i=Math.max(0,k-11);i<=Math.min(src.length-1,k+12);i++){
    const dist=x-i,rad=Math.PI*dist*cutoff;
    sum+=src[i]*cutoff*(Math.abs(rad)<1e-8?1:Math.sin(rad)/rad)*(.5+.5*Math.cos(Math.PI*dist/12));
   }
   dst[j]=sum;
  }
 }
 cached.set(a,result);return result;
}
function board(ctx,input,p,media,buffer,bindings=null){
 const a=amps[p.amp]||amps['Direct Input'],active=p.amp!=='Direct Input';
 let cur=input;
 const connect=x=>{cur.connect(x);cur=x;return x};
 function filter(type,hz,db,q=.75,key,convert,param='gain'){
  if(!bindings?.has(key)&&!db&&(type==='peaking'||type.endsWith('shelf')))return;
  const b=connect(ctx.createBiquadFilter());b.type=type;b.frequency.value=hz;b.gain.value=db;b.Q.value=q;
  if(key)bindings?.get(key)?.push([b[param],convert]);
 }
 if(active){
  filter('highpass',48+p.drive*.24,0);
  const sat=connect(ctx.createWaveShaper());
  sat.curve=shapeDrive(p,1+(p.drive/22)**1.55*a[3]);sat.oversample=['High','Ultra'].includes(p.quality)?'4x':'2x';
  if(p.sag>0){
   // Envelope-dependent power supply compression with no lookahead latency.
   const env=ctx.createWaveShaper(),follow=ctx.createBiquadFilter(),g=ctx.createGain();
   const sag=p.sag*.007;
   env.curve=Float32Array.from({length:257},(_,i)=>-Math.min(1,Math.abs(i/128-1)*3)*sag);
   follow.type='lowpass';follow.frequency.value=6+a[4]*12;follow.Q.value=-5;
   cur.connect(env).connect(follow).connect(g.gain);connect(g);
  }
  filter('lowshelf',155,a[0]+p.bass,.75,'bass',v=>a[0]+v);filter('peaking',760,a[1]+p.mid,.75,'mid',v=>a[1]+v);
  filter('highshelf',2450,a[2]+p.treble,.75,'treble',v=>a[2]+v);filter('peaking',4100,p.presence,.75,'presence',v=>v);
 }
 const cab=cabs[p.cab],irs=p.cab==='IR'?(p.zones||[]).filter(z=>z.ir).slice(0,2).map(z=>media.get(z.assetId)).filter(a=>a?.channels):[],asset=irs[0];
 if(asset?.channels){
  const sum=ctx.createGain();
  const blend=clamp((p.irBlend??50)/100,0,1);
  irs.forEach((a,i)=>{
   // ConvolverNode requires its own context's exact sample rate.
   const con=ctx.createConvolver(),g=ctx.createGain();
   con.buffer=impulse(ctx,a,buffer);
   g.gain.value=irs.length===1?1:i?blend:1-blend;
   cur.connect(con).connect(g).connect(sum);
  });
  cur=sum;
 }else if(cab){
  filter('highpass',cab[0]*.74,0);filter('peaking',cab[0],cab[2]+p.depth*.05,1.7,'depth',v=>cab[2]+v*.05);
  filter('lowpass',cab[1]*(1.2-p.mic*.006),0,.75,'mic',v=>cab[1]*(1.2-v*.006),'frequency');
  filter('peaking',3100,2-p.mic*.06,1.2,'mic',v=>2-v*.06);
 }
 if(cab||asset){
  if(asset){filter('highshelf',3500,2-p.mic*.08,.75,'mic',v=>2-v*.08);filter('peaking',110,p.depth*.05,1.7,'depth',v=>v*.05)}
  filter('lowshelf',250,2-p.distance*.05,.75,'distance',v=>2-v*.05);
  if(p.distance||bindings?.has('distance')){
   const d=ctx.createDelay(.06),wet=ctx.createGain(),sum=ctx.createGain();
   bindings?.get('distance')?.push([d.delayTime,v=>.004+v*.00019],[wet.gain,v=>v*.0019]);
   d.delayTime.value=.004+p.distance*.00019;wet.gain.value=p.distance*.0019;
   cur.connect(d).connect(wet).connect(sum);cur.connect(sum);cur=sum;
  }
 }
 const master=connect(ctx.createGain());
 master.gain.value=p.master/100;
 bindings?.get('master')?.push([master.gain,v=>v/100]);
 return cur;
}
const waves=new WeakMap();
function band(ctx,start,end,pluck,sensor,width,slope,pair){
 if(!waves.has(ctx))waves.set(ctx,new Map());
 const cache=waves.get(ctx),key=[start,end,pluck,sensor,width,slope,pair].join('/');
 if(cache.has(key))return cache.get(key);
 const im=new Float32Array(end+1);
 for(let h=start;h<=end;h++){
  const sample=sensor?Math.sin(h*sensor*.031416):1;
  const pickup=pair?(sample+Math.sin(h*(sensor+15)*.031416))*.5:sample;
  im[h]=Math.sin(h*pluck*.031416)*pickup*Math.exp(-h*width*.012)/Math.pow(h,slope);
 }
 const w=ctx.createPeriodicWave(new Float32Array(im.length),im);
 if(cache.size>=128)cache.delete(cache.keys().next().value);
 cache.set(key,w);return w;
}
function parse(name){
 const z=VigilioPiano.parse(name);if(!z)return null;
 const part=name.split(/[ _.-]/).find(a=>Object.hasOwn(arts,a))||'';
 return {...z,part,string: +(name.match(/_s([1-8])(?:[_.-]|$)/i)?.[1]||0)};
}
function mapZones(zones){
 const groups=new Map();
 for(const z of zones){
  if(z.ir)continue;
  const key=(z.part||'')+'/'+(z.string||0);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(z);
 }
 for(const group of groups.values())VigilioPiano.mapZones(group);
}
function sample(p,n,vel,art,str,up,k,media){
 if(!p.zones?.length||p.engine==='Physical')return;
 if(['harmonic','pinch'].includes(art)&&!p.zones.some(z=>z.part===art))return;
 for(const part of new Set([art,'']))for(const string of [str,0]){
  const zones=p.zones.filter(z=>!z.ir&&(z.part||'')===part&&(z.string||0)===string);
  const z=VigilioPiano.zone({zones},n,vel,up,k,media);
  if(z&&Math.abs(n-z.rootMidi)<=12)return z;
 }
}
function play(ctx,p,n,vel,start,duration,dest,o,cache,noise,media,buffer){
 const m=profile(p),nylon=m[0]==='Nylon';
 const voices=cache.guitar??=[];
 // Reserve strings from sounding live keys. Explicit fingering and clip plans take priority.
 const held=o.held&&!o.finger&&!o.string?new Set(voices.filter(x=>x.held&&x.end>start&&x.pitch!==n).map(x=>x.str)):undefined;
 const at=o.finger||locate(p,{p:n,string:o.string},3,held),str=at.string||1,fr=at.fret||0;
 const advanced=p.advanced===true;
 const motion=advanced&&p.stringMotion===true;
 if(advanced){
  // p is a note-local copy. Validate new gesture values from imported patches.
  for(const k of gestureKeys){
   const [,lo,hi,def]=controls[k];
   p[k]=Number.isFinite(p[k])?clamp(p[k],lo,hi):def;
  }
 }
 const art=o.art||p.picking,age=o.elapsed||0,v=clamp((Number.isFinite(vel)?vel:100)/127,.008,1),bpm=clamp(o.bpm||120,20,400);
 const palm=art==='palmMute',dead=['dead','bodyTap','scrape','stop'].includes(art);
 const trem=!dead&&(art==='roll'||p.tremolo>0),step=60/bpm/rates[p.division];
 const strokes=art==='flamenco'?3:0,rep=strokes?.036:trem?step:0;
 const delay=o.fixed||dead?0:(o.chordIdx||0)*p.strumMs/1000;
 start+=Math.max(0,delay-age);
 const elapsed=Math.max(0,age-delay);
 const length=o.held?60:Math.max(.01,duration+age-delay);
 const muteDepth=motion&&palm?clamp(.007*p.mute+.003*p.damping,0,1):0;
 const palmTime=motion?(.052+.62*(1-muteDepth)**2)*(.8+.35*v):advanced?clamp((.32-p.mute*.0026)*(.76+v*.42)*(1.28-p.damping*.0056),.035,.4):.32-p.mute*.0026;
 const gate=dead?Math.min(length,art==='scrape'?.31:.105):palm?Math.min(palmTime,length):length;
 const tail=dead?.035:palm?.046:art==='ring'?2:p.release/1000;
 const gateEnd=start+gate-elapsed,stop=gateEnd+tail+.02;
 const meta={pid,midi:n,art,gateEnd,stop,string:at.string||0,fret:fr,conflict:!!at.conflict,strokes:strokes|| (trem?Math.ceil(gate/step):1)};
 if(stop<=start+.003)return {...meta,expired:true};
 for(let j=voices.length-1;j>=0;j--)if(voices[j].end<=start)voices.splice(j,1);
 // A later attack owns the string, but never suppress simultaneous chord
 // notes when no playable fingering exists. Hand off energy for legato.
 let carry=0,origin;
 const last=motion?(cache.lastString??=[]):null;
 const prior=last?.[str];
 if(motion&&!dead&&!at.conflict){
  if(prior&&prior.start<start-.001&&start-prior.end<.17)origin=prior.pitch;
  last[str]={pitch:n,start,end:gateEnd};
 }
 for(const old of voices){
  const same=old.str===str&&old.end>start;
  const takeover=advanced&&same&&!(motion&&at.conflict)&&old.start<start-.002&&(!dead||art==='dead');
  if(takeover&&connected.has(art))carry=Math.exp(-(start-old.start)/old.decay);
  if(art==='stop'||takeover||(!dead&&!at.conflict&&same))old.cut(start);
 }
 if(voices.length>=24)voices.shift().cut(start);
 const sources=[];
 let refill;
 const add=(node,when=start,until=stop,offset=0)=>{
  if(when>=until)return;
  sources.push(node);o.liveSources?.push(node);
  if(node.buffer)node.start(when,offset);else node.start(when);
  node.stop(until);return node;
 };
 const gain=(a,to)=>{const g=ctx.createGain();g.gain.value=a;g.connect(to);return g};
 const filter=(kind,hz,q,to)=>{const b=ctx.createBiquadFilter();b.type=kind;b.frequency.value=Math.min(ctx.sampleRate*.46,hz);b.Q.value=q;b.connect(to);return b};
 const pan=ctx.createStereoPanner();pan.pan.value=clamp((3.5-str)*p.width*.0018,-1,1);pan.connect(dest);
 if(o.offline&&ctx.length)VigilioPiano.queueVoice(ctx,start,stop,pan,dest,o.retireOutputs);
 const volume=gain(p.gain*.00155,pan),env=gain(1,volume),expression=gain(1,env);
 const force=v**1.24*(art==='ghost'?.27:1)*(art==='up'?.92:1);
 const amp=gain(force,expression),toneHz=t=>650+Math.pow(t/100,1.48)*(nylon?7800:14700)*(.32+.8*v)*(1-p.cable*.004);
 const tone=filter('lowpass',toneHz(p.tone),.2,amp);
 const bus=gain(p.invert?-1:1,tone);
 const voice={start,decay:1,str:dead?0:at.string,pitch:n,held:o.held,end:stop,cut(t){
  if(voice.end<=t+.01)return;
  voice.held=false;clearTimeout(refill);
  voice.end=t+.011;
  // Give the crossfade a defined start. Without this anchor Web Audio
  // interpolates from context time zero and attenuates earlier notes.
  volume.gain.cancelAndHoldAtTime(t);
  volume.gain.setValueAtTime(p.gain*.00155,t);
  volume.gain.linearRampToValueAtTime(0,t+.009);
  for(const src of sources)src.stop(voice.end);
 }};
 voices.push(voice);
 // A constant source owns this voice's lifetime, including silent rests and
 // sample tails. It is also the common pitch control for all partials.
 const pitch=ctx.createConstantSource();pitch.offset.value=0;add(pitch);
 const detune=ctx.createGain();pitch.connect(detune);
 function automation(param,lane,convert){
  const points=o.lanes?.[lane];if(!points?.length)return;
  const idx=o.index(points,o.from);
  if(idx>=0)param.setValueAtTime(convert(points[idx][1]),start);
  for(let j=idx+1;j<points.length;j++){
   const t=o.at(points[j][0]);if(t>=stop)break;
   param.setTargetAtTime(convert(points[j][1]),Math.max(start,t),.003);
  }
 }
 const wheel=ctx.createConstantSource();wheel.offset.value=0;wheel.connect(detune);
 automation(wheel.offset,'bend',x=>(x-8192)/8192*200);add(wheel);
 automation(expression.gain,'expression',x=>x/127);
 automation(tone.frequency,'timbre',x=>toneHz(x/1.27));
 const previous=at.from??o.slideFrom??origin;
 const connectedPick=motion&&Number.isFinite(previous)&&((art==='hammer'&&previous<n)||(art==='pull'&&previous>n)||art==='legato'||art==='slide');
 const interval=connectedPick?Math.min(Math.abs(n-previous),12):0;
 if(connectedPick)meta.linkedFrom=previous;
 const from=Number.isFinite(previous)?previous:Math.max(0,n+(art==='pull'?2:-2));
 const glide=Math.min(gate*.85,p.slide*.001),delta=clamp(o.bend??p.bend,-12,12)*100;
 let pitchPath=art==='slide'?[[0,(from-n)*100],[glide,0]]:art==='legato'?[[0,(from-n)*100],[Math.min(.027,glide),0]]:art==='bend'?[[0,0],[Math.min(.08,gate*.12),0],[Math.min(gate*.72,.38),delta]]:
  art==='prebend'?[[0,delta],[Math.min(gate*.72,.38),0]]:art==='return'?[[0,0],[Math.min(gate*.35,.26),delta],[Math.min(gate*.52,.44),delta],[Math.min(gate*.9,.67),0]]:
  !dead&&!connected.has(art)?[[0,p.tension*v],[.039,0]]:[[0,0]];
 if(advanced){
  const span=Math.min(gate*.72,p.bendTime*.001);
  // Sample the ease curve once per note. Keep bends seekable, including a
  // partial return and the transition between two fretted notes.
  const curve=(a,b,t,d)=>Array.from({length:7},(_,i)=>{
   const x=i/6;
   const u=motion?x**(a===0?1.32:.79):x;
   const push=motion&&b!==0&&a===0&&i===5?Math.sign(b)*Math.min(8,Math.abs(b)*.035)*v:0;
   return [t+d*x,a+(b-a)*u*u*(3-2*u)+push];
  });
  // Held keys reserve 60 seconds internally. The pick transient must
  // remain short even when the player sustains a note indefinitely.
  if(art==='bend')pitchPath=curve(0,delta,Math.min(.04,gate*.07),span);
  if(art==='prebend')pitchPath=curve(delta,0,0,span);
  if(art==='return')pitchPath=[...curve(0,delta,0,span*.55),...curve(delta,0,span*.7,span*.55)];
  if(connectedPick&&(art==='hammer'||art==='pull')){
   const direction=art==='hammer'?1:-1;
   pitchPath=[[0,direction*(5+interval*1.9)],[.009,-direction*3],[.031,0]];
  }else if(connected.has(art)&&Number.isFinite(previous)&&(!motion||connectedPick)){
   const ms=art==='slide'?glide:Math.min(gate*.6,art==='legato'?.029:.011);
   pitchPath=curve((from-n)*100,0,0,ms);
  }
 }
 for(let i=0;i<pitchPath.length;i++){
  const [t,y]=pitchPath[i],next=pitchPath[i+1];
  if(t<=elapsed)pitch.offset.setValueAtTime(next&&next[0]>elapsed?y+(next[1]-y)*(elapsed-t)/(next[0]-t):y,start);
  else pitch.offset.linearRampToValueAtTime(y,start+t-elapsed);
 }
 const vibrato=ctx.createOscillator(),vib=gain(0,detune),depth=art==='vib'?42:(o.vibrato??p.vibrato)*.32;
 // Keep the delay and fade-in independent of the automated depth.
 const movingDepth=o.continuousKeys?.has('vibrato'),amount=movingDepth?gain(depth,vib):vib;
 vibrato.frequency.value=p.speed;
 vib.gain.setTargetAtTime(movingDepth?1:depth,start+Math.max(0,(advanced?p.vibDelay*.001:.135)-elapsed),.07);
 automation(vib.gain,'wheel',x=>x*.47);vibrato.connect(amount);add(vibrato);
 if(p.ampTrem){
  const lfo=ctx.createOscillator();lfo.frequency.value=p.rate;
  amp.gain.value=force*(1-p.ampTrem*.005);lfo.connect(gain(force*p.ampTrem*.005,amp.gain));add(lfo);
 }
 o.followAutomation?.((x,t,initial)=>{
  if(t>=stop)return;
  const write=(param,value)=>initial?param.setValueAtTime(value,t):param.setTargetAtTime(value,t,.006);
  if(x.tone!=null)write(tone.frequency,toneHz(x.tone));
  if(x.vibrato!=null)write(amount.gain,x.vibrato*.32);
  if(x.speed!=null)write(vibrato.frequency,x.speed);
  if(x.width!=null)write(pan.pan,clamp((3.5-str)*x.width*.0018,-1,1));
 },start);
 const mic=p.sensor==='Model'?(m[6]||0):({Humbucker:6,'Single Coil':2,P90:4,Piezo:0})[p.sensor];
 const width=p.split&&mic>=5?2:mic;
 const sensor=width?({Neck:25,'N+M':15,Middle:15,'M+B':6,Bridge:6})[p.position]:0;
 const pair=!!sensor&&p.position.includes('+');
 const counter=cache.guitarTurns??=new Map(),count=counter.get(n)||0;counter.set(n,count+1);
 const up=art==='up'||(['auto','alternate'].includes(art)&&count%2===1);
 const touch=advanced?Math.sin(n*13.31+str*17.19+(o.position??count)*93.7)*p.variation*.01:0;
 const edge=advanced?clamp((p.hardness-50)*.009-(p.angle-25)*.006+touch*.09,-.68,.6):0;
 const pos=clamp(Math.round(touch*2+m[8]*100+(p.pick-45)*.22+fr*.36+str*.32+(up?-1:1)+(count%3-1)*.77),5,43);
 const freq=440*2**((n-69)/12)*(art==='harmonic'?2:art==='pinch'?4:1);
 const finger=art==='finger'||connected.has(art)||art==='tap';
 const flex=motion?clamp(.51+.006*p.angle-.004*p.hardness+.36*touch+.18*(1-v),.05,1.42):0;
 const attack=(motion?(.75+.56*flex)*(connectedPick?.82+.033*interval:1):1)*Math.max(.0009,(1-edge*.47-carry*.28)*(m[7]+(art==='hammer'?.7:art==='tap'?1:art==='legato'?7:finger?4:0)+p.attack*.017)*.001);
 const decay=clamp(m[4]*p.sustain*.01*2**((55-n)/66)*(1+str*.024),.26,26);
 voice.decay=decay/5.6;
 const level=connectedPick?(1+carry*.2)*(.84-.021*interval)*(art==='pull'?.86:1):
  (1+carry*.18+touch*.035)*({hammer:.84,pull:.72,legato:.71,slide:.88,tap:.78})[art]||1;
 const z=!dead&&sample(p,n,vel,art,str,false,count,media);
 if(z)meta.take=z.name;
 const mix=z?p.engine==='Sample'?1:p.mix*.01:0;
 meta.sampled=!!mix;
 const detail=p.acousticDetail===true&&!dead&&mix<1;
 const sounding=gain(level*(.83+p.height*.004),bus);
 if(!dead&&p.body>0)for(const [ratio,q,a] of [[1,4,.66],[1.94,6,.35],[3.37,3,.24]]){
  const body=filter('bandpass',m[5]*ratio,q,gain(a*p.body*.01,bus));sounding.connect(body);
 }
 const strokeGain=i=>(i%2?1-p.accent*.006:1)*(i&&trem&&art!=='roll'?p.tremolo*.01:1);
 // Share one short lookahead across all bands and samples of a held tremolo.
 // Clip playback and offline exports use their full, known note duration.
 const rolling=o.held&&rep&&!o.offline&&!ctx.length;
 const attacks=[];
 function strike(g,amount,tau,contact=attack){
  attacks.push((i,age,t)=>{
   const a=amount*strokeGain(i)*(motion&&i?1+Math.sin(i*2.37+str)*p.variation*.0012:1);
   const peak=Math.min(gateEnd,t+(age?.002:contact));
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*Math.exp(-age/tau),peak);
   g.gain.setTargetAtTime(0,peak,tau);
   if(rep&&i+1<meta.strokes){
    const next=t+rep-age;
    if(next>peak+.003){g.gain.cancelAndHoldAtTime(next-.003);g.gain.linearRampToValueAtTime(0,next)}
   }
  });
 }
 if(!dead&&mix<1){
  const lim={Eco:12,Balanced:28,High:48,Ultra:72}[p.quality],slope=+(m[3]+(finger?.31:0)+(palm?.33:0)+(1-v)*.26).toFixed(2);
  const osc=(f,w,amount,tau,stretch=0,contact=attack)=>{
   if(f>ctx.sampleRate*.44)return;
   const node=ctx.createOscillator(),g=gain(0,sounding);
   node.frequency.value=f;node.detune.value=stretch;detune.connect(node.detune);
   if(w)node.setPeriodicWave(w);
   strike(g,amount*(1-mix),tau,contact);node.connect(g);add(node);
  };
  const dt=palm?(motion?.015+.135*(1-muteDepth)**1.6:advanced?.033*(1.48-p.damping*.0096):.033):decay/(art==='ring'?4.5:5.6);
  if(advanced&&p.feedback&&!palm&&!nylon&&gate>.22&&freq*3<ctx.sampleRate*.44&&(!motion||p.amp==='Direct Input')){
   // Feed-forward harmonic bloom. No unbounded feedback path.
   const overtone=ctx.createOscillator(),g=gain(0,sounding);
   overtone.frequency.value=freq*(str>3?3:2);detune.connect(overtone.detune);
   const amount=.17*p.feedback*.01*(1-mix);
   g.gain.setValueAtTime(amount*(1-Math.exp(-Math.max(0,elapsed-.18)/.38)),start);
   g.gain.setTargetAtTime(amount,start+Math.max(0,.18-elapsed),.38);
   overtone.connect(g);add(overtone);
  }
  // The fixed pickup senses a different part of a fretted string.
  // Resolve the lower modes separately and let the two upper bands
  // brighten at contact, then shed energy faster than the fundamental.
  const point=detail&&sensor?Math.min(46,Math.round(sensor*2**(fr/12))):sensor;
  if(detail){
   const take=up?-.035:.035;
   // Deflection shifts the release point and reduces high modes on soft strokes.
   const contact=motion&&!finger?clamp(pos+3.8*(flex-.5)+1.3*touch,4,46):pos;
   const excitation=h=>Math.sin(h*contact*Math.PI/100);
   const pickup=h=>!point?1:pair?.5*(Math.sin(h*point*Math.PI/100)+Math.sin(h*(point+15)*Math.PI/100)):Math.sin(h*point*Math.PI/100);
   const stiff=(nylon?.36:1)*(1+fr*.099)*(str>3?1.46:.9);
   osc(freq,null,.59+take,dt,0,attack*1.19);
   for(const h of [2,3,4]){
    const coupling=excitation(h)*pickup(h);
    const a=(.21+.98*Math.abs(coupling))*Math.sign(coupling)*(finger?.66:1)*(palm?.69:1)*(motion&&!finger?1+(v-.53)*.17*h:1);
    osc(freq*h,null,a*(.66+v*.57)*(1+.29*edge)/h**(slope*.84),dt*(.96-.09*h),stiff*(h*h-1)*.18,attack*(1.1-.11*h));
   }
  }else osc(freq,null,.69,dt);
  for(const [lo,hi,a,d] of [[2,4,.76,.67],[5,10,.54,.31],[11,lim,.42,.105]]){
   if(detail&&lo===2)continue;
   const end=Math.min(hi,Math.floor(ctx.sampleRate*.45/freq));if(end<lo)continue;
   const releasePoint=motion&&!finger?clamp(Math.round(pos+3.8*(flex-.5)+1.3*touch),4,46):pos;
   const w=band(ctx,lo,end,releasePoint,point,width,slope,pair);
   const loud=a*(motion?(1+.25*(1-flex))*(palm?1-.69*muteDepth:1):1)*(v*.54+.55)*(nylon?.84:1)*(finger?.74:1)*(palm?.56:1)*(lo>4?1.2-width*.086:1)*(lo>10?p.attack*.017+.35:1);
   const colour=detail?(.68+.68*v)*(lo>10?.94:1.11):1;
   osc(freq,w,colour*loud*(1+edge*(lo>4?.91:.32)),dt*d*(advanced&&lo>=5?1+edge*.42:1)*(detail?(lo>10?.48:.71):1),
    (nylon?.035:.12)*lo*(1+fr*.1),detail?attack*(lo>10?.32:.54):attack);
  }
  if(m===models['Twelve String'])osc(freq*(str>2?2:1),null,.43,dt*.93,str%2?6:-7);
  if(!motion&&p.resonance&&p.quality!=='Eco'&&!palm){
   for(const root of strings(p)){
    const ratio=2**((n-root)/12);
    if(ratio>1.5&&Math.abs(ratio-Math.round(ratio))<.025){osc(freq,null,p.resonance*.0011,dt*1.3,-4);break}
   }
  }
 }
 if(motion&&!dead){
  // The pickup signal excites matching partials of the other open
  // strings. Independent of the played pitch bend, and muted by note off.
  if(p.resonance&&!palm){
   const modes=[];
   for(const [i,root] of strings(p).entries()){
    if(i+1===str||voices.some(x=>x.str===i+1&&x.end>start+.02))continue;
    const f=440*2**((root-69)/12);
    for(let h=1;h<=6;h++){
     const ratio=f*h/freq,k=Math.round(ratio),error=Math.abs(ratio-k);
     if(k>=1&&k<=4&&error<.028)modes.push({hz:f*h,weight:(1-error/.028)/Math.sqrt(h*k)});
    }
   }
   for(const x of modes.sort((a,b)=>b.weight-a.weight).slice(0,p.quality==='Eco'?1:3)){
    const ring=filter('bandpass',x.hz,Math.min(245,x.hz*.26),gain(p.resonance*.006*x.weight,bus));
    sounding.connect(ring);
   }
  }
  // Stable narrow-band acoustic return. The delay loop has strictly
  // sub-unity gain even at maximum drive. Disconnect the excitation at
  // note-off through the existing per-voice envelope.
  if(p.feedback&&p.amp!=='Direct Input'&&m[0]==='Electric'&&!palm&&gate>.22){
   const amount=p.feedback*.01,mode=freq*(str>3?3:2);
   const returnGain=gain(0,bus),ring=filter('bandpass',mode,14,returnGain);
   const echo=ctx.createDelay(.04);echo.delayTime.value=Math.ceil(mode*.009)/mode;
   const loop=clamp(.42+.46*amount+.085*p.drive*.01,0,.965);
   sounding.connect(ring);
   ring.connect(echo).connect(gain(loop,ring));
   pitch.addEventListener('ended',()=>{echo.disconnect();ring.disconnect();},{once:true});
   const target=.24*amount*(.47+.01*p.drive);
   returnGain.gain.setValueAtTime(target*(1-Math.exp(-Math.max(0,elapsed-.09)/.18)),start);
   returnGain.gain.setTargetAtTime(target,start+Math.max(0,.09-elapsed),.18);
  }
 }
 function recording(hit,when,offset,amt){
  const data=media.get(hit.assetId),src=ctx.createBufferSource();
  src.buffer=buffer(ctx,data.channels,data.sr,data);
  src.playbackRate.value=2**((n-hit.rootMidi-(hit.cents||0)*.01)/12);
  const frame=(hit.offset||0)+offset*src.playbackRate.value;
  if(frame>=src.buffer.duration)return;
  detune.connect(src.detune);const g=gain(0,sounding);
  const target=amt*(hit.calibration?hit.calibration*2.3:1.65);
  g.gain.setTargetAtTime(target,when,.00065);
  if(rep)g.gain.setTargetAtTime(0,when+rep*.7,.01);
  src.connect(g);add(src,when,rep?Math.min(stop,when+rep+.06):stop,frame);
 }
 if(mix)attacks.push((i,age,t)=>{
  const pick=i?sample(p,n,vel,art,str,false,count+i,media):z;
  if(!pick)return;
  const weight=mix*strokeGain(i);
  const pair=p.layerFade&&window.VigilioLayerBlend(pick,vel,clamp(p.layerFade,0,24),
    p.zones.filter(x=>!x.ir&&(x.part||'')===(pick.part||'')&&(x.string||0)===(pick.string||0)),media);
  if(pair){
   pair.hits.sort((a,b)=>a.rr-b.rr||String(a.name).localeCompare(String(b.name)));
   const other=pair.hits[(count+i)%pair.hits.length];
   recording(pick,t,age,weight*pair.main);
   recording(other,t,age,weight*pair.other);
   meta.blendedTake=other.name;
  }else recording(pick,t,age,weight);
 });
 let nextStroke=rep?Math.floor(elapsed/rep):0;
 function fill(){
  const now=rolling?Math.max(start,ctx.currentTime):start;
  if(rolling)nextStroke=Math.max(nextStroke,Math.floor((now-start+elapsed)/rep));
  for(;nextStroke<meta.strokes;nextStroke++){
   const onset=start+nextStroke*rep-elapsed,t=Math.max(now,onset);
   if(t>=gateEnd)break;
   if(rolling&&t>now+.25){refill=setTimeout(fill,100);return}
   for(const playAttack of attacks)playAttack(nextStroke,t-onset,t);
  }
 }
 if(rolling)pitch.addEventListener('ended',()=>clearTimeout(refill),{once:true});
 fill();
 function click(t,hz,amt,seconds){
  if(amt<=0||t>=stop)return;
  const src=ctx.createBufferSource(),f=filter('bandpass',hz,.86,bus),g=gain(0,f);
  src.buffer=noise(ctx);src.connect(g);
  g.gain.setTargetAtTime(amt,t,.00055);g.gain.setTargetAtTime(0,t+.002,seconds*.16);
  add(src,t,Math.min(stop,t+seconds),((n*17+count*13)%78)*.01);
 }
 if(!elapsed){
  if(dead){
   if(art!=='stop')click(start,art==='bodyTap'?162:art==='scrape'?3600:890,art==='bodyTap'?5:1.28,gate);
   if(art==='dead')click(start,2650,.73,.031);
  }else if(!finger)click(start,(nylon?1230:2750)*(1+edge*.55),(1-mix)*p.attack*.006*(1+edge*.8),.041);
  if(detail&&!finger){
   click(start,(nylon?680:1480)*(1+.05*str+.14*touch),p.noise*.007*(1-mix)*(.45+v),.018);
  }
  if(art==='slide')click(start,1900,p.noise*.005,glide);
  if(motion&&!dead){
   const shift=at.shift??(prior&&start-prior.end<.24?n-prior.pitch:0);
   if(Math.abs(shift)>2&&art!=='hammer'&&art!=='pull'&&art!=='slide'){
    const travel=Math.min(1,Math.abs(shift)*.11);
    click(start,shift>0?2250:1360,p.noise*.006*travel*(str>=4?1:.47),.026+.062*travel);
   }
   if(!finger&&mix<1)click(start+attack*.45,1250+3400*(1-flex*.57),p.pick*.0035*(1-mix)*v,.009+flex*.009);
  }
  if(art==='hammer'||art==='tap')click(start,art==='hammer'?830:1300,art==='hammer'?.16:.27,.026);
  if(art==='pull')click(start,2300,.083,.019);
 }
 if(p.hum){
  const hum=ctx.createOscillator();hum.frequency.value=50;hum.connect(gain(p.hum*.00032,bus));add(hum);
 }
 function release(t){
  if(t>=stop||voice.end<t)return;
  voice.held=false;clearTimeout(refill);
  env.gain.cancelAndHoldAtTime(t);env.gain.setTargetAtTime(0,t,tail/6);
  if(!dead)click(t,920,p.noise*.0021*Math.exp(-Math.max(0,t-start+elapsed)*3/decay),.044);
  const lift=mix&&sample(p,n,vel,art,str,true,count,media);
  if(lift)recording(lift,t,0,mix);
  if(o.held){voice.end=Math.min(stop,t+tail+.02);for(const src of sources)src.stop(voice.end)}
 }
 if(!o.held||dead||palm)release(Math.max(start,gateEnd));
 if(o.held&&o.channel!=null)meta.channel=o.channel;
 Object.defineProperties(meta,{
  onFinish:{value:fn=>pitch.addEventListener('ended',fn,{once:true})},release:{value:release},
  adjust:{value:x=>{
   const now=ctx.currentTime;
   for(const [param,value] of [[tone.frequency,x.tone!=null?toneHz(x.tone):null],[vib.gain,x.vibrato!=null?x.vibrato*.32:null],[vibrato.frequency,x.speed],[volume.gain,x.gain!=null?x.gain*.00155:null],[wheel.offset,x.midiBend],[expression.gain,x.midiExpression]]){
    if(value!=null){param.cancelAndHoldAtTime(now);param.setTargetAtTime(value,now,.006)}
   }
  }}
 });
 if(o.input)meta.adjust(o.input);
 return meta;
}

const guitarBase=new URL('assets/guitar/',document.currentScript?.src||document.baseURI);
const libraries={
 electric:['Eléctrica',17,'1,75 MB','Vintage Single Coil'],
 nylon:['Nylon',28,'2,38 MB','Classical Nylon'],
 acoustic:['Acústica',37,'6,98 MB','Steel String']
};
const jobs=new WeakMap();
async function install(tr,api,bank,file){
 if(jobs.has(tr)||!libraries[bank])return;
 const p=tr.pluginParams,ctrl=new AbortController(),lib=libraries[bank];
 const clean=()=>p.zones?.some(z=>!z.ir&&!z.library);
 if(clean())return api.toast('Desvincula tus tomas primero');
 const check=()=>{
  if(ctrl.signal.aborted||!api.current()||tr.pluginParams!==p||clean())throw new DOMException('Cancelado','AbortError');
 };
 jobs.set(tr,ctrl);api.refresh();
 try{
  const assets=[],zones=[];
  const existing=api.tracks().find(t=>{
   const z=t.pluginId===pid&&t.pluginParams?.zones?.filter(x=>x.library===bank);
   return z?.length===lib[1]&&z.every(x=>api.pool.has(x.assetId));
  });
  if(existing&&!file){
   for(const z of existing.pluginParams.zones.filter(x=>x.library===bank))zones.push({...z,id:api.uid()});
  }else{
   let blob=file;
   if(!file){
    const res=await fetch(new URL(bank+'-v1.zip',guitarBase),{signal:ctrl.signal});
    if(!res.ok)throw Error();
    blob=await res.blob();
   }
   check();
   if(blob.size>8*1024*1024)throw Error();
   const reader=await new api.Zip(blob,{allowPath:k=>/^(?:[A-G]#?[1-6]\.mp3|index\.json|CREDITS\.txt)$/.test(k)}).open();
   const index=JSON.parse(new TextDecoder().decode(await reader.readBytes('index.json',8192)));
   if(!Array.isArray(index)||index.length!==lib[1]||reader.entries.size!==index.length+2||new Set(index.map(r=>r[1])).size!==index.length)throw Error();
   const ctx=new OfflineAudioContext(2,1,48000);
   async function decode([name,rootMidi,offset,cents]){
    if(parse(name.replace('.mp3','.wav'))?.rootMidi!==rootMidi||!Number.isFinite(offset)||offset<0||offset>.1||!Number.isFinite(cents)||Math.abs(cents)>25)throw Error();
    const bytes=await reader.readBytes(name,600000),origBlob=new Blob([bytes],{type:'audio/mpeg'});
    const ab=await ctx.decodeAudioData(bytes.slice().buffer);
    if(ab.duration>16||ab.duration<.5||ab.numberOfChannels>2)throw Error();
    const channels=[ab.getChannelData(0),ab.getChannelData(ab.numberOfChannels-1)];
    let sum=0,peak=0;
    const i0=Math.floor(offset*ab.sampleRate);
    for(let i=0;i<ab.length;i++){
     const a=channels[0][i];
     if(i>=i0&&i<i0+18000)sum+=a*a;
     peak=Math.max(peak,Math.abs(a),Math.abs(channels[1][i]));
    }
    const calibration=Math.min(.85/Math.max(.01,peak),.155/Math.max(.01,Math.sqrt(sum/18000)));
    const id='aud_gtr_'+api.uid(),label=bank+'_'+name;
    assets.push({id,name:label,sr:ab.sampleRate,duration:ab.duration,channels,peaks:api.peaks(channels,256),origBlob,origName:label,origMime:origBlob.type});
    zones.push({id:api.uid(),assetId:id,library:bank,rootMidi,name:label,offset,cents,calibration,layer:1,rr:1});
   }
   for(let j=0;j<index.length;j+=3){
    check();await Promise.all(index.slice(j,j+3).map(decode));
    for(const node of document.querySelectorAll('[data-vi-track="'+CSS.escape(tr.id)+'"] [data-gp-status]'))node.textContent=zones.length+' / '+index.length;
   }
  }
  check();zones.sort((a,b)=>a.rootMidi-b.rootMidi);mapZones(zones);
  api.history();
  for(const a of assets)api.pool.set(a.id,a);
  p.zones=[...(p.zones||[]).filter(x=>x.ir),...zones];
  p.engine='Hybrid';p.model=lib[3];p.mix=86;
  api.poolList();api.save();api.toast(lib[0]+' lista · guarda un paquete para incluir las muestras');
 }catch(e){
  api.toast(e.name==='AbortError'?'Carga cancelada':'Banco no disponible. Abre assets/guitar/'+bank+'-v1.zip');
 }finally{jobs.delete(tr);if(api.current())api.refresh()}
}
function libraryPanel(tr,p){
 const custom=p.zones?.some(x=>!x.ir&&!x.library);
 return '<div class="gp-row gp-banks"><b>Bancos opcionales</b>'+(jobs.has(tr)?'<span data-gp-status>Preparando…</span>'+btn('cancel','Cancelar'):
 Object.entries(libraries).map(([k,[name,count,size]])=>'<button type="button" data-gp-bank="'+k+'" '+(custom?'disabled':'')+'><strong>'+name+'</strong><span>'+count+' tomas · '+size+'</span></button>').join('')+
 '<input hidden type="file" data-gp-zip accept=".zip">')+'</div><p>Una toma por nota raíz. Seleccionar otro banco sustituye las tomas del anterior. '+
 (custom?'Desvincula las tomas propias primero. ':'')+'Tonejs Instruments · nbrosowsky · <a href="'+new URL('CREDITS.txt',guitarBase).href+'" target="_blank" rel="noopener">Créditos · CC BY 3.0</a></p>';
}
const ui=new Map(),savedKey='vigilio.guitar.pro.presets.v1';
function memory(tr){
 if(!ui.has(tr.id)){
  if(ui.size>=120)ui.delete(ui.keys().next().value);
  ui.set(tr.id,{tab:0,step:0});
 }
 return ui.get(tr.id);
}
const safe=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const opts=(values,value)=>Object.entries(values).map(([k,x])=>'<option value="'+safe(k)+'" '+(String(value)===k?'selected':'')+'>'+safe(x)+'</option>').join('');
const field=(title,content)=>'<label>'+title+content+'</label>';
const select=(k,label,list,value,attr='data-visel')=>field(label,'<select '+attr+'="'+k+'">'+opts(list,value)+'</select>');
const btn=(id,title,attr='')=>'<button type="button" data-gp="'+id+'" '+attr+'>'+title+'</button>';
const num=(k,label,x,a,b)=>field(label,'<input type="number" min="'+a+'" max="'+b+'" data-gpr="'+k+'" value="'+safe(x)+'">');
function saved(){try{return JSON.parse(localStorage.getItem(savedKey)||'[]').filter(x=>x?.patch).slice(0,64)}catch{return []}}
function tabview(p,c){
 if(!c?.notes?.length)return '<p>Selecciona un clip MIDI de esta guitarra para editar sus posiciones.</p>';
 const notes=c.notes.filter(n=>!n.muted),map=plan(p,notes),times=[...new Set(notes.map(n=>n.s))].sort((a,b)=>a-b);
 let warn=0;
 const cells=new Map();
 for(const n of notes){
  const pos=map.get(n);if(pos.conflict||n.string&&n.string!==pos.string)warn++;
  const key=pos.string+'/'+n.s;
  cells.set(key,(cells.get(key)||'')+'<button type="button" data-tabnote="'+c.notes.indexOf(n)+'" title="'+note(n.p)+' · '+safe(arts[n.art]||'Auto')+'">'+pos.fret+'</button>');
 }
 return '<div class="gp-table"><table><thead><tr><th>Pasos</th>'+times.map(x=>'<th>'+Number(x.toFixed(2))+'</th>').join('')+'</tr></thead><tbody>'+
 strings(p).map((n,i)=>'<tr><th>'+note(n)+'</th>'+times.map(t=>'<td>'+(cells.get((i+1)+'/'+t)||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 '<p>'+(warn?warn+' posiciones en conflicto o fuera de rango. Se conserva el tono MIDI.':'Posiciones sugeridas · comprueba el alcance de la mano.')+'</p>'+
 '<div class="gp-row">'+field('Traste','<input data-gp-fret type="number" min="0" max="'+(profile(p)[2]-p.capo)+'" value="0">')+
 select('str','Cuerda',Object.fromEntries(strings(p).map((n,i)=>[i+1,i+1+' · '+note(n)])),1,'data-tab-edit')+btn('edit','Aplicar a selección')+btn('auto','Cuerda automática')+'</div>';
}
// The overview shares the tuning, pickup selection and active strings with the playable neck.
// Its scale is proportional to fret distance. The edit grid below keeps equal-sized targets.
// Finishes are display settings only. Several guitars share a cut or a neck.
const finishes={
 'Vintage Single Coil':['double','#ffb443','#a33010','#200f13'],
 'Modern Single Coil':['double','#95eee1','#25908d','#133944'],
 'Classic Humbucker':['single','#ffe28b','#c56814','#5e1a10'],
 'Modern Humbucker':['single','#dc8073','#952442','#290d23'],
 'Vintage Twang':['twang','#ffe1a5','#d5943e','#914422'],
 'Semi Hollow':['arch','#f58861','#b1231d','#470d10'],
 'Hollow Body':['arch','#fdd68d','#b26329','#361413'],
 'Active Metal':['blade','#886be8','#452f81','#140d30'],
 'Seven String':['blade','#2ccebe','#166168','#061623'],
 'Eight String':['arrow','#92b7e2','#3a5577','#11172c'],
 'Chicha Vintage':['double','#8ed9ff','#197591','#0d2842'],
 'Selva Psychedelic':['offset','#9ef196','#147862','#0b2525'],
 'Surf Electric':['offset','#ffcec9','#e35d63','#793642'],
 'Steel String':['concert','#ffda9d','#d39755','#864123'],
 Dreadnought:['square','#ebc392','#bc783b','#5b2716'],
 Auditorium:['cut','#ffa65f','#9c421c','#2e1915'],
 Parlor:['concert','#ffb969','#913819','#321614'],
 'Twelve String':['square','#fde1a1','#d48a4b','#713619'],
 'Electro Acoustic':['cut','#87b9c0','#336873','#152d3c'],
 'Acoustic Fingerstyle':['concert','#ffc386','#bd7140','#65270c'],
 'Classical Nylon':['classic','#fbd69a','#d48037','#8d441a'],
 Flamenco:['classic','#fff0b5','#eca952','#ac632a'],
 'Latin Nylon':['cut','#ffab6b','#c8572c','#68230c'],
 'Andean Guitar':['classic','#fbb361','#9a4826','#522415']
};
const bodies={
 double:'M371 58C405 55 412 34 374 30C320 26 339 4 378 6C408 7 411 25 454 14C512 -2 536 13 536 69C536 120 511 145 457 126C420 113 413 129 384 128C350 127 341 109 366 107C412 103 404 80 371 82Z',
 single:'M366 60C406 60 405 37 373 34Q345 31 366 18C392 4 414 35 443 18C495 -12 536 12 536 70C536 125 494 151 444 122C408 102 401 139 369 119Q348 104 351 69Z',
 twang:'M370 56Q420 59 398 37Q386 29 362 29C332 29 349 3 383 12Q417 23 448 13C515 -7 532 17 532 70C532 125 514 146 451 126Q418 115 389 128C353 143 342 110 348 77Z',
 arch:'M363 56C389 46 346 34 357 20C370 4 401 37 432 21C493 -13 535 9 535 70C535 130 490 151 432 119C399 103 373 136 357 120C344 105 391 96 363 84Z',
 blade:'M377 57C419 47 365 24 330 19Q319 8 344 8L432 24Q480 2 526 7C541 25 530 42 537 63C540 123 508 143 454 118C417 108 368 140 350 120Q428 92 377 83Z',
 arrow:'M377 55Q417 46 339 7L445 25L542 4L503 70L542 136L445 115L339 133Q417 94 377 85Z',
 offset:'M376 55Q412 42 357 32C308 23 360 4 408 16C456 27 444 3 501 7C527 9 546 68 531 110Q521 143 455 116C424 106 376 146 346 127C324 111 419 99 376 84Z',
 square:'M335 70C335 13 363 10 410 17C451 24 489 -7 518 16C539 35 539 105 518 124C490 147 451 116 410 123C363 130 335 127 335 70Z',
 concert:'M341 70C341 18 378 8 412 25C444 42 446 4 482 4C551 4 551 136 482 136C446 136 444 98 412 115C378 132 341 122 341 70Z',
 cut:'M341 70Q343 16 376 14C389 76 437 6 476 5C553 2 553 136 476 135C442 135 440 97 405 114C380 126 339 125 341 70Z',
 classic:'M342 70C342 31 365 6 401 24C433 40 448 6 479 6C554 6 554 134 479 134C448 134 433 100 401 116C365 134 342 109 342 70Z'
};
const fretX=i=>112+357*(1-2**(-i/12));
let drawingId=0;
function instrument(p,open,preview=false){
 const m=profile(p),nylon=m[0]==='Nylon',solid=m[0]==='Electric',paired=p.model==='Twelve String';
 const [shape,light,mid,edge]=Object.hasOwn(finishes,p.model)?finishes[p.model]:finishes['Vintage Single Coil'];
 const outline=bodies[shape],heavy=shape==='blade'||shape==='arrow',arch=shape==='arch';
 const lineHead=['double','offset','twang'].includes(shape);
 const id='gpArt'+ ++drawingId,fill=k=>'url(#'+id+k+')',steel=fill('steel');
 const range=[Math.min(...open),Math.max(...open)+m[2]-p.capo];
 const sensor=p.sensor==='Model'?m[6]:({Humbucker:6,'Single Coil':2,P90:4,Piezo:0})[p.sensor];
 const split=p.split&&sensor>=5;
 const label=sensor>=5?split?'Split coil':'Humbucker':sensor===4?'P90':sensor===2?'Single coil':sensor?'Magnética':p.sensor==='Piezo'?'Piezo':'Caja acústica';
 const selected={'N+M':'NM','M+B':'MB',Neck:'N',Middle:'M',Bridge:'B'}[p.position]||'';
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const y=i=>59+22*i/(open.length-1);
 const pins=paired?12:open.length;
 const peg=i=>{
  const side=lineHead||i<pins/2?-1:1,j=side<0?i:pins-1-i;
  const x=92-j*(66/((lineHead?pins:Math.ceil(pins/2))-1)),h=lineHead?56+j*1.3:70+side*11;
  return {x,h,side};
 };
 const holes=each(pins,i=>{
  const {x,h,side}=peg(i);
  return `<g transform="translate(${x} ${h}) scale(1 ${side})"><path d="M0 4v9" stroke="#847767" stroke-width="3"/><rect x="-4" y="10" width="8" height="6" rx="2" fill="${steel}" stroke="#4a392c"/><circle r="4" fill="${steel}" stroke="#321d14"/><circle r="1.8" fill="#302820"/></g>`;
 });
 const bridge=solid?`<g stroke="#191618"><rect x="461" y="50" width="18" height="40" rx="2" fill="${steel}"/>${each(open.length,i=>`<rect x="${462+i%3}" y="${y(i)-1.4}" width="12" height="2.8" rx=".8" fill="#6d6963"/>`)}</g>`:
 `<path fill="#392117" d="M459 38q8-6 12 0l6 32-6 32q-4 6-12 0Z"/><path stroke="#fae9cf" stroke-width="2.7" d="M464 54l2 32"/>${each(open.length,i=>`<circle cx="470" cy="${y(i)}" r="1.4" fill="#f0d4a4"/>`)}`;
 const pickup=(x,i)=>{
  const active=selected.includes('NMB'[i]),wide=sensor>=5&&!split;
  return `<g transform="translate(${x} 70) rotate(${i===2&&lineHead?-12:0})" class="gp-coil${active?' on':''}">
   <rect x="${wide?-10:-6}" y="-19" width="${wide?20:12}" height="38" rx="4" fill="${wide||heavy?'#1a181c':steel}" stroke="#231716" stroke-width="1.3"/>
   ${wide?'<path d="M0 -18V18" stroke="#866952"/>':''}
   ${each(open.length,j=>each(wide?2:1,k=>`<circle cx="${wide?k*8-4:0}" cy="${y(j)-70}" r="1.4" fill="${wide||heavy?steel:'#44382f'}"/>`))}
   ${active?'<path d="M-3 -22H3" stroke="#60ffdb" stroke-width="3" stroke-linecap="round"/>':''}</g>`;
 };
 const stringsArt=each(open.length,i=>`<g${preview?'':` data-gp-wire="${i+1}"`} class="gp-wire">${each(paired?2:1,k=>{
  const {x,h}=peg(paired?i*2+k:i);
  return `<path d="M${x} ${h}L112 ${y(i)+k*1.7}H469" stroke-width="${k?.5:.58+i*.08}"/>`;
 })}<circle cx="112" cy="${y(i)}" r="3.4"/></g>`);
 const soundhole=`<g transform="translate(405 70)"><circle r="28" fill="#2a150f" stroke="#f9d49e" stroke-width="1.6"/><circle r="25" stroke="#e0b575" stroke-width="3.5" stroke-dasharray="${nylon?'2 1':'6 1'}"/><circle r="22" stroke="#dda568" fill="#100c0b"/></g>`;
 const guard=!solid?soundhole:arch?each(2,i=>`<path transform="translate(450 ${i?109:31}) scale(1 ${i?1:-1})" d="M-22-3q-4-8 6-5c7 3-1 7 16 8s10 11 20 6q-5 10-13 1C1 0-3 4-11 0t-11-3" fill="#220e09" stroke="#dd965f"/>`):
 !lineHead?'':`<path d="M372 25Q418 39 462 28L455 46V87L500 105Q461 94 401 112Q438 88 393 83V56Q416 33 372 25Z" fill="${shape==='twang'?'#191719':fill('pearl')}" stroke="#523526"/><path d="M406 34h2M453 35h2M444 98h2" stroke="#493727" stroke-width="2"/>`;
 const head=lineHead?'M112 56C90 41 69 53 35 48C1 43 9 88 37 82Q81 72 96 81L112 85Z':
 heavy?'M112 55L88 51L8 40L28 91L93 88L112 85Z':'M112 55Q100 54 98 50H20L14 59Q22 70 14 81L20 90H98Q100 86 112 85Z';
 const svg=`<svg class="gp-art" role="img" aria-label="${safe(p.model)} · ${pins} cuerdas" viewBox="0 0 552 144">
  <defs>
   <radialGradient id="${id}body" cx=".52" cy=".48" r=".54"><stop stop-color="${light}"/><stop offset=".66" stop-color="${mid}"/><stop offset="1" stop-color="${edge}"/></radialGradient>
   <linearGradient id="${id}steel" x2=".25" y2="1"><stop stop-color="#fff"/><stop offset=".32" stop-color="#aaa8a2"/><stop offset=".55" stop-color="#575657"/><stop offset=".74" stop-color="#fffae9"/><stop offset="1" stop-color="#84745c"/></linearGradient>
   <linearGradient id="${id}pearl" x2=".35" y2="1"><stop stop-color="#fffdf6"/><stop offset=".6" stop-color="#efdfbc"/><stop offset="1" stop-color="#b69c7b"/></linearGradient>
   <linearGradient id="${id}gloss" x2=".2" y2="1"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>
   <pattern id="${id}grain" width="92" height="13" patternUnits="userSpaceOnUse"><path d="M0 2Q33 4 92 2M0 7Q33 6 62 8T92 7M0 11H92" stroke="#3f1207" stroke-opacity=".13" stroke-width=".7" fill="none"/></pattern>
  </defs>
  <path d="${outline}" transform="translate(0 4)" fill="${edge}" stroke="#100b0a" stroke-width="2"/>
  <path d="${outline}" fill="${fill('body')}" stroke="${heavy?'#8c9cab':'#f8d5a4'}" stroke-width="1.5"/>
  ${!solid||arch||shape==='single'?`<path d="${outline}" fill="${fill('grain')}"/>`:''}
  <path d="${outline}" fill="${fill('gloss')}"/>
  ${guard}${bridge}
  ${solid?each(heavy?1:2,i=>`<g transform="translate(${477+i*18} ${99+i*7})"><circle r="6" fill="${steel}" stroke="#261c15"/><circle r="4" fill="#272126"/><path d="M0 -2L1 -5" stroke="#fff" stroke-width="1.3"/></g>`):''}
  <path d="${head}" fill="${lineHead?'#d49857':fill('body')}" stroke="#ecc88b"/>
  <path d="${head}" fill="${fill('gloss')}"/>
  ${nylon?'<path d="M21 59h74M21 81h74" stroke="#2e201d" stroke-width="8"/>':''}${holes}
  <path d="M110 55H${solid?397:360}V86H110Z" fill="#573321" stroke="#d3ac79"/>
  <rect x="112" y="55" width="${fretX(m[2])-110}" height="30" fill="${heavy?'#211e24':'#33231f'}" stroke="#d6ae7a"/>
  ${each(m[2]+1,i=>`<path d="M${fretX(i)} 55v30" stroke="${i?'#b39d8b':'#fff6d2'}" stroke-width="${i?1:4}"/>`)}
  ${[3,5,7,9,12,15,17,19,21,24].filter(i=>i<=m[2]).map(i=>{
   const x=(fretX(i)+fretX(i-1))/2;
   if(arch||shape==='single')return `<rect x="${x-2}" y="61" width="4" height="18" fill="#ddc7a3"/>`;
   return each(i%12?1:2,j=>`<circle cx="${x}" cy="${i%12?70:j?77:63}" r="2" fill="#f3dfbf"/>`);
  }).join('')}
  ${sensor?[395,420,446].map(pickup).join(''):''}${stringsArt}
  ${p.capo?`<path d="M${fretX(p.capo)-3} 51v38" stroke="#64f3d2" stroke-width="5"/>`:''}
 </svg>`;
 if(preview)return svg;
 return `<div class="gp-overview" style="--finish:${mid}">${svg}<div class="gp-facts"><small>Registro</small><b>${note(range[0])} – ${note(range[1])}</b><span>${label}</span><span>${sensor?safe(p.position):nylon?'Nylon':'Acero'}</span></div></div>`;
}
function fretboard(p,open,grip){
 const m=profile(p);
 return '<div class="gp-neck"><div class="gp-grid" style="--frets:'+(m[2]-p.capo+1)+'">'+
 open.map((n,i)=>'<b>'+note(n)+'</b>'+Array.from({length:m[2]-p.capo+1},(_,f)=>{
  const here=grip?.some(g=>g.string===i+1&&g.fret===f);
  return '<button type="button" data-gpn="'+(n+f)+'" data-string="'+(i+1)+'" class="'+(here?'grip ':'')+(f===0?'nut':(i===2&&[3,5,7,9,15,17,19,21].includes(f)||[1,3].includes(i)&&[12,24].includes(f))?'inlay':'')+'" title="'+note(n+f)+' · cuerda '+(i+1)+' · traste '+f+'" aria-label="'+note(n+f)+' cuerda '+(i+1)+' traste '+f+'"><i>'+f+'</i></button>';
 }).join('')).join('')+'<b></b>'+Array.from({length:m[2]-p.capo+1},(_,f)=>'<small>'+([0,3,5,7,9,12,15,17,19,21,24].includes(f)?f:'')+'</small>').join('')+'</div></div>';
}
function bindNeck(host,tr){
 const strumming=!!host.querySelector('.gp-live');
 host.querySelectorAll('[data-gpn]').forEach(b=>{
  const key='gp_'+tr.id+'_'+b.dataset.string+'_'+b.dataset.gpn;
  const start=()=>window.vdLiveNoteOn(key,+b.dataset.gpn,{track:tr,guitarString:+b.dataset.string});
  const end=()=>window.vdLiveNoteOff(key);
  if(!strumming)b.onpointerdown=e=>{if(e.button===0){b.setPointerCapture(e.pointerId);start()}};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=b.onblur=end;
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}};
  b.onkeyup=end;
 });
}
function refreshCapo(host,tr){
 const gp=host.querySelector('.gp'),neck=gp?.querySelector('.gp-neck');
 if(!neck)return;
 const p=tr.pluginParams,open=strings(p);
 gp.querySelector('.gp-overview')?.replaceWith(...parts(instrument(p,open)));
 const previous=neck.scrollLeft;
 neck.replaceWith(...parts(fretboard(p,open,memory(tr).tab===2?shape(p,readPattern(p)):null)));
 gp.querySelector('.gp-neck').scrollLeft=previous;
 surfaces.delete(gp);
 bindNeck(gp,tr);
 function parts(html){
  const template=document.createElement('template');template.innerHTML=html;
  return template.content.children;
 }
}
function ampDiagram(p){
 const count=({'1×10':1,'1×12':1,'2×12':2,'4×12':4})[p.cab]||0;
 const di=p.amp==='Direct Input',off=p.cab==='Off';
 const speakers=Array.from({length:count},(_,i)=>{
  const x=count===1?36:i%2?49:23,y=count<4?28:i<2?17:39;
  return `<g transform="translate(${x},${y}) scale(${count===4?.72:count===2?.88:p.cab==='1×10'?1:1.22})"><circle r="13" stroke="#b3986e" fill="#121318"/><circle r="10" fill="#33363b" stroke="#4b4843"/><circle r="4.5" fill="#101217" stroke="#716252"/></g>`;
 }).join('');
 const cable='<path d="M8 27h17m-6-6h13v12H19zm14 6h22m9 0h-5" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>';
 const cabinet=off?cable:p.cab==='IR'?'<path d="M6 29h8l3-19 4 36 4-29 4 20 4-16 4 12 4-8 4 6 4-4 4 2h13" stroke="currentColor" fill="none" stroke-width="2"/>':
 `<rect x="3" y="2" width="66" height="52" rx="4" fill="#27272b" stroke="#aa8b60"/><rect x="7" y="6" width="58" height="44" rx="2" fill="#111418"/>${speakers||'<path d="M11 11h50m-50 6h50m-50 6h50m-50 6h50m-50 6h50m-50 6h50" stroke="#927959" stroke-width="3"/>'}`;
 const amp=di?cable:`<path d="M23 10V6H49V10" stroke="#a99c8c" stroke-width="3" fill="none"/><rect x="2" y="11" width="68" height="39" rx="5" fill="#352924" stroke="#c39061"/><rect x="6" y="15" width="60" height="16" rx="3" fill="#131720"/><rect x="6" y="34" width="60" height="12" rx="2" fill="#dbae78"/><path d="M14 40h38" stroke="#251e1c" stroke-width="5" stroke-dasharray="4 4"/><circle cx="60" cy="40" r="3" fill="#8bffda"/>`;
 const part=(icon,name,mode)=>`<div><svg viewBox="0 0 72 56" aria-hidden="true">${icon}</svg><span><small>${mode}</small>${safe(name)}</span></div>`;
 return `<div class="gp-path">${part(amp,p.amp,di?'Entrada directa':'Amplificador')}<b aria-hidden="true">→</b>${part(cabinet,p.cab,off?'Sin gabinete':p.cab==='IR'?'Impulso WAV':'Gabinete')}</div>`;
}
const strokeNames={D:'↓ Púa',U:'↑ Púa',A:'↓ Acento',V:'↑ Acento',X:'✕ Apagado',P:'Palm mute',B:'Bajo',R:'Resonar',S:'Corte',F:'Flamenco',T:'Tapa','·':'Silencio',1:'Dedo 1',2:'Dedo 2',3:'Dedo 3'};
const navIcons=[
 'M12 8l4-4 2 2-4 4m-2-2c-2-3-5-1-5 1-6 1-4 9 1 8 2 0 3-1 3-3 3 0 5-3 3-4M9 12l-1 1',
 'M2 10h3l2-6 4 12 3-9 2 3h2',
 'M5 3v14m-3-4 3 4 3-4m7 4V3m-3 4 3-4 3 4',
 'M3 3h14v14H3zM3 7h14m-11-2h1m3 0h1m-4 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 'M3 8v4m3-7v10m4-13v16m4-12v8m3-6v4',
 'M2 5h16M2 10h16M2 15h16M7 3v14m6-14v14'
];
const pickMark='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 6C3 1 21 1 22 6Q22 13 14 21Q12 23 10 21Q2 13 2 6Z"/><path d="M6.5 7L12 16 17.5 7M10 7l2 3 2-3" fill="none" stroke="#17202d" stroke-width="1.8"/></svg>';
const families={Electric:'Eléctrica',Acoustic:'Acústica',Nylon:'Nylon'};
function bindGallery(host,p){
 const toggle=host.querySelector('[data-gp="gallery"]'),gallery=host.querySelector('.gp-gallery');
 if(!toggle||!gallery)return;
 const select=host.querySelector('[data-visel=model]');
 function close(){
  gallery.hidden=true;
  gallery.replaceChildren();
  toggle.setAttribute('aria-expanded','false');
  toggle.focus({preventScroll:true});
 }
 function populate(family){
  const list=gallery.querySelector('.gp-models');
  for(const btn of gallery.querySelectorAll('[data-family]'))btn.setAttribute('aria-pressed',String(btn.dataset.family===family));
  list.innerHTML=Object.entries(models).filter(([,m])=>m[0]===family).map(([model,m])=>{
   const patch={...defaults,model};
   return `<button type="button" data-gp-model="${safe(model)}" aria-pressed="${model===p.model}" style="--finish:${finishes[model][2]}">
    ${instrument(patch,strings(patch),true)}
    <span>${safe(model)}<small>${model==='Twelve String'?'6 × 2':m[1]} cuerdas</small></span></button>`;
  }).join('');
  list.scrollTop=0;
 }
 toggle.onclick=()=>{
  if(!gallery.hidden)return close();
  gallery.innerHTML='<div class="gp-row">'+Object.entries(families).map(([k,name])=>'<button type="button" data-family="'+k+'">'+name+'</button>').join('')+
   '<button type="button" data-exit>Cerrar ×</button></div><div class="gp-models"></div>';
  populate(profile(p)[0]);
  gallery.hidden=false;
  toggle.setAttribute('aria-expanded','true');
  gallery.querySelector('[data-family][aria-pressed=true]').focus({preventScroll:true});
 };
 gallery.onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.family)return populate(b.dataset.family);
  const model=b.dataset.gpModel;
  close();
  if(model&&model!==select.value){
   select.value=model;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
 };
 gallery.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}
 };
}
function panel(tr,p,{vk,vsw,keys:bed,clip,floating}){
 const m=profile(p),open=strings(p),u=memory(tr),r=readPattern(p),grip=u.tab===2?shape(p,r):null;
 const knob=k=>{const [name,min,max,,unit]=controls[k];return vk(name,k,min,max,1,unit||'',0,min<0)};
 const row=(...a)=>'<div class="gp-row">'+a.join('')+'</div>';
 const knobs=x=>'<div class="vd-vi-knobs gp-knobs">'+x.split(' ').map(knob).join('')+'</div>';
 const menu=(k,title)=>select(k,title,names(Object.keys(choices[k])),p[k]);
 const pages=['Guitarra','Técnica','Rasgueo','Amp + Cab','Muestras','Tab'];
 u.step=Math.min(u.step,r.steps.length-1);
 const detail=r.detail?.[u.step]||{},tag=r.steps[u.step];
 const chordsMenu=Object.fromEntries(Object.keys(chords).map(x=>[x,x||'Mayor']));
 const seq=progression(r);
 const manual=row(select('mode','Tocar',{brush:'Rasguear',edit:'Editar acorde',solo:'Solo · Slide / Bend'},u.mode||'brush','data-gpmode')+
  btn('strokeD','↓ Abajo','data-sweep="down"')+btn('strokeU','↑ Arriba','data-sweep="up"')+
  btn('palm','Palm mute · M','data-palm aria-pressed="'+!!u.mute+'"')+
  btn('auto','Restablecer acorde')+'<output>'+safe(chordLabel(r))+'</output>');
 const body=[
 ()=>row(menu('sensor','Pastilla'),menu('position','Posición'),menu('tuning','Afinación'),vsw('split','Split'),vsw('invert','Invertir'))+
 (p.tuning==='Custom'?row(...open.map((n,i)=>field('S'+(i+1),'<input data-open="'+i+'" type="number" min="24" max="84" value="'+(n-p.capo)+'">'))):'')+
 knobs('tone pick attack sustain release body gain capo tension resonance height cable noise hum width')+
 '<p>Split divide la pastilla humbucker. Posición afecta a las pastillas magnéticas. Capo mueve la cejilla y conserva la altura MIDI.</p>',
 ()=>row(select('picking','Técnica',{auto:'Auto',...arts},p.picking),menu('division','Repiques'),menu('quality','Calidad'))+
 row(vsw('advanced','Interpretación avanzada'),vsw('acousticDetail','Detalle acústico'),vsw('stringMotion','Cuerda viva'),
  p.advanced&&p.stringMotion?vsw('anticipate','Anticipar ligados'):'<span>Anticipar requiere interpretación avanzada y cuerda viva.</span>')+
 knobs('vibrato speed bend slide mute tremolo accent ampTrem rate strumMs')+
 (p.advanced?knobs('hardness angle damping variation bendTime vibDelay feedback')+
 '<p>Dureza y ángulo cambian la púa física. Freno controla el palm mute. Cuerda viva usa el arco de los bends, el traste anterior y el apagado progresivo. Armónico añade retorno con amplificador en eléctricas sostenidas. Anticipar ligados busca un traste en la misma cuerda antes de un slide, hammer-on o pull-off, respetando la digitación manual.</p>':'')+
 '<p>Usa Art en el Piano Roll para cada nota. Repiques controla la intensidad de los ataques repetidos. Amp trem modula el volumen. Bend MIDI ±2 st · CC1 vibrato · CC11 expresión · CC74 tono.</p>',
 ()=>'<div class="gp-live" tabindex="0">'+manual+'<p>'+(
 u.mode==='edit'?'Toca un traste para incluirlo. Repite para apagar esa cuerda.':
 u.mode==='solo'?'Arrastra en horizontal para deslizar y en vertical para doblar la nota hasta ±2 semitonos.':
 'Barre las cuerdas en ambos sentidos. Con el mástil enfocado usa ↑ ↓ y M. Mayús invierte el primer ataque.')+'</p></div>'+
 row(select('root','Raíz',{...keys},r.root,'data-gpr'),select('quality','Acorde',chordsMenu,r.quality,'data-gpr'),
 num('inversion','Inversión',r.inversion,0,chords[r.quality].length-1),num('position','Posición',r.position,0,12),
 select('style','Patrón',names(Object.keys(patterns)),r.style,'data-gpr'),select('grid','Grid',names(Object.keys(rates)),r.grid,'data-gpr'))+
 row(btn('append','+ Compás'),btn('undoChord','− Último'),btn('clearSeq','Vaciar secuencia'),'<span class="gp-sequence">'+(seq.length?'Un acorde por compás · '+seq.map(x=>safe(chordLabel(x))).join(' → '):'Acorde actual · '+safe(chordLabel(r)))+'</span>')+
 '<div class="gp-steps">'+[...r.steps].map((c,i)=>'<button type="button" data-step="'+i+'" data-stroke="'+safe(c)+'" aria-label="Paso '+(i+1)+' · '+safe(strokeNames[c]||c)+'" title="'+safe(strokeNames[c]||c)+'" aria-pressed="'+(u.step===i)+'"><small>'+(i+1)+'</small>'+({D:'↓',U:'↑',A:'↓!',V:'↑!',X:'×'}[c]||safe(c))+'</button>').join('')+'</div>'+
 row(select('symbol','Paso '+(u.step+1),strokeNames,tag,'data-gpr'),
 num('velocity','Velocity',detail.velocity||0,0,127),num('gap','Púa ms',detail.gap??p.strumMs,0,50),
 field('Cuerdas','<input data-gpr="mask" maxlength="8" placeholder="Todas" value="'+safe(detail.mask||'')+'">'),
 btn('double','×2 pasos'),btn('half','½ pasos'))+
 row(num('bars','Compases',r.bars,1,8),num('swing','Swing',r.swing,0,100),num('human','Variación',r.human,0,100),btn('play','▶ Escuchar'),btn('stop','■'),btn('insert','+ Insertar MIDI','class="pri"'))+
 '<p>'+safe(chordLabel(r))+' · '+grip.map(x=>note(x.p)).join('  ')+(!r.frets&&new Set(grip.map(x=>x.p%12)).size<chords[r.quality].length?' · Voicing incompleto, prueba otra posición.':'')+' · Velocity 0 usa el acento del patrón. El ciclo se repite dentro del compás.</p>',
 ()=>ampDiagram(p)+row(menu('amp','Amplificador'),menu('cab','Gabinete'),btn('ir','+ IR A'),btn('ir2','+ IR B'),'<input type="file" accept=".wav" hidden data-gp-ir>')+
 knobs('drive bass mid treble presence sag bias depth mic distance master')+
 (p.cab==='IR'?row(...[1,2].map(i=>btn('unir'+i,'× '+safe(p.zones?.find(z=>z.ir===i)?.name||'IR '+i))),field('Mezcla A / B','<input type="range" min="0" max="100" data-gp-blend value="'+safe(p.irBlend??50)+'">')):'')+
 row(...Object.entries({amp:'V-Amp · Wah / Fuzz / Phaser',gate:'Gate',comp:'Comp',sat:'Saturator',eq8:'EQ',trackfx:'Delay / Reverb'}).map(([id,label])=>btn('fx-'+id,'+ '+label)))+
 '<p>Los pedales se añaden a la cadena de la pista. Puedes cambiar su orden desde Dispositivos.</p>'+
 '<p>Direct Input omite el amplificador. El gabinete y Master son independientes. Los cambios de Amp + Cab se aplican al iniciar la reproducción. '+
 (p.cab==='IR'?safe(p.zones?.find(z=>z.ir)?.name||'Carga un impulso WAV de hasta 2 s.'):'')+'</p>',
 ()=>libraryPanel(tr,p)+row(menu('engine','Motor'),btn('load','+ WAV / FLAC'),'<input type="file" accept=".wav,.flac" hidden multiple data-gp-files>',btn('clear','Desvincular'),'<b>'+(p.zones||[]).filter(x=>!x.ir).length+' tomas</b>')+
 knobs('mix layerFade gain tone')+'<p>Ejemplo E2_s6_palmMute_v2_rr1.wav · E2 indica la altura, s6 la cuerda, v2 la capa y rr1 la toma. Usa _rel para el sonido al soltar. C4 = MIDI 60. Las tomas sin cuerda o técnica sirven de respaldo. Sin muestra cercana se usa el modelo físico. Muestras ajusta la mezcla en Hybrid.</p>'+
 '<div class="gp-zone">'+(p.zones||[]).filter(z=>!z.ir).map(z=>'<span>'+safe(z.name)+' · '+z.velLo+'–'+z.velHi+'</span>').join('')+'</div>',
 ()=>tabview(p,clip)];
 return '<section class="gp" data-view="'+u.tab+'"><div class="gp-head"><strong>'+pickMark+'V-GUITAR <em>PRO</em></strong><span>' + families[m[0]].toUpperCase()+' · '+(p.model==='Twelve String'?'6 × 2':m[1])+' CUERDAS · '+m[2]+' TRASTES</span><output data-gp-read>Listo</output>'+(floating?'':'<button type="button" data-viopenfloat="inst_'+safe(tr.id)+'">Ampliar ↗</button>')+'</div>'+
 row(menu('model','Instrumento'),btn('gallery','<svg aria-hidden="true" viewBox="0 0 16 16"><path d="M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9z"/></svg>Galería','aria-expanded="false"'),btn('demo','▶ Frase'),btn('ref','Fijar A'),btn('ab','A/B'),btn('save','Guardar'),select('saved','Mis sonidos',{'-1':'Elegir…',...Object.fromEntries(saved().map((a,i)=>[i,a.name]))},-1,'data-gpu'))+
 '<div class="gp-gallery" hidden></div>'+
 '<nav aria-label="Vistas de guitarra">'+pages.map((x,i)=>'<button type="button" data-gpt="'+i+'" aria-pressed="'+(u.tab===i)+'"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="'+navIcons[i]+'"/></svg>'+x+'</button>').join('')+'</nav>'+
 (u.tab===0?instrument(p,open):'')+(u.tab<=2?fretboard(p,open,grip):'')+body[u.tab]()+'</section>'+bed;
}
// Resolve each pitch separately. A chord can arrive in a single playback tick.
const surfaces=new WeakMap();
function visual(host,tr,active,last,info){
 const gp=host.querySelector('.gp');
 if(!gp)return;
 let ui=surfaces.get(gp);
 if(!ui){
  const rows=new Map();
  for(const cell of gp.querySelectorAll('[data-gpn]')){
   const i=+cell.dataset.string;
   if(!rows.has(i))rows.set(i,{cells:new Map(),wire:gp.querySelector('[data-gp-wire="'+i+'"]')});
   rows.get(i).cells.set(+cell.dataset.gpn,cell);
  }
  ui={rows,out:gp.querySelector('[data-gp-read]'),held:new Map(),lit:new Set()};
  surfaces.set(gp,ui);
 }
 if(!active.size&&!ui.held.size)return;
 const {rows,held,lit,out}=ui;
 for(const n of held.keys())if(!active.has(n))held.delete(n);
 const next=new Set(),ring=new Set();
 let label='Listo';
 for(const n of active){
  const meta=info?.snap?.pitches.get(n)?.meta||(last===n?info?.meta:null);
  const x=meta?.string!=null?meta:held.get(n)||locate(tr.pluginParams,{p:n},3,ring);
  held.set(n,x);
  const cell=rows.get(x.string)?.cells.get(n);
  if(cell){
   next.add(cell);ring.add(x.string);
   if(!lit.has(cell)){
    cell.classList.add('hit');
    const dot=rows.get(x.string).wire?.querySelector('circle');
    if(dot)dot.setAttribute('cx',fretX(x.fret+(tr.pluginParams.capo||0)));
   }
  }
  if(last===n||!active.has(last))label=note(n)+(x.string?' · S'+x.string+' / '+x.fret:' · Libre')+(x.conflict?' !':'')+(x.sampled?' · Toma':'');
 }
 for(const cell of lit)if(!next.has(cell))cell.classList.remove('hit');
 ui.lit=next;
 for(const [i,row] of rows){
  const on=ring.has(i);
  if(!!row.on===on)continue;
  row.on=on;row.wire?.classList.toggle('hit',on);
  for(const cell of row.cells.values())cell.classList.toggle('ringing',on);
 }
 if(out&&out.textContent!==label)out.textContent=label;
}
function bind(host,tr,api){
 const p=tr.pluginParams,u=memory(tr),r=readPattern(p);
 const one=s=>host.querySelector(s),all=(s,fn)=>host.querySelectorAll(s).forEach(fn);
 const action=(id,fn)=>{const b=one('[data-gp="'+id+'"]');if(b)b.onclick=fn};
 const change=fn=>{api.history();fn();api.refresh();api.save()};
 bindGallery(host,p);
 all('[data-gpt]',b=>b.onclick=()=>{u.tab=+b.dataset.gpt;api.refresh()});
 all('[data-open]',el=>el.onchange=()=>change(()=>{p.open=strings(p).map(n=>n-p.capo);p.open[+el.dataset.open]=clamp(Math.round(+el.value),24,84)}));
 bindNeck(host,tr);
 const render=()=>pattern(p,r,api.bpm,api.spb);
 action('demo',()=>api.listen(phrase()));action('stop',api.stop);
 action('play',()=>api.listen(render()));action('insert',()=>api.insert(render(),r.bars,progression(r).map(chordLabel).join(' – ')||chordLabel(r)+' · '+r.style));
 all('[data-step]',b=>b.onclick=()=>{u.step=+b.dataset.step;api.refresh()});
 const set=fn=>change(()=>{const next=structuredClone(r);fn(next);u.step=Math.min(u.step,next.steps.length-1);p.pattern=next});
 action('double',()=>{if(r.steps.length<=16)set(x=>{x.steps+=x.steps;for(const [k,v] of Object.entries(x.detail||{}))x.detail[+k+r.steps.length]=v})});
 action('half',()=>{if(r.steps.length>1)set(x=>{x.steps=x.steps.slice(0,Math.ceil(x.steps.length/2));for(const k of Object.keys(x.detail||{}))if(+k>=x.steps.length)delete x.detail[k]})});
 const mode=one('[data-gpmode]');
 if(mode){
  VigilioPerformance.guitar(host,tr,shape(p,r),u,{
   ...api.performance,
   edit:(i,f)=>set(x=>{
    const grip=shape(p,r);
    x.frets=strings(p).map((_,j)=>grip.find(a=>a.string===j+1)?.fret??-1);
    x.frets[i]=x.frets[i]===f?-1:f;
   })
  });
  mode.onchange=()=>{u.mode=mode.value;api.refresh()};
 }
 action('auto',()=>set(x=>delete x.frets));
 action('append',()=>set(x=>{
  const seq=progression(x);
  if(seq.length>=8)return;
  seq.push({root:x.root,quality:x.quality,inversion:x.inversion,position:x.position,frets:x.frets});
  x.sequence=seq;x.bars=seq.length;
 }));
 action('undoChord',()=>set(x=>{x.sequence=progression(x).slice(0,-1);x.bars=Math.max(1,x.sequence.length)}));
 action('clearSeq',()=>set(x=>{delete x.sequence;x.bars=1}));
 all('[data-gpr]',el=>el.onchange=()=>set(x=>{
  const k=el.dataset.gpr,val=el.type==='number'?clamp(Math.round(+el.value),+el.min,+el.max):el.value;
  if(k==='style'){x.steps=patterns[val];x.detail={};x.grid=val==='Blues'?'1/8T':'1/8';u.step=0}
  if(['root','quality','inversion','position'].includes(k))delete x.frets;
  if(k==='quality')x.inversion=0;
  if(k==='symbol')x.steps=x.steps.slice(0,u.step)+val+x.steps.slice(u.step+1);
  else if(['velocity','gap','mask'].includes(k)){x.detail??={};x.detail[u.step]={...x.detail[u.step],[k]:k==='mask'?val.replace(/[^1-8]/g,''):val}}
  else x[k]=k==='root'?+val:val;
 }));
 for(const id of ['amp','gate','comp','sat','eq8','trackfx'])action('fx-'+id,()=>api.pedal(id));
 for(const i of [1,2]){
  action('unir'+i,()=>change(()=>{p.zones=p.zones.filter(z=>z.ir!==i);if(!p.zones.some(z=>z.ir))p.cab='Off'}));
  action(i===1?'ir':'ir2',()=>{u.ir=i;const field=one('[data-gp-ir]');field.value='';field.click()});
 }
 all('[data-gp-blend]',el=>el.onchange=()=>change(()=>p.irBlend=+el.value));
 action('cancel',()=>jobs.get(tr)?.abort());
 all('[data-gp-bank]',b=>b.onclick=()=>{
  const bank=b.dataset.gpBank,el=one('[data-gp-zip]');
  if(location.protocol==='file:'){
   api.toast('Selecciona assets/guitar/'+bank+'-v1.zip');
   el.onchange=()=>{if(el.files.length)install(tr,api,bank,el.files[0])};el.click();
  }else install(tr,api,bank);
 });
 action('load',()=>one('[data-gp-files]').click());
 all('[data-gp-ir]',el=>el.onchange=()=>{if(el.files.length)api.ir(el.files[0],u.ir||1)});
 all('[data-gp-files]',el=>el.onchange=()=>{if(el.files.length)api.load([...el.files])});
 action('clear',()=>change(()=>{p.zones=(p.zones||[]).filter(z=>z.ir);p.engine='Physical'}));
 const snapshot=()=>structuredClone(Object.fromEntries(Object.entries(p).filter(([k])=>k!=='zones')));
 action('ref',()=>{u.ref=snapshot();api.toast('Referencia A guardada')});
 action('ab',()=>{if(!u.ref)return api.toast('Primero pulsa Fijar A');change(()=>{const prev=snapshot();Object.assign(p,{open:undefined,pattern:undefined,acousticDetail:false,stringMotion:false},u.ref);u.ref=prev})});
 action('save',()=>{
  const name=prompt('Nombre del sonido',p.model);if(!name?.trim())return;
  try{localStorage.setItem(savedKey,JSON.stringify([{name:name.trim(),patch:snapshot()},...saved().filter(x=>x.name!==name.trim())].slice(0,64)));api.refresh();api.toast('Ajustes guardados. Para incluir el audio guarda el paquete.')}catch{api.toast('Sin espacio para guardar el sonido')}
 });
 all('[data-gpu]',el=>el.onchange=()=>{const a=saved()[+el.value];if(a)change(()=>Object.assign(p,{pattern:undefined,open:undefined,acousticDetail:false,stringMotion:false},a.patch))});
 all('[data-tabnote]',b=>b.onclick=()=>{
  const i=+b.dataset.tabnote,c=api.clip(),n=c?.notes[i];if(!n)return;
  const x=plan(p,c.notes).get(n);api.select(i);
  one('[data-gp-fret]').value=x.fret;one('[data-tab-edit]').value=x.string;
  all('[data-tabnote]',a=>a.setAttribute('aria-pressed',String(a===b)));
 });
 action('edit',()=>{const str=+one('[data-tab-edit]').value,f=clamp(Math.round(+one('[data-gp-fret]').value),0,profile(p)[2]-p.capo);api.edit(n=>{n.string=str;n.p=strings(p)[str-1]+f})});
 action('auto',()=>api.edit(n=>delete n.string));
}
return {models,choices,arts,controls,spec,defaults,profile,strings,positions,plan,locate,shape,rhythm,patterns,pattern,catalogue,phrase,play,board,parse,mapZones,panel,bind,visual,refreshCapo};
})();
 Object.defineProperty(window,'VigilioGuitar',{configurable:true,writable:true,value:api});
 return api;
}});
