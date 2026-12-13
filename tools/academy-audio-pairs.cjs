// Keep the two published archives available to older installed players.
// Split the original encoded A/B takes without decoding or transcoding them.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'..');
function pairs(code,write=false){
 const out=path.join(base,'academy-audio',code);
 if(write)fs.mkdirSync(out,{recursive:true});
 const archive=fs.readFileSync(path.join(base,'academy-'+code+'-audio.js'),'utf8');
 const original=JSON.parse(archive.slice(archive.indexOf('['),archive.lastIndexOf(']')+1));
 assert.equal(original.length,code==='03'?100:200);
 const clips=[];
 for(let i=0;i<original.length;i+=2){
  const file=path.join(out,(i/2+1)+'.js');
  const source='window.vdCourseAudio("'+code+'",'+(i/2)+','+JSON.stringify(original.slice(i,i+2))+');\n';
  if(write)fs.writeFileSync(file,source);
  assert.equal(fs.readFileSync(file,'utf8')===source,true,'Audio pair mismatch: '+file);
  clips.push(...JSON.parse(source.slice(source.indexOf('['),source.lastIndexOf(']')+1)));
 }
 assert.deepEqual(clips,original);
 return clips;
}
module.exports=pairs;
if(require.main===module)for(const code of ['03','03.5']){
 console.log(code,pairs(code,process.argv.includes('--write')).length,'unchanged clips');
}
