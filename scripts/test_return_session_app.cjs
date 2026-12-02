// Real-browser smoke test against the existing app; isolated test profile only.
const { chromium } = require('C:/Users/fbrown/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto('http://localhost:8080/');
    await page.waitForTimeout(1000);
    console.log(await page.locator('body').innerText());
    if (process.argv.includes('--inspect')) return;
    // Selectors are from the observed app UI; this test never touches a user profile.
    await page.getByRole('button', { name: 'Enter as GM', exact: true }).click();
    await page.getByRole('tab', { name: /Forge/i }).click();
    console.log('LIBRARY:\n' + await page.locator('body').innerText());
    console.log('ERRORS:', errors);
    const name = 'The Bleeding Stair — Tonight · Gaelen at the Root · Reviewed';
    const row = page.locator('div').filter({ has: page.getByText(name, { exact: true }) }).filter({ has: page.getByRole('button', { name: 'Open', exact: true }) }).last();
    await row.getByRole('button', { name: 'Open', exact: true }).click();
    await page.waitForTimeout(1100);
    console.log('FORGE:\n' + await page.locator('body').innerText());
    await page.getByRole('button', { name: /^Run it for real/ }).first().click();
    await page.waitForTimeout(500);
    console.log('LIVE:\n' + await page.locator('body').innerText());
    assert.equal(errors.length, 0, errors.join('\n'));
    await page.screenshot({ path: path.resolve('Toryggs legacy/Adventure modules/choice gate 3/Tonight-app-opening.png'), fullPage: true });
    const nav = page.locator('.rs-sidebar');
    await nav.getByRole('button', { name: /13 — The working:/ }).click();
    assert((await page.locator('.rs-main').innerText()).includes('Tonight’s dramatic throughline'));
    assert(await page.getByText('Varon: visible offer / intervention / choice', {exact:true}).isVisible());
    await page.getByText('Jasper — complete spell, Tempo, and defense reference', {exact:true}).click();
    assert((await page.locator('.rs-main').innerText()).includes('Ancestor’s Wrath (players guide:65)'));
    const targets = page.locator('.rs-target input').filter({hasNot:page.locator('[type="checkbox"]')});
    // The five anchor inputs precede any other target fields in this module.
    await targets.nth(0).fill('243');
    const evidence = page.locator('.rs-status div').filter({has:page.locator('label').filter({hasText:'GEAR intact scan'})});
    await evidence.locator('input').fill('Complete — isolated browser test');
    await nav.getByRole('button', { name: /12 — Gaelen:/ }).click();
    console.log('DIRECTOR:\n' + (await page.locator('.rs-main').innerText()).slice(0,4500));
    await nav.getByRole('button', { name: /13 — The working:/ }).click();
    assert.equal(await page.locator('.rs-target input').nth(0).inputValue(), '243', 'anchor state survives scene switch');
    assert.equal(await page.locator('.rs-status div').filter({has:page.locator('label').filter({hasText:'GEAR intact scan'})}).locator('input').inputValue(), 'Complete — isolated browser test');
    await page.locator('.rs-target input').nth(0).fill('0');
    await page.locator('.rs-target input').nth(1).fill('0');
    await page.locator('.rs-target input').nth(2).fill('0');
    assert((await page.locator('.rs-main').innerText()).includes('The third anchor cracks'));
    await page.screenshot({ path:path.resolve('Toryggs legacy/Adventure modules/choice gate 3/Tonight-app-combat.png'), fullPage:true });
    await nav.getByRole('button', { name: /15 — What ending/ }).click();
    await page.locator('.rs-main').getByRole('button', { name:/They negotiate or choose to help/ }).click();
    assert((await page.locator('.rs-main').innerText()).includes('Ask EACH player'));
    await nav.getByRole('button', { name:/19 — GEAR/ }).click();
    assert((await page.locator('.rs-main').innerText()).includes('−2 maximum HP'));
    assert((await page.locator('.rs-main').innerText()).includes('No extra Tonal Resonator'));
    await nav.getByRole('button', { name:/21 — The next road/ }).click();
    await page.getByText('The larger story — carry the established seeds, do not cash them early', {exact:true}).click();
    assert((await page.locator('.rs-main').innerText()).includes('DANICA / THE HEART'));
    await page.reload();
    await page.getByRole('button', {name:'Enter as GM',exact:true}).click();
    await page.getByRole('tab', {name:'Live Play',exact:true}).click();
    console.log('AFTER RELOAD:\n' + (await page.locator('body').innerText()).slice(0,1200));
    await page.locator('.rs-sidebar').getByRole('button', {name:/13 — The working:/}).click();
    assert.equal(await page.locator('.rs-target input').nth(0).inputValue(), '0', 'anchor survives browser reload');
    assert.equal(await page.locator('.rs-status div').filter({has:page.locator('label').filter({hasText:'GEAR intact scan'})}).locator('input').inputValue(), 'Complete — isolated browser test', 'study evidence survives browser reload');
    const sceneButtons = page.locator('.rs-sidebar .rs-nav-item');
    assert.equal(await sceneButtons.count(),21);
    for(let i=0;i<21;i++) {
      await sceneButtons.nth(i).click();
      assert(await page.locator('.rs-scene-title').isVisible(),`Scene ${i+1} renders`);
      assert(await page.locator('.rs-main').evaluate(e=>e.scrollWidth<=e.clientWidth+4),`Scene ${i+1} fits the viewport`);
    }
    assert.equal(errors.length,0,errors.join('\n'));
    fs.writeFileSync(path.resolve('Toryggs legacy/Adventure modules/choice gate 3/Tonight-app-test.json'), JSON.stringify({at:new Date().toISOString(),errors,checks:['library content available','Forge load','actual Live Play','collapsible spell reference','anchor edit','GEAR field edit','state survives scene switch','3-anchor disruption','negotiation ending','earned route costs visible','anchor and evidence survive browser reload','all21 scenes render without horizontal overflow']},null,2));
    console.log('PASS: actual app library, live controls, state, ending panels, and earned reward.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
