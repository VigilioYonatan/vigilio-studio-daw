const assert = require('node:assert/strict');
const { chromium, openStudio, settle, errors } = require('./studio-test-page.cjs');
(async () => {
  const b = await chromium.launch();
  try {
    for (const [width, height, touch] of [
      [1366, 768, false],
      [390, 720, true],
    ]) {
      const p = await openStudio(b, width, height, touch);
      const html = require('fs')
        .readFileSync(require('node:path').resolve(__dirname, '../index.html'), 'utf8')
        .replace(
          'window.VigilioDAW={',
          'window.surface={UI,get P(){return P},DEVICE_CATALOG,makeDefaultDevice,setDockMode,renderDeviceChain,openVigilioProduction};window.VigilioDAW={',
        );
      await p.route('http://127.0.0.1/', (r) =>
        r.fulfill({ contentType: 'text/html;charset=utf-8', body: html }),
      );
      await p.reload();
      await p.waitForFunction(() => window.surface && window.__vdIdbRestored);
      await p.waitForTimeout(500);
      await p.locator('dialog[open]').evaluateAll((ds) => ds.forEach((d) => d.close()));

      async function check(id) {
        await settle(p);
        const bad = await p.evaluate(() => {
          const issues = [];
          function scan(root) {
            for (const e of root.querySelectorAll('*')) {
              if (e.shadowRoot) scan(e.shadowRoot);
              if (
                e.matches(
                  'dialog:not([open]),[hidden],.hidden,[role=dialog][aria-hidden=true],[popover]:not(:popover-open)',
                ) &&
                e.getClientRects().length &&
                getComputedStyle(e).visibility === 'visible'
              )
                issues.push(e.id || e.className || e.tagName);
            }
          }
          scan(document);
          if (document.documentElement.scrollHeight > innerHeight + 1)
            issues.push('vertical document overflow');
          return issues;
        });
        assert.deepEqual(bad, [], id + ' at ' + width);
      }
      await check('startup');
      await p.evaluate(() => surface.openVigilioProduction('plans'));
      const pending = p.locator('#vdAgentPending');
      for (const tab of ['connections', 'permissions', 'diagnostics', 'activity', 'capabilities', 'plans']) {
        await p.locator('#vdAgentTab-' + tab).click();
        await check(tab);
      }
      await p.locator('#vdProductionExample').click();
      await p.locator('#vdProductionPreview').click();
      await p.locator('#vdAgentPreview').waitFor();
      await check('preview');
      await p.locator('#vdAgentTab-activity').click();
      await pending.click();
      await check('return to plan');
      await p.locator('#vdAgentCancel').click();
      await p.locator('#vdAgentTab-activity').click();
      await check('discard');
      await p.keyboard.press('Escape');
      await p.locator('#vdProductionCommands').waitFor({ state: 'hidden' });
      for (const [fn, selector] of [
        ['openNewProjectModal', '#vdNewProjModal'],
        ['openExportDialog', '#vdExportModal'],
        ['openCmdPalette', 'dialog.vd-pd-dialog'],
      ]) {
        await p.evaluate((fn) => VigilioDAW[fn](), fn);
        await p.locator(selector).waitFor();
        await check(fn);
        await p.keyboard.press('Escape');
        await p.locator(selector).waitFor({ state: 'hidden' });
        await check(fn + ' closed');
      }
      await p.evaluate(() => {
        const m = surface,
          t = m.P.tracks[0];
        m.UI.selTrack = 0;
        t.instFolded = true;
        t.devices = [
          ...m.DEVICE_CATALOG.map((x) => m.makeDefaultDevice(x.type)),
          m.makeDefaultDevice('rack'),
        ];
        m.setDockMode('chain');
        m.renderDeviceChain();
      });
      await check('devices');
      await p.keyboard.press('Alt+u');
      await check('academy');
      await p.locator('#vdLearn #mixWorkshop').click();
      await check('workshop');
      await p.keyboard.press('Escape');
      await check('closed');
      await p.close();
      console.log(width, 'OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
