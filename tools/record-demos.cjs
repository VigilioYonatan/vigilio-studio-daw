const assert = require('node:assert/strict');
const {execFileSync, spawnSync} = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require(process.env.VD_PW || 'playwright');

const root = path.join(__dirname, '..');
const viewport = {width: 1440, height: 900};
const output = path.join(root, 'media', 'tutoriales');
const themes = path.join(root, 'media', 'temas');
const instruments = path.join(root, 'media', 'instrumentos');
const mime = {'.html':'text/html; charset=utf-8', '.png':'image/png', '.js':'text/javascript', '.webmanifest':'application/manifest+json'};
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const file = path.resolve(root, (url.pathname === '/' ? '/index.html' : url.pathname).slice(1));
  if (!file.startsWith(root + path.sep)) { response.writeHead(404).end(); return; }
  try {
    const data = await fs.readFile(file);
    response.writeHead(200, {'Content-Type': mime[path.extname(file)] || 'application/octet-stream'}).end(data);
  } catch {
    response.writeHead(404).end();
  }
});

function installCapture() {
  const sinks = new WeakMap();
  const connected = new WeakSet();
  const connect = AudioNode.prototype.connect;

  function sinkFor(context) {
    if (!sinks.has(context)) sinks.set(context, context.createMediaStreamDestination());
    return sinks.get(context);
  }

  // Mirror the output of this disposable browser session into the recording.
  AudioNode.prototype.connect = function(destination, ...args) {
    const result = connect.call(this, destination, ...args);
    const outputIndex = args[0] ?? 0;
    if (destination instanceof AudioDestinationNode && this.context instanceof AudioContext &&
        outputIndex === 0 && !connected.has(this)) {
      connect.call(this, sinkFor(this.context), outputIndex, 0);
      connected.add(this);
    }
    return result;
  };

  let recorder;
  let chunks;
  window.tutorialAudio = {
    async start() {
      const context = window.vdGetMasterCtx();
      await context.resume();
      chunks = [];
      recorder = new MediaRecorder(sinkFor(context).stream, {mimeType:'audio/webm;codecs=opus'});
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.start();
    },
    end() {
      return new Promise((resolve, reject) => {
        recorder.onerror = reject;
        recorder.onstop = () => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks, {type:recorder.mimeType}));
        };
        recorder.stop();
      });
    }
  };
}

async function initialize(page, base) {
  await page.addInitScript(installCapture);
  await page.goto(base);
  await page.waitForFunction(() => window.__vdIdbRestored && window.VigilioDAW);
  await page.evaluate(() => {
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    if (!document.querySelector('#vdStudioDialogModal')?.classList.contains('hidden')) {
      document.querySelector('#vdDlgCancelBtn')?.click();
    }
    VigilioDAW.loadTemplate('dnb');
    VigilioDAW.setTheme('dark');
    const caption = document.createElement('div');
    caption.id = 'tutorial-caption';
    caption.style.cssText = 'position:fixed;z-index:200000;bottom:20px;left:22px;max-width:90vw;padding:10px 15px;border-radius:9px;border:1px solid #57c8ff;background:#101b28;color:#f4f9ff;font:700 18px system-ui;box-shadow:0 3px 18px #000a;pointer-events:none';
    document.body.append(caption);
    document.addEventListener('pointerdown', event => {
      const ring = document.createElement('i');
      ring.style.cssText = 'position:fixed;z-index:200001;width:30px;height:30px;pointer-events:none;box-sizing:border-box;border:3px solid #6fe4ff;border-radius:50%;box-shadow:0 0 10px #07121f;transform:translate(-50%,-50%);left:' + event.clientX +'px;top:' + event.clientY + 'px';
      document.body.append(ring);
      ring.animate([{opacity:1},{opacity:0,scale:1.6}], {duration:550}).finished.then(() => ring.remove());
    }, true);
  });
}

async function step(page, text) {
  await page.locator('#tutorial-caption').evaluate((caption, value) => { caption.textContent = value; }, text);
  await page.waitForTimeout(950);
}

async function focusClip(page, kind) {
  return page.evaluate(type => {
    const studio = VigilioDAW;
    const project = studio.getProject();
    const clip = project.clips.find(item => project.tracks[item.track]?.kind === type && item.notes?.length);
    if (!clip) throw Error('No hay clip de ejemplo para ' + type);
    studio.openClipInDetailView(clip);
    return clip.id;
  }, kind);
}

