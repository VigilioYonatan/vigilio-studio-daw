// Development only. Install acorn@8 alongside Playwright.
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const files=new Set(),issues=[];
let keys=0;
function scan(file,source,offset=0){
 const tree=acorn.parse(source,{ecmaVersion:'latest',locations:true});
 files.add(file);
 function walk(node){
  if(!node||typeof node!=='object')return;
  if(node.type==='ObjectExpression'){
   const seen=new Map();
   for(const p of node.properties){
    if(p.type!=='Property'||(p.computed&&p.key.type!=='Literal'))continue;
    const name=String(p.key.type==='Literal'?p.key.value:p.key.name);
    const prev=seen.get(name),line=offset+p.loc.start.line;
    if(prev&&(prev.has('init')||p.kind==='init'||prev.has(p.kind))){
     issues.push(file+':'+line+' '+name+' previously at '+[...prev.values()].join(', '));
    }
    const kinds=prev||new Map();
    kinds.set(p.kind,line);seen.set(name,kinds);keys++;
   }
  }
  for(const key of Object.keys(node))if(key!=='loc')walk(node[key]);
 }
 walk(tree);
}
const html=read('index.html');
for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 const src=m[1].match(/src=["']\.\/([\w.-]+\.js)/i)?.[1];
 if(src&&!files.has(src))scan(src,read(src));
 else if(!src&&!m[1].includes('type="text/')&&m[2].trim())scan('index.html',m[2],html.slice(0,m.index).split('\n').length-1);
}
for(const file of fs.readdirSync(root))if(/^vigilio-.*\.js$/.test(file)&&!files.has(file))scan(file,read(file));
assert.deepEqual(issues,[]);
console.log(files.size,'files,',keys,'static object keys, no duplicates');
