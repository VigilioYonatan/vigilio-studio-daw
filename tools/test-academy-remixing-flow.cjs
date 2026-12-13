const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#remixing');await p.waitForSelector('#rx-own',{state:'attached'});
  const result=await p.locator('#rx').evaluate(async el=>{
 const root=el.getRootNode(),q=k=>root.getElementById('rx-'+k);
 const before=JSON.stringify(VigilioDAW.getProject());
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(){return start.call(this,0,0,.01)};
 const hear=async b=>{await b.onclick();for(let i=0;i<150&&!q('msg').textContent.startsWith('✓');i++)await new Promise(ok=>setTimeout(ok,10));if(!q('msg').textContent.startsWith('✓'))throw Error(q('msg').textContent)};
 for(const k of ['original','e','f','fault','clean'])await hear(q(k));
 for(const b of [...q('blind').children].slice(0,3))await hear(b);
 q('blind').children[3].click();
 if(!q('score').textContent.includes('1/24'))throw Error('ABX');
 await q('print').onclick();if(q('bank').children.length!==2)throw Error('bank');
 q('clear').click();q('projects').children[0].click();
 let wav;
 const create=URL.createObjectURL;
 URL.createObjectURL=b=>{if(b.size>1e6)wav=b;return create(b)};
 HTMLAnchorElement.prototype.click=()=>{};
 await q('wav').onclick();if(!wav)throw Error(q('msg').textContent);
 const header=new DataView(await wav.slice(0,44).arrayBuffer());
 if(header.getUint32(24,true)!==48000||header.getUint16(34,true)!==24||Math.abs(wav.size-44-Math.round(64*240/174*48000)*6)>100)throw Error('format '+wav.size);
 const size=wav.size;
 wav=null;await q('part').onclick();
 if(!wav||Math.abs(wav.size-44-Math.round(16*240/174*48000)*6)>100)throw Error('stem');
 const input=new DataTransfer();input.items.add(new File([wav],'loop.wav',{type:'audio/wav'}));
 q('file').files=input.files;await q('file').onchange();
 if(!q('input').textContent.includes('loop.wav'))throw Error('import');
 await hear(q('own'));
 const pending=q('full').onclick();q('stop').click();await pending;
 if(q('msg').textContent)throw Error('cancel');
 if(window.vdSoundContext())throw Error('opt in');
 q('share').checked=true;if(!window.vdSoundContext()?.academyRemix)throw Error('agent');
 if(before!==JSON.stringify(VigilioDAW.getProject()))throw Error('mutation');
 return size
});console.log(result);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})