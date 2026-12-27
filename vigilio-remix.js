/* Vigilio Remix v286 */
window.VigilioRemix=(()=>{
 'use strict';
 // Pure worker tasks. Only disposable PCM copies are transferred.
 function analyze(ch,sr,beats,threshold){
  const [l,r]=ch,n=l.length,hop=Math.round(sr*.005),env=[],treble=[],pan=[],hits=[],quiet=[];
  const floor=10**(threshold/20);
  let silent=-1,smooth=0,last=-sr,prev=0,peak=0;
  for(let i=0;i<n;i+=hop){
   let a=0,b=0,p=0,h=0;
   for(let j=i;j<Math.min(n,i+hop);j++){
    if(j)h+=(l[j]-l[j-1])**2+(r[j]-r[j-1])**2;
    a+=l[j]*l[j];b+=r[j]*r[j];p=Math.max(p,Math.abs(l[j]),Math.abs(r[j]));
   }
   const rms=Math.sqrt((a+b)/(2*hop));
   if(p>Math.max(.001,smooth*1.9,prev*1.35)&&i-last>sr*.036){
    let k=i;
    while(k<i+hop&&k<n&&Math.max(Math.abs(l[k]),Math.abs(r[k]))<p*.1)k++;
    hits.push({t:k/sr,v:p});last=k;
   }
   if(rms<floor){if(silent<0)silent=i}
   else if(silent>=0){if(i-silent>sr*.09&&silent>0)quiet.push(i/sr);silent=-1}
   peak=Math.max(peak,p);smooth=.93*smooth+.07*p;prev=p;
   treble.push(Math.sqrt(h/(2*hop)));env.push(rms);pan.push((b-a)/(a+b+1e-15));
  }
  // Fast changes above the low end remain visible when mastering flattens peaks.
  const novelty=new Float64Array(env.length);
  for(let i=0;i<env.length;i++){
   const prior=i?env[i-1]:0;
   const bright=i?treble[i-1]:0;
   novelty[i]=Math.max(0,env[i]-prior)+Math.max(0,treble[i]-bright)*1.5;
  }
  const extra=[];
  let background=0;
  for(let i=0;i<novelty.length;i++){
   const flux=novelty[i];
   if(flux>Math.max(.006,background*3.5)&&flux>=(novelty[i-1]||0)&&flux>(novelty[i+1]||0)&&
     flux>env[i]*.2&&env[i]>.003)extra.push({t:i*hop/sr,v:Math.min(1,flux)});
   background+=.07*(flux-background);
  }
  let near=0;
  const base=hits.length;
  for(const event of extra){
   while(near<base&&hits[near].t<event.t-.045)near++;
   if(near<base&&hits[near].t<=event.t+.045||hits.length>base&&event.t-hits.at(-1).t<.045)continue;
   hits.push(event);
  }
  hits.sort((a,b)=>a.t-b.t);
  // Accumulate pairwise phase agreement on a beat grid, including subdivisions.
  function tempo(events){
   if(events.length<3)return [0,0];
   const hist=new Float64Array(211);
   for(let i=0;i<events.length;i++)for(let j=i+1;j<events.length&&j<=i+24;j++){
    const d=events[j].t-events[i].t;
    if(d>4)break;
    const weight=Math.sqrt(events[j].v*events[i].v);
    for(let b=65;b<=210;b++){
     const beat=d*b/60,dist=Math.abs(beat-Math.round(beat));
     if(beat<.42)continue;
     const agreement=Math.max(0,1-dist/.065)+.22*Math.max(0,1-(.5-dist)/.05);
     hist[b]+=weight*agreement;
    }
   }
   const best=Math.max(...hist);
   if(!best)return [0,0];
   const bpm=hist.indexOf(best);
   let rival=0;
   for(let k=65;k<=210;k++)if(Math.abs(bpm-k)>3)rival=Math.max(rival,hist[k]);
   const contrast=(best-rival)/best;
   return [bpm,Math.min(.95,(.35+.8*contrast)*Math.min(1,events.length/8))];
  }
  const [bpm,certainty]=tempo(hits),period=60/(bpm||120);
  const candidates=hits.filter(h=>h.t<(hits[0]?.t||0)+period*beats);
  const accents=candidates.map(h=>hits.reduce((v,x)=>{
   const u=(x.t-h.t)/(period*beats);
   return v+(Math.abs(u-Math.round(u))*beats<.08?x.v:0);
  },0));
  const top=Math.max(0,...accents),first=candidates[accents.indexOf(top)]?.t??0;
  const windows=[],chroma=new Float64Array(12),names='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
  const size=4096,half=size/2,re=new Float64Array(size),im=new Float64Array(size),mag=new Float64Array(half);
  const win=Float64Array.from({length:size},(_,j)=>.5-.5*Math.cos(2*Math.PI*j/size));
  let stable=0,previous=0;
  const note=f=>69+12*Math.log2(f/440);
  function chord(a){
   const sum=a.reduce((x,y)=>x+y,0);
   let best=0,label='—';
   for(let i=0;i<12;i++)for(const k of [3,4]){
    const v=[a[i],a[(i+k)%12],a[(i+7)%12]];
    const score=(v[0]+v[1]+v[2])/(sum+1e-12)*Math.min(1,Math.min(...v)*8/(sum+1e-12));
    if(score>best&&score>.18){best=score;label=names[i]+(k===3?'m':'')}
   }
   return [label,best];
  }
  for(let pos=0;pos<n;pos+=Math.round(sr*.032)){
   mag.fill(0);
   for(const x of ch){
    for(let j=0;j<size;j++)re[j]=(x[pos+j-half]||0)*win[j];
    im.fill(0);window.vdSpectrumFFT(re,im);
    for(let j=0;j<half;j++)mag[j]+=re[j]*re[j]+im[j]*im[j];
   }
   let power=1e-14,centroid=0,max=0,bass=0,hz=0,low=0,score=0,tonal=0;
   const bins=new Float64Array(12);
   for(let j=2;j<half-1;j++){
    const v=mag[j];power+=v;centroid+=v*j*sr/size;
    if(v<1e-8||v<mag[j-1]||v<=mag[j+1])continue;
    const f=(j+.5*(mag[j-1]-mag[j+1])/(mag[j-1]+mag[j+1]-2*v))*sr/size;
    if(f<32||f>2000)continue;
    if(f<165&&v>low){low=v;bass=f}
    const m=Math.round(note(f));bins[m%12]+=Math.sqrt(v);
    const strength=v+.48*(mag[j*2]||0)+.29*(mag[j*3]||0);
    if(strength>score){score=strength;hz=f;max=v}
    tonal+=v;
   }
   const conf=Math.min(.95,max*1.7/power),bassConf=Math.min(.94,low*2/power);
   const sustained=hz>0&&Math.abs(previous/hz-1)<.06&&conf>.17;
   previous=conf>.17?hz:0;
   if(sustained){stable++;for(let k=0;k<12;k++)chroma[k]+=bins[k]}
   windows.push({t:pos/sr,hz:conf>.17?hz:0,bass:bassConf>.18?bass:0,bassConf,center:centroid/power,
    conf,tonal:Math.min(1,tonal*1.6/power),chord:sustained?chord(bins):['—',0],rms:env[Math.floor(pos/hop)],pan:pan[Math.floor(pos/hop)]});
  }
  // Correlate transposed major/minor profiles. Ambiguous regions remain unclassified.
  const scores=[];
  for(const [mode,profile] of [['mayor',[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88]],['menor',[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]]]){
   const avg=chroma.reduce((a,b)=>a+b,0)/12,mean=profile.reduce((a,b)=>a+b,0)/12;
   for(let i=0;i<12;i++){
    let a=0,b=0,c=0;
    profile.forEach((x,j)=>{const y=chroma[(i+j)%12]-avg;x-=mean;a+=x*y;b+=x*x;c+=y*y});
    scores.push([names[i]+' '+mode,a/Math.sqrt(b*c+1e-12)]);
   }
  }
  scores.sort((a,b)=>b[1]-a[1]);
  const key=scores[0],distinct=chroma.filter(x=>x>Math.max(...chroma)*.08).length;
  key[1]=distinct<3||stable<10?0:Math.max(0,key[1]*Math.min(1,.35+3*(key[1]-scores[1][1])));
  let vib=0,depth=0,sweep=0,voice=0,music=0,fx=0,active=0;
  for(let i=0;i<windows.length;i++){
   const w=windows[i];
   if(w.rms<.0001)continue;
   active++;voice+=w.hz>80&&w.hz<500&&w.center>400&&w.center<4000?w.tonal:0;
   music+=w.tonal;fx+=1-w.tonal;
   if(i<23)continue;
   const group=windows.slice(i-23,i+1),base=group[0];
   if(Math.abs(w.center-base.center)>1000&&group.every(x=>x.rms>.001)){
    let smooth=0;for(let j=1;j<24;j++)smooth+=Math.sign(group[j].center-group[j-1].center);
    sweep=Math.max(sweep,Math.abs(smooth)/23);
   }
   if(!group.every(x=>x.conf>.23&&Math.abs(x.hz/base.hz-1)<.09))continue;
   const cents=group.map(x=>1200*Math.log2(x.hz/base.hz)),avg=cents.reduce((a,b)=>a+b)/24;
   for(let f=4;f<=8;f+=.5){
    let a=0,b=0,c=0;
    cents.forEach((x,j)=>{x-=avg;const p=j*.032*f*Math.PI*2;a+=x*Math.cos(p);b+=x*Math.sin(p);c+=x*x});
    const v=(a*a+b*b)/(12*c+1e-9);
    if(v>vib&&c>24*16){vib=Math.min(.98,v);depth=f}
   }
  }
  const evidence=[voice,music*(1-.55*voice/(active||1)),fx],sum=evidence.reduce((a,b)=>a+b)||1;
  const tempos=[];
  for(let i=0;i<n/sr;i+=4)tempos.push(tempo(hits.filter(h=>h.t>=i&&h.t<i+4)));
  return {windows,peak,hits,quiet,bpm,certainty,first,accent:top/(accents.reduce((a,b)=>a+b,0)||1),key,vib,depth,sweep,evidence:evidence.map(x=>x/sum),tempos};
 }
 function transform(ch,sr,opt){
  const {reverse,xf,lo,hi,db,p1,p2,form,mode,ratio,marks,protect}=opt;
  const n=ch[0].length,len=Math.max(2,Math.round(n*ratio)),tau=2*Math.PI;
  if(reverse)ch.forEach(x=>x.reverse());
  const map=buildWarpTimeMap(marks,n,len);
  function resample(input,count,position){
   const out=input.map(()=>new Float32Array(count));
   let t=position(0);
   for(let i=0;i<count;i++){
    const next=position(i+1),s=Math.floor(t),cut=1/Math.max(1,next-t);
    let weight=0,l=0,r=0;
    for(let k=Math.max(0,s-19);k<=Math.min(input[0].length-1,s+20);k++){
     const d=t-k,p=Math.PI*d*cut,g=(p?Math.sin(p)/p:1)*(.5+.5*Math.cos(d*Math.PI/20));
     weight+=g;l+=input[0][k]*g;r+=input[1][k]*g;
    }
    out[0][i]=l/weight;out[1][i]=r/weight;t=next;
   }
   return out;
  }
  if(mode==='repitch'){
   if(len!==n||marks.length)ch=resample(ch,len,i=>map(i/(len-1))*(n-1));
  }else if(p1||p2||form||opt.formEnd||mode==='phase'&&(marks.length||len!==n)){
   const a=2**(p1/12),b=2**(p2/12),total=(a+b)/2;
   const frames=Math.max(2,Math.round(len*total));
   const norm=u=>u*(a+(b-a)*u/2)/total;
   const rev=u=>a===b?u:2*u*total/(a+Math.sqrt(a*a+2*(b-a)*u*total));
   // The source map stays in timeline coordinates while pitch varies.
   const endForm=Number.isFinite(opt.formEnd)?opt.formEnd:form;
   const envelope=!p1&&!p2&&!form&&!endForm?1:u=>{
    const t=rev(u);
    return (protect?a+(b-a)*t:1)/2**((form+(endForm-form)*t)/12)
   };
   const proc=iteratePhaseStretch(ch,frames,[],envelope,sr,u=>map(rev(u)));
   let item=proc.next();while(!item.done)item=proc.next();ch=item.value;
   if(a!==1||b!==1)ch=resample(ch,len,i=>norm(i/len)*frames);
  }else if(mode!=='phase'&&(marks.length||len!==n))ch=stretchChannelsOLA(ch,1/ratio,mode,marks,true);
  if(db){
   const size=2048,half=size/2,re=new Float64Array(size),im=new Float64Array(size);
   const win=Float64Array.from({length:size},(_,i)=>Math.sin(Math.PI*(i+.5)/size));
   const mask=Float64Array.from({length:size},(_,k)=>{
    const hz=Math.min(k,size-k)*sr/size,edge=Math.min(100,(hi-lo)/3);
    const t=clamp(Math.min(hz-lo,hi-hz)/edge,0,1);
    return 1+(10**(db/20)-1)*(.5-.5*Math.cos(t*Math.PI));
   });
   ch=ch.map(x=>{
    const y=new Float32Array(x.length);
    for(let j=-half;j<x.length;j+=half){
     for(let i=0;i<size;i++)re[i]=(x[j+i]||0)*win[i];
     im.fill(0);window.vdSpectrumFFT(re,im);
     for(let k=0;k<size;k++){re[k]*=mask[k];im[k]*=mask[k]}
     window.vdSpectrumFFT(re,im,true);
     for(let i=Math.max(0,-j);i<Math.min(size,x.length-j);i++)y[j+i]+=re[i]*win[i];
    }
    return y;
   });
  }
  const fade=Math.min(Math.round(xf*sr/1000),Math.floor(len/3));
  if(fade>1)ch=ch.map(x=>{
   const y=x.slice(0,x.length-fade);
   for(let i=0;i<fade;i++){const t=.5-.5*Math.cos(Math.PI*i/(fade-1));y[i]=x[y.length+i]*(1-t)+x[i]*t}
   return y;
  });
  if(opt.dc||opt.fadeIn||opt.fadeOut||opt.normalize||opt.invertPolarity||opt.gainDb||opt.stereo&&opt.stereo!=='keep'){
   const [l,r]=ch,N=l.length;
   let ml=0,mr=0,peak=0;
   if(opt.dc){
    for(let i=0;i<N;i++){ml+=l[i];mr+=r[i]}
    ml/=N;mr/=N;
   }
   const fi=Math.min(N-1,Math.round((opt.fadeIn||0)*sr/1000)),fo=Math.min(N-1,Math.round((opt.fadeOut||0)*sr/1000));
   const gain=(opt.invertPolarity?-1:1)*(opt.normalize?1:10**((opt.gainDb||0)/20));
   for(let i=0;i<N;i++){
    let a=l[i]-ml,b=r[i]-mr,g=gain;
    if(opt.stereo==='swap')[a,b]=[b,a];
    else if(opt.stereo==='mid')a=b=(a+b)*.5;
    else if(opt.stereo==='side')a=b=(a-b)*.5;
    if(i<fi)g*=Math.sin(Math.PI*.5*i/fi);
    if(N-1-i<fo)g*=Math.sin(Math.PI*.5*(N-1-i)/fo);
    l[i]=a*g;r[i]=b*g;
    if(opt.normalize)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]));
   }
   if(opt.normalize&&peak>1e-8){
    const scale=10**((opt.ceiling??-1)/20)/peak;
    for(let i=0;i<N;i++){l[i]*=scale;r[i]*=scale}
   }
  }
  return ch;
 }
 function run(kind,channels,sr,settings,signal,tools){
  signal.throwIfAborted();
  const src=['const window=self,fftStages=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));',
    'window.vdSpectrumFFT='+window.vdSpectrumFFT.toString()+';',...tools.map(fn=>fn.toString()),
    analyze.toString(),transform.toString(),
    'onmessage=({data:d})=>{try{const v=d.kind==="analyze"?analyze(d.channels,d.sr,...d.settings):transform(d.channels,d.sr,d.settings);postMessage({v},Array.isArray(v)?[...new Set(v.map(x=>x.buffer))]:[])}catch(e){postMessage({error:e.message})}}'];
  const url=URL.createObjectURL(new Blob([src.join('\n')],{type:'text/javascript'}));
  let worker,stop;
  return new Promise((resolve,reject)=>{
   worker=new Worker(url);
   stop=()=>reject(new DOMException('Cancelado','AbortError'));
   signal.addEventListener('abort',stop,{once:true});
   worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data.v);
   worker.onerror=e=>reject(Error(e.message||'Error en el proceso de audio.'));
   worker.onmessageerror=()=>reject(Error('Error al transferir audio.'));
   const copy=channels.map(x=>x.slice());
   worker.postMessage({channels:copy,kind,sr,settings},copy.map(x=>x.buffer));
  }).finally(()=>{
   if(stop)signal.removeEventListener('abort',stop);
   worker?.terminate();URL.revokeObjectURL(url);
  });
 }
 function zero(ch,k,radius){
  if(k<=0||k>=ch[0].length)return k;
  let best=Infinity,idx=k;
  for(let j=Math.max(1,k-radius);j<Math.min(ch[0].length,k+radius);j++){
   let v=.00005*Math.abs(k-j);
   for(const x of ch)v+=Math.abs(x[j])+(x[j]*x[j-1]>0?.015:0);
   if(v<best){best=v;idx=j}
  }
  return idx;
 }
 function nearest(points,u,width,radius){
  let at=-1;
  for(let i=0;i<points.length;i++){
   const p=points[i],d=Math.abs((typeof p==='number'?p:p.dstPct??p.srcPct)-u)*width;
   if(d<=radius){at=i;radius=d}
  }
  return at;
 }
 function markers(hits,seconds,step,strength,origin=0,grid=null,swing=0){
  let cursor=0;
  const out=[],gap=Math.min(.005,.005/seconds);
  for(const h of hits){
   const src=h.t/seconds;
   const tick=Math.round((h.t-origin)/step);
   let target=(origin+(tick+(tick&1?swing:0))*step)/seconds;
   if(grid?.length){
    while(cursor+1<grid.length&&Math.abs(grid[cursor+1]-h.t)<=Math.abs(grid[cursor]-h.t))cursor++;
    target=(grid[cursor]+(cursor&1&&cursor+1<grid.length?swing*(grid[cursor+1]-grid[cursor]):0))/seconds;
   }
   const dst=src+(target-src)*strength,prev=out.at(-1);
   if(Math.min(src,dst)<gap||Math.max(src,dst)>1-gap||prev&&(prev.srcPct+gap>=src||prev.dstPct+gap>=dst))continue;
   out.push({srcPct:src,dstPct:dst,precise:true});
  }
  return out;
 }
 async function stems(parts,ref,sr,extra,signal){
  const n=ref[0].length;
  if(parts.some(p=>p.sr!==sr||p.channels.length!==2||p.channels.some(x=>x.length!==n)))throw Error('Fuentes desalineadas.');
  const turn=async()=>{await new Promise(r=>setTimeout(r,0));signal.throwIfAborted()};
  // Each extra layer is subtracted from its parent so the sum is conserved.
  if(extra)for(const p of parts.slice()){
   const vocals=p.name==='Voz',drums=p.name==='Drums';
   if(!vocals&&!drums&&p.name!=='Otros')continue;
   const [l,r]=p.channels,a=new Float32Array(n),b=new Float32Array(n);
   let prevL=0,prevR=0,fast=0,slow=0;
   const k=Math.exp(-2*Math.PI*2300/sr);
   for(let i=0;i<n;i++){
    if(!(i%262144))await turn();
    const side=(l[i]-r[i])/2;
    if(vocals){a[i]=side;b[i]=-side}
    else{
     const peak=Math.max(Math.abs(l[i]),Math.abs(r[i]));
     fast=Math.max(peak,fast*.998);slow+=.0005*(peak-slow);
     if(drums){
      prevL=k*prevL+(1-k)*l[i];prevR=k*prevR+(1-k)*r[i];
      const gain=Math.min(1,Math.max(0,fast/(slow+.00001)-1.3));
      a[i]=gain*(l[i]-prevL);b[i]=gain*(r[i]-prevR);
     }else{
      const diffuse=Math.min(1,slow*2/(fast+.00001));
      a[i]=side*diffuse;b[i]=-a[i];
     }
    }
    l[i]-=a[i];r[i]-=b[i];
   }
   p.name+=vocals?' · centro':' · resto';
   parts.push({name:vocals?'Voz lateral · posibles coros':drums?'Percusión aguda · estimación':'Ambiente lateral · experimental',sr,channels:[a,b]});
  }
  let power=0,res=0,peak=0,originalAttack=0,attack=0,edgeChannel=0,edgeFrame=0;
  const energies=parts.map(()=>0),pairs=[];
  for(let i=0;i<parts.length;i++)for(let j=0;j<i;j++)pairs.push({i,j,sum:0});
  const x=new Float64Array(parts.length);
  for(let c=0;c<2;c++){
   let prev=0,input=0;
   for(let i=0;i<n;i++){
    if(!(i%262144))await turn();
    let y=0;
    for(let j=0;j<x.length;j++){
     x[j]=parts[j].channels[c][i];y+=x[j];energies[j]+=x[j]*x[j];
    }
    if(!Number.isFinite(y))throw Error('El motor produjo muestras inválidas.');
    for(const p of pairs)p.sum+=x[p.i]*x[p.j];
    const a=ref[c][i];
    power+=a*a;res+=(a-y)**2;peak=Math.max(peak,Math.abs(a-y));
    if(Math.abs(a-input)>originalAttack){originalAttack=Math.abs(a-input);edgeChannel=c;edgeFrame=i}
    attack=Math.max(attack,Math.abs(y-prev));
    input=a;prev=y;
   }
  }
  const strongest=pairs.map(({i,j,sum})=>({pair:[parts[i].name,parts[j].name],r:sum/Math.sqrt(energies[i]*energies[j]+1e-20)})).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r))[0];
  // Measure the reconstructed attack against the source, without moving stems.
  let lag=null;
  if(originalAttack>1e-6&&n>1024){
   const x=ref[edgeChannel],start=Math.max(0,edgeFrame-2048),end=Math.min(n,edgeFrame+2048);
   const y=new Float64Array(end-start+512);
   for(const part of parts){
    const chan=part.channels[edgeChannel];
    for(let i=0;i<y.length;i++)y[i]+=chan[start+i-256]||0;
   }
   let best=Infinity;
   for(let k=0;k<=512;k++){
    const shift=k%2?(k+1)/2:-k/2;
    let error=0;
    for(let i=start;i<end&&error<best;i++)error+=(x[i]-y[i-start+256+shift])**2;
    if(error<best){best=error;lag=shift}
   }
  }
  return {lag,residual:10*Math.log10(Math.max(1e-16,res/(power||1))),peak,attack:originalAttack?attack/originalAttack:0,frames:n,sr,strongest};
 }
 function open(api){
  const d=api.panel('Remix Lab'),body=d.querySelector('section'),sr=api.sr;
  d.id='vRemixLab';
  body.innerHTML=`<style>
  #vRemixLab{width:min(940px,96vw);max-width:96vw;background:#101620;color:#d4e0ef;border:1px solid #344457;border-radius:12px}
  #vRemixLab section{display:block;max-height:80vh;overflow:auto;padding:14px;font:13px/1.45 system-ui}
  #vRemixLab .line{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin:8px 0}
  #vRemixLab :is(button,input,select){font:inherit;background:#1c2736;color:inherit;border:1px solid #374962;border-radius:5px;padding:6px;min-height:31px}
  #vRemixLab input[type=number]{width:80px}#vRemixLab input[type=checkbox]{min-height:auto}
  #vRemixLab label{display:flex;align-items:center;gap:5px;color:#bdd0de}
  #vRemixLab :is(button:hover,button[aria-pressed=true],.go){color:#68f0d0;border-color:#23bea5;background:#123638}
  #vRemixLab canvas{width:100%;height:152px;touch-action:none;background:#080e17;cursor:crosshair;border-radius:6px}
  #vRemixLab :is(output,small){display:block;white-space:pre-line;overflow-wrap:anywhere;color:#97b0c7;font-size:12px}
  #vRemixLab output{padding:9px;background:#0b121b;border-radius:6px;line-height:1.6;color:#bce6f5}
  #vRemixLab .error{color:#ff9d85}#vRemixLab [hidden]{display:none}
  </style><div class="line"><b></b><button data-id="raw">▶ Original</button><button data-id="stop">Detener</button><button data-id="cancel" hidden>Cancelar proceso</button></div>
  <canvas width="1500" height="248" aria-label="Seleccionar región de audio"></canvas>
  <div class="editor"><div class="line" id="vrRegion"></div><div class="line" id="vrTabs"></div><div id="vrBody"></div></div>
  <output role="status">Preparando el clip…</output>`;
  const q=s=>body.querySelector(s),cv=q('canvas'),g=cv.getContext('2d'),feedback=q('output'),tabs=q('#vrTabs'),editor=q('.editor');
  q('b').textContent=api.name;
  const report=(s,warn=false)=>{feedback.textContent=s;feedback.className=warn?'error':''};
  let audio,analysis,cacheKey,work,busy=false,source,ctx,view=0,cuts=[],pins=[],trace,anchor;
  const f={},rows=[],nav=[];
  const el=(p,t,msg='')=>{const x=document.createElement(t);x.textContent=msg;p.append(x);return x};
  const line=p=>{const row=el(p,'div');row.className='line';return row};
  const button=(p,msg,fn,main=false)=>{
   const x=el(p,'button',msg);x.type='button';if(main)x.className='go';
   x.onclick=async()=>{try{api.guard();await fn()}catch(e){report(e.message,true)}};
   return x;
  };
  function field(p,name,title,v,lo,hi,step=.01){
   const label=el(p,'label',title),x=f[name]=el(label,typeof v==='object'?'select':'input');
   x.name=name;
   if(typeof v==='object')for(const [id,name] of Object.entries(v))x.add(new Option(name,id));
   else if(typeof v==='boolean'){x.type='checkbox';x.checked=v}
   else Object.assign(x,{type:'number',min:lo,max:hi,step,value:v,required:true});
   return x;
  }
  const get=k=>{const x=f[k];if(!x.checkValidity())throw Error('Revisa '+x.parentNode.firstChild.textContent);
   return x.type==='checkbox'?x.checked:x.type==='number'?+x.value:x.value};
  const stop=()=>{if(source){source.stop();source.disconnect();source=null}};
  function preview(ch,loop=false){
   stop();ctx??=new AudioContext();ctx.resume();
   const buf=ctx.createBuffer(2,ch[0].length,sr);
   ch.forEach((x,i)=>buf.copyToChannel(x,i));
   source=ctx.createBufferSource();source.buffer=buf;source.loop=loop;source.connect(ctx.destination);source.start();
  }
  const cancel=q('[data-id=cancel]'),raw=q('[data-id=raw]');
  cancel.onclick=()=>work?.abort();
  d.onclose=()=>{work?.abort();stop();ctx?.close();audio=null};
  const job=async fn=>{
   if(busy)return;
   busy=true;work=new AbortController();editor.inert=true;raw.disabled=true;cancel.hidden=false;stop();
   report('Procesando en local…');
   try{await fn(work.signal)}
   catch(e){report(e.name==='AbortError'?'Proceso cancelado.':e.message,true)}
   finally{busy=false;editor.inert=false;raw.disabled=false;cancel.hidden=true}
  };
  const region=q('#vrRegion'),duration=api.seconds;
  field(region,'a','Inicio s',0,0,duration,'any');field(region,'b','Fin s',duration,0,duration,'any');
  field(region,'zc','Cruce por cero',false);
  const bounds=()=>{
   if(!audio)throw Error('El clip aún no está preparado.');
   let a=Math.round(get('a')*sr),b=Math.round(get('b')*sr);
   if(get('zc')){a=zero(audio,a,Math.round(sr*.003));b=zero(audio,b,Math.round(sr*.003))}
   if(b-a<sr*.01)throw Error('Selecciona al menos 10 ms.');
   return [a,b];
  };
  function selected(){const [a,b]=bounds();return audio.map(x=>x.subarray(a,b))}
  function clear(){cuts=[];pins=[];historyPins.length=0;analysis=null;point.textContent='';report('Región actualizada. Vuelve a analizar.');draw()}
  button(region,'Todo',()=>{f.a.value=0;f.b.value=duration;clear()});
  region.onchange=clear;
  q('[data-id=raw]').onclick=()=>{try{preview(selected())}catch(e){report(e.message,true)}};
  q('[data-id=stop]').onclick=stop;
  function draw(){
   if(!trace)return;
   g.putImageData(trace,0,0);
   const x=t=>cv.width*t/duration;
   const start=+f.a.value,end=+f.b.value;
   g.fillStyle='#030912aa';g.fillRect(0,0,x(start),248);g.fillRect(x(end),0,1500,248);
   g.fillStyle='#5af1ca';for(const t of [start,end])g.fillRect(x(t)-1,0,3,248);
   g.fillStyle='#ffb05b';if(view===2)for(const t of cuts)g.fillRect(x(start+t),0,2,248);
   if(view===1)for(const m of pins){
    g.strokeStyle='#ffa44f';g.lineWidth=2;g.beginPath();g.moveTo(x(start+m.srcPct*(end-start)),0);g.lineTo(x(start+m.dstPct*(end-start)),248);g.stroke();
    g.fillStyle='#ffa44f';g.fillRect(x(start+m.dstPct*(end-start))-5,230,10,18);
   }
  }
  const time=e=>Math.max(0,Math.min(duration,e.offsetX/cv.clientWidth*duration));
  cv.onpointerdown=e=>{
   if(!audio||busy)return;
   cv.setPointerCapture(e.pointerId);anchor=time(e);
   if(view===1&&pins.length){
    const u=(anchor- +f.a.value)/(+f.b.value- +f.a.value);
    const i=nearest(pins,u,(+f.b.value- +f.a.value)*cv.clientWidth/duration,9);
    if(i>=0){rememberPins();anchor={i};showPin(pins[i])}
   }
  };
  cv.onpointermove=e=>{
   if(anchor==null||busy)return;
   const t=time(e);
   if(typeof anchor==='object'){
    const i=anchor.i,u=(t- +f.a.value)/(+f.b.value- +f.a.value);
    pins[i].dstPct=Math.max(pins[i-1]?.dstPct+.000001||.000001,Math.min(pins[i+1]?.dstPct-.000001||.999999,u));showPin(pins[i]);draw();
   }else if(Math.abs(t-anchor)>.01){f.a.value=Math.min(t,anchor);f.b.value=Math.max(t,anchor);clear()}
  };
  cv.onlostpointercapture=cv.onpointerup=()=>anchor=null;
  function tab(title){
   const row=el(q('#vrBody'),'div'),k=rows.length;
   rows.push(row);row.hidden=k!==0;
   const b=button(tabs,title,()=>{
    view=k;rows.forEach((x,j)=>x.hidden=j!==k);nav.forEach((x,j)=>x.setAttribute('aria-pressed',j===k));
    draw();report('Selecciona una región en la onda o ajusta Inicio y Fin.');
   });
   b.setAttribute('aria-pressed',k===0);nav.push(b);return row;
  }
  const detect=tab('Análisis'),warp=tab('Warp'),slice=tab('Cortes'),edit=tab('Edición'),layers=tab('Fuentes');
  const opt=line(detect);
  field(opt,'threshold','Silencio dB',-46,-90,-12,1);
  const scan=async signal=>{
   const key=bounds().join('/')+'/'+get('threshold');
   if(!analysis||key!==cacheKey){
    analysis=await run('analyze',selected(),sr,[api.beats,get('threshold')],signal,api.tools);cacheKey=key;
   }
   return analysis;
  };
  const pc=v=>Math.round(100*v)+' %',fmt=v=>v.toFixed(2);
  const point=el(detect,'output');
  const cursor=el(detect,'input');cursor.type='range';cursor.style.width='100%';cursor.setAttribute('aria-label','Instante del análisis');
  cursor.oninput=()=>{
   if(!analysis)return;
   const w=analysis.windows[+cursor.value];if(!w)return;
   const hz=(f,v)=>f?fmt(f)+' Hz ('+pc(v)+')':'incierta';
   point.textContent=fmt(w.t+bounds()[0]/sr)+' s · Fundamental '+hz(w.hz,w.conf)+' · Nota grave '+hz(w.bass,w.bassConf)+' · Acorde '+w.chord[0]+' ('+pc(w.chord[1])+')\nRMS '+fmt(20*Math.log10(w.rms+1e-8))+' dBFS · Balance '+fmt(w.pan)+' · Centro espectral '+Math.round(w.center)+' Hz';
   draw();g.fillStyle='white';g.fillRect((w.t+bounds()[0]/sr)*1500/duration,0,2,248);
  };
  button(opt,'Analizar región',()=>job(async s=>{
   const a=await scan(s);
   cursor.max=a.windows.length-1;cursor.value=0;cursor.oninput();
   const [v,m,x]=a.evidence;
   report(a.peak<1e-5?'Sin señal suficiente.':[
    (a.bpm?a.bpm+' BPM ('+pc(a.certainty)+') · Otro pulso posible '+(a.bpm<=105?a.bpm*2:a.bpm/2)+' BPM':'Pulso incierto')+(a.bpm?' · Primer tiempo posible '+fmt(a.first+bounds()[0]/sr)+' s ('+pc(a.accent)+')':'')+' · '+a.hits.length+' ataques',
    'Tempo cada 4 s · '+a.tempos.map(([b,c])=>b?b+' ('+pc(c)+')':'—').join(' / '),
    'Tonalidad '+(a.key[1]?a.key[0]+' ('+pc(a.key[1])+')':'incierta')+' · Vibrato '+(a.depth?a.depth+' Hz ('+pc(a.vib)+')':'incierto')+' · Posible barrido '+pc(a.sweep),
    'Indicios / voz '+pc(v)+' · instrumento '+pc(m)+' · textura o FX '+pc(x)
   ].join('\n'));
  }),true);
  el(detect,'small','Confianza heurística. Los porcentajes de fuente expresan afinidad acústica, sin clasificación entrenada. Un cambio de brillo también puede ser un cambio de instrumento.');
  const w=line(warp);
  field(w,'mode','Material',{phase:'Fase estéreo HQ',beats:'Ataques',tones:'Tonos',texture:'Textura',complex:'Complejo',repitch:'Re-Pitch'});
  field(w,'ratio','Duración %',100,25,400,.1);
  field(w,'division','Rejilla',{'1':'Negra','2':'Corchea','4':'Semicorchea'});
  field(w,'strength','Ajuste %',90,0,100,1);
  field(w,'origin','Anclar al acento',false);
  field(w,'swing','Swing %',0,0,45,1);
  const historyPins=[];
  function rememberPins(){
   if(historyPins.length>=32)historyPins.shift();
   historyPins.push(pins.map(m=>({...m})));
  }
  const manual=line(warp);
  field(manual,'pinIn','Origen %',50,.0001,99.9999,.0001);
  field(manual,'pinOut','Destino %',50,.0001,99.9999,.0001);
  function showPin(m){
   f.pinIn.value=(100*m.srcPct).toFixed(4);
   f.pinOut.value=(100*m.dstPct).toFixed(4);
  }
  function changePin(remove){
   const src=get('pinIn')/100;
   const prev=pins.findIndex(m=>Math.abs(m.srcPct-src)<.00000051);
   if(remove&&prev<0)throw Error('Selecciona el extremo inferior de un ancla.');
   const next=pins.filter((_,i)=>i!==prev);
   if(!remove){
    next.push({srcPct:pins[prev]?.srcPct??src,dstPct:get('pinOut')/100,precise:true});
    next.sort((a,b)=>a.srcPct-b.srcPct);
    if(next.some((m,i)=>i&&m.dstPct<=next[i-1].dstPct))throw Error('Las anclas no pueden cruzarse.');
   }
   rememberPins();pins=next;draw();report(pins.length+' anclas en la región.');
  }
  button(manual,'Fijar ancla',()=>changePin(false));
  button(manual,'Quitar ancla',()=>changePin(true));
  button(manual,'Deshacer anclas',()=>{if(historyPins.length){pins=historyPins.pop();draw();report(pins.length+' anclas.')}});
  const ww=line(warp);
  field(ww,'bpmIn','BPM de origen',api.bpm,1,999,'any');
  button(ww,'Ajustar al BPM',()=>{
   const ratio=Math.round(1000*get('bpmIn')/api.bpm)/10;
   if(ratio<25||ratio>400)throw Error('La duración debe estar entre 25 y 400 %.');
   f.ratio.value=ratio;report('Duración '+ratio+' % · destino '+api.bpm+' BPM');
  });
  button(ww,'Alinear transitorios',()=>job(async s=>{
   const a=await scan(s);
   const span=selected()[0].length/sr,ratio=get('ratio')/100,div=+get('division');
   const grid=get('origin')?null:[0,...api.beatGrid(bounds()[0]/sr,span*ratio,div).map(t=>t/ratio),span];
   rememberPins();pins=markers(a.hits,span,60/api.bpm/div/ratio,get('strength')/100,a.first,grid,get('swing')/100);
   draw();report(pins.length+' anclas. Arrastra los extremos inferiores para ajustar el destino.');
  }));
  button(ww,'Limpiar anclas',()=>{rememberPins();pins=[];draw()});
  el(warp,'small','La rejilla y el swing se aplican al alinear. Arrastra un extremo inferior para editar su destino. Las anclas se mantienen en porcentaje al cambiar la duración.');
  const sc=line(slice);
  field(sc,'split','Método',{transient:'Transitorios',beat:'Pulso del proyecto',silence:'Silencio'});
  field(sc,'div','División',{'1':'1/4','2':'1/8','4':'1/16'});
  field(sc,'splitDb','Silencio dB',-46,-90,-12,1);
  field(sc,'gap','Mínimo ms',65,10,5000,1);
  field(sc,'snap','Ajustar a cero',true);
  sc.onchange=()=>{cuts=[];draw()};
  async function cut(s){
   const x=selected(),len=x[0].length/sr,step=get('gap')/1000;
   f.threshold.value=get('splitDb');
   const a=get('split')==='beat'?null:await scan(s);
   const points=!a?api.beatGrid(bounds()[0]/sr,len,+get('div')):get('split')==='silence'?a.quiet:a.hits.map(h=>h.t);
   cuts=[];
   for(let t of points){
    if(get('snap'))t=zero(x,Math.round(t*sr),Math.round(sr*.003))/sr;
    if(t-(cuts.at(-1)||0)>=step&&len-t>=.01)cuts.push(t);
   }
   draw();return x;
  }
  button(sc,'Detectar',()=>job(async s=>{await cut(s);report((cuts.length+1)+' regiones. Selecciona una zona más corta si hay más de 16 pads.')}),true);
  const send=line(slice);
  for(const [key,title] of [['rack','A pads'],['midi','Pads + MIDI'],['clips','A clips de audio']])button(send,title,()=>job(async s=>{
   const ch=await cut(s);
   if(cuts.length>=(key==='clips'?512:16))throw Error('Hay '+(cuts.length+1)+' regiones. Aumenta el mínimo o reduce la selección. No se descartaron cortes.');
   api.save(key,ch,bounds(),cuts);d.close();
  }));
  el(slice,'small','Los cortes conservan el tiempo original. Pads + MIDI genera notas desde los cortes. Al procesar el clip completo se silencia el original. Una copia parcial se crea silenciada.');
  const e=line(edit);
  field(e,'reverse','Invertir',false);field(e,'xf','Cruce loop ms',0,0,500,1);
  field(e,'p1','Tono inicial st',0,-12,12,.1);field(e,'p2','Final st',0,-12,12,.1);
  field(e,'protect','Preservar formantes',true);field(e,'form','Formantes st',0,-12,12,.1);
  const levels=line(edit);
  field(levels,'stereo','Canales',{keep:'Estéreo',swap:'Intercambiar L/R',mid:'Centro mono',side:'Lateral mono'});
  field(levels,'dc','Quitar DC',false);field(levels,'invertPolarity','Invertir polaridad',false);
  field(levels,'fadeIn','Entrada ms',0,0,30000,.1);field(levels,'fadeOut','Salida ms',0,0,30000,.1);
  const level=line(edit);
  field(level,'gainDb','Nivel dB',0,-60,24,.1);
  field(level,'normalize','Normalizar pico',false);
  field(level,'ceiling','Pico dBFS',-1,-60,0,.1);
  f.ceiling.disabled=true;
  f.normalize.onchange=()=>{f.gainDb.disabled=f.normalize.checked;f.ceiling.disabled=!f.normalize.checked};
  const spec=line(edit);
  field(spec,'lo','Banda desde Hz',250,0,sr/2,1);field(spec,'hi','Hasta Hz',2000,1,sr/2,1);
  field(spec,'db','Ganancia dB',0,-60,12,.5);
  el(edit,'small','El filtro espectral, la inversión y la curva de tono afectan a la selección. El cruce superpone el final con el inicio y acorta el loop. Las copias parciales se crean silenciadas.');
  for(const panel of [warp,edit]){
   const controls=line(panel);
   const process=(save,loop=false)=>job(async s=>{
    const opts={reverse:false,xf:0,p1:0,p2:0,form:0,protect:true,db:0,mode:'phase',ratio:1,marks:[]};
    if(panel===edit){
     for(const k of ['reverse','xf','p1','p2','form','protect','db','lo','hi','dc','stereo','invertPolarity','fadeIn','fadeOut','normalize','gainDb','ceiling'])opts[k]=get(k);
     if(opts.db&&opts.hi<=opts.lo)throw Error('Frecuencias de banda invertidas.');
    }else Object.assign(opts,{mode:get('mode'),ratio:get('ratio')/100,marks:pins});
    const x=selected();
    if(x[0].length*opts.ratio*Math.max(1,2**(Math.max(opts.p1,opts.p2)/12))>sr*180)throw Error('Reduce la región o el factor de estiramiento. Máximo intermedio de 180 s.');
    if(opts.xf*sr/1000>x[0].length/3)throw Error('El cruce supera un tercio de la selección.');
    const out=await run('transform',x,sr,opts,s,api.tools);
    s.throwIfAborted();api.guard();
    if(save==='sampler'){api.sampler(out,get('root'));d.close()}
    else if(save){api.save('print',out,bounds());d.close()}
    else{preview(out,loop);report('Preescucha · '+fmt(out[0].length/sr)+' s · original intacto.')}
   });
   button(controls,'▶ Preescuchar',()=>process(false));
   if(panel===edit)button(controls,'▶ Loop',()=>process(false,true));
   button(controls,'Consolidar copia',()=>process(true),true);
   if(panel===edit&&api.sampler){
    field(controls,'root','Raíz MIDI',60,0,127,1);
    button(controls,'Enviar a V-Sampler',()=>process('sampler'));
   }
  }
  button(ww,'Vincular Warp en selección',()=>{
   if(!pins.length||get('mode')==='repitch'||+get('ratio')!==100||bounds()[0]||bounds()[1]!==audio[0].length)
    throw Error('Selecciona todo el clip, duración al 100 % y alinea los ataques con un modo de estiramiento.');
   api.link(pins,get('mode'));d.close();
  });
  button(ww,'Desvincular',()=>{api.link(null);d.close()});
  el(warp,'small','Vincular aplica las mismas anclas a clips completos de igual duración seleccionados en el arreglo. Sus movimientos posteriores en el editor se comparten. Para otros rangos usa Consolidar copia.');
  button(line(layers),'Abrir separación de fuentes',()=>{d.close();api.separate()},true);
  el(layers,'small','Demucs local para 2, 4 o 6 fuentes. Las capas laterales y de percusión son aproximaciones adicionales. Mide la suma antes de insertar.');
  d.showModal();
  job(async s=>{
   const x=await api.load(s);s.throwIfAborted();api.guard();audio=x;
   g.fillStyle='#65bcef';
   for(let j=0;j<1500;j++){
    let p=0;
    for(let k=Math.floor(x[0].length*j/1500);k<x[0].length*(j+1)/1500;k++)p=Math.max(p,Math.abs(x[0][k]),Math.abs(x[1][k]));
    const h=Math.max(1,Math.min(121,p*119));g.fillRect(j,124-h,1,h*2);
   }
   trace=g.getImageData(0,0,1500,248);draw();report('Arrastra para seleccionar una región. La pista original se conserva.');
  });
 }
 return {open,run,markers,nearest,analyze,stems,zero};
})();
