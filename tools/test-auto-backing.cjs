const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await openStudio(b,1440,880,false);
  const html=fs.readFileSync(__dirname+'/../index.html','utf8').replace('window.VigilioDAW={',
   'window.qa={UI,stableBacking,backingPlan,rehearsalFor,rehearsalBuffers,prepareRehearsal,clearRehearsal,rehearsalBudget};window.VigilioDAW={');
  await p.route('http://127.0.0.1/',r=>r.fulfill({body:html,contentType:'text/html;charset=utf-8'}));
  await p.reload();
  await p.waitForFunction(()=>window.qa&&window.__vdIdbRestored);
  await p.waitForTimeout(400);
  console.log(await p.evaluate(async()=>{
   const check=(v,msg)=>{if(!v)throw Error(msg)};
   const P=VigilioDAW.getProject(),s=s3SerumApi;
   const track=P.tracks.find(t=>t.kind==='serum');
   qa.UI.selTrack=0;
   P.bpm=120;P.tempoMap=[];P.bars=2;P.loopOn=true;P.loopStart=0;P.loopEnd=2;
   P.tracks=Array.from({length:32},(_,i)=>({...structuredClone(track),id:'auto'+i,devices:[],mute:false,arm:i===1,solo:false,busId:null,vol:.03}));
   P.clips=P.tracks.map((tr,i)=>{
    const st=P.serumStates[tr.id]=s.initialSynthState();
    Object.assign(st.patch,{Auni:4,Arand:0,Aphase:i*5,Alevel:68,F1on:1,Aroute:1});
    return {id:tr.id,track:i,kind:'midi',start:0,len:1,notes:[{s:0,d:6,p:40+i,v:86}]};
   });
   P.clips[2].playMidiExpression=true;
   P.clips[3].notes[0].prob=30;
   P.serumStates.auto4.patch.noiseOn=1;
   P.serumStates.auto5.routes=[['MW','Alevel',20]];
   const items=qa.backingPlan(P,0,2);
   check(items?.length===26,'eligibility '+items?.length);
   check(items.every(x=>x.clip.track>=6),'unsafe backing');
   const ctx=vdGetMasterCtx();
   await qa.prepareRehearsal(()=>{},0,false,false,items);
   const size=qa.rehearsalBuffers.size;
   check(size===26,'not prepared '+size);
   const tr=P.tracks[6],c=P.clips[6],get=()=>qa.rehearsalFor(ctx,P,tr,c,0,1);
   check(get(),'missing');
   tr.arm=true;check(!get(),'armed');tr.arm=false;
   qa.UI.selTrack=6;check(!get(),'selection');qa.UI.selTrack=0;
   check(get(),'selection recovery');
   c.notes[0].p++;check(!get()&&qa.rehearsalBuffers.size===size-1,'edited note');
   const checkbox=document.getElementById('vdAutoBacking');
   checkbox.checked=false;checkbox.onchange();
   check(!qa.rehearsalBuffers.size,'disable');
   qa.clearRehearsal();
   check(qa.rehearsalBudget()===64*1048576,'reset');
   function automation(n,fast){
    const param=()=>({value:0,setValueCurveAtTime(a){this.samples=a.slice()}});
    const bank=Array.from({length:n},(_,i)=>({spread:n===1?0:i*2/(n-1)-1,gain:{gain:param()}}));
    const cut=param(),res=param();
    const filter={parameters:(c,q)=>[[cut,c,'cut'],[res,q,'q']]};
    if(fast)filter.cutParam=cut;
    const v={p:{...P.serumStates.auto6.patch,Amode:0,matrixDetail:1},t:0,n:55,vel:100,banks:[{o:'A',bank}],filt:{F1:{filter}}};
    const routes=[['LFO1','F1cut',20],['LFO1','Alevel',-18]];
    s.scheduleVoiceAutomation(ctx,v,v.p,routes,0,3,()=>null);
    return [cut,...bank.map(b=>b.gain.gain)].map(p=>p.samples);
   }
   let points=0;
   for(const n of [1,2,3,8,16,32]){
    const ref=automation(n,false),actual=automation(n,true);
    for(const [i,lane] of ref.entries()){
     check(lane?.length>16&&lane.length===actual[i]?.length&&lane.every((x,j)=>x===actual[i][j]),'curve '+n+' '+i);
     points+=lane.length;
    }
   }
   return {size,points};
  }));
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
