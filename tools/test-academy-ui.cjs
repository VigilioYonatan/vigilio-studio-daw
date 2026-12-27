const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');
const { chromium, openStudio, settle, errors } = require('./studio-test-page.cjs');
(async () => {
  const b = await chromium.launch({ args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const p = await openStudio(b, 1366, 768, true);
    p.setDefaultTimeout(12000);
    const source = (file) => fs.readFileSync(path.join(__dirname, '../' + file), 'utf8');
    const route = (file, html) =>
      p.route('http://127.0.0.1/' + file, (r) =>
        r.fulfill({
          contentType: file ? 'text/javascript;charset=utf-8' : 'text/html;charset=utf-8',
          body: html,
        }),
      );
    await route(
      '',
      source('index.html').replace(
        'window.VigilioDAW={',
        'window.looks=Object.values(AP_LOOKS).map(x=>apLook(x));window.VigilioDAW={',
      ),
    );
    await route(
      'academy-lab.js',
      source('academy-lab.js').replace(
        'let mystery=null;',
        'let mystery=null;window.qa={questions,get mystery(){return mystery}};',
      ),
    );
    await p.evaluate(() =>
      localStorage.setItem(
        'vd.academy.lab.1',
        JSON.stringify({ done: ['lab5-25'], attempts: { 'lab5-25': 7 } }),
      ),
    );
    await p.reload();
    await p.waitForFunction(() => window.__vdIdbRestored && window.looks);
    await p.waitForTimeout(600);
    await p.locator('dialog[open]').evaluateAll((x) => x.forEach((d) => d.close()));
    const project = () => p.evaluate(() => JSON.stringify(VigilioDAW.getProject()));
    await p.evaluate(() => {
      const Audio = window.AudioContext;
      window.activeAcademyContexts = new Set();
      window.AudioContext = class extends Audio {
        constructor(...args) {
          super(...args);
          activeAcademyContexts.add(this);
          this.addEventListener('statechange', () => {
            if (this.state === 'closed') activeAcademyContexts.delete(this);
          });
        }
      };
    });
    const init = await project(),
      q = (id) => p.locator('#vdPractice #' + id);
    const count = await p.evaluate(() => looks.length);
    const geometry = async () => {
      await settle(p);
      assert(
        await p.locator('#vdPractice dialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
        'overflow',
      );
    };
    const close = async () => {
      await p.keyboard.press('Escape');
      await p.locator('#vdPractice').waitFor({ state: 'detached' });
    };
    for (const [i, id] of ['inst', 'mod', 'remix', 'science'].entries()) {
      const last = 95 + 15 * i;
      await p.keyboard.press('Alt+u');
      await p.locator('#vdLearn #' + id + 'Workshop').tap();
      await q('unit').waitFor();
      assert.equal(await q('unit option').count(), 15);
      if (!i) {
        for (let t = 0; t < count; t++) {
          await p.evaluate((t) => VigilioDAW.appearance.apply(looks[t]), t);
          await geometry();
        }
      }
      for (const [width, height] of [
        [360, 640],
        [768, 390],
        [1366, 768],
      ]) {
        await p.setViewportSize({ width, height });
        await geometry();
      }
      for (let n = last - 14; n <= last; n++) {
        await q('unit').selectOption('studio-' + n);
        assert.equal(await q('read').isVisible(), false);
        assert((await q('tip').innerText()).length > 40);
      }
      await q('controls').evaluate((box) => {
        for (const el of box.querySelectorAll('input[type=range]')) {
          el.value = parseInt(el.parentElement.querySelector('small').textContent.split('·')[1]);
          el.oninput();
          el.onchange();
        }
      });
      for (const control of ['before', 'after']) {
        await q(control).tap();
        await p.waitForFunction(
          () => !document.querySelector('#vdPractice').shadowRoot.querySelector('#after').disabled,
        );
      }
      assert.match(await q('metrics').innerText(), /LUFS/);
      await q('ear summary').tap();
      await q('listenX').tap();
      const x = await p.evaluate(() => qa.mystery);
      assert([0, 1].includes(x));
      await q(x ? 'chooseB' : 'chooseA').tap();
      assert.match(await q('feedback').innerText(), /Acierto/);
      await q('answer').selectOption(await p.evaluate((n) => qa.questions['studio-' + n][1], last));
      await q('check').tap();
      assert.match(await q('status').innerText(), /WAV/);
      const wav = p.waitForEvent('download');
      await q('wave').tap();
      assert((await wav).suggestedFilename().endsWith('.wav'));
      await q('check').tap();
      assert.match(await q('status').innerText(), /Aprobado/);
      await close();
      await p.waitForFunction(() => !activeAcademyContexts.size);
      console.log(id, 'OK');
    }
    const db = await p.evaluate(() => JSON.parse(localStorage.getItem('vd.academy.lab.1')));
    assert.equal(db.attempts['lab5-25'], 7);
    assert.equal(db.earWins.length, 4);
    for (const family of ['science', 'remixing', 'movement', 'instruments']) {
      await p.evaluate((x) => vdOpenPractice(x), family);
      assert.equal(await q('unit').inputValue(), db.studio[family]);
      assert.match(await q('score').innerText(), /1 \/ 15/);
      await close();
    }
    await p.evaluate(() => vdOpenPractice('synth'));
    await q('group').selectOption('41');
    assert(await q('trace').isVisible());
    assert(!(await q('studioTrace').isVisible()));
    assert(await p.locator('#vdPractice dialog').evaluate(d=>{
      const ids=[...d.querySelectorAll('[id]')].map(e=>e.id);
      return new Set(ids).size===ids.length
    }));
    await close();
    const cdp = await p.context().newCDPSession(p);
    async function usage() {
      await cdp.send('HeapProfiler.collectGarbage');
      return (await cdp.send('Runtime.getHeapUsage')).usedSize;
    }
    const base = await usage(),
      start = Date.now();
    for (let i = 0; i < 10; i++) {
      await p.evaluate(() => vdOpenPractice('science'));
      await q('unit').selectOption('studio-129');
      await q('before').tap();
      await q('metrics').filter({ hasText: 'LUFS' }).waitFor();
      await close();
      await p.waitForFunction(() => !activeAcademyContexts.size);
    }
    const delta = (await usage()) - base;
    console.log('10 sessions ms', Date.now() - start, 'JS heap change bytes', delta);
    assert(delta < 8 * 1024 * 1024, 'excessive retained JS heap');
    assert.equal(await project(), init);
    assert.deepEqual(errors, []);
    console.log(count, 'themes OK');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
