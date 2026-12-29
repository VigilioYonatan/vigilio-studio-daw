/* Vigilio Mastering v323 */
// This class is also serialized into the live processor and the export worker.
// All buffers and filter coefficients are built on configuration, never per frame.
window.VigilioMasterBands=class VigilioMasterBands{
 static defaults(){
  const flat=()=>({curve:[-72,-48,-36,-24,-18,-12,-6,0,6],attack:12,release:130,trim:0,drive:0,auto:false,solo:false,bypass:false});
  return {on:false,lo:140,hi:3600,phase:'sum',stereo:'lr',os:2,lanes:Array.from({length:8},flat)};
 }
 static config(raw){
  const c=this.defaults(),clip=(n,a,b,f)=>Number.isFinite(n)?Math.max(a,Math.min(n,b)):f;
  c.on=raw?.on===true;c.lo=clip(raw?.lo,40,800,140);c.hi=clip(raw?.hi,1000,14000,3600);
  if(raw?.phase==='lr4')c.phase='lr4';
  if(raw?.stereo==='ms')c.stereo='ms';
  if([1,2,4].includes(raw?.os))c.os=raw.os;
  c.lanes.forEach((l,i)=>{
   const s=raw?.lanes?.[i];if(!s)return;
   l.curve=l.curve.map((x,k)=>clip(s.curve?.[k],Math.max(-90,x-36),Math.min(12,x+24),x));
   l.attack=clip(s.attack,.1,150,12);l.release=clip(s.release,5,1500,130);
   l.trim=clip(s.trim,-24,18,0);l.drive=clip(s.drive,0,24,0);
   for(const k of ['auto','solo','bypass'])l[k]=s[k]===true;
  });
  return c;
 }
 static delta(curve,db){
  const x=this.axis;
  if(db<=x[0])return curve[0]-x[0];
  for(let i=1;i<x.length;i++)if(db<=x[i])return curve[i-1]+(db-x[i-1])*(curve[i]-curve[i-1])/(x[i]-x[i-1])-db;
  return curve[8]-6;
 }
 static axis=[-72,-48,-36,-24,-18,-12,-6,0,6];
 static filter(sr,hz){
  const k=Math.tan(Math.PI*Math.min(hz/sr,.45)),s=1/(1+Math.SQRT2*k+k*k);
  const b=k*k*s,a1=2*(k*k-1)*s,a2=(1-Math.SQRT2*k+k*k)*s;
  let m=0,n=0,u=0,v=0,p=0,q=0;
  return {
   low(x){
    const y=b*x+m;m=2*b*x-a1*y+n;n=b*x-a2*y;
    const z=b*y+u;u=2*b*y-a1*z+v;v=b*y-a2*z;return z;
   },
   all(x){const y=a2*x+p;p=a1*(x-y)+q;q=x-a2*y;return y}
  };
 }
 static splitter(sr,c){
  const a=this.filter(sr,c.lo),b=this.filter(sr,c.hi),align=this.filter(sr,c.hi);
  const lr=c.phase==='lr4';
  return (x,out)=>{
   const lo=a.low(x),top=(lr?a.all(x):x)-lo,mid=b.low(top);
   out[0]=lr?align.all(lo):lo;out[1]=mid;out[2]=(lr?b.all(top):top)-mid;
  };
 }
 // Windowed sinc interpolation and antialias filtering share a 16-frame
 // total delay. Unprocessed parallel bands receive the same pure delay.
 static shaper(os,drive){
  const scale=10**(drive/20),shape=x=>Math.tanh(scale*x)/scale;
  if(os===1)return drive?shape:x=>x;
  if(!drive){
   const z=new Float64Array(16);let pos=0;
   return x=>{const v=z[pos];z[pos]=x;pos=(pos+1)&15;return v};
  }
  const h=new Float64Array(16*os+1),x=new Float64Array(32),y=new Float64Array(128);
  for(let phase=0;phase<os;phase++){
   let sum=0;
   for(let i=phase;i<h.length;i+=os){
    const a=(i/os-8)*Math.PI;
    sum+=h[i]=(a?Math.sin(a)/a:1)*(.42+.5*Math.cos(a/8)+.08*Math.cos(a/4));
   }
   for(let i=phase;i<h.length;i+=os)h[i]/=sum;
  }
  let j=0,k=0;
  return value=>{
   x[j&31]=value;
   for(let phase=0;phase<os;phase++){
    let z=0,n=j;
    for(let i=phase;i<h.length;i+=os)z+=x[n--&31]*h[i];
    y[k++&127]=shape(z);
   }
   j++;
   let result=0;
   for(let i=0;i<h.length;i++)result+=h[i]*y[(k-os-i)&127];
   return result/os;
  };
 }
 constructor(sr,raw){
  const c=this.constructor.config(raw),T=this.constructor;
  this.ms=c.stereo==='ms';this.lr=T.splitter(sr,c);this.rr=T.splitter(sr,c);
  this.a=new Float64Array(4);this.b=new Float64Array(4);
  this.gr=new Float32Array(8);this.left=this.right=0;
  const active=c.lanes.slice(0,this.ms?8:4);
  const os=master=>active.some((s,i)=>(i%4===3)===master&&!s.bypass&&s.drive>0)?c.os:1;
  const bandOS=os(false),outOS=os(true);
  this.latency=(bandOS>1?16:0)+(outOS>1?16:0);
  const solo=active.some((s,i)=>i%4!==3&&s.solo);
  this.paths=Array.from({length:8},(_,i)=>{
   const n=this.ms?i:i%4,s=c.lanes[n];
   const gain=s.bypass?0:s.trim-(s.auto?T.delta(s.curve,-18):0);
   const flat=s.bypass||s.curve.every((v,j)=>v===T.axis[j]);
   const attack=Math.exp(-1/(sr*.001*s.attack)),release=Math.exp(-1/(sr*.001*s.release));
   const sat=T.shaper(i%4===3?outOS:bandOS,s.bypass?0:s.drive);
   const muted=solo&&i%4!==3&&!s.solo;
   let env=0,smooth=0;
   const base=10**(gain/20);
   if(muted)return ()=>0;
   if(flat)return x=>sat(x*base);
   return (x,peak)=>{
    env=peak+(env-peak)*(peak>env?attack:release);
    const d=T.delta(s.curve,20*Math.log10(Math.max(1e-6,env)));
    smooth=d+(smooth-d)*(d<smooth?attack:release);
    this.gr[i]=smooth;return sat(x*10**((gain+smooth)/20));
   };
  });
 }
 push(l,r){
  const a=this.a,b=this.b,ms=this.ms;
  this.lr(ms?(l+r)*.5:l,a);this.rr(ms?(l-r)*.5:r,b);
  a[3]=b[3]=0;
  for(let i=0;i<4;i++){
   const x=Math.abs(a[i]),y=Math.abs(b[i]),max=Math.max(x,y);
   const u=this.paths[i](a[i],ms?x:max),v=this.paths[i+4](b[i],ms?y:max);
   if(i<3){a[3]+=u;b[3]+=v;}
   else{this.left=ms?u+v:u;this.right=ms?u-v:v;}
  }
 }
 static process(chans,sr,config){
  if(!config?.on)return chans;
  const dsp=new this(sr,config),a=chans[0],b=chans[1]||a;
  const l=new Float32Array(a.length),r=new Float32Array(a.length);
  for(let i=0;i<a.length+dsp.latency;i++){
   dsp.push(a[i]||0,b[i]||0);
   if(i>=dsp.latency){l[i-dsp.latency]=dsp.left;r[i-dsp.latency]=dsp.right;}
  }
  return chans.length>1?[l,r]:[l];
 }
};

