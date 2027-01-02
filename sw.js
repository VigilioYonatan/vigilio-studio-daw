/* Offline assets and user-approved updates for Vigilio DAW */
const CACHE_PREFIX = 'vigilio-studio-';
const VERSION = 326;
const CACHE_NAME = CACHE_PREFIX + 'v' + VERSION;
const STATE_CACHE = CACHE_PREFIX + 'installation';
const STATE_URL = new URL('./.vigilio-installation', self.registration.scope).href;
const APP_URL = self.registration.scope;
const INDEX_URL = new URL('./index.html', APP_URL).href;
const HELP_URL = new URL("./vigilio-help.js", self.registration.scope).href;
const REFERENCE_URL = new URL("./vigilio-reference-lab.js", APP_URL).href;
const DSP_URL = new URL("./vigilio-synth-dsp.js", APP_URL).href;
const DESIGN_URL = new URL("./vigilio-synth-design.js", APP_URL).href;
const ENGINE_URL = new URL("./vigilio-synth-engine.js", APP_URL).href;
const LAB_URL = new URL("./vigilio-synth-lab.js", APP_URL).href;
const BANK_URL = new URL("./vigilio-synth-bank.js", self.registration.scope).href;
const WIND_ENGINE_URL = new URL('./vigilio-wind-engine.js', APP_URL).href;
const ART_URL = new URL('./vigilio-instrument-art.js', APP_URL).href;
const INSPECTOR_URL = new URL('./vigilio-inspector.js', APP_URL).href;
const RACKS_URL = new URL('./vigilio-midi-racks.js', APP_URL).href;
const REMIX_URL = new URL('./vigilio-remix.js', APP_URL).href;
const MASTERING_URL = new URL('./vigilio-mastering.js', APP_URL).href;
const MIX_URL = new URL('./vigilio-mix.js', APP_URL).href;
const MODULATION_URL = new URL('./vigilio-modulation.js', APP_URL).href;
const PROJECT_TABS_URL = new URL('./vigilio-workspace.js', APP_URL).href;
const SESSION_URL = new URL('./vigilio-session.js', APP_URL).href;
const STREAM_URL = new URL('./vigilio-stream.js', APP_URL).href;
const PERFORMANCE_URL = new URL('./vigilio-performance.js', APP_URL).href;
const GUITAR_URL = new URL('./vigilio-guitar-pro.js', APP_URL).href;
const PIANO_URL = new URL('./vigilio-piano.js', APP_URL).href;
const ORCHESTRA_URL = new URL('./vigilio-orchestral-strings.js', APP_URL).href;
const WOODWINDS_URL = new URL('./vigilio-woodwinds.js', APP_URL).href;
const BRASS_URL = new URL('./vigilio-brass.js', APP_URL).href;
const NATIVE_BANK_URL = new URL("./vigilio-native-bank.js", self.registration.scope).href;
// Optional lessons join this release only after the user opens them.
const LESSONS = new Set(['theory.html','academy-decisions.js','academy-brief.js','academy-pulse.js','academy-loop.js','academy-onenote.js','academy-study.js','academy-context.js','academy-musical.js','academy-production-study.js','academy-lab.js','academy-01.js','academy-02.js','academy-03.js','academy-03.5.js','academy-04.js','academy-05.js','academy-06.js','academy-07.js','academy-08.js','academy-09.js','academy10/course.html','academy10/recap.js','academy10/practice.js','academy10/practice.css'].map(file=>new URL(file,APP_URL).href));
const EXTRA = new Map(['Runtime','guide','export','record','drum-patterns','drum-designer','drum-workshop'].map(k=>[new URL('vigilio-'+k.toLowerCase()+'.js',APP_URL).href,k]));
const CODECS=new Map(Object.entries({
  "assets/codecs/lame-1.2.7.js": "0be202ec162aa3042d5c5c4e6288ad326cff8cec7312c2894a0a91ad2f9aeda1",
  "assets/codecs/libflac.min.wasm.js": "76892e974c95adc489910bc991e1d234bb48fb9f1bcc3f76ab471a1493c30f7e",
  "assets/codecs/libflac.min.wasm.wasm": "dd145880539e836501e3c779aae19e0d3915a90fbf83b50c8a5cde819c6450b0"
}).map(([file,hash])=>[new URL(file,APP_URL).href,hash]));
const CODEC_WORKER=new URL('./vigilio-codecs.js',APP_URL).href;
// Cache the catalog during installation. Only parse it after an explicit search.
const SEARCH_ASSETS=['academy.js','academy-search.js','academy-search-data.js'].map(file=>new URL(file,APP_URL).href);
const CORE_ASSETS = [
  ...SEARCH_ASSETS,
  ...CODECS.keys(),CODEC_WORKER,
  ...EXTRA.keys(),
  APP_URL, HELP_URL, BANK_URL, NATIVE_BANK_URL, WIND_ENGINE_URL, BRASS_URL, WOODWINDS_URL, ORCHESTRA_URL, PIANO_URL, PERFORMANCE_URL, REMIX_URL, MASTERING_URL, MIX_URL, MODULATION_URL, PROJECT_TABS_URL, SESSION_URL, STREAM_URL, RACKS_URL, INSPECTOR_URL, GUITAR_URL, ART_URL, DSP_URL, DESIGN_URL, ENGINE_URL, LAB_URL, REFERENCE_URL,
  ...['manifest.webmanifest','vigilio-produccion-musical.md',
      'assets/brand/logo-light.png','assets/brand/logo-dark.png',
      'assets/brand/favicon-light.png','assets/brand/favicon-dark.png',
      /* PWA icon: DAW */ 'assets/brand/icon-any-192.png','assets/brand/icon-any-512.png',
      'assets/brand/icon-maskable-192.png','assets/brand/icon-maskable-512.png']
    .map(name => new URL('./' + name, self.registration.scope).href)
];

