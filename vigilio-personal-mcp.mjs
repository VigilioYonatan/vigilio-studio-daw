import http from 'node:http';
import {createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const versions=['2025-11-25','2025-06-18','2025-03-26'];
const schema=(properties={},required=[])=>({type:'object',properties,required,additionalProperties:false});
const text={type:'string'}, integer={type:'integer',minimum:0,maximum:1000000};
const namedReads=new Map([
 ['get_project_summary','project.summary'],['inspect_track','track.inspect'],['inspect_device','device.inspect'],
 ['analyze_master','master.analyze'],['run_diagnostics','qa.integrity']
]);
const permissions=new Set(['read','arrangement','instruments','effects','mixer','automation','analysis','transport','workspace','export']);
const operationId=/^[a-zA-Z][a-zA-Z0-9_.-]{0,95}$/;
const slice={offset:integer,limit:{type:'integer',minimum:1,maximum:32}};
const tools=[
 ['get_capabilities','Buscar operaciones musicales reales.',schema({...slice,query:text,permission:{enum:[...permissions]},catalog:{type:'boolean'}})],
 ['get_project_summary','Consultar sesión y revisión.',schema()],
 ['search_parameters','Consultar parámetros por familia.',schema({...slice,family:text,query:text},['family'])],
 ['inspect_track','Consultar pista por ID.',schema({...slice,trackId:text},['trackId'])],
 ['inspect_device','Consultar efecto de pista por ID.',schema({...slice,trackId:text,deviceId:text},['trackId','deviceId'])],
 ['query_production','Consultar una operación de lectura publicada.',schema({name:text,args:{type:'object'}},['name'])],
 ['execute_batch','Enviar un lote validado. Vigilio aplica o solicita confirmación según la autorización.',schema({batch:{type:'object'}},['batch'])],
 ['get_plan_status','Consultar el resultado de una vista previa de esta sesión.',schema({planId:text},['planId'])],
 ['analyze_master','Obtener métricas locales de hasta cuatro compases.',schema({bars:{type:'number',minimum:.25,maximum:4}})],
 ['run_diagnostics','Consultar integridad de proyecto y medios.',schema()]
].map(([name,description,inputSchema])=>({name,description,inputSchema}));
const toolSchemas=new Map(tools.map(tool=>[tool.name,tool.inputSchema]));
const MAX=420*1024;
function validateArgs(tool,args){
 if(!args||typeof args!=='object'||Array.isArray(args))return false;
 if(!tool.required.every(key=>Object.hasOwn(args,key)))return false;
 return Object.entries(args).every(([key,value])=>{
  if(!Object.hasOwn(tool.properties,key))return false;
  const rule=tool.properties[key];
  if(rule.enum)return rule.enum.includes(value);
  if(rule.type==='integer'&&!Number.isInteger(value))return false;
  if(rule.type==='number'||rule.type==='integer')return Number.isFinite(value)&&value>=rule.minimum&&value<=rule.maximum;
  if(rule.type==='object')return !!value&&typeof value==='object'&&!Array.isArray(value);
  return typeof value===rule.type;
 });
}
function permitted(pairing,name,args){
 if(name==='get_capabilities'||name==='search_parameters'||name==='get_plan_status')return true;
 if(name==='execute_batch'){
  const operations=args.batch.operations, after=args.batch.after??[];
  return Array.isArray(operations)&&operations.length>0&&operations.length<=128&&operations.every(entry=>pairing.operations.has(entry?.op))&&
   Array.isArray(after)&&after.length<=2&&after.every(entry=>pairing.operations.has(entry?.op));
 }
 return pairing.operations.has(name==='query_production'?args.name:namedReads.get(name));
}
function matches(value,expected){
 const a=Buffer.from(value||''),b=Buffer.from(expected);
 return a.length===b.length&&timingSafeEqual(a,b);
}
async function json(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw Error('Se requiere application/json.');
 let size=0;const parts=[];
 for await(const chunk of req){
  size+=chunk.length;
  if(size>MAX)throw Error('Solicitud demasiado grande.');
  parts.push(chunk);
 }
 const data=JSON.parse(Buffer.concat(parts).toString('utf8'));
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Objeto requerido.');
 return data;
}
export function createVigilioGateway({allowedOrigin,browserKey,agentKey,hosts,enrollmentFile}){
 if(typeof browserKey!=='string'||typeof agentKey!=='string'||browserKey.length<32||agentKey.length<32||browserKey===agentKey)throw Error('Usa dos credenciales distintas de al menos 32 caracteres.');
 if(allowedOrigin!=='null'&&new URL(allowedOrigin).origin!==allowedOrigin)throw Error('Origen de Vigilio inválido.');
 if(!hosts?.length)throw Error('Configura los hosts autorizados.');
 const pending=new Map();
 let pairing=null, lastSeen=0, calls=[], waiter=null;
 const revoked=new Map();
 const leaseMs=35000;
 const fingerprint=token=>createHmac('sha256',browserKey).update(allowedOrigin+'\n'+token).digest('hex');
 let enrollment=null;
 if(enrollmentFile){
  try{enrollment=JSON.parse(readFileSync(enrollmentFile,'utf8'));}
  catch(error){if(error.code!=='ENOENT')throw error;}
 }
 function saveEnrollment(value){
  if(enrollmentFile){
   mkdirSync(dirname(enrollmentFile),{recursive:true});
   const next=enrollmentFile+'.next';
   writeFileSync(next,JSON.stringify(value),{mode:0o600});
   renameSync(next,enrollmentFile);
  }
  enrollment=value;
 }
 function matchesEnrollment(auth){
  if(!enrollment||enrollment.expires<=Date.now()||!auth?.startsWith('Bearer vd1_'))return false;
  return matches(fingerprint(auth.slice(7)),enrollment.digest);
 }
 function complete(id,value){
  const job=pending.get(id);
  if(job){pending.delete(id);clearTimeout(job.timer);job.resolve(value);}
 }
 function unpair(){
  if(pairing){revoked.set(pairing.id,Date.now());if(revoked.size>64)revoked.delete(revoked.keys().next().value);}
  waiter?.finish({});
  pairing=null;lastSeen=0;
  for(const id of pending.keys())complete(id,{error:'Sesión de Vigilio desconectada.'});
 }
 function dispatch(){
  if(!waiter)return;
  for(const [id,job] of pending){
   if(job.dispatched)continue;
   job.dispatched=true;
   waiter.finish({id,name:job.name,args:job.args});
   return;
  }
 }
 const server=http.createServer(async(req,res)=>{
  const send=(code,data)=>{
   res.statusCode=code;res.setHeader('Cache-Control','no-store');
   if(data===undefined){res.end();return;}
   res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));
  };
  const path=req.url;
  const browser=['/vigilio/poll','/vigilio/reply','/vigilio/disconnect','/vigilio/remember','/vigilio/forget'].includes(path);
  if(!hosts.includes(req.headers.host)){send(403,{error:'Host rechazado.'});return;}
  if(browser){
   if(req.headers.origin!==allowedOrigin){send(403,{error:'Origen rechazado.'});return;}
   res.setHeader('Access-Control-Allow-Origin',allowedOrigin);res.setHeader('Vary','Origin');
   if(req.method==='OPTIONS'){
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
    send(204);return;
   }
  }else if(path!=='/mcp'){send(404);return;}
  else if(req.headers.origin!==undefined){send(403,{error:'Origen rechazado.'});return;}
  const auth=req.headers.authorization;
  const master=matches(auth,'Bearer '+(browser?browserKey:agentKey));
  const remembered=browser&&!master&&matchesEnrollment(auth);
  if(!master&&!remembered){send(401,{error:'Credencial inválida.'});return;}
  if(req.method!=='POST'){res.setHeader('Allow','POST');send(405);return;}
  try{
   const body=await json(req);
   if(browser){
    if(typeof body.pair!=='string'||!/^[a-f0-9-]{36}$/.test(body.pair)){send(400,{error:'ID de conexión inválido.'});return;}
    if(pairing&&Date.now()-lastSeen>leaseMs)unpair();
    if(path==='/vigilio/remember'){
     if(!master||pairing?.id!==body.pair){send(403,{error:'Vincula el navegador primero.'});return;}
     const token='vd1_'+randomBytes(32).toString('hex'), expires=Date.now()+90*24*60*60*1000;
     saveEnrollment({digest:fingerprint(token),expires,scopes:[...pairing.permissions],operations:[...pairing.operations]});
     send(200,{token,expires});return;
    }
    if(path==='/vigilio/forget'){
     saveEnrollment(null);
     if(pairing&&(pairing.id===body.pair||remembered&&pairing.remembered))unpair();
     send(200,{ok:true});return;
    }
    if(path==='/vigilio/disconnect'){
     if(pairing?.id===body.pair)unpair();
     send(200,{ok:true});return;
    }
    if(revoked.has(body.pair)){send(409,{error:'Conexión revocada.'});return;}
    const newPair=path==='/vigilio/poll'&&!pairing;
    if(newPair){
     const requested=body.permissions,operations=body.operations;
     if(!Array.isArray(requested)||!requested.length||requested.length>permissions.size||!requested.every(p=>permissions.has(p))||
        !Array.isArray(operations)||operations.length>256||!operations.every(op=>typeof op==='string'&&operationId.test(op))){
      send(400,{error:'Permisos de vinculación inválidos. Actualiza Vigilio y el gateway.'});return;
     }
     if(remembered&&(!requested.every(scope=>enrollment.scopes.includes(scope))||
       !operations.every(op=>enrollment.operations.includes(op)))){send(403,{error:'La vinculación no incluye esos permisos.'});return;}
     pairing={id:body.pair,permissions:new Set(requested),operations:new Set(operations),remembered};
    }
    if(pairing?.id!==body.pair||pairing.remembered!==remembered){send(409,{error:'No se puede usar esa sesión de Vigilio.'});return;}
    lastSeen=Date.now();
    if(path==='/vigilio/reply'){
     if(!pending.get(body.id)?.dispatched){send(200,{ignored:true});return;}
     complete(body.id,body.result);
     send(200,{ok:true});return;
    }
    if(waiter){send(409,{error:'Ya hay una consulta pendiente.'});return;}
    const cancel=()=>{
     clearTimeout(timer);
     if(waiter?.finish===finish)waiter=null;
    };
    const finish=data=>{cancel();if(!res.destroyed)send(200,data);};
    const timer=setTimeout(()=>finish({}),Math.min(8000,body.wait===true&&!newPair?8000:1));
    res.once('close',cancel);
    waiter={finish};
    dispatch();
    return;
   }
   const answer=result=>send(200,{jsonrpc:'2.0',id:body.id,result});
   const fault=(code,message)=>send(200,{jsonrpc:'2.0',id:body.id??null,error:{code,message}});
   if(body.jsonrpc!=='2.0'||typeof body.method!=='string'){fault(-32600,'Invalid Request');return;}
   if(!Object.hasOwn(body,'id')){send(202);return;}
   if(body.method==='initialize'){
    const requested=body.params?.protocolVersion;
    answer({protocolVersion:versions.includes(requested)?requested:versions[0],capabilities:{tools:{}},serverInfo:{name:'vigilio-personal',version:'1.2.0'}});
    return;
   }
   if(body.method==='ping'){answer({});return;}
   if(body.method==='tools/list'){answer({tools});return;}
   if(body.method!=='tools/call'){fault(-32601,'Method not found');return;}
   const {name,arguments:args={}}=body.params||{};
   const tool=toolSchemas.get(name);
   if(!tool||!validateArgs(tool,args)){fault(-32602,'Invalid tool or arguments');return;}
   const now=Date.now();
   if(pairing&&now-lastSeen>leaseMs)unpair();
   const finish=value=>answer({isError:!!value?.error,content:[{type:'text',text:JSON.stringify(value??{error:'Sin respuesta.'})}]});
   calls=calls.filter(t=>now-t<60000);
   if(!pairing||pending.size>=4||calls.length>=40){finish({error:'Conecta Vigilio o espera a que terminen las solicitudes anteriores.'});return;}
   calls.push(now);
   if(!permitted(pairing,name,args)){finish({error:'Permiso requerido para esta operación.'});return;}
   const id=randomUUID();
   const result=await new Promise(resolve=>{
    const timer=setTimeout(()=>complete(id,{error:'Tiempo de respuesta agotado.'}),22000);
    pending.set(id,{name,args,resolve,timer,dispatched:false});
    dispatch();
   });
   finish(result);
  }catch(error){if(!res.writableEnded)send(400,{error:String(error.message).slice(0,180)});}
 });
 server.requestTimeout=30000;
 server.on('close',unpair);
 return server;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.VIGILIO_PORT||8787);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Puerto inválido.');
 const app=createVigilioGateway({
  allowedOrigin:process.env.VIGILIO_ORIGIN||'null',
  browserKey:process.env.VIGILIO_BROWSER_KEY,agentKey:process.env.VIGILIO_AGENT_KEY,
  enrollmentFile:process.env.VIGILIO_ENROLLMENT_FILE||(process.env.LOCALAPPDATA&&join(process.env.LOCALAPPDATA,'Vigilio-MCP','enrollment-'+port+'.json')),
  hosts:(process.env.VIGILIO_HOSTS||('127.0.0.1:'+port)).split(',').map(s=>s.trim())
 });
 app.listen(port,'127.0.0.1',()=>console.log('Vigilio MCP · http://127.0.0.1:'+port+'/mcp'));
}