const demo = {
  '01-piano-roll': async page => {
    const id = await focusClip(page, 'serum');
    await step(page, 'Piano Roll · Abre un clip MIDI');
    await page.locator('#vdTabDevRoll').click();
    const pitches = () => page.evaluate(clipId => VigilioDAW.getProject().clips.find(clip => clip.id === clipId).notes.map(note => note.p), id);
    const before = await pitches();
    await step(page, 'Pulsa +8va para transponer la frase');
    await page.locator('#vdPrOctUp').click();
    assert.deepEqual(await pitches(), before.map(pitch => Math.min(96, pitch + 12)));
    await page.locator('#vdPrZoomFitBtn').click();
    await step(page, 'Play Clip · Escucha el cambio en bucle');
    await page.locator('#vdPrPlayBtn').click();
    await page.waitForTimeout(4200);
    await page.locator('#vdPrPlayBtn').click();
  },
  '02-drum-rack': async page => {
    await focusClip(page, 'drum');
    await step(page, 'Drum Rack · Selecciona y escucha un pad');
    await page.locator('#vdTabDevDrum').click();
    await page.locator('#vdDetailStrip [data-dsdev]').filter({hasText:/Drum Rack/i}).click({modifiers:['Alt']});
    await page.locator('#vdDrumModePads').click();
    await page.locator('#vdDrumPads [data-pad]').first().click();
    await page.waitForTimeout(450);
    await page.locator('#vdDrumPads [data-pad="2"]').click();
    await step(page, '16 Steps · Activa un golpe en la rejilla');
    await page.locator('#vdDrumModeSteps').click();
    const cell = page.locator('#vdDrumSteps [data-stcell="42:6"]');
    const before = await cell.evaluate(el => el.classList.contains('on'));
    await cell.click();
    assert.equal(await cell.evaluate(el => el.classList.contains('on')), !before);
    await step(page, 'Play · Comprueba el patrón en el arreglo');
    await page.locator('#vdPlayBtn').click();
    await page.waitForFunction(() => VigilioDAW.getPlaybackState().playing);
    await page.waitForTimeout(4100);
    await page.locator('#vdStopBtn').click();
  },
  '03-synth-filtro': async page => {
    await focusClip(page, 'serum');
    await step(page, 'Vigilio Synth · Abre el preset Reese');
    await page.locator('#vdTabDevSerum').click();
    const knob = page.locator('[data-knob="F1cut"]:visible').first();
    const dial = knob.locator('.dial');
    await dial.waitFor({state:'visible'});
    const before = await knob.locator('.kval').textContent();
    await step(page, 'Cutoff · Arrastra hacia arriba para abrir el filtro');
    await dial.scrollIntoViewIfNeeded();
    const box = await dial.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 - 38, {steps:12});
    await page.mouse.up();
    assert.notEqual(await knob.locator('.kval').textContent(), before);
    await step(page, 'Reproduce el arreglo y escucha el nuevo timbre');
    await page.locator('#vdPlayBtn').click();
    await page.waitForFunction(() => VigilioDAW.getPlaybackState().playing);
    await page.waitForTimeout(4200);
    await page.locator('#vdStopBtn').click();
  },
  '04-eq-y-exportacion': async page => {
    await focusClip(page, 'serum');
    await step(page, 'Device Chain · Abre EQ Eight en la pista Reese');
    await page.locator('#vdTabDockChain').click();
    const eq = page.locator('[data-dsdev]').filter({hasText:'EQ Eight'}).first();
    await eq.click({modifiers:['Alt']});
    const panel = page.locator('.vd-pwin:visible').filter({hasText:'EQ Eight'}).first();
    await panel.waitFor({state:'visible'});
    const power = panel.locator('[data-pwin-pwr]').first();
    const trackEq = () => page.evaluate(() => VigilioDAW.getProject().tracks.find(track => track.name.startsWith('Reese')).devices.find(device => device.type === 'eq8').on);
    const original = await trackEq();
    await page.locator('#vdPlayBtn').click();
    await page.waitForFunction(() => VigilioDAW.getPlaybackState().playing);
    await step(page, 'Bypass · Compara la pista con y sin EQ');
    await power.click();
    assert.equal(await trackEq(), !original);
    await page.waitForTimeout(1700);
    await power.click();
    assert.equal(await trackEq(), original);
    await page.waitForTimeout(1500);
    await page.locator('#vdStopBtn').click();
    await page.evaluate(() => VigilioDAW.closeAllFloatingPlugins());
    await step(page, 'Exportar · Genera el master WAV a 48 kHz y 24 bits');
    await page.locator('#vdExportDdBtn').click();
    const [file] = await Promise.all([
      page.waitForEvent('download', {timeout:45000}),
      page.getByRole('menuitem', {name:/Master WAV 24-bit · 48 kHz/}).click()
    ]);
    assert.match(file.suggestedFilename(), /\.wav$/i);
    const wav = await fs.readFile(await file.path());
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.readUInt16LE(22),2);
    assert.equal(wav.readUInt32LE(24),48000);
    assert.equal(wav.readUInt16LE(34),24);
    await step(page, 'Descarga verificada · WAV estéreo de 48 kHz y 24 bits');
  },
  '05-cambiar-tema': async page => {
    const showMixer = () => page.locator('#vdViewMixBtn').click();
    const openThemes = async () => {
      await page.locator('#vdTopOverflowBtn').click();
      await page.locator('#vdSettingsBtn').click();
    };
    const applyTheme = async (name, tone) => {
      await page.locator('#vdThemeGrid [data-set-theme="' + name + '"]').click();
      await page.waitForFunction(({name,tone}) =>
        document.body.dataset.theme === name &&
        document.getElementById('vdStudioFavicon').href.endsWith('favicon-' + tone + '.png'),
        {name,tone});
      await page.locator('#vdSettingsClose').click();
      await page.locator('.vd-studio-mark-' + tone).waitFor({state:'visible'});
    };
    const captureMixer = async filename => {
      await page.locator('#tutorial-caption').evaluate(el => { el.hidden = true; });
      await page.mouse.move(1430,20);
      await page.waitForTimeout(1500);
      await page.screenshot({path:path.join(themes,filename),animations:'disabled'});
      await page.locator('#tutorial-caption').evaluate(el => { el.hidden = false; });
    };
    await showMixer();
    await captureMixer('grafito-studio.png');
    await step(page, 'Abre Más herramientas y elige Temas');
    await openThemes();
    await step(page, 'Elige Light Mode para cambiar a claro');
    await applyTheme('light','light');
    await captureMixer('light-mode.png');
    await step(page, 'Vuelve a Temas y elige Grafito Studio');
    await openThemes();
    await applyTheme('dark','dark');
    await step(page, 'El logo y el favicon acompañan al tema del estudio');
    await page.locator('#vdPlayBtn').click();
    await page.waitForFunction(() => VigilioDAW.getPlaybackState().playing);
    await page.waitForTimeout(2400);
    await page.locator('#vdStopBtn').click();
  }
};