async function matchesRelease(response, version) {
  if (!response?.ok) return false;
  const marker = '<meta name="vigilio-release" content="v' + version + '">';
  return (await response.clone().text()).includes(marker);
}

async function verifyAsset(url, response, version) {
  if (!response?.ok) return false;
  if(url===CODEC_WORKER)return (await response.clone().text()).startsWith('/* Vigilio codecs v'+version+' */');
  if(CODECS.has(url)){
    const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
    return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===CODECS.get(url);
  }
  if (/\/academy(?:-lab|-decisions|-brief|-pulse|-loop|-onenote|-study|-context|-musical|-production-study|-search(?:-data)?|-0(?:[1-9]|3\.5))?\.js$/.test(url)) return (await response.clone().text()).startsWith('/* Academy v'+version+' */');
  if (url.endsWith('/theory.html') || url.includes('/academy10/')) return (await response.clone().text()).startsWith((url.endsWith('.html')?'<!--':'/*')+' Academy v'+version+' ');
  if (url === APP_URL) return matchesRelease(response, version);
  if (EXTRA.has(url)) return (await response.clone().text()).startsWith('/* Vigilio '+EXTRA.get(url)+' v'+version+' */');
  if (url === REFERENCE_URL) return (await response.clone().text()).startsWith("/* Vigilio Reference Lab v"+version+" */");
  if (url === DSP_URL) return (await response.clone().text()).startsWith("/* Vigilio Synth DSP v"+version+" */");
  if (url === DESIGN_URL) return (await response.clone().text()).startsWith("/* Vigilio Synth Design v"+version+" */");
  if (url === ENGINE_URL) return (await response.clone().text()).startsWith("/* Vigilio Synth Engine v"+version+" */");
  if (url === LAB_URL) return (await response.clone().text()).startsWith("/* Vigilio Synth Lab v"+version+" */");
  if (url === WIND_ENGINE_URL) return (await response.clone().text()).startsWith("/* Vigilio Wind Engine v"+version+" */");
  if (url === ART_URL) return (await response.clone().text()).startsWith("/* Vigilio Instrument Art v"+version+" */");
  if (url === INSPECTOR_URL) return (await response.clone().text()).startsWith("/* Vigilio Inspector v"+version+" */");
  if (url === RACKS_URL) return (await response.clone().text()).startsWith("/* Vigilio MIDI Racks v"+version+" */");
  if (url === REMIX_URL) return (await response.clone().text()).startsWith("/* Vigilio Remix v"+version+" */");
  if (url === MASTERING_URL) return (await response.clone().text()).startsWith("/* Vigilio Mastering v"+version+" */");
  if (url === MIX_URL) return (await response.clone().text()).startsWith("/* Vigilio Mix v"+version+" */");
  if (url === MODULATION_URL) return (await response.clone().text()).startsWith("/* Vigilio Modulation v"+version+" */");
  if (url === PROJECT_TABS_URL) return (await response.clone().text()).startsWith("/* Vigilio Workspace v"+version+" */");
  if (url === SESSION_URL) return (await response.clone().text()).startsWith("/* Vigilio Session v"+version+" */");
  if (url === STREAM_URL) return (await response.clone().text()).startsWith("/* Vigilio Stream v"+version+" */");
  if (url === PERFORMANCE_URL) return (await response.clone().text()).startsWith("/* Vigilio Performance v"+version+" */");
  if (url === GUITAR_URL) return (await response.clone().text()).startsWith("/* Vigilio Guitar Pro v"+version+" */");
  if (url === PIANO_URL) return (await response.clone().text()).startsWith("/* Vigilio Piano v"+version+" */");
  if (url === ORCHESTRA_URL) return (await response.clone().text()).startsWith("/* Vigilio Orchestral Strings v"+version+" */");
  if (url === WOODWINDS_URL) return (await response.clone().text()).startsWith("/* Vigilio Woodwinds v"+version+" */");
  if (url === BRASS_URL) return (await response.clone().text()).startsWith("/* Vigilio Brass v"+version+" */");
  if (url === NATIVE_BANK_URL) return (await response.clone().text()).startsWith('/* Vigilio · Bancos nativos v'+version+'.');
  if (url === BANK_URL) return (await response.clone().text()).split(/\r?\n/,1)[0] === "/* Vigilio Synth · Factory Collection 1 · v"+version;
  if (url === HELP_URL) return (await response.clone().text()).startsWith("/* Vigilio Help Catalog v"+version+" */");
  if (url.endsWith('.png')) {
    const bytes = new Uint8Array(await response.clone().arrayBuffer());
    return bytes.length > 24 && [137,80,78,71,13,10,26,10].every((value, i) => bytes[i] === value);
  }
  if (url.endsWith('.md')) return /^# /m.test(await response.clone().text());
  try {
    const manifest = await response.clone().json();
    return !!manifest.start_url && Array.isArray(manifest.icons) && manifest.icons.length > 0;
  } catch {
    return false;
  }
}

