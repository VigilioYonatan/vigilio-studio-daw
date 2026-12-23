// Dev only. npm install --no-save --package-lock=false assemblyscript@0.28.9
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const entry=path.join(__dirname,'../vigilio-synth-dsp.js');
const compiler=path.join(path.dirname(require.resolve('assemblyscript/package.json')),'bin/asc.js');
const file=path.join(__dirname,'synth-vector.ts');
const bytes=execFileSync(process.execPath,[compiler,file,'--enable','simd','--runtime','stub','--noAssert','--initialMemory','3','--maximumMemory','3','-O3','-o']);
const wasm=new WebAssembly.Module(bytes);
if(WebAssembly.Module.imports(wasm).length)throw Error('Unexpected WASM imports');
const src=fs.readFileSync(entry,'utf8');
if(!src.includes("const vector='"))throw Error('Missing vector payload');
fs.writeFileSync(entry,src.replace(/const vector='[^']*'/,"const vector='"+bytes.toString('base64')+"'"));
console.log(bytes.length,'bytes');
