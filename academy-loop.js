/* Academy v324 */
// One render in flight and at most one queued loop. AudioContext owns the timing.
window.vdLessonLoop=function({panel,tools,context,stopAll,say,paint,position,clear}){
 let active,pending,latest,frame,version=0,busy=false,enabled=false;
 function release(voice){
  if(!voice)return;
  voice.src.onended=null;voice.src.stop();voice.src.disconnect()
 }
 function stop(){
  version++;enabled=false;latest=null;cancelAnimationFrame(frame);
  release(active);release(pending);active=pending=null;clear();say('')
 }
 function promote(now){
  if(!pending||now<pending.at)return;
  active.src.disconnect();active=pending;pending=null;
  paint(active.score);say('Sonando · '+active.score.bpm+' BPM')
 }
 function tick(){
  if(!active)return;
  const now=active.ctx.currentTime;
  promote(now);
  position((Math.max(0,now-active.at)/active.src.buffer.duration)%1,active.score);
  frame=requestAnimationFrame(tick)
 }
 async function render(score,loop){
  const id=++version;
  if(busy){latest={score,loop};return}
  busy=true;
  try{
   const ctx=context();await ctx.resume();if(id!==version)return;
   say('Preparando…');
   const channels=await tools.previewTheory(score);
   if(id!==version||!panel.isConnected)return;
   const src=ctx.createBufferSource(),buf=ctx.createBuffer(2,channels[0].length,44100);
   channels.forEach((c,i)=>buf.copyToChannel(c,i));
   src.buffer=buf;src.loop=loop;src.connect(ctx.destination);
   const now=ctx.currentTime;
   promote(now);
   if(active){
    // Preserve an imminent handoff and edit the loop that follows it.
    if(pending&&pending.at<now+.015)promote(pending.at);
    const length=active.src.buffer.duration;
    const at=pending?.at??(active.at+Math.max(1,Math.ceil((now+.015-active.at)/length))*length);
    if(pending)release(pending);else active.src.stop(at);
    pending={src,at,ctx,score};src.start(at);
    say('Cambio al empezar la siguiente vuelta')
   }else{
    const at=now+.018;
    active={src,at,ctx,score};paint(score);
    src.onended=()=>{if(active?.src===src&&!pending){stop();say('Fin de la escucha')}};
    src.start(at);say('Sonando · '+score.bpm+' BPM');tick()
   }
  }catch(e){if(id===version){stop();say(e.message)}}
  finally{busy=false;if(latest){const request=latest;latest=null;render(request.score,request.loop)}}
 }
 return {stop,
  play(score,loop){stopAll();if(!score.tracks.length)return;enabled=true;return render(score,loop)},
  update(score,loop){
   if(!score.tracks.length||enabled&&!loop)stop();
   if(!active)paint(score);
   if(enabled)render(score,loop)
  },
  current:()=>active?.score
 }
};