async function isComplete(name) {
  const version = Number(/^vigilio-studio-v(\d+)$/.exec(name || '')?.[1]);
  if (!Number.isInteger(version)) return false;
  const assets = (version<163?[...CORE_ASSETS,...LESSONS]:CORE_ASSETS).filter(url => (version>=306||!SEARCH_ASSETS.includes(url)) && (version>=268||url!==CODEC_WORKER&&!CODECS.has(url)) && (version>=260||!EXTRA.has(url)) && (version>=259||url!==STREAM_URL&&url!==SESSION_URL) && (version >= 233 || url !== DESIGN_URL) && (version >= 232 || url !== ENGINE_URL) && (version >= 230 || url !== REMIX_URL) && (version >= 229 || url !== MASTERING_URL) && (version >= 228 || url !== MIX_URL) && (version >= 212 || url !== INSPECTOR_URL) && (version >= 199 || url !== RACKS_URL) && (version >= 196 || url !== MODULATION_URL) && (version >= 195 || url !== PERFORMANCE_URL) && (version >= 192 || url !== ART_URL) && (version >= 189 || url !== GUITAR_URL) && (version >= 188 || url !== PIANO_URL) && (version >= 187 || url !== ORCHESTRA_URL) && (version >= 185 || (url !== WIND_ENGINE_URL && url !== WOODWINDS_URL)) && (version >= 184 || url !== BRASS_URL) && (version >= 168 || !url.endsWith('/theory.html')) && (version >= 167 || url !== LAB_URL) && (version >= 161 || !url.includes('/academy10/')) && (version >= 160 || !url.endsWith('/academy-09.js')) && (version >= 159 || !url.endsWith('/academy-08.js')) && (version >= 149 || !/\/academy-0[567]/.test(url)) && (version >= 147 || !/\/academy-0[34]/.test(url)) && (version >= 145 || !/\/academy(?:-0[12])?\.js$/.test(url)) && (version >= 127 || url !== HELP_URL) && (version >= 142 || url !== BANK_URL) && (version >= 143 || url !== NATIVE_BANK_URL));
  if(version<326)assets.splice(assets.indexOf(PROJECT_TABS_URL),1);
  if(version<325){
    for(let i=assets.length-1;i>=0;i--)if(EXTRA.get(assets[i])?.startsWith('drum-'))assets.splice(i,1);
  }
  const responses = await Promise.all(assets.map(url => caches.match(url,{cacheName:name})));
  const valid = await Promise.all(responses.map((response,i) => verifyAsset(assets[i],response,version)));
  return valid.every(Boolean);
}

