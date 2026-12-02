// Isolated browser only. Never attach to or modify the GM's browser profile.
const { chromium } = require('C:/Users/fbrown/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const out = path.resolve('Toryggs legacy/Adventure modules/choice gate 3');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto('http://localhost:8080/');
    await page.getByRole('button', { name: 'Enter as GM', exact: true }).click();
    await page.getByRole('tab', { name: /Forge/i }).click();
    const name = 'The Bleeding Stair — TONIGHT · 30 November';
    const row = page.locator('div').filter({ has: page.getByText(name, { exact: true }) }).filter({ has: page.getByRole('button', { name: 'Open', exact: true }) }).last();
    await row.getByRole('button', { name: 'Open', exact: true }).click();
    await page.getByRole('button', { name: /^Run it for real/ }).first().click();
    await page.locator('.rs-main').waitFor();
    const nav = page.locator('.rs-sidebar');
    const buttons = nav.locator('.rs-nav-item');
    assert.equal(await buttons.count(), 27);
    const title = page.locator('.rs-scene-title');
    const main = page.locator('.rs-main');
    assert((await title.innerText()).includes('tonight at a glance'));
    assert((await main.innerText()).includes('NORA:'));
    await page.screenshot({ path: path.join(out, 'Continuation-review-opening.png'), fullPage: true });
    await nav.getByRole('button', { name: /13 — The working:/ }).click();
    assert.equal(await page.locator('.rs-target input').count(), 0, 'No old individual anchor bars');
    const pool = page.locator('.rs-status div').filter({ has: page.locator('label').filter({ hasText: 'Shared obelisk pool — GM reported' }) }).locator('input');
    assert((await pool.inputValue()).includes('239'));
    await pool.fill('139 — isolated browser test');
    console.log('Navigation:', await buttons.allTextContents());
    await nav.getByRole('button', { name: /B — Bound Needle Swarm/ }).click();
    await page.getByText('Full mechanics and player information', { exact: true }).click();
    assert((await main.innerText()).includes('TABLE-ESTABLISHED BASE'));
    assert((await main.innerText()).includes('APPROVED LADDER'));
    await nav.getByRole('button', { name: /13 — The working:/ }).click();
    assert.equal(await pool.inputValue(), '139 — isolated browser test');
    await nav.getByRole('button', { name: /N1 — Nora:/ }).click();
    assert((await main.innerText()).includes('Nora: the contact'));
    assert(!(await main.innerText()).includes('GM DESIGN STOP'));
    assert((await main.innerText()).includes('Can you hear me?'));
    assert((await main.innerText()).includes('Each time they answer'));
    assert((await main.innerText()).includes('Could we ask him about this?'));
    await page.screenshot({ path: path.join(out, 'Nora-tonight-contact.png'), fullPage: true });
    for (let i = 0; i < 27; i++) {
      await buttons.nth(i).click();
      assert(await title.isVisible(), `Scene ${i + 1} renders`);
      assert(await main.evaluate(e => e.scrollWidth <= e.clientWidth + 4), `Scene ${i + 1} fits`);
    }
    await nav.getByRole('button', { name: /15 — What ending/ }).click();
    await main.getByRole('button', { name: /Shared pool reaches zero/ }).click();
    assert((await main.innerText()).includes('The final shard breaks'));
    assert(!(await main.innerText()).includes('The third anchor cracks'));
    await page.reload();
    await page.getByRole('button', { name: 'Enter as GM', exact: true }).click();
    await page.getByRole('tab', { name: 'Live Play', exact: true }).click();
    await page.locator('.rs-sidebar').getByRole('button', { name: /13 — The working:/ }).click();
    assert.equal(await pool.inputValue(), '139 — isolated browser test', 'Shared ledger persists after reload');
    assert.deepEqual(errors, []);
    const result = { at: new Date().toISOString(), errors, checks: ['Tonight library edition loads', 'Runnable opening first', 'All 27 pages render without horizontal overflow', 'No individual anchor bars', 'Shared ledger edit and persistence after scene switch/reload', 'Approved needle rule disclosure expands', 'Nora read-aloud, spoken contact, deterioration and Augur lead visible', 'No Nora design stop', 'Shared-zero ending opens without third-anchor branch'], limits: ['Isolated test profile only', 'Does not simulate a complete live player playthrough'] };
    fs.writeFileSync(path.join(out, 'Continuation-review-app-test.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
