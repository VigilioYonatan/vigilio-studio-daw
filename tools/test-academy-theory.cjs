const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
 const p=await openStudio(b,390,844,true);
 await p.click('#vdAcademy');
 await p.click('#routeWorkshops');await p.waitForSelector('#t-go',{state:'attached'});
 const results=await p.evaluate(async()=>{
 const r=document.querySelector('#vdLearn').shadowRoot,$=id=>r.getElementById(id),click=id=>$(id).click(),set=(id,v)=>{$(id).value=v;$(id).oninput()};
 const before=JSON.stringify(VigilioDAW.getProject());
 const result=[];
 // Fast forward the workshop clock to test evaluation and persistence separately from sound.
 const rand=Math.random; Math.random=()=>.75;
 window.AudioContext=class{constructor(){this.currentTime=0}async resume(){this.currentTime=0;setTimeout(()=>this.currentTime=400,0)}
 createAnalyser(){return {frequencyBinCount:2048,fftSize:4096,getFloatFrequencyData(buf){buf.fill(-75)}}}createDynamicsCompressor(){return {threshold:{},knee:{},ratio:{},attack:{},release:{},connect(){},disconnect(){}}} createGain(){return {gain:{value:1},connect(){},disconnect(){}}}
 createOscillator(){return {frequency:{}}}};
 window.vdAcademyTools.voice=()=>{};
 window.AudioContext.prototype.createGain=()=>({connect(){},disconnect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}});
 window.AudioContext.prototype.createOscillator=()=>({frequency:{},connect(){return {connect(){}}},start(){},stop(){}});
 for(let i=0;i<24;i++){
  $('lesson').value=i;$('lesson').onchange();click('t-retry');
  for(let j of [1,2]){
   if(i===0){
    if(j===1){set('t-root',5);set('t-minor',1)}
    else for(let k of [0,5,2,6])$('t-field').children[k*2+1].click()
   }else{
    click('t-prepare');
    if(i<16||i===21) click(i===2||i===6?(i===2&&j===1?'t-higher':'t-lower'):'t-minus');
    if([16,17,19,20].includes(i)){
     const buttons=$('t-editor').querySelectorAll('button'),col=i===19?6:i===17?12:16;
     const pos=i===17?2*col+col-1:i===19&&j===2?0:col+(i===19?0:i===20&&j===2?8:4);
     buttons[pos].click()
    }
    if(i===18)set('t-swing',62);
    if(i===22&&j===2)$('t-editor').querySelector('button').click();
    if(i===23){
     const rows=$('t-editor').querySelectorAll('button');rows[11].click();
     if(j===2){set('t-offset',2);$('t-editor').querySelector('button').click()}
    }
   }
   click('t-go');await new Promise(resolve=>setTimeout(resolve,60));
   if(!$('t-score').textContent.includes(j+'/3'))result.push([i+1,j,$('t-msg').textContent])
  }
  for(const k of ['a','b','x']){click('t-'+k);await new Promise(resolve=>setTimeout(resolve,48))}
  if($('t-xa').disabled)result.push([i+1,'ear']);
  click('t-xb');if(!$('t-score').textContent.includes('3/3'))result.push([i+1,'completion']);
 }
 Math.random=rand;if(before!==JSON.stringify(VigilioDAW.getProject()))result.push('project changed');
 return result
});console.log(results);if(results.length)throw Error('Workshop mismatch');
 await p.reload();await p.waitForFunction(()=>window.__vdIdbRestored);
 await p.evaluate(()=>document.querySelector('#vdAcademy').click());
 const panel=p.locator('#vdLearn');
 await panel.locator('#routeWorkshops').evaluate(button=>button.click());
 await panel.locator('#t-score').waitFor({state:'attached'});
 assert.match(await panel.locator('#score').textContent(),/24 talleres/);
 assert.deepEqual(errors,[]);
 console.log('24 workshops · 48 guided challenges · 24 ear tests · persistence OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
