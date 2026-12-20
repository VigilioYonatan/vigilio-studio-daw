/* Vigilio Guitar Pro v190 */
window.VigilioGuitar=(()=>{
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
const controls={
 tone:['Tono',0,100,70],sustain:['Sustain',10,180,100,'%'],release:['Release',20,1100,170,'ms'],gain:['Nivel',0,120,75,'%'],
 pick:['Púa',0,100,45],attack:['Ataque',0,100,44],body:['Cuerpo',0,100,52],noise:['Roce',0,100,22],
 resonance:['Simpatía',0,100,21],width:['Estéreo',0,100,36],tension:['Tensión',0,35,6,'ct'],capo:['Capo',0,12,0],
 bend:['Bend',-12,12,2,'st'],slide:['Slide',15,1200,170,'ms'],vibrato:['Vibrato',0,100,12],speed:['Velocidad',1,12,5,'Hz'],
 tremolo:['Repiques',0,100,0],accent:['Acento',0,100,38],strumMs:['Rasgueo',0,50,11,'ms'],mute:['Apagado',0,100,58],
 ampTrem:['Amp trem',0,100,0],rate:['Frecuencia',1,14,5,'Hz'],drive:['Drive',0,100,20],sag:['Sag',0,100,20],bias:['Bias',-50,50,0],
 bass:['Graves',-12,12,0,'dB'],mid:['Medios',-12,12,0,'dB'],treble:['Agudos',-12,12,0,'dB'],presence:['Presencia',-12,12,0,'dB'],depth:['Resonancia',0,100,35],
 mic:['Mic · eje',0,100,44],distance:['Distancia',0,100,20],mix:['Muestras',0,100,66,'%'],height:['Altura',0,100,46],cable:['Cable',0,100,35],hum:['Hum',0,100,0],master:['Master',0,120,90,'%']
};
const defaults={...Object.fromEntries(Object.entries(choices).map(([k,x])=>[k,Object.keys(x)[0]])),position:'N+M',quality:'Balanced',division:'1/16',split:false,invert:false,
 ...Object.fromEntries(Object.entries(controls).map(([k,x])=>[k,x[3]]))};
const spec={...Object.fromEntries(Object.entries(choices).map(([k,x])=>[k,Object.keys(x)])),split:true,invert:true,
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
function plan(p,ns){
 const out=new Map(),groups=new Map(),held=new Map();let hand=3,last;
 for(const n of ns){
  if(n.muted)continue;
  const at=Math.round(n.s*10000);
  if(!groups.has(at))groups.set(at,[]);
  groups.get(at).push(n);
 }
 for(const notes of [...groups.values()].sort((a,b)=>a[0].s-b[0].s)){
  const used=new Set(),s=notes[0].s;
  for(const [k,v] of held)if(v.end>s+.0001&&!connected.has(notes[0].art))used.add(k);
  const queue=notes.slice().sort((a,b)=>!!b.string-!!a.string||positions(p,a.p).length-positions(p,b.p).length||a.p-b.p);
  for(const n of queue){
   const x=locate(p,n,hand,used,last),old=held.get(x.string);
   x.from=n.from??(old&&old.end>=s-.25?old.pitch:undefined);
   if(x.string){held.set(x.string,{pitch:n.p,end:n.s+n.d});used.add(x.string)}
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
function shape(p,r){
 const open=strings(p),pcs=chords[r.quality].map(i=>(i+r.root)%12),bass=pcs[r.inversion%pcs.length];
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
 const grip=shape(p,r),step=4/rates[r.grid],out=[];
 for(let bar=0;bar<r.bars;bar++){
  for(let i=0;i*step<spb-.001;i++){
   const k=i%r.steps.length,c=r.steps[k],over=r.detail?.[k]||{};
   if(c==='·')continue;
   const up=c==='U'||c==='V',dead=c==='X'||c==='S'||c==='T',finger='123'.includes(c);
   const hit=up?[...grip].reverse():grip;
   const row=dead||c==='B'?hit.slice(0,1):finger?hit.slice(-Number(c))[0]?[hit.slice(-Number(c))[0]]:[]:hit;
   const art=({X:'dead',P:'palmMute',S:'stop',T:'bodyTap',F:'flamenco',R:'ring',B:'finger'})[c]||(finger?'finger':up?'up':'down');
   const offset=(i%2?r.swing/300:0)*step+Math.sin(i*12+bar)*r.human*.00065;
   const v=Number(over.velocity)||('AV'.includes(c)?113:c==='X'?80:91);
   row.filter(x=>!over.mask||String(over.mask).includes(String(x.string))).forEach((x,j)=>{
    const lag=clamp(Number(over.gap??p.strumMs)||0,0,50)*bpm/15000;
    const at=clamp(i*step+offset+Math.min(step*.73,j*lag),0,spb-.02);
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
  const params={...defaults,model,amp,cab:j&&electric?heavy?'4×12':'2×12':'Off',tone:74-j*12,body:38+j*14,vibrato:10+j*9,position:['N+M','Bridge','Neck'][j],drive:heavy?32:12+j*6};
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
function board(ctx,input,p,media,buffer){
 const a=amps[p.amp]||amps['Direct Input'],active=p.amp!=='Direct Input';
 let cur=input;
 const connect=x=>{cur.connect(x);cur=x;return x};
 function filter(type,hz,db,q=.75){
  if(!db&&(type==='peaking'||type.endsWith('shelf')))return;
  const b=connect(ctx.createBiquadFilter());b.type=type;b.frequency.value=hz;b.gain.value=db;b.Q.value=q;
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
  filter('lowshelf',155,a[0]+p.bass);filter('peaking',760,a[1]+p.mid);
  filter('highshelf',2450,a[2]+p.treble);filter('peaking',4100,p.presence);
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
  filter('highpass',cab[0]*.74,0);filter('peaking',cab[0],cab[2]+p.depth*.05,1.7);
  filter('lowpass',cab[1]*(1.2-p.mic*.006),0);
  filter('peaking',3100,2-p.mic*.06,1.2);
 }
 if(cab||asset){
  if(asset){filter('highshelf',3500,2-p.mic*.08);filter('peaking',110,p.depth*.05,1.7)}
  filter('lowshelf',250,2-p.distance*.05);
  if(p.distance){
   const d=ctx.createDelay(.06),wet=ctx.createGain(),sum=ctx.createGain();
   d.delayTime.value=.004+p.distance*.00019;wet.gain.value=p.distance*.0019;
   cur.connect(d).connect(wet).connect(sum);cur.connect(sum);cur=sum;
  }
 }
 connect(ctx.createGain()).gain.value=p.master/100;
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
 const art=o.art||p.picking,age=o.elapsed||0,v=clamp((Number.isFinite(vel)?vel:100)/127,.008,1),bpm=clamp(o.bpm||120,20,400);
 const palm=art==='palmMute',dead=['dead','bodyTap','scrape','stop'].includes(art);
 const trem=!dead&&(art==='roll'||p.tremolo>0),step=60/bpm/rates[p.division];
 const strokes=art==='flamenco'?3:0,rep=strokes?.036:trem?step:0;
 const delay=o.fixed||dead?0:(o.chordIdx||0)*p.strumMs/1000;
 start+=Math.max(0,delay-age);
 const elapsed=Math.max(0,age-delay);
 const length=o.held?60:Math.max(.01,duration+age-delay);
 const gate=dead?Math.min(length,art==='scrape'?.31:.105):palm?Math.min(.32-p.mute*.0026,length):length;
 const tail=dead?.035:palm?.046:art==='ring'?2:p.release/1000;
 const gateEnd=start+gate-elapsed,stop=gateEnd+tail+.02;
 const meta={pid,midi:n,art,gateEnd,stop,string:at.string||0,fret:fr,conflict:!!at.conflict,strokes:strokes|| (trem?Math.ceil(gate/step):1)};
 if(stop<=start+.003)return {...meta,expired:true};
 for(let j=voices.length-1;j>=0;j--)if(voices[j].end<=start)voices.splice(j,1);
 for(const old of voices)if(art==='stop'||(!dead&&!at.conflict&&old.str===str&&old.end>start))old.cut(start);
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
 if(o.offline&&ctx.length)VigilioPiano.queueVoice(ctx,start,stop,pan,dest);
 const volume=gain(p.gain*.00155,pan),env=gain(1,volume),expression=gain(1,env);
 const force=v**1.24*(art==='ghost'?.27:1)*(art==='up'?.92:1);
 const amp=gain(force,expression),toneHz=t=>650+Math.pow(t/100,1.48)*(nylon?7800:14700)*(.32+.8*v)*(1-p.cable*.004);
 const tone=filter('lowpass',toneHz(p.tone),.2,amp);
 const bus=gain(p.invert?-1:1,tone);
 const voice={str:dead?0:at.string,pitch:n,held:o.held,end:stop,cut(t){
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
 const from=Number.isFinite(at.from)?at.from:Math.max(0,n+(art==='pull'?2:-2));
 const glide=Math.min(gate*.85,p.slide*.001),delta=clamp(o.bend??p.bend,-12,12)*100;
 const pitchPath=art==='slide'?[[0,(from-n)*100],[glide,0]]:art==='legato'?[[0,(from-n)*100],[Math.min(.027,glide),0]]:art==='bend'?[[0,0],[Math.min(.08,gate*.12),0],[Math.min(gate*.72,.38),delta]]:
  art==='prebend'?[[0,delta],[Math.min(gate*.72,.38),0]]:art==='return'?[[0,0],[Math.min(gate*.35,.26),delta],[Math.min(gate*.52,.44),delta],[Math.min(gate*.9,.67),0]]:
  !dead&&!connected.has(art)?[[0,p.tension*v],[.039,0]]:[[0,0]];
 for(let i=0;i<pitchPath.length;i++){
  const [t,y]=pitchPath[i],next=pitchPath[i+1];
  if(t<=elapsed)pitch.offset.setValueAtTime(next&&next[0]>elapsed?y+(next[1]-y)*(elapsed-t)/(next[0]-t):y,start);
  else pitch.offset.linearRampToValueAtTime(y,start+t-elapsed);
 }
 const vibrato=ctx.createOscillator(),vib=gain(0,detune),depth=art==='vib'?42:(o.vibrato??p.vibrato)*.32;
 vibrato.frequency.value=p.speed;vib.gain.setTargetAtTime(depth,start+Math.max(0,.135-elapsed),.07);
 automation(vib.gain,'wheel',x=>x*.47);vibrato.connect(vib);add(vibrato);
 if(p.ampTrem){
  const lfo=ctx.createOscillator();lfo.frequency.value=p.rate;
  amp.gain.value=force*(1-p.ampTrem*.005);lfo.connect(gain(force*p.ampTrem*.005,amp.gain));add(lfo);
 }
 const mic=p.sensor==='Model'?(m[6]||0):({Humbucker:6,'Single Coil':2,P90:4,Piezo:0})[p.sensor];
 const width=p.split&&mic>=5?2:mic;
 const sensor=width?({Neck:25,'N+M':15,Middle:15,'M+B':6,Bridge:6})[p.position]:0;
 const pair=!!sensor&&p.position.includes('+');
 const counter=cache.guitarTurns??=new Map(),count=counter.get(n)||0;counter.set(n,count+1);
 const up=art==='up'||(['auto','alternate'].includes(art)&&count%2===1);
 const pos=clamp(Math.round(m[8]*100+(p.pick-45)*.22+fr*.36+str*.32+(up?-1:1)+(count%3-1)*.77),5,43);
 const freq=440*2**((n-69)/12)*(art==='harmonic'?2:art==='pinch'?4:1);
 const finger=art==='finger'||connected.has(art)||art==='tap';
 const attack=Math.max(.0009,(m[7]+(art==='hammer'?.7:art==='tap'?1:art==='legato'?7:finger?4:0)+p.attack*.017)*.001);
 const decay=clamp(m[4]*p.sustain*.01*2**((55-n)/66)*(1+str*.024),.26,26);
 const level=({hammer:.84,pull:.72,legato:.71,slide:.88,tap:.78})[art]||1;
 const z=!dead&&sample(p,n,vel,art,str,false,count,media);
 const mix=z?p.engine==='Sample'?1:p.mix*.01:0;
 meta.sampled=!!mix;
 const sounding=gain(level*(.83+p.height*.004),bus);
 if(!dead&&p.body>0)for(const [ratio,q,a] of [[1,4,.66],[1.94,6,.35],[3.37,3,.24]]){
  const body=filter('bandpass',m[5]*ratio,q,gain(a*p.body*.01,bus));sounding.connect(body);
 }
 const strokeGain=i=>(i%2?1-p.accent*.006:1)*(i&&trem&&art!=='roll'?p.tremolo*.01:1);
 // Share one short lookahead across all bands and samples of a held tremolo.
 // Clip playback and offline exports use their full, known note duration.
 const rolling=o.held&&rep&&!o.offline&&!ctx.length;
 const attacks=[];
 function strike(g,amount,tau){
  attacks.push((i,age,t)=>{
   const a=amount*strokeGain(i);
   const peak=Math.min(gateEnd,t+(age?.002:attack));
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
  const osc=(f,w,amount,tau,stretch=0)=>{
   if(f>ctx.sampleRate*.44)return;
   const node=ctx.createOscillator(),g=gain(0,sounding);
   node.frequency.value=f;node.detune.value=stretch;detune.connect(node.detune);
   if(w)node.setPeriodicWave(w);
   strike(g,amount*(1-mix),tau);node.connect(g);add(node);
  };
  const dt=palm?.033:decay/(art==='ring'?4.5:5.6);
  osc(freq,null,.69,dt);
  for(const [lo,hi,a,d] of [[2,4,.76,.67],[5,10,.54,.31],[11,lim,.42,.105]]){
   const end=Math.min(hi,Math.floor(ctx.sampleRate*.45/freq));if(end<lo)continue;
   const w=band(ctx,lo,end,pos,sensor,width,slope,pair);
   const loud=a*(v*.54+.55)*(nylon?.84:1)*(finger?.74:1)*(palm?.56:1)*(lo>4?1.2-width*.086:1)*(lo>10?p.attack*.017+.35:1);
   osc(freq,w,loud,dt*d,(nylon?.035:.12)*lo*(1+fr*.1));
  }
  if(m===models['Twelve String'])osc(freq*(str>2?2:1),null,.43,dt*.93,str%2?6:-7);
  if(p.resonance&&p.quality!=='Eco'&&!palm){
   for(const root of strings(p)){
    const ratio=2**((n-root)/12);
    if(ratio>1.5&&Math.abs(ratio-Math.round(ratio))<.025){osc(freq,null,p.resonance*.0011,dt*1.3,-4);break}
   }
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
  if(pick)recording(pick,t,age,mix*strokeGain(i));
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
  }else if(!finger)click(start,nylon?1230:2750,(1-mix)*p.attack*.006,.041);
  if(art==='slide')click(start,1900,p.noise*.005,glide);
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
 return '<div class="gp-row"><b>Bancos opcionales</b>'+(jobs.has(tr)?'<span data-gp-status>Preparando…</span>'+btn('cancel','Cancelar'):
 Object.entries(libraries).map(([k,[name,count,size]])=>'<button type="button" data-gp-bank="'+k+'" '+(custom?'disabled':'')+'>'+name+' · '+size+'</button>').join('')+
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
 strings(p).map((n,i)=>'<tr><th>'+note(n)+'</th>'+times.map(t=>'<td>'+(cells.get((i+1)+'/'+t)||'─')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+
 '<p>'+(warn?warn+' posiciones en conflicto o fuera de rango. Se conserva el tono MIDI.':'Posiciones sugeridas · comprueba el alcance de la mano.')+'</p>'+
 '<div class="gp-row">'+field('Traste','<input data-gp-fret type="number" min="0" max="'+(profile(p)[2]-p.capo)+'" value="0">')+
 select('str','Cuerda',Object.fromEntries(strings(p).map((n,i)=>[i+1,i+1+' · '+note(n)])),1,'data-tab-edit')+btn('edit','Aplicar a selección')+btn('auto','Cuerda automática')+'</div>';
}
// The overview shares the tuning, pickup selection and active strings with the playable neck.
// Its scale is proportional to fret distance. The edit grid below keeps equal-sized targets.
let drawingId=0;
function instrument(p,open){
 const m=profile(p),nylon=m[0]==='Nylon',solid=m[0]==='Electric',paired=p.model==='Twelve String';
 const hollow=/Hollow/.test(p.model),heavy=/Metal|Seven|Eight/.test(p.model);
 const id='gpBody'+ ++drawingId;
 const color=hollow?'#b8462c':heavy?'#617699':solid?(/Surf|Chicha|Selva/.test(p.model)?'#27a8aa':'#db6134'):nylon?'#df8b45':'#ebbb76';
 const rim=solid?'#2b1716':'#733813',chrome='#e1d4bb';
 const outline=hollow?'M355 70 C347 32 362 8 389 18 Q420 37 450 15 C562 -32 562 172 450 125 Q420 103 389 122 C362 132 347 108 355 70Z':
 heavy?'M374 58 Q423 20 340 13 Q389 2 443 26 L542 6 L497 70 L542 135 L442 109 Q383 141 352 119 Q420 115 375 82Z':
 solid?'M388 58 Q423 25 352 24 C308 23 350 -11 411 15 C448 33 487 -9 520 18 C548 41 542 111 511 126 C474 144 449 107 411 124 C363 143 335 118 370 115 Q424 110 388 82Z':
 'M339 70 C339 15 380 14 405 26 C440 43 442 5 476 5 C553 5 553 135 476 135 C442 135 440 97 405 114 C380 126 339 125 339 70Z';
 const range=[Math.min(...open),Math.max(...open)+m[2]-p.capo];
 const sensor=p.sensor==='Model'?m[6]:({Humbucker:6,'Single Coil':2,P90:4,Piezo:0})[p.sensor];
 const split=p.split&&sensor>=5;
 const label=sensor>=5?split?'Split coil':'Humbucker':sensor===4?'P90':sensor===2?'Single coil':sensor?'Magnética':p.sensor==='Piezo'?'Piezo':'Caja acústica';
 const selected={'N+M':'NM','M+B':'MB',Neck:'N',Middle:'M',Bridge:'B'}[p.position]||'';
 const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const fret=i=>112+357*(1-2**(-i/12));
 const y=i=>59+22*i/(open.length-1);
 const pins=paired?12:open.length;
 const holes=each(pins,i=>{
  const side=i%2?1:-1,x=28+Math.floor(i/2)*(64/(Math.ceil(pins/2)-1)),h=70+side*11;
  return `<path d="M${x} ${h}v${side*12}" stroke="${chrome}" stroke-width="3"/><rect x="${x-4}" y="${70+side*23-3}" width="8" height="6" rx="2" fill="${chrome}"/><circle cx="${x}" cy="${h}" r="3.5" fill="#c5baa4" stroke="#321d14"/>`;
 });
 const bridge=solid?'<rect x="462" y="49" width="17" height="42" rx="2" fill="#302822" stroke="#d5c4a1"/>':
 '<path fill="#452619" d="M459 37h15l-2 66h-11Z"/><path stroke="#fae9cf" stroke-width="3" d="M464 54l2 32"/>';
 const pickup=(x,i)=>{
  const active=selected.includes('NMB'[i]),wide=sensor>=5&&!split;
  return `<g transform="translate(${x} 70)" class="gp-coil${active?' on':''}"><rect x="${wide?-10:-6}" y="-19" width="${wide?20:12}" height="38" rx="4" fill="${active?'#96f3dd':'#403730'}" stroke="#171410" stroke-width="1.6"/>${each(open.length,j=>each(wide?2:1,k=>`<circle cx="${wide?k*8-4:0}" cy="${y(j)-70}" r="1.25" fill="${active?'#19403d':'#c5af93'}"/>`))}</g>`;
 };
 const stringsArt=each(open.length,i=>`<g data-gp-wire="${i+1}">${each(paired?2:1,k=>`<path d="M112 ${y(i)+k*1.7}H469" stroke-width="${k?.48:.56+i*.084}"/>`)}<circle cx="112" cy="${y(i)}" r="3.2"/></g>`);
 const pickups=sensor?[393,420,447].map(pickup).join(''):'';
 const cutout=!solid?`<circle cx="402" cy="70" r="29" fill="#31211a" stroke="#f9d49e" stroke-width="2"/><circle cx="402" cy="70" r="26" fill="#120f11" stroke="#af7b4a" stroke-width="3"/>`:
 hollow?'<path d="M446 25q-17-3-8 6t-13 4M446 115q-17 3-8-6t-13-4" stroke="#261512" stroke-width="4" fill="none"/>':
 heavy?'':'<path d="M378 27Q423 40 469 28L456 47V86L491 105Q461 95 401 112Q438 88 393 83V56Q413 33 378 27Z" fill="#efe3c8" stroke="#623523"/>';
 const svg=`<svg class="gp-art" role="img" aria-label="${safe(p.model)} · ${pins} cuerdas" viewBox="0 0 552 140">
  <defs><radialGradient id="${id}" cx=".53" cy=".45" r=".63"><stop stop-color="${solid?color:'#ffe1ab'}"/><stop offset=".68" stop-color="${color}"/><stop offset="1" stop-color="${rim}"/></radialGradient></defs>
  <path d="${outline}" fill="url(#${id})" stroke="${solid?'#ffd9ad':'#ffe4ba'}" stroke-width="1.4"/>
  ${cutout}${bridge}${solid?each(2,i=>`<circle cx="${477+i*18}" cy="106" r="6" fill="#24252b" stroke="${chrome}" stroke-width="2"/>`):''}
  <path d="M113 56L96 50H18Q10 70 18 90H96L113 84Z" fill="url(#${id})" stroke="${chrome}"/>
  ${nylon?'<path d="M21 60h74M21 80h74" stroke="#2e201d" stroke-width="8"/>':''}${holes}
  ${solid&&!hollow?'<path d="M349 55H398V85H349Z" fill="#56311b" stroke="#cc9969"/>':''}
  <rect x="112" y="55" width="${fret(m[2])-110}" height="30" fill="#33231f" stroke="#d6ae7a"/>
  ${each(m[2]+1,i=>`<path d="M${fret(i)} 55v30" stroke="${i?'#b39d8b':'#fff6d2'}" stroke-width="${i?1:4}"/>`)}
  ${[3,5,7,9,12,15,17,19,21,24].filter(i=>i<=m[2]).map(i=>each(i%12?1:2,j=>`<circle cx="${(fret(i)+fret(i-1))/2}" cy="${i%12?70:j?77:63}" r="2" fill="#f3dfbf"/>`)).join('')}
  ${pickups}${stringsArt}${p.capo?`<path d="M${fret(p.capo)-3} 51v38" stroke="#64f3d2" stroke-width="5"/>`:''}
 </svg>`;
 return `<div class="gp-overview">${svg}<div class="gp-facts"><b>${note(range[0])} – ${note(range[1])}</b><span>${label}</span><span>${sensor?safe(p.position):nylon?'Nylon':'Acero'}</span></div></div>`;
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
 host.querySelectorAll('[data-gpn]').forEach(b=>{
  const key='gp_'+tr.id+'_'+b.dataset.string+'_'+b.dataset.gpn;
  const start=()=>window.vdLiveNoteOn(key,+b.dataset.gpn,{track:tr,guitarString:+b.dataset.string});
  const end=()=>window.vdLiveNoteOff(key);
  b.onpointerdown=e=>{if(e.button===0){b.setPointerCapture(e.pointerId);start()}};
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
 const body=[
 ()=>row(menu('sensor','Pastilla'),menu('position','Posición'),menu('tuning','Afinación'),vsw('split','Split'),vsw('invert','Invertir'))+
 (p.tuning==='Custom'?row(...open.map((n,i)=>field('S'+(i+1),'<input data-open="'+i+'" type="number" min="24" max="84" value="'+(n-p.capo)+'">'))):'')+
 knobs('tone pick attack sustain release body gain capo tension resonance height cable noise hum width')+
 '<p>Split actúa con humbucker. Elige una pastilla magnética para oír la posición. Capo cambia las posiciones disponibles y conserva la altura MIDI.</p>',
 ()=>row(select('picking','Técnica',{auto:'Auto',...arts},p.picking),menu('division','Repiques'),menu('quality','Calidad'))+
 knobs('vibrato speed bend slide mute tremolo accent ampTrem rate strumMs')+
 '<p>Usa Art en el Piano Roll para cada nota. Repiques controla la intensidad de los ataques repetidos. Amp trem modula el volumen. Bend MIDI ±2 st · CC1 vibrato · CC11 expresión · CC74 tono.</p>',
 ()=>row(select('root','Raíz',{...keys},r.root,'data-gpr'),select('quality','Acorde',chordsMenu,r.quality,'data-gpr'),
 num('inversion','Inversión',r.inversion,0,chords[r.quality].length-1),num('position','Posición',r.position,0,12),
 select('style','Patrón',names(Object.keys(patterns)),r.style,'data-gpr'),select('grid','Grid',names(Object.keys(rates)),r.grid,'data-gpr'))+
 '<div class="gp-steps">'+[...r.steps].map((c,i)=>'<button type="button" data-step="'+i+'" aria-pressed="'+(u.step===i)+'"><small>'+(i+1)+'</small>'+c+'</button>').join('')+'</div>'+
 row(select('symbol','Paso '+(u.step+1),{D:'↓ Púa',U:'↑ Púa',A:'↓ Acento',V:'↑ Acento',X:'✕ Apagado',P:'Palm mute',B:'Bajo',R:'Resonar',S:'Corte',F:'Flamenco',T:'Tapa','·':'Silencio',1:'Dedo 1',2:'Dedo 2',3:'Dedo 3'},tag,'data-gpr'),
 num('velocity','Velocity',detail.velocity||0,0,127),num('gap','Púa ms',detail.gap??p.strumMs,0,50),
 field('Cuerdas','<input data-gpr="mask" maxlength="8" placeholder="Todas" value="'+safe(detail.mask||'')+'">'),
 btn('double','×2 pasos'),btn('half','½ pasos'))+
 row(num('bars','Compases',r.bars,1,8),num('swing','Swing',r.swing,0,100),num('human','Variación',r.human,0,100),btn('play','▶ Escuchar'),btn('stop','■'),btn('insert','+ Insertar MIDI','class="pri"'))+
 '<p>'+keys[r.root]+r.quality+' · '+grip.map(x=>note(x.p)).join('  ')+(new Set(grip.map(x=>x.p%12)).size<chords[r.quality].length?' · Voicing incompleto, prueba otra posición.':'')+' · Velocity 0 usa el acento del patrón. El ciclo se repite dentro del compás.</p>',
 ()=>row(menu('amp','Amplificador'),menu('cab','Gabinete'),btn('ir','+ IR A'),btn('ir2','+ IR B'),'<input type="file" accept=".wav" hidden data-gp-ir>')+
 knobs('drive bass mid treble presence sag bias depth mic distance master')+
 (p.cab==='IR'?row(...[1,2].map(i=>btn('unir'+i,'× '+safe(p.zones?.find(z=>z.ir===i)?.name||'IR '+i))),field('Mezcla A / B','<input type="range" min="0" max="100" data-gp-blend value="'+safe(p.irBlend??50)+'">')):'')+
 row(...Object.entries({amp:'V-Amp · Wah / Fuzz / Phaser',gate:'Gate',comp:'Comp',sat:'Saturator',eq8:'EQ',trackfx:'Delay / Reverb'}).map(([id,label])=>btn('fx-'+id,'+ '+label)))+
 '<p>Los pedales se añaden a la cadena de la pista. Puedes cambiar su orden desde Dispositivos.</p>'+
 '<p>Direct Input omite el amplificador. El gabinete y Master son independientes. Los cambios de Amp + Cab se aplican al iniciar la reproducción. '+
 (p.cab==='IR'?safe(p.zones?.find(z=>z.ir)?.name||'Carga un impulso WAV de hasta 2 s.'):'')+'</p>',
 ()=>libraryPanel(tr,p)+row(menu('engine','Motor'),btn('load','+ WAV / FLAC'),'<input type="file" accept=".wav,.flac" hidden multiple data-gp-files>',btn('clear','Desvincular'),'<b>'+(p.zones||[]).filter(x=>!x.ir).length+' tomas</b>')+
 knobs('mix gain tone')+'<p>Ejemplo E2_s6_palmMute_v2_rr1.wav · E2 indica la altura, s6 la cuerda, v2 la capa y rr1 la toma. Usa _rel para el sonido al soltar. C4 = MIDI 60. Las tomas sin cuerda o técnica sirven de respaldo. Sin muestra cercana se usa el modelo físico. Muestras ajusta la mezcla en Hybrid.</p>'+
 '<div class="gp-zone">'+(p.zones||[]).filter(z=>!z.ir).map(z=>'<span>'+safe(z.name)+' · '+z.velLo+'–'+z.velHi+'</span>').join('')+'</div>',
 ()=>tabview(p,clip)];
 return '<section class="gp"><div class="gp-head"><strong>V-GUITAR <em>PRO</em></strong><span>'+m[0].toUpperCase()+' · '+(p.model==='Twelve String'?'6 × 2':m[1])+' / '+m[2]+'</span><output data-gp-read>Listo</output>'+(floating?'':'<button type="button" data-viopenfloat="inst_'+safe(tr.id)+'">Ampliar ↗</button>')+'</div>'+
 row(menu('model','Instrumento'),btn('demo','▶ Frase'),btn('ref','Fijar A'),btn('ab','A/B'),btn('save','Guardar'),select('saved','Mis sonidos',{'-1':'Elegir…',...Object.fromEntries(saved().map((a,i)=>[i,a.name]))},-1,'data-gpu'))+
 '<nav>'+pages.map((x,i)=>'<button type="button" data-gpt="'+i+'" aria-pressed="'+(u.tab===i)+'">'+x+'</button>').join('')+'</nav>'+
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
    if(dot)dot.setAttribute('cx',112+357*(1-2**(-(x.fret+(tr.pluginParams.capo||0))/12)));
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
 all('[data-gpt]',b=>b.onclick=()=>{u.tab=+b.dataset.gpt;api.refresh()});
 all('[data-open]',el=>el.onchange=()=>change(()=>{p.open=strings(p).map(n=>n-p.capo);p.open[+el.dataset.open]=clamp(Math.round(+el.value),24,84)}));
 bindNeck(host,tr);
 const render=()=>pattern(p,r,api.bpm,api.spb);
 action('demo',()=>api.listen(phrase()));action('stop',api.stop);
 action('play',()=>api.listen(render()));action('insert',()=>api.insert(render(),r.bars,keys[r.root]+r.quality+' · '+r.style));
 all('[data-step]',b=>b.onclick=()=>{u.step=+b.dataset.step;api.refresh()});
 const set=fn=>change(()=>{const next=structuredClone(r);fn(next);u.step=Math.min(u.step,next.steps.length-1);p.pattern=next});
 action('double',()=>{if(r.steps.length<=16)set(x=>{x.steps+=x.steps;for(const [k,v] of Object.entries(x.detail||{}))x.detail[+k+r.steps.length]=v})});
 action('half',()=>{if(r.steps.length>1)set(x=>{x.steps=x.steps.slice(0,Math.ceil(x.steps.length/2));for(const k of Object.keys(x.detail||{}))if(+k>=x.steps.length)delete x.detail[k]})});
 all('[data-gpr]',el=>el.onchange=()=>set(x=>{
  const k=el.dataset.gpr,val=el.type==='number'?clamp(Math.round(+el.value),+el.min,+el.max):el.value;
  if(k==='style'){x.steps=patterns[val];x.detail={};x.grid=val==='Blues'?'1/8T':'1/8';u.step=0}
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
 action('ab',()=>{if(!u.ref)return api.toast('Primero pulsa Fijar A');change(()=>{const prev=snapshot();Object.assign(p,{open:undefined,pattern:undefined},u.ref);u.ref=prev})});
 action('save',()=>{
  const name=prompt('Nombre del sonido',p.model);if(!name?.trim())return;
  try{localStorage.setItem(savedKey,JSON.stringify([{name:name.trim(),patch:snapshot()},...saved().filter(x=>x.name!==name.trim())].slice(0,64)));api.refresh();api.toast('Ajustes guardados. Para incluir el audio guarda el paquete.')}catch{api.toast('Sin espacio para guardar el sonido')}
 });
 all('[data-gpu]',el=>el.onchange=()=>{const a=saved()[+el.value];if(a)change(()=>Object.assign(p,{pattern:undefined,open:undefined},a.patch))});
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