async function captureInstruments(browser, base) {
  await fs.mkdir(instruments,{recursive:true});
  const context=await browser.newContext({viewport, colorScheme:'dark', serviceWorkers:'block'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    await initialize(page,base);
    const catalog=await page.evaluate(()=>VigilioDAW.VINST_CATALOG.map(({id,name})=>[id,name]));
    assert.equal(catalog.length,7);
    const panelHeights={vguitar:490,vwinds:320,vstrings:440,vkeys:345,vbass:420,vperc:465,vsampler:375};
    const panels=[
      ['serum','Vigilio Synth',1180,690],
      ['drum','Drum Rack · 16 Pads',1000,650],
      ...catalog.map(([id,name])=>[id,name,1000,panelHeights[id]||460]),
      ['amp','V-Amp & Pedalboard',1000,650]
    ];
    for (const [id,name,width,height] of panels) {
      const windowKey=await page.evaluate(async ({id,width,height})=>{
        const studio=VigilioDAW;
        studio.closeAllFloatingPlugins();
        studio.loadTemplate('dnb');
        const project=studio.getProject();
        if (id==='amp') studio.addVInstTrack('vguitar',null,{starter:false});
        else if (!['serum','drum'].includes(id)) studio.addVInstTrack(id,null,{starter:false});
        const trackIndex=project.tracks.findIndex(track=>track.kind===id||track.pluginId===(id==='amp'?'vguitar':id));
        const track=project.tracks[trackIndex];
        if (!track) throw Error('Instrumento no encontrado: '+id);
        if (id==='vsampler') {
          const rate=48000, frames=rate/2;
          const pcm=Float32Array.from({length:frames},(_,i)=>{
            const seconds=i/rate;
            return 0.65*Math.sin(2*Math.PI*261.6256*seconds)*Math.min(1,i/160)*Math.exp(-seconds*7);
          });
          await studio.loadFilesIntoVSampler(track,[new File([studio.encodeWavChannels([pcm,pcm],rate,16,{dither:false})],'Pulso_C4.wav',{type:'audio/wav'})]);
          if (!track.pluginParams.zones.length) throw Error('No se pudo cargar la zona de demostración');
        }
        studio.selectTrack(trackIndex);
        const device=id==='amp'?track.devices.find(item=>item.type==='amp').id:'inst_'+track.id;
        return studio.openFloatingPlugin(trackIndex,device,{layout:{width,height,userResized:true}}).key;
      },{id,width,height});
      const panel=page.locator('[data-pwinkey="'+windowKey+'"]');
      assert.equal(await panel.locator('.vd-pwin-title').textContent(),name);
      await panel.screenshot({path:path.join(instruments,id+'.png'),animations:'disabled'});
    }
    assert.deepEqual(errors,[]);
    console.log(panels.length+' paneles de instrumentos y efectos capturados');
  } finally {
    await context.close();
  }
}

function ffmpeg(args) {
  return execFileSync('ffmpeg', ['-nostdin', '-hide_banner', ...args], {stdio:['ignore','pipe','pipe']});
}

async function record(browser, base, key, run, temp) {
  const context = await browser.newContext({viewport, colorScheme:'dark', acceptDownloads:true,
    serviceWorkers:'block', recordVideo:{dir:temp, size:viewport}});
  context.setDefaultTimeout(8000);
  const errors = [];
  let video;
  const audioFile = path.join(temp, key + '-audio.webm');
  const silentVideo = path.join(temp, key + '-silent.webm');
  const out = path.join(output, key + '.webm');
  try {
    const videoStart = performance.now();
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    video = page.video();
    await initialize(page, base);
    await page.evaluate(() => window.tutorialAudio.start());
    const offset = ((performance.now() - videoStart) / 1000).toFixed(3);
    await run(page);
    await page.waitForTimeout(1200);
    await fs.writeFile(audioFile, Buffer.from(await page.evaluate(() => window.tutorialAudio.end()), 'base64'));
    assert.deepEqual(errors, []);
    await context.close();
    await video.saveAs(silentVideo);
    ffmpeg(['-y','-loglevel','error','-i',silentVideo,'-itsoffset',offset,'-i',audioFile,
      '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','copy',out]);
    const info = spawnSync('ffmpeg',['-nostdin','-hide_banner','-i',out,'-vn','-af','volumedetect','-f','null','-'],
      {stdio:['ignore','ignore','pipe'],encoding:'utf8'});
    const peak = Number(/max_volume:\s*(-?[\d.]+) dB/.exec(info.stderr || '')?.[1]);
    assert(info.status === 0 && peak > -50, 'La captura debe contener audio audible');
  } finally {
    await context.close();
  }
  ffmpeg(['-y','-loglevel','error','-ss','3','-i',out,'-t','4','-vf',
    'fps=6,scale=760:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=80[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
    path.join(output,key+'.gif')]);
  console.log(key + ' · acciones verificadas y vídeo con audio exportado');
}

(async () => {
  await fs.mkdir(output,{recursive:true});
  await fs.mkdir(themes,{recursive:true});
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'vigilio-tutoriales-'));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({executablePath:process.env.VD_CHROMIUM,args:['--autoplay-policy=no-user-gesture-required']});
    const base=process.env.VD_DEPLOY_URL || 'http://127.0.0.1:'+server.address().port;
    const keys=process.argv.slice(2);
    if(!keys.length||keys.includes('--gallery'))await captureInstruments(browser,base);
    for(const [key,run] of Object.entries(demo)) if(!keys.length||keys.includes(key)) {
      await record(browser,base,key,run,temp);
    }
  } finally {
    await browser?.close();
    server.close();
    for (const file of await fs.readdir(temp)) await fs.unlink(path.join(temp, file));
    await fs.rmdir(temp);
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
