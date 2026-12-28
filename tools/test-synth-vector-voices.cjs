const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
const runtime=read('vigilio-runtime.js');
const scalar=vm.runInNewContext('('+runtime.slice(runtime.indexOf('function scalarUnison'),runtime.indexOf(' function register()',runtime.indexOf('function scalarUnison')))+')');
const instantiate=src=>new WebAssembly.Instance(new WebAssembly.Module(Buffer.from(src.match(/const vector='([^']+)'/)[1],'base64'))).exports;
const dsp=instantiate(read('vigilio-synth-dsp.js'));
const state=new Float64Array(dsp.memory.buffer);
const tables=new Float32Array(state.buffer);
for(let i=4096;i<36864;i++)tables[i]=Math.sin(i*.14)*.5+Math.cos(i*.17)*.12;
let cases=0;
for(const slot of [0,3,7])for(let count=0;count<=32;count++){
 const base=1024+128*slot;
 for(let k=0;k<count;k++)state.set([4095.9-k*6.1,1.5+52*k,.15*k,-.12*k],base+k*4);
 const reference=state.slice(),refTables=new Float32Array(reference.buffer);
 for(const frames of [1,127,128,255,512]){
  scalar(reference,refTables,slot,count,frames);
  dsp.unisonBlock(slot,count,frames);
  assert.deepEqual(state.subarray(0,frames*2),reference.subarray(0,frames*2));
  assert.deepEqual(state.subarray(base,base+128),reference.subarray(base,base+128));
  cases++;
 }
}
console.log({cases});
if(process.env.VD_COMPARE_VECTOR){
 const previous=instantiate(require('node:child_process').execFileSync('git',['show',process.env.VD_COMPARE_VECTOR+':vigilio-synth-dsp.js'],{encoding:'utf8'}));
 new Float64Array(previous.memory.buffer).set(state);
 for(const n of [1,2,3,4,8,16,32]){
  const median=kernel=>{
   const timings=[];
   for(let r=0;r<9;r++){
    const t=performance.now();
    for(let i=0;i<3000;i++)kernel.unisonBlock(0,n,128);
    timings.push(performance.now()-t);
   }
   return timings.sort((a,b)=>a-b)[4].toFixed(2);
  };
  console.log(n,median(previous),median(dsp));
 }
}