window.VigilioMastering=(()=>{
 'use strict';
 const T=window.VigilioMasterBands;
 const modes={truePeak:'True Peak',adaptive:'Adaptativo 8×',transparent:'Transparent',punch:'Punch',aggressive:'Aggressive',lowLatency:'Low Latency',softClip:'Soft Clip'};
 const hints={adaptive:'Interpolación 8×, anticipación mínima de 4 ms y recuperación según la reducción sostenida. Sin recorte previo.',truePeak:'Perfil original con detección 4× y anticipación ajustable.',transparent:'Anticipación mínima de 6 ms y recuperación progresiva de 105 ms o más.',punch:'Hasta 2 ms de anticipación, ataque menos anticipado y recuperación al 75 %.',aggressive:'Rodilla desde el 56 % del techo y recuperación al 55 %.',lowLatency:'Anticipación de 0,25 ms más el filtro de detección. Ajuste de monitorización.',softClip:'Rodilla suave desde el 74 % del techo antes de la protección de picos.'};
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const db=x=>20*Math.log10(Math.max(1e-6,x));
 const fmt=n=>Number.isFinite(n)?n.toFixed(2):'—';
 const clock=s=>{const ticks=Math.round(s*100);return Math.floor(ticks/6000)+':'+(ticks%6000/100).toFixed(2).padStart(5,'0')};
 const power=p=>Math.max(-70,-.691+10*Math.log10(Math.max(1e-10,p)));
 function statistics(history,report){
  const {hops,peaks,corr,reduction}=history;
  const m=[],s=[],alerts=[];let em=0,es=0,silence=-1,negative=-1,negTime=0;
  for(let i=0;i<=hops.length;i++){
   const end=i===hops.length;
   if(!end){
    em+=hops[i]-(i>=4?hops[i-4]:0);es+=hops[i]-(i>=30?hops[i-30]:0);
    m.push(i>=3?power(em/4):null);s.push(i>=29?power(es/30):null);
   }
   if(!end&&peaks[i]<.0001){if(silence<0)silence=i}
   else if(silence>=0){
    if(silence&&i-silence>=5&&!end)alerts.push([silence/10,'Silencio interior · '+fmt((i-silence)/10)+' s']);
    silence=-1;
   }
   if(!end&&corr[i]<-.25&&peaks[i]>.001){negTime++;if(negative<0)negative=i}
   else if(negative>=0){if(i-negative>=3)alerts.push([negative/10,'Correlación negativa · comprobar en mono']);negative=-1}
  }
  if(history.firstClip>=0)alerts.push([history.firstClip,'Primera muestra cerca de 0 dBFS']);
  if(report.gainReductionDb>0)alerts.push([history.maxGrSec,'Reducción máxima del limitador · '+fmt(report.gainReductionDb)+' dB']);
  if(report.samplePeakDb>-119)alerts.push([history.tpFrame/report.sr,'Pico reconstruido · '+fmt(report.truePeakDb)+' dBTP']);
  return {m,s,alerts:alerts.sort((a,b)=>a[0]-b[0]),negTime:negTime/10,gr:reduction?.map(v=>-db(1-v))};
 }
 function scope(canvas){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  g.fillStyle='#090f17';g.fillRect(0,0,w,h);g.lineWidth=1.5;
  const line=(x,y,x2,y2,c='#243347')=>{g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
  const label=(s,x,y,c='#a6bed4')=>{g.fillStyle=c;g.font='17px monospace';g.fillText(s,x,y)};
  return {g,w,h,line,label};
 }
 function historyView(canvas,data,cursor){
  const {g,w,h,line,label}=scope(canvas);
  const y=lu=>clamp(10-lu*(h-40)/48,9,h-24);
  for(const n of [0,-12,-24,-36,-48]){line(40,y(n),w,y(n));label(n,3,y(n)+5)}
  if(!data){label('Ejecuta el análisis para ver el historial',74,132);return}
  const {stats,report}=data;
  for(const [curve,color,scale] of [[stats.m,'#52dcd2',1],[stats.s,'#f0bc66',1],[stats.gr,'#fe7e9f',-2]]){
   if(!curve)continue;
   g.beginPath();g.strokeStyle=color;g.lineWidth=2.2;
   curve.forEach((v,i)=>{if(v!=null)g.lineTo(40+(i+1)*(w-40)/curve.length,y(v*scale))});g.stroke();
  }
  for(let i=0;i<5;i++)label(clock(i*report.durationSec/5),40+i*(w-40)/5,h-4);
  const x=40+cursor*(w-40);line(x,0,x,h-23,'#fff');
 }
 // FFT of a Hann-windowed stereo slice. Sum power, never phase-cancel the sides.
 const spectrumRatio=.68;
 function detail(canvas,data,cursor,fft){
  const {g,w,h,line,label}=scope(canvas),n=4096,cut=w*spectrumRatio;
  const {chans,report}=data,offset=Math.max(0,Math.min(chans[0].length-n,Math.floor(cursor*chans[0].length)-n/2));
  const {a,b,levels,bands,frequencies}=fft;
  levels.fill(0);
  for(const ch of chans){
   b.fill(0);
   for(let i=0,j=0;i<n;i++){
    a[j]=(ch[offset+i]||0)*(.5-.5*Math.cos(Math.PI*2*i/n));
    let bit=n>>1;while(j&bit){j^=bit;bit>>=1}j^=bit;
   }
   for(let size=2;size<=n;size*=2)for(let k=0;k<size/2;k++){
    const c=Math.cos(-2*Math.PI*k/size),s=Math.sin(-2*Math.PI*k/size);
    for(let i=k;i<n;i+=size){
     const j=i+size/2,x=c*a[j]-s*b[j],y=s*a[j]+c*b[j];
     a[j]=a[i]-x;b[j]=b[i]-y;a[i]+=x;b[i]+=y;
    }
   }
   for(let i=1;i<n/2;i++)levels[i]+=a[i]**2+b[i]**2;
  }
  const bin=k=>Math.max(1,Math.round(20*1000**(k/bands.length)*n/report.sr));
  for(let i=0;i<bands.length;i++){
   const start=bin(i),end=Math.min(levels.length,Math.max(start+1,bin(i+1)));
   let peak=start;
   for(let j=start+1;j<end;j++)if(levels[j]>levels[peak])peak=j;
   frequencies[i]=peak*report.sr/n;
   bands[i]=peak<end?db(4*Math.sqrt(levels[peak]/chans.length)/n):NaN;
   if(!Number.isFinite(bands[i]))continue;
   const height=clamp(1+bands[i]/90,0,1)*(h-26);
   g.fillStyle='#68b8ff';g.fillRect(i*cut/bands.length,h-25-height,cut/bands.length-2,height);
  }
  ['20','200','2k','20k'].forEach((v,i)=>label(v,i*(cut-35)/3+4,h-4));
  const cx=(cut+w)/2,cy=(h-22)/2;
  line(cx,0,cx,h-22);line(cut+8,cy,w,cy);
  let xx=0,yy=0,xy=0;g.fillStyle='#48e9ce88';
  for(let i=offset;i<offset+n;i++){
   const l=chans[0][i]||0,r=(chans[1]||chans[0])[i]||0;
   xx+=l*l;yy+=r*r;xy+=l*r;
   g.fillRect(cx+(l-r)*cy*.5,cy-(l+r)*cy*.5,2,2);
  }
  label('L/R '+fmt(xx*yy>1e-14?xy/Math.sqrt(xx*yy):null),cx-52,h-4);
 }

 function open(api){
  if(document.getElementById('vMasterLab'))return;
  const project=api.project(),d=api.panel('Mastering Lab',false),body=d.querySelector('section');
  d.id='vMasterLab';
  const add=(parent,tag,text,cls)=>{
   const node=document.createElement(tag);
   if(text!=null)node.textContent=text;
   if(cls)node.className=cls;
   parent.append(node);return node;
  };
  add(d,'style',`
   #vMasterLab[open]{display:flex;flex-direction:column;overflow:hidden;width:min(1090px,96vw);max-width:98vw;
    height:min(780px,94vh);max-height:96vh;background:#101720;border:1px solid #435369;border-radius:13px;
    box-shadow:0 20px 80px #000b;padding:0;color:#e3ebf4;font:13px/1.45 system-ui;resize:both}
   #vMasterLab header{background:#172331;padding:9px 15px;display:flex;align-items:center;justify-content:space-between}
   #vMasterLab section{display:flex;flex-direction:column;gap:11px;overflow:auto;min-height:0;padding:14px}
   #vMasterLab section>*{flex-shrink:0}
   #vMasterLab :is(.bar,label){display:flex;flex-flow:row wrap;align-items:center;gap:7px}
   #vMasterLab label{font-size:12px;color:#bed0e5}
   #vMasterLab :is(button,input,select){font:12px system-ui;padding:5px 9px;background:#1a2635;color:#e5edf7;border:1px solid #334760;border-radius:6px;min-height:28px;max-width:100%}
   #vMasterLab button{cursor:pointer}
   #vMasterLab :is(button:hover,.lit){background:#143b3c!important;color:#79f4dd!important;border-color:#329589!important}
   #vMasterLab button:disabled{opacity:.45;cursor:default}
   #vMasterLab input[type=number]{width:75px}
   #vMasterLab input[type=checkbox]{accent-color:#58dcd0;margin:0}
   #vMasterLab .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:6px}
   #vMasterLab .stats div,#vMasterLab .plate{border-radius:8px;border:1px solid #2a394b;padding:10px;background:#141f2b}
   #vMasterLab small{font:12px/1.5 system-ui;color:#a9bed3}
   #vMasterLab .stats strong{display:block;font:600 21px monospace;color:#67e6d2}
   #vMasterLab output{color:#82c7ff;font:12px/1.5 monospace}
   #vMasterLab .warn{color:#ffbf73!important}
   #vMasterLab .graphs{display:grid;grid-template-columns:1.4fr 1fr;gap:9px}
   #vMasterLab canvas{display:block;width:100%;height:auto;touch-action:none;border-radius:7px}
   #vMasterLab .plate{display:flex;flex-direction:column;gap:9px}
   #vMasterLab [hidden]{display:none!important}
   @media(max-width:760px){#vMasterLab .graphs{grid-template-columns:1fr}}
  `);
  let data=null,busy=false,abort,band=0,side=0,cursor=.5,dirty=false;
  const panel=()=>add(body,'div',null,'plate'),bar=host=>add(host,'div',null,'bar');
  const note=(par,s)=>add(par,'small',s);
  const btn=(host,s,run,active=false)=>{
   const x=add(host,'button',s,active?'lit':'');x.type='button';
   x.onclick=async()=>{try{await run()}catch(e){message(e.message,true)}};return x;
  };
  function pick(par,name,options,value,fn){
   const sel=add(add(par,'label',name),'select');
   for(const [key,label] of Object.entries(options))sel.add(new Option(label,key));
   sel.value=value;sel.onchange=()=>fn?.(sel.value);return sel;
  }
  const input=(par,name,obj,k,min,max,step,fn)=>{
   const x=add(add(par,'label',name),'input');
   if(min==null){x.type='checkbox';x.checked=!!obj[k]}
   else Object.assign(x,{type:'number',min,max,step,value:obj[k]});
   x.onchange=()=>{
    if(min==null)obj[k]=x.checked;
    else{if(Number.isFinite(x.valueAsNumber))obj[k]=clamp(x.valueAsNumber,min,max);x.value=obj[k]}
    fn?.();
   };return x;
  };
  const canvas=(host,w,h)=>Object.assign(add(host,'canvas'),{width:w,height:h});
  const tools=bar(body);
  const status=add(body,'output');status.setAttribute('role','status');
  function message(s,warn=false){status.textContent=s;status.classList.toggle('warn',warn)}
  const stats=add(body,'div',null,'stats');
  stats.title='Mediciones del último análisis sin guardar';
  const cells=['LUFS-I','LUFS-S máx','LUFS-M máx','dBTP','LRA · LU','Crest · dB','GR máx · dB','Clips'].map(label=>{
   const cell=add(stats,'div');note(cell,label);return add(cell,'strong','—');
  });
  const menu=bar(body),report=panel(),lim=panel(),dyn=panel(),codec=panel();
  const tabs=[['Informe',report],['Limitador',lim],['Multibanda',dyn],['Códec',codec]];
  function show(i){
   tabs.forEach(([,par],j)=>{par.hidden=j!==i;menu.children[j].classList.toggle('lit',i===j);menu.children[j].setAttribute('aria-pressed',String(i===j))});
  }
  tabs.forEach(([name],i)=>btn(menu,name,()=>{
   show(i);
   // Keep navigation and the selected controls together on short screens.
   if(body.clientWidth<720||body.clientHeight<520){
    const y=menu.getBoundingClientRect().top-body.getBoundingClientRect().top;
    body.scrollTop+=y-6;
   }
  }));
  const launch=fn=>{if(busy||dirty){message('Termina el análisis o aplica los cambios antes de salir.',true);return}d.close();fn()};
  btn(menu,'Cadena FX',()=>launch(api.chain));
  btn(menu,'Referencia A/B · Delta · Mono',()=>launch(api.reference));
  btn(menu,'Pruebas DSP',()=>launch(api.audit));
  const map=add(report,'output');
  const graphs=add(report,'div',null,'graphs'),traces=add(graphs,'div'),spectrum=add(graphs,'div');
  note(traces,'Historial · M turquesa · S amarillo · reducción rosa (×2)');
  const hist=canvas(traces,840,250);hist.style.cursor='crosshair';
  hist.tabIndex=0;hist.setAttribute('role','slider');
  hist.setAttribute('aria-label','Posición del análisis de sonoridad');
  hist.setAttribute('aria-valuenow','50');hist.setAttribute('aria-valuetext','Sin análisis');
  hist.onkeydown=e=>{
   if(!data)return;
   const step=(e.shiftKey?1:.1)/data.report.durationSec;
   const x={Home:0,End:1,ArrowLeft:cursor-step,ArrowRight:cursor+step}[e.key];
   if(Number.isFinite(x)){e.preventDefault();e.stopPropagation();inspect(x)}
  };
  note(spectrum,'Espectro y estéreo · ventana de 4096 muestras');
  const pane=add(spectrum,'div',null,'hw-spectrum'),scopeView=canvas(pane,600,250),hair=add(pane,'i');
  const probe=add(spectrum,'input'),reading=add(spectrum,'output',null,'hw-bin');
  Object.assign(probe,{type:'range',min:0,max:59,step:1,value:26});
  probe.setAttribute('aria-label','Banda del espectro del máster');
  scopeView.setAttribute('aria-label','Espectro a la izquierda y campo estéreo a la derecha');
  const fft={levels:new Float64Array(2048),a:new Float64Array(4096),b:new Float64Array(4096),
   bands:new Float64Array(60),frequencies:new Float64Array(60)};
  function readBand(){
   const i=+probe.value,level=fft.bands[i],hz=fft.frequencies[i];
   const info=!Number.isFinite(level)?'Fuera de la banda disponible':level<=-120?'Por debajo de −120 dBFS':
    hz.toFixed(1)+' Hz · '+level.toFixed(1)+' dBFS';
   hair.style.left=(100*spectrumRatio*(i+.5)/fft.bands.length)+'%';
   reading.textContent='B'+(i+1)+' / 60 · '+info;
   probe.setAttribute('aria-valuetext',reading.textContent);
  }
  function emptyScopes(){
   hair.hidden=probe.hidden=true;reading.textContent='';
   probe.removeAttribute('aria-valuetext');
   scopeView.removeAttribute('data-ready');
   historyView(hist,null,0);
   const {label,line}=scope(scopeView);
   line(408,0,408,225);line(419,112,590,112);line(504,10,504,215);
   label('Espectro pendiente',86,122);label('L/R',488,243);
  }
  probe.title='Pico FFT por banda · ventana Hann de 4096 muestras · potencia media entre canales. Bandas graves contiguas pueden compartir una frecuencia.';
  probe.oninput=()=>{if(data)readBand()};
  scopeView.onpointermove=scopeView.onpointerdown=e=>{
   if(!data||!e.isPrimary||!scopeView.clientWidth)return;
   const pos=e.offsetX/(scopeView.clientWidth*spectrumRatio);
   if(pos<0||pos>=1)return;
   const next=Math.floor(pos*fft.bands.length);
   if(next!==+probe.value){probe.value=next;readBand()}
  };
  const location=add(report,'output'),more=note(report,''),events=bar(report);
  function inspect(x){
   if(!data)return;
   cursor=clamp(x,0,1);
   const {stats,report:r}=data,i=Math.min(stats.m.length-1,Math.floor(cursor*r.frames*10/r.sr));
   hist.setAttribute('aria-valuenow',String(+(cursor*100).toFixed(3)));
   hist.setAttribute('aria-valuetext',clock(r.durationSec*cursor));
   historyView(hist,data,cursor);detail(scopeView,data,cursor,fft);
   hair.hidden=probe.hidden=false;scopeView.dataset.ready='';readBand();
   location.textContent=clock(r.durationSec*cursor)+'  /  M '+fmt(stats.m[i])+' · S '+fmt(stats.s[i])+' LUFS · GR '+fmt(stats.gr?.[i]||0)+' dB · L/R '+fmt(data.history.corr[i]);
  }
  hist.onpointerdown=e=>{
   const move=v=>inspect((v.offsetX/hist.clientWidth*hist.width-40)/(hist.width-40));
   hist.setPointerCapture(e.pointerId);hist.onpointermove=move;move(e);
   hist.onlostpointercapture=()=>hist.onpointermove=null;
  };
  function display(){
   const r=data.report,h=data.history;
   data.stats=statistics(h,r);
   [r.lufsI,r.durationSec>=3?r.lufsS:null,r.durationSec>=.4?r.lufsM:null,r.truePeakDb,r.lra,r.samplePeakDb-r.rmsDb,r.gainReductionDb,r.clippedSamples].forEach((v,i)=>{
    cells[i].textContent=i===7?String(v):fmt(v);
    cells[i].classList.toggle('warn',i===3&&v>r.ceilDb+.001||i===6&&v>=6||i===7&&v>0);
   });
   map.textContent=clock(r.durationSec)+' · '+r.sr+' Hz · '+r.bits+' bits · '+r.processingSummary;
   more.textContent='Pico de muestra '+fmt(r.samplePeakDb)+' dBFS · RMS '+fmt(r.rmsDb)+' dBFS · reducción media '+fmt(r.averageGrDb)+' dB · corrección final '+fmt(r.safetyGrDb)+' dB · L/R global '+fmt(h.correlation)+' · correlación negativa '+fmt(data.stats.negTime)+' s';
   events.replaceChildren();
   for(const [t,label] of data.stats.alerts.slice(0,50))btn(events,clock(t)+'  '+label,()=>inspect(t/r.durationSec));
   if(data.stats.alerts.length>50)note(events,'Se muestran los primeros 50 eventos.');
   inspect(r.gainReductionDb>0?h.maxGrSec/r.durationSec:.5);
  }
  let master,bands;
  function load(){
   const p=project.master;
   master={limiterOn:p.limiterOn!==false,limMode:modes[p.limMode]?p.limMode:'truePeak',ceilDb:p.ceilDb??-1,
    limRelease:p.limRelease??55,limLook:p.limLook??4,limAuto:p.limAuto??0,limGuard:p.limGuard??.12};
   bands=T.config(p.masterBands);dirty=false;
  }
  let audition=false,previewing=false,previewTimer;
  function restore(){
   clearTimeout(previewTimer);
   if(previewing&&api.project()===project){
    try{api.preview(null)}catch(e){message(e.message,true)}
   }
   previewing=false;
  }
  function mark(){
   dirty=true;output.disabled=json.disabled=true;
   message('Ajustes pendientes. Aplica los cambios para guardarlos.',true);
   clearTimeout(previewTimer);
   if(audition&&!busy&&api.playing())previewTimer=setTimeout(()=>{
    if(!d.open||!dirty||busy||api.project()!==project||!api.playing())return;
    try{
     api.preview({...master,masterBands:T.config(bands)});previewing=true;
     message('Escucha en vivo · aplica para guardar o cierra para revertir.');
    }catch(e){restore();message(e.message,true)}
   },65);
  }
  d.addEventListener('vd-transport-stop',()=>{
   restore();
   if(dirty)message('Escucha detenida. Los cambios siguen pendientes de aplicar.');
  });
  d.addEventListener('close',restore,{once:true});
  function clearAnalysis(){
   data=null;output.disabled=json.disabled=true;advice();
   cells.forEach(c=>{c.textContent='—';c.classList.remove('warn')});
   hist.setAttribute('aria-valuenow','50');hist.setAttribute('aria-valuetext','Sin análisis');events.replaceChildren();
   map.textContent=location.textContent=more.textContent='';
   emptyScopes();comparison.textContent='';
  }
  function save(){
   if(busy)throw Error('Espera a que termine el análisis.');
   if(api.project()!==project)throw Error('El proyecto ha cambiado.');
   const config={...master,masterBands:T.config(bands)};
   clearTimeout(previewTimer);
   if(api.playing())api.preview(config);
   else restore();
   api.update(config);previewing=false;dirty=false;clearAnalysis();
   message('Ajustes aplicados. Ejecuta una prueba para medir la nueva salida.');
  }
  function actions(host){
   const buttons=bar(host);btn(buttons,'Aplicar al máster',save,true);
   const live=add(add(buttons,'label','Escucha en vivo '),'input');
   live.type='checkbox';live.checked=audition;live.dataset.masterLive='';
   live.onchange=()=>{
    audition=live.checked;
    for(const box of d.querySelectorAll('[data-master-live]'))box.checked=audition;
    if(!audition)restore();else if(dirty)mark();
   };
   btn(buttons,'Descartar cambios',()=>{restore();load();limitUI();bandsUI();output.disabled=json.disabled=busy||!data;message('Ajustes recuperados del proyecto.')});
  }
  function limitUI(){
   lim.replaceChildren();lim.classList.add('hw-limiter');const controls=bar(lim);
   input(controls,'Limitador',master,'limiterOn',null,null,null,mark);
   pick(controls,'Perfil',modes,master.limMode,k=>{master.limMode=k;mark();limitUI()});
   note(lim,hints[master.limMode]);
   const ruler=add(lim,'div',null,'ceilingMap');
   const rail=add(ruler,'div'),reserve=add(rail,'i'),pointer=add(rail,'b');
   const scale=add(ruler,'div');
   for(let n=-12;n<=0;n+=2)add(scale,'span',String(n));
   const readout=add(ruler,'output');
   function ceiling(){
    const x=(12+master.ceilDb)*100/12;
    pointer.style.left=x+'%';reserve.style.right=(100-x)+'%';
    reserve.style.width=Math.min(x,master.limGuard*100/12)+'%';
    ruler.classList.toggle('bypassed',!master.limiterOn);
    readout.textContent=master.limiterOn?'Techo '+master.ceilDb.toFixed(2)+' dBTP · margen configurado '+master.limGuard.toFixed(2)+' dB · escala de ajuste':'Limitador desactivado';
   }
   ceiling();
   const params=bar(lim);params.classList.add('hw-trims');
   lim.onchange=ceiling;
   for(const [name,k,min,max,step] of [['Techo dBTP','ceilDb',-12,-.1,.1],['Margen dB','limGuard',0,2,.01],['Anticipación ms','limLook',1,10,.5],['Release ms','limRelease',20,500,5],['Auto %','limAuto',0,100,1]])
   {
    const cell=add(params,'div'),slider=Object.assign(document.createElement('input'),{type:'range',min,max,step,value:master[k]});
    function sync(){
     slider.value=master[k];
     slider.style.setProperty('--fill',100*(slider.valueAsNumber-min)/(max-min)+'%');
     slider.setAttribute('aria-valuetext',slider.value+' '+(name.split(' ').pop()));
    }
    const number=input(cell,name,master,k,min,max,step,()=>{sync();mark()});
    sync();
    slider.setAttribute('aria-label',k==='ceilDb'?'Deslizador de techo':'Deslizador '+name);
    slider.disabled=number.disabled=k==='limLook'&&master.limMode==='lowLatency';
    slider.oninput=()=>{master[k]=slider.valueAsNumber;number.value=slider.value;sync();mark();ceiling()};
    cell.append(slider);
   }
   note(lim,'El perfil adaptativo detecta a 8×. Los otros perfiles detectan a 4×. La reducción indica la acción del limitador y la protección final. El redondeo de Soft Clip y Aggressive se aplica antes del detector.');
   actions(lim);
  }

  function bandsUI(){
   dyn.replaceChildren();
   const options=bar(dyn);
   const redraw=()=>{mark();bandsUI()};
   input(options,'Activar',bands,'on',null,null,null,redraw);
   pick(options,'Canales',{lr:'Estéreo enlazado',ms:'Mid / Side'},bands.stereo,value=>{bands.stereo=value;side=0;redraw()});
   pick(options,'Cruces',{sum:'Suma plana',lr4:'Linkwitz-Riley 24 dB/oct'},bands.phase,value=>{bands.phase=value;mark()});
   pick(options,'Saturación',{1:'1×',2:'2×',4:'4×'},bands.os,value=>{bands.os=+value;mark()});
   input(options,'Graves Hz',bands,'lo',40,800,1,mark);
   input(options,'Agudos Hz',bands,'hi',1000,14000,1,mark);
   const targets=bar(dyn);
   if(bands.stereo==='ms')pick(targets,'Componente',{0:'Mid',1:'Side'},side,value=>{side=+value;bandsUI()});
   const n=(bands.stereo==='ms'?side*4:0)+band,l=bands.lanes[n];
   ['Graves','Medios','Agudos','Suma'].forEach((name,i)=>btn(targets,name,()=>{band=i;bandsUI()},i===band));
   const presets={
    'Lineal':x=>x,
    'Comprimir ↓':x=>x<=-18?x:-18+(x+18)*.45,
    'Comprimir ↑':x=>x>=-18?x:x+Math.min(9,(-18-x)*.35),
    'Expandir':x=>x>=-30?x:x-Math.min(18,(-30-x)*.55)
   };
   for(const [name,fn] of Object.entries(presets))btn(targets,name,()=>{l.curve=T.axis.map(fn);redraw()});
   const pair=add(dyn,'div',null,'graphs'),left=add(pair,'div'),right=add(pair,'div',null,'plate');
   const graph=canvas(left,740,285),pos=add(left,'output');
   const X=x=>45+(x+72)*8.45,Y=x=>246-(x+90)*2.23;
   let index=4;
   function paint(){
    const {g,line,label}=scope(graph);
    for(let i=-72;i<=6;i+=12){
     line(X(i),15,X(i),246);line(45,Y(i),704,Y(i));
     label(i,X(i)-11,272);label(i,4,Y(i)+4);
    }
    line(X(-72),Y(-72),X(6),Y(6),'#687a91');
    T.axis.forEach((x,i)=>{
     if(i)line(X(T.axis[i-1]),Y(l.curve[i-1]),X(x),Y(l.curve[i]),'#6cead6');
     g.beginPath();g.arc(X(x),Y(l.curve[i]),i===index?8:6,0,2*Math.PI);
     g.fillStyle=i===index?'#ffbf66':'#7de3ff';g.fill();
    });
    pos.textContent='Entrada '+T.axis[index]+' dB → Salida '+fmt(l.curve[index])+' dB';
   }
   graph.style.cursor='ns-resize';graph.tabIndex=0;graph.setAttribute('aria-label','Curva de transferencia. Izquierda y derecha eligen punto. Arriba y abajo cambian la salida.');
   const setPoint=v=>{const x=T.axis[index];l.curve[index]=clamp(Math.round(v*10)/10,Math.max(-90,x-36),Math.min(12,x+24));mark();paint()};
   graph.onkeydown=e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='ArrowUp'||e.key==='ArrowDown')setPoint(l.curve[index]+(e.key==='ArrowUp'?1:-1)*(e.shiftKey?.1:1));
    else{index=clamp(index+(e.key==='ArrowRight'?1:-1),0,8);paint()}
   };
   graph.onpointerdown=e=>{
    const x=e.offsetX*graph.width/graph.clientWidth;
    index=T.axis.reduce((j,v,i)=>Math.abs(X(v)-x)<Math.abs(X(T.axis[j])-x)?i:j,0);
    graph.setPointerCapture(e.pointerId);
    graph.onpointermove=v=>setPoint((246-v.offsetY*graph.height/graph.clientHeight)/2.23-90);
    graph.onlostpointercapture=()=>graph.onpointermove=null;graph.onpointermove(e);
   };
   paint();
   const ab=bar(right);
   if(band!==3)input(ab,'Solo',l,'solo',null,null,null,mark);
   input(ab,'Bypass',l,'bypass',null,null,null,mark);
   input(ab,'Auto a −18 dB',l,'auto',null,null,null,mark);
   const props=bar(right);
   for(const [label,key,min,max,step] of [['Ataque ms','attack',.1,150,.1],['Release ms','release',5,1500,1],['Drive dB','drive',0,24,.5],['Trim dB','trim',-24,18,.1]])input(props,label,l,key,min,max,step,mark);
   note(right,'Arrastra los puntos o usa las flechas. La diagonal mantiene el nivel. Auto compensa la curva a −18 dB. Suma procesa las tres bandas después de recombinarlas.');
   const solo=bands.lanes.slice(0,bands.stereo==='ms'?8:4).some((v,i)=>i%4!==3&&v.solo);
   if(solo&&bands.on){
    note(right,'Solo activo. También afecta a la exportación.').className='warn';
    btn(right,'Quitar todos los solos',()=>{for(const v of bands.lanes)v.solo=false;redraw()});
   }
   if(!bands.on)note(right,'Multibanda apagada. Marca Activar antes de aplicar.').className='warn';
   actions(dyn);
  }
  const range=pick(tools,'Rango',{all:'Proyecto',loop:'Loop',selection:'Selección'},'all');
  const rate=pick(tools,'Hz',{44100:'44 100',48000:'48 000',96000:'96 000'},48000);
  const bits=pick(tools,'Bits',{16:'16',24:'24',32:'32 float'},24);
  const opts={tail:0};const tail=input(tools,'Cola s',opts,'tail',0,8,.1);
  const draw=btn(tools,'Analizar sin guardar',async()=>{
   if(busy||api.playing())throw Error('Detén el transporte antes de analizar.');
   if(dirty)throw Error('Aplica o descarta los cambios pendientes.');
   if(api.project()!==project)throw Error('El proyecto ha cambiado.');
   abort=new AbortController();setBusy(true);const signal=abort.signal;
   try{
    const res=await api.render(+bits.value,+rate.value,{range:range.value,tailSec:opts.tail,mode:'master',inspect:true,signal,checkCurrent:()=>signal.throwIfAborted(),
     onStage:(name,n)=>message(({prepare:'Preparando',render:'Procesando',measure:'Midiendo'})[name]+(n!=null?' · '+Math.round(n)+' %':''))});
    if(signal.aborted||!d.open)return;
    data=res;comparison.textContent='';display();advice();show(0);
    message('Prueba terminada sin guardar. Exportar prueba utiliza este audio medido antes del dither.');
   }finally{abort=null;setBusy(false)}
  },true);
  const cancel=btn(tools,'Cancelar',()=>abort?.abort());cancel.hidden=true;
  const delivery=bar(body);
  tools.after(delivery);
  const format=pick(delivery,'Archivo',{wav:'WAV',flac:'FLAC',mp3:'MP3'},'wav',()=>{
   bitrate.parentElement.style.display=format.value==='mp3'?'':'none';
   output.textContent='Exportar prueba '+format.value.toUpperCase();
   comparison.textContent='';
  });
  format.setAttribute('aria-label','Archivo');
  const bitrate=pick(delivery,'kbps',{128:'128',192:'192',256:'256',320:'320'},320);
  bitrate.parentElement.style.display='none';
  const target=pick(delivery,'Objetivo LUFS-I',{'-9':'−9','-12':'−12','-14':'−14','-16':'−16','-18':'−18','-23':'−23'},-14,advice);
  const guide=add(delivery,'span');
  function advice(){
   if(!data){guide.textContent='';return}
   const r=data.report,delta=+target.value-r.lufsI,room=r.ceilDb-r.truePeakDb;
   guide.textContent=r.truePeakDb<=-80?'Sin señal suficiente.':'Ajuste estimado '+fmt(delta)+' dB · margen '+fmt(room)+' dBTP'+(delta>room+.01?' · excedería el techo':'');
   guide.title='Orientativo. No cambia el nivel de la mezcla.';
  }
  const json=btn(delivery,'Informe JSON',()=>{
   if(!data||dirty||busy)return;
   api.saveReport({analysis:data.report,targetLufs:+target.value,delivery:data.delivery||null});
  });
  json.disabled=true;
  const live=add(delivery,'span');
  const watch=setInterval(()=>{
   if(document.hidden||!d.open)return;
   const m=api.playing()&&window.__s3uMeters;
   live.textContent=m?'En vivo · pico '+fmt(m.peakDb)+' dB · '+fmt(m.lufs)+' LUFS aprox. · correlación '+fmt(m.corr):'';
  },160);
  d.addEventListener('close',()=>clearInterval(watch),{once:true});
  const output=btn(tools,'Exportar prueba WAV',async()=>{
   if(!data||busy||dirty)throw Error('Analiza la mezcla actual antes de guardar.');
   if(api.project()!==project)throw Error('El proyecto ha cambiado.');
   abort=new AbortController();setBusy(true);
   try{
    const result=await api.download(data,data.report.bits,data.report.sr,{format:format.value,kbps:+bitrate.value,projectName:project.name,dither:data.report.dither,signal:abort.signal});
    if(!d.open||!data)return;
    if(!result.blocked)data.delivery=result;
    if(result.encoded){
     const m=result.encoded;
     message(format.value.toUpperCase()+' descargado · '+fmt(m.lufsI)+' LUFS-I · '+fmt(m.truePeakDb)+' dBTP · Δ '+fmt(m.truePeakDb-data.report.truePeakDb)+' dBTP'+(result.overCeiling?' · Supera el techo':''),result.overCeiling);
     return;
    }
    message(result?.blocked?'Archivo bloqueado por exceso de nivel.':'Se descargó el audio de la prueba.',!!result?.blocked);
   }finally{abort=null;setBusy(false)}
  });
  output.disabled=true;
  function setBusy(value){
   busy=value;
   for(const x of [range,rate,bits,tail,draw,upload,format,bitrate,target])x.disabled=value;
   output.disabled=json.disabled=value||dirty||!data;cancel.hidden=!value||!abort;
  }
  for(const input of [range,rate,bits,tail])input.addEventListener('change',()=>{
   if(data){clearAnalysis();message('Rango o formato modificado. Vuelve a analizar.',true)}
  });
  add(codec,'b','Comprobar archivo codificado');
  note(codec,'Selecciona un archivo local AAC, M4A, MP3, FLAC o WAV de la misma prueba. Se decodifica en este navegador y se vuelve a medir sin modificar el archivo.');
  const upload=add(codec,'input');upload.type='file';upload.accept='.m4a,.mp3,.aac,.wav,.flac,audio/*';
  const comparison=add(codec,'output');
  upload.onchange=async()=>{
   const f=upload.files[0];if(!f)return;
   upload.value='';setBusy(true);comparison.textContent='Decodificando…';
   try{
    const ctx=new OfflineAudioContext(2,1,data?.report.sr||+rate.value);
    const buf=await ctx.decodeAudioData(await f.arrayBuffer());
    if(buf.numberOfChannels>2)throw Error('Se admite mono o estéreo.');
    const a=window.__vdAnalyzePcm(Array.from({length:buf.numberOfChannels},(_,i)=>buf.getChannelData(i)),buf.sampleRate);
    const r=data?.report,same=r&&Math.abs(r.durationSec-buf.duration)<.25;
    const delta=same?' · Cambio '+fmt(a.truePeakDb-r.truePeakDb)+' dBTP / '+fmt(a.lufsI-r.lufsI)+' LU':r?' · Duraciones distintas. Revisa el rango.':'';
    comparison.textContent=f.name+' · '+clock(buf.duration)+' · '+fmt(a.truePeakDb)+' dBTP · '+fmt(a.lufsI)+' LUFS-I · '+a.clippedSamples+' muestras cerca de 0 dBFS'+delta;
    comparison.className=a.truePeakDb>(r?.ceilDb??0)?'warn':'';
   }catch(e){comparison.textContent='No se pudo analizar el archivo. '+e.message}
   finally{setBusy(false)}
  };
  d.addEventListener('close',()=>{abort?.abort();data=null});
  load();limitUI();bandsUI();show(0);emptyScopes();
  map.textContent='Master FX → estéreo → saturación → multibanda opcional → limitador';
  message('Selecciona un rango y analiza la mezcla sin crear archivos.');
  d.showModal();
 }
 return {open,modes,statistics};
})();
