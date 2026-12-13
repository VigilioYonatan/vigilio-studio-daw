const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#workflow');await p.waitForSelector('#wf-own',{state:'attached'});
  const result=await p.locator('#wf').evaluate(async el=>{
 const root=el.getRootNode(),q=k=>root.getElementById('wf-'+k),project=()=>JSON.stringify(VigilioDAW.getProject()),before=project();
 const test=(b,k)=>{if(!b)throw Error(k+' '+q('msg').textContent)};
 const create=URL.createObjectURL;let blob;
 URL.createObjectURL=b=>{if(b.type!=='text/javascript')blob=b;return create(b)};
 HTMLAnchorElement.prototype.click=()=>{};
 q('read').click();test(q('report').textContent.includes('pistas'),'report');
 await q('backup').onclick();test(blob?.size>100,'backup');
 const real=await vdAcademyTools.workflowInspect(blob);test(real.name===VigilioDAW.getProject().name,'real');
 await q('template').onclick();test((await vdAcademyTools.workflowInspect(blob)).routes===2,'bus');
 await q('pack').onclick();test((await vdAcademyTools.workflowInspect(blob)).routes===2,'pack');
 await q('bounce').onclick();test(q('null').textContent.includes('máxima 0'),'null');
 const sr=8000,n=sr*182,a=new Float32Array(n);a[n-8]=.75;
 const f=new File([vdAcademyTools.masterWav([a,a],sr,24,{dither:false})],'long.wav',{type:'audio/wav'});
 const dt=new DataTransfer();dt.items.add(f);q('file').files=dt.files;await q('file').onchange();
 const result=q('analysis').textContent;test(result.includes('182.0 s')&&result.includes('-2.5 dBFS'),'scan '+result);
 test(!window.vdSoundContext(),'share');q('share').checked=true;test(window.vdSoundContext()?.academyWorkflow,'opt-in');
 q('why').value='Cierre';await q('version').onclick();test(q('history').children.length===1,'version');
 for(let j=0;j<3;j++){q('songs').children[j].children[0].click();q('songs').children[j].children[1].click()}
 const reports=[];
 for(const k of ['export','zip']){
  blob=null;await q(k).onclick();test(blob?.size>1e6,k);
  const tail=new TextDecoder().decode(await blob.slice(-2800).arrayBuffer());
  test((tail.match(/Mix.wav/g)||[]).length===(k==='export'?3:1),k+' files');
  if(k==='zip')test((tail.match(/Stems\//g)||[]).length===7,'stems');
  reports.push(blob.size)
 }
 test(before===project(),'changed');return {reports,result}
});console.log(result);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})