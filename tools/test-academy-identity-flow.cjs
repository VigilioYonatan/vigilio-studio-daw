const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch();
 try{
  const p=await openStudio(b,390,844);
  await p.click('#vdAcademy');await p.click('#identity');await p.waitForSelector('#dna-own',{state:'attached'});
  const result=await p.locator('#dna').evaluate(async el=>{
 const r=el.getRootNode(),q=k=>r.getElementById('dna-'+k),before=JSON.stringify(VigilioDAW.getProject()),check=(v,k)=>{if(!v)throw Error(k+' '+q('msg').textContent)};
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){return this.context instanceof OfflineAudioContext?start.apply(this,args):start.call(this,0,0,.01)};
 for(let i=0;i<6;i++){q('instrument').value=i;await q('native').onclick();check(/▶|✓/.test(q('msg').textContent),'instrument '+i)}
 q('generate').click();let branches=q('branches').textContent;
 q('generate').click();check(branches===q('branches').textContent&&q('branches').children.length===3,'seed');
 q('branches').children[1].lastElementChild.click();await q('store').onclick();q('reset').click();
 q('list').querySelectorAll('button')[1].click();
 check(!window.vdSoundContext(),'privacy');q('share').checked=true;check(window.vdSoundContext().academyIdentity,'opt-in');
 await q('print').onclick();check(q('bank').children.length,'print');q('clear').click();
 for(let i=0;i<3;i++){
  q('ep').children[i].children[0].click();q('ep').children[i].children[1].click()
 }
 const create=URL.createObjectURL;let zip;
 URL.createObjectURL=b=>{if(b.type==='application/zip')zip=b;return create(b)};
 HTMLAnchorElement.prototype.click=()=>{};
 await q('zip').onclick();check(zip?.size>1e6,'zip');
 const tail=new TextDecoder().decode(await zip.slice(-2000).arrayBuffer());
 for(const name of ['Aurora','Fracture','Afterimage'])for(const ext of ['Master.wav',name+'.mid',name+'.vdawpack'])check(tail.includes(name+'/'+ext),ext);
 check(before===JSON.stringify(VigilioDAW.getProject()),'mutation');
 return zip.size
});console.log(result);assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})