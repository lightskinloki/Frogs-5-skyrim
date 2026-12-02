const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const { chromium } = require('C:/Users/fbrown/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

(async () => {
  const source = fs.readFileSync(path.join(__dirname, 'table_ear/live_transcriber_app.py'), 'utf8');
  const match = source.match(/HTML_PAGE = r"""([\s\S]*?)"""/);
  assert(match);
  const html = match[1];
  const browser = await chromium.launch({executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: true});
  try {
    for (const state of ['STOPPING', 'ERROR', 'RECORDING', 'COMPLETED']) {
      const page = await browser.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      const status = {state, session_id: 'fixture', elapsed_sec: 10, processing_error: 'simulated stage failure',
        capture_health: {saved_seconds: 10, pending_seconds: 0},
        available_sessions: [{id:'fixture', date:'test'}], devices: []};
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.pathname === '/') return route.fulfill({contentType:'text/html',body:html});
        let data = [];
        if (url.pathname === '/api/status') data = status;
        if (url.pathname === '/api/session_results') data = {refined_chronicle:'Unreviewed transcript',diff_summary:''};
        return route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
      });
      await page.goto('http://scribe.test/');
      await page.waitForTimeout(350);
      const footer = await page.locator('#footer-left').innerText();
      if (state === 'ERROR') {
        assert.match(footer, /ERROR/);
        assert.match(await page.locator('#ticker-text').innerText(), /FAILED.*simulated stage failure/);
        assert.doesNotMatch(footer, /COMPLETED/);
      }
      if (state === 'STOPPING') {
        assert.match(await page.locator('#btn-text').innerText(), /Saving ALL queued audio/);
        assert(await page.locator('#new-session-btn').isDisabled());
      }
      if (state === 'RECORDING') {
        assert(!(await page.locator('#save-only-btn').isDisabled()));
        assert.match(await page.locator('#capture-health').innerText(), /Saved audio: 00:10.*Unwritten: 0.00s/);
      }
      if (state === 'COMPLETED') assert.match(await page.locator('#ticker-text').innerText(), /not verified canon/);
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS: '+state+' UI');
    }
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error);process.exit(1);});
