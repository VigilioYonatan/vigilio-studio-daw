'use strict';
// Desde la raíz de vigilio-studio. Usa el mismo entorno aislado que las pruebas del DAW.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {chromium,openStudio,settle,errors} = require(path.resolve('tools/studio-test-page.cjs'));

async function main(){
 const [input,out] = process.argv.slice(2);
 assert(input && out,'Uso: node piano.cjs ejemplo.json carpeta-nueva');
 const spec = JSON.parse(fs.readFileSync(input,'utf8').replace(/^\uFEFF/,''));
 const {bpm,bars,root,scale,notes,instrument='serum'} = spec;
 assert(['serum','vpiano'].includes(instrument),'Elige serum o vpiano');
 assert(Number.isInteger(bpm) && bpm>=40 && bpm<=240,'BPM fuera de rango');
 assert(Number.isInteger(bars) && bars>=1 && bars<=8,'Usa de 1 a 8 compases');
 assert(Number.isInteger(root) && root>=0 && root<=11 && typeof scale==='string','Revisa raíz y escala');
 assert(Array.isArray(notes) && notes.length && notes.length<=256,'Revisa la cantidad de notas');
 for(const n of notes){
  assert(Array.isArray(n) && n.length===4 && n.every(Number.isFinite),'Cada nota requiere inicio, duración, MIDI y velocidad');
  const [s,d,p,v] = n;
  assert(s>=0 && d>0 && s+d<=bars*16 && Number.isInteger(p) && p>=0 && p<=127 &&
   Number.isInteger(v) && v>0 && v<=127,'Nota fuera del clip o del rango MIDI');
 }
 assert(!fs.existsSync(out),'Elige una carpeta nueva para conservar los renders anteriores');
 const browser = await chromium.launch({args:['--mute-audio']});
 try{
  const page = await openStudio(browser,1440,960,false);
  const result = await page.evaluate(async spec=>{
   const daw=window.VigilioDAW;
   daw.createNewProjectBySpec('empty_master',spec.bpm);
   const project=daw.getProject();
   if(project.clips.length || project.tracks.length || project.tsNum!==4 || project.tsDen!==4)
    throw Error('Se necesita la sesión de prueba vacía en 4/4');
   daw.setOctaveStd('c4');
   if(spec.instrument==='vpiano')daw.addVInstTrack('vpiano','concert');
   else daw.addTrack('serum');
   if(project.tracks.length!==1 || project.clips.length)throw Error('Se esperaba una pista vacía');
   const clip={id:'academy-example',track:0,kind:'midi',start:0,len:spec.bars,
    name:spec.title||'Ejemplo',scaleRoot:spec.root,scaleMode:spec.scale,
    notes:spec.notes.map(([s,d,p,v])=>({s,d,p,v,prob:100}))};
   project.clips.push(clip);
   project.loopStart=0;project.loopEnd=spec.bars;
   daw.openClipInDetailView(clip);
   const {chans}=await daw.renderMasterAudioBuffer(32,48000,{range:'loop',mode:'master',normalize:false,tailSec:0});
   let peak=0;
   for(const channel of chans)for(const x of channel)peak=Math.max(peak,Math.abs(x));
   if(!Number.isFinite(peak)||peak<1e-5||peak>=1)throw Error('Comprueba silencio, valores no finitos o saturación');
   const blob=daw.encodeWavChannels(chans,48000,32);
   const audio=await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result.split(',')[1]);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
   });
   return {audio,frames:chans[0].length,peak,bpm:project.bpm,clip,instrument:project.tracks[0].pluginId||project.tracks[0].kind};
  },spec);
  await settle(page);
  await page.locator('#vdPrZoomFitBtn').evaluate(button=>button.click());
  await settle(page);
  assert.equal(result.bpm,bpm);
  assert(Math.abs(result.frames-48000*bars*240/bpm)<=1,'Duración inesperada');
  assert.equal(await page.inputValue('#vdPrRoot'),String(root));
  assert.equal(await page.inputValue('#vdPrScale'),scale);
  const png=await page.locator('#vdPrScroll').screenshot({timeout:5000});
  assert.deepEqual(errors,[]);
  const {audio,...data}=result;
  fs.mkdirSync(out);
  fs.writeFileSync(path.join(out,'piano.png'),png);
  fs.writeFileSync(path.join(out,'audio.wav'),Buffer.from(audio,'base64'));
  fs.writeFileSync(path.join(out,'clip.json'),JSON.stringify({...data,sampleRate:48000,meter:'4/4'},null,2));
  console.log(out,result.frames,'frames');
 }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1});
