const assert = require('node:assert/strict');
const { chromium, openStudio, errors } = require('./studio-test-page.cjs');
(async () => {
  const browser = await chromium.launch({
    args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'],
  });
  try {
    const p = await openStudio(browser, 1366, 768, false);
    const src = require('fs').readFileSync(require('path').join(__dirname, '../academy-lab.js'), 'utf8');
    await p.addScriptTag({
      content: src.replace(
        'window.vdPractice=function',
        'window.qa={units,render,values,match,questions};window.vdPractice=function',
      ),
    });
    const result = await p.evaluate(async (only) => {
      const { units, render, values, match } = qa,
        bad = [],
        list = units.filter((x) => x.studio);
      const initial = JSON.stringify(VigilioDAW.getProject());
      let controls = 0;
      for (const u of list) {
        if (only && !only.includes(String(u.n))) continue;
        try {
          const goal = values(u, true),
            b = await render(u, goal);
          if (
            !qa.questions[u.id]?.every(Boolean) ||
            u.controls.some(
              (c) =>
                c.start === c.end || Math.min(c.start, c.end) < c.min || Math.max(c.start, c.end) > c.max,
            )
          )
            throw Error('Question or controls');
          let residual = 0;
          for (const c of [null, { key: 'same' }, ...u.controls]) {
            const a = await render(u, c ? { ...goal, [c.key]: c.start } : values(u));
            const [left, right] = match([a, b]);
            let energy = 0;
            for (let j = 0; j < 2; j++) {
              const l = a.buffer.getChannelData(j),
                r = b.buffer.getChannelData(j);
              for (let i = 0; i < Math.max(l.length, r.length); i++)
                energy += ((l[i] ?? 0) * left.gain - (r[i] ?? 0) * right.gain) ** 2;
            }
            if (c?.key === 'same') {
              residual = energy;
              const rms = Math.sqrt(energy / (2 * b.buffer.length));
              if (rms > 1e-6) bad.push([u.n, 'repeat RMS', rms]);
              continue;
            }
            if (!(energy > Math.max(1e-5, residual * 100))) bad.push([u.n, c?.key, energy]);
            if (c) {
              controls++;
              continue;
            }
            for (const x of match([a, b])) {
              const m = __vdAnalyzePcm(
                [0, 1].map((j) => x.buffer.getChannelData(j).map((s) => s * x.gain)),
                44100,
              );
              if (!(Math.abs(m.lufsI - x.target) < 0.2 && m.truePeakDb < -1.94))
                bad.push([u.n, m.lufsI, x.target, m.truePeakDb]);
            }
          }
        } catch (e) {
          bad.push([u.n, e.stack.slice(0, 185)]);
        }
      }
      return {
        bad,
        controls,
        ids: list.map((x) => x.n),
        isolated: initial === JSON.stringify(VigilioDAW.getProject()),
      };
    }, process.env.ONLY || '');
    console.log(result.controls, result.isolated, result.bad);
    assert.deepEqual(result.bad, []);
    if (!process.env.ONLY) assert.equal(result.controls, 126);
    assert(result.isolated);
    assert.deepEqual(
      result.ids,
      Array.from({ length: 60 }, (_, i) => 81 + i),
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