async function previousCache() {
  const state = await caches.match(STATE_URL,{cacheName:STATE_CACHE});
  const metadata = await state?.json().catch(() => null);
  if (metadata?.active === CACHE_NAME && await isComplete(metadata.previous)) return metadata.previous;
  if (metadata?.active !== CACHE_NAME && await isComplete(metadata?.active)) return metadata.active;
  const candidates = (await caches.keys())
    .map(name => ({name,version:Number(/^vigilio-studio-v(\d+)$/.exec(name)?.[1])}))
    .filter(item => Number.isInteger(item.version) && item.version < VERSION)
    .sort((a,b) => b.version-a.version);
  for (const candidate of candidates) if (await isComplete(candidate.name)) return candidate.name;
  return null;
}

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
  if (event.data?.type === 'GET_VERSION' && event.ports?.[0]) {
    event.ports[0].postMessage({cache:CACHE_NAME});
  }
});

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache=await caches.open(CACHE_NAME);
    // Publish the navigation entry last. Retain the previous complete install on error.
    const pending=CORE_ASSETS.filter(url=>url!==APP_URL);
    async function install(url){
      const response=await fetch(url,{cache:'reload'});
      if(!await verifyAsset(url,response,VERSION))throw Error('Incomplete Vigilio asset: '+url);
      await cache.put(url,response);
    }
    await Promise.all(Array.from({length:4},async()=>{while(pending.length)await install(pending.shift())}));
    await install(APP_URL);
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const previous = await previousCache();
    const state = await caches.open(STATE_CACHE);
    await state.put(STATE_URL,new Response(JSON.stringify({active:CACHE_NAME,previous}),{
      headers:{'Content-Type':'application/json'}
    }));
    // CacheStorage is shared by installations on one origin. Remove only this scope's assets.
    for (const key of await caches.keys()) {
      if (!/^vigilio-studio-v\d+$/.test(key)||key===CACHE_NAME||key===previous) continue;
      const cache = await caches.open(key);
      const ownApp = await cache.match(APP_URL);
      if (!ownApp) continue;
      await Promise.all([...CORE_ASSETS,...LESSONS].map(url => cache.delete(url)));
      if (!(await cache.keys()).length) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

const clientReleases = new Map();

function rememberClient(id, release) {
  if (!id || !release) return;
  clientReleases.delete(id);
  clientReleases.set(id,release);
  if (clientReleases.size > 64) clientReleases.delete(clientReleases.keys().next().value);
}

let selecting;
function selectRelease(){
 if(!selecting)selecting=checkRelease().finally(()=>{selecting=null});
 return selecting;
}
async function checkRelease() {
  const active = await Promise.all(CORE_ASSETS.map(url => caches.match(url,{cacheName:CACHE_NAME})));
  if (active.every(response => response?.ok)) return CACHE_NAME;
  return previousCache();
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const location = url.origin + url.pathname;
  const key = location === INDEX_URL ? APP_URL : location;
  if (key.startsWith(APP_URL) && /^academy-audio\/(?:03|03\.5)\/[1-9]\d{0,2}\.js$/.test(key.slice(APP_URL.length))){
    event.respondWith((async()=>{
      const cache=await caches.open('vigilio-academy-pairs-v1');
      const saved=await cache.match(key);
      if(saved)return saved;
      const res=await fetch(event.request);
      if(res.ok&&res.headers.get('content-type')?.includes('javascript')&&(await res.clone().text()).startsWith('window.vdCourseAudio(')){
        try{await cache.put(key,res.clone())}catch{}
      }
      return res;
    })());
    return;
  }
  if (key.startsWith(APP_URL) && /^academy-0(?:3|3\.5|[4-7])-audio\.js$/.test(key.slice(APP_URL.length))) {
    event.respondWith((async()=>{
      const cache=await caches.open('vigilio-academy-recordings-v1');
      const saved=await cache.match(key);
      if(saved)return saved;
      const res=await fetch(event.request);
      if(res.ok&&res.headers.get('content-type')?.includes('javascript')){
        try{await cache.put(key,res.clone())}catch{}
      }
      return res
    })());
    return
  }
  if (key.startsWith(APP_URL+'academy10/voice/') && key.endsWith('.mp3')) {
    event.respondWith((async()=>{
      const saved=await caches.match(key,{cacheName:'vigilio-mastery-voices-161'});
      if(!saved)return fetch(event.request);
      const range=event.request.headers.get('range');
      if(!range)return saved;
      const m=/^bytes=(\d+)-(\d*)$/.exec(range);
      if(!m)return fetch(event.request);
      const blob=await saved.blob(),start=+m[1],end=Math.min(blob.size-1,m[2]?+m[2]:blob.size-1);
      if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
      return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Accept-Ranges':'bytes'}});
    })());
    return;
  }
  const lesson = LESSONS.has(key);
  if (!lesson && !CORE_ASSETS.includes(key)) return;
  event.respondWith((async () => {
    const navigation = key === APP_URL;
    const clientId = navigation ? (event.resultingClientId || event.clientId) : event.clientId;
    const established = !navigation && clientReleases.get(clientId);
    const release = established || await selectRelease();
    if (release) {
      rememberClient(clientId,release);
      const saved=await caches.match(key,{cacheName:release});
      if(saved)return saved;
      if(!lesson)return Response.error();
      const version=Number(release.split('-v').pop());
      try{
        const response=await fetch(key,{cache:'no-cache',redirect:'error'});
        if(await verifyAsset(key,response,version)){
          try{await (await caches.open(release)).put(key,response.clone())}catch{/* Quota exhausted. Serve online. */}
          return response;
        }
      }catch{/* Offline or incomplete deployment. Never mix assets from two releases. */}
      if(key.endsWith('/theory.html') || key.endsWith('/course.html'))return new Response(
        '<!doctype html><html lang="es"><meta charset="utf-8"><style>body{font:14px/1.5 system-ui;background:#101720;color:#e4f6ff}button{font:inherit;padding:8px}</style><p>Esta ruta aún no está disponible aquí. Conéctate para abrir el módulo por primera vez.</p><button onclick="location.reload()">Reintentar</button></html>',
        {status:503,headers:{'Content-Type':'text/html;charset=utf-8'}});
      return Response.error();
    }
    // With no complete cache, leave the server response uncached. Only install publishes a release.
    try { return await fetch(event.request); }
    catch { return Response.error(); }
  })());
});
