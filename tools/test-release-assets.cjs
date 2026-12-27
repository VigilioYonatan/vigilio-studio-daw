const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const scope='https://example.test/vigilio-studio-daw/';
const ctx={URL,crypto:require('node:crypto').webcrypto,self:{registration:{scope},addEventListener(){}}};
const script=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const release=vm.runInNewContext(script+'\n;({verifyAsset,CORE_ASSETS,LESSONS,VERSION})',ctx);
(async()=>{
 const files=[...release.CORE_ASSETS,...release.LESSONS];
 for(const url of files){
  const name=url.slice(scope.length)||'index.html';
  const data=fs.readFileSync(path.join(root,name));
  assert.ok(await release.verifyAsset(url,new Response(data),release.VERSION),name);
 }
 console.log('Release',release.VERSION,files.length,'PWA assets with matching release markers');
})().catch(e=>{console.error(e);process.exitCode=1});