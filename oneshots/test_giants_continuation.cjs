// Isolated file-page tests; never visits or edits the GM's active browser tab.
const {chromium}=require('C:/Users/fbrown/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const PAGE_URL=pathToFileURL(path.join(__dirname,'WHAT_THE_GIANTS_GUARD_CONTINUATION_RUNSHEET.html')).href;
async function run(){
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1000},acceptDownloads:true});
  const page=await context.newPage(), errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(PAGE_URL);
  assert.equal(await page.locator('main section').count(),13);
  assert.equal(await page.locator('script[src],link[href]').count(),0);
  assert.equal(await page.locator('main details.branch').count(),0);
  assert.equal(await page.locator('.rules .read-aloud').count(),0,'Private rules/source quotations became speech');
  assert.equal(await page.locator('#reference .read-aloud').count(),0,'Verification appendix became speech');
  const sourceQuotes=page.locator('#reference .rules').filter({has:page.locator('h3',{hasText:'SOURCE QUOTATIONS / CHECKED FOUNDATION'})});
  assert.match(await sourceQuotes.innerText(),/Below roughly a third of his HP, he offers to split the grave-goods/);
  assert.match(await sourceQuotes.innerText(),/Dwarven War-Pick \(Damage 8, Sunder: ignores 2 pts of target DR\)/);
  const cases={
   standoff:['bones','bronze','club'],burials:['bones','spade','Smoke','boot prints'],
   approach:['bronze','rope','anvils','three'],rescue:['Bersi','weapons','ankle'],
   evidence:['graves','Solitude','tooth','chest'],bargain:['What are you offering','third'],
   'camp-fight':['war-pick','coal','river'],restoration:['turf','Runa','sacks'],
   harvest:['barley','sickle'],report:['harvest','Two hundred','Silver Fangs']
  };
  for(const [id,facts]of Object.entries(cases)){
   const read=(await page.locator('#'+id+' .read-aloud').allTextContents()).join(' ').toLowerCase();
   for(const fact of facts)assert.ok(read.includes(fact.toLowerCase()),id+': '+fact);
   assert.equal(await page.locator('#'+id+' .read-aloud').evaluateAll(nodes=>nodes.some(n=>n.closest('details:not([open])'))),false,id+' hidden required read');
  }
  assert.equal(await page.locator('.read-aloud').evaluateAll(nodes=>nodes.some(n=>/^(GM|RULE|CUE|PAUSE|MECHANICS):/m.test(n.innerText))),false,'GM instruction in speech');
  assert.match(await page.locator('#pickup').innerText(),/Three Anvils died/);
  assert.match(await page.locator('#pickup').innerText(),/three.*captive/i);
  assert.match(await page.locator('#pickup').innerText(),/SIMULATED PLAYTEST EVENTS ARE NOT TONIGHT'S STATE/);
  assert.match(await page.locator('header').innerText(),/Five-player/i);
  assert.match(await page.locator('#standoff').innerText(),/does not require.*successful speech/);
  assert.match(await page.locator('#standoff').innerText(),/5 damage and Prone/);
  assert.match(await page.locator('#report').innerText(),/Tonight's new cash.*1,000 each/);
  assert.match(await page.locator('#report').innerText(),/One AP.*ONCE/);
  // Blind-playtest repairs: test the spoken layer, not just text somewhere.
  const bargainReads=(await page.locator('#bargain .read-aloud').allTextContents()).join(' ');
  assert.match(bargainReads,/all three prisoners and their own weapons is one hundred septims in total/);
  const rescueText=await page.locator('#rescue').innerText();
  assert.match(rescueText,/Torsten is already free/);
  assert.match(rescueText,/Runa is still bound after that account/);
  assert.match(rescueText,/already recovered its weapons or is clear of the camp/);
  const rescueReads=(await page.locator('#rescue .read-aloud').allTextContents()).join(' ');
  assert.match(rescueReads,/They cut into the tents after dark\. Three got away/);
  assert.match(rescueReads,/They unloaded the rings here/);
  assert.match(await page.locator('#burials').innerText(),/Ring 60 feet across; each grave opening 10 feet square/);
  assert.match(await page.locator('#approach').innerText(),/10-foot lead joining a common tether/);
  assert.match(await page.locator('#farm').innerText(),/A plan that keeps it on already flattened ground may protect remaining crop/);
  const reportText=await page.locator('#report').innerText();
  assert.match(reportText,/They produce records for Proventus to keep/);
  assert.match(reportText,/location and guards have not yet been reported/);
  assert.match(reportText,/Returning for official help is a valid player solution/);
  assert.match(reportText,/specific extra expenses to be agreed live BEFORE they are incurred/);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.locator('.tools summary').click();
  await page.locator('#notes').fill('Continuation QA: actual state kept.');
  await page.evaluate(()=>giantsConsole.hurt('giant',301));
  let state=await page.evaluate(()=>giantsConsole.getState());
  assert.equal(state.phase,2);assert.equal(state.actors.giant.hp,300);assert.equal(state.actors.giant.dr,10);
  await page.evaluate(()=>giantsConsole.hurt('hrodulf',134));
  assert.match(await page.locator('#toast').innerText(),/66 HP/);
  for(let i=0;i<5;i++)await page.locator('#pc-turn').click();
  assert.equal((await page.evaluate(()=>giantsConsole.getState())).pcTurns,1);
  await page.reload();
  state=await page.evaluate(()=>giantsConsole.getState());assert.equal(state.phase,2);assert.equal(state.actors.hrodulf.hp,66);assert.equal(state.pcTurns,1);assert.match(state.notes,/actual state/);
  await page.locator('.tools summary').click();
  page.once('dialog',d=>d.dismiss());await page.locator('#reset').click();
  assert.equal((await page.evaluate(()=>giantsConsole.getState())).actors.hrodulf.hp,66);
  const downloadEvent=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadEvent;
  const exported=fs.readFileSync(await download.path(),'utf8');assert.match(exported,/actual state/);assert.match(exported,/TABLE STATE/);
  await page.locator('#notes').fill('Temporary changed state');
  page.once('dialog',d=>d.accept());
  await page.locator('#import-file').setInputFiles({name:'saved.txt',mimeType:'text/plain',buffer:Buffer.from(exported)});
  await page.waitForFunction(()=>document.getElementById('notes').value.includes('actual state'));
  assert.equal((await page.evaluate(()=>giantsConsole.getState())).actors.hrodulf.hp,66);
  await page.locator('.tools summary').click();
  await page.locator('#roll-tn').fill('12');await page.locator('#roll-difficulty').selectOption('-4');await page.locator('#roll-mode').selectOption('advantage');await page.locator('#roll').click();
  assert.match(await page.locator('#roll-result').innerText(),/adjusted own TN 8/);
  assert.equal(await page.evaluate(()=>giantsConsole.checkResult(1,-5)).then(x=>x.includes('critical')),true);
  assert.equal(await page.evaluate(()=>giantsConsole.checkResult(20,30)).then(x=>x.includes('catastrophe')),true);
  await page.locator('#collapse').click();
  assert.equal(await page.locator('#burials .read-aloud').evaluateAll(nodes=>nodes.some(n=>n.closest('details:not([open])'))),false);
  await page.locator('#evidence .copy-handout').first().click();
  await page.waitForFunction(()=>/copied|Ctrl\+C/.test(document.getElementById('toast').textContent));
  assert.match(await page.locator('#toast').innerText(),/copied|Ctrl\+C/);
  await page.locator('#approach').scrollIntoViewIfNeeded();await page.screenshot({path:path.join(__dirname,'giants_continuation_desktop.png')});
  await page.setViewportSize({width:390,height:844});await page.locator('#burials').scrollIntoViewIfNeeded();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:path.join(__dirname,'giants_continuation_mobile.png')});
  const fallback=await context.newPage();fallback.on('pageerror',e=>errors.push(e.message));
  await fallback.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('blocked clipboard')}}});
  });
  await fallback.goto(PAGE_URL);assert.match(await fallback.locator('#save-status').textContent(),/Storage unavailable/);
  await fallback.locator('#evidence .copy-handout').first().click();
  await fallback.waitForFunction(()=>document.getElementById('toast').textContent.includes('Ctrl+C'));
  assert.match(await fallback.evaluate(()=>getSelection().toString()),/Four broad bronze/);
  assert.deepEqual(errors,[]);
  console.log('PASS: 13 scenes; essential blue-layer facts visible; ransom price spoken; bound/free and weapons-recovered variants; witness follow-ups; ring/rope/search geometry; papers conditional; unexpected-return improv anchors; no GM labels in speech; offline assets; continuation state preserved; five-player phase and offer; counter carry; reset cancellation; export/import round trip; own-TN rolls; copy fallback; desktop/mobile no overflow; blocked storage; no browser errors.');
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
