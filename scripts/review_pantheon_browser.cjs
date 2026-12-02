const { chromium } = require('C:/Users/fbrown/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(process.argv[2] || 'https://www.youtube.com/watch?v=CkxBc9h4IqM', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.screenshot({ path: path.resolve('scratch/pantheon-clip-review/browser-initial.png') });
    console.log('INITIAL:', (await page.locator('body').innerText()).slice(0, 5000));
    console.log('FRAMES:', page.frames().map(frame => frame.url()));
    if (process.argv[3] === 'inspect') {
      console.log('LINKS:', await page.locator('a[href*="watch?v="],a[href*="/shorts/"]').evaluateAll(elements => elements.map(element => ({ title: element.textContent || element.getAttribute('aria-label'), href: element.href }))));
      return;
    }
    let video;
    for (let attempt = 0; attempt < 20; attempt++) {
      for (const frame of page.frames()) {
        const candidate = frame.locator('video').first();
        if (await candidate.count()) { video = candidate; break; }
      }
      if (video) break;
      await page.waitForTimeout(500);
    }
    if (!video) throw new Error('No video element in the page or embedded player');
    await video.evaluate(element => {
      element.muted = true;
      return Promise.race([element.play(), new Promise((_, reject) => setTimeout(() => reject(new Error('Playback did not start within 15 seconds')), 15000))]);
    });
    for (const [index, time] of (process.argv[3] || '10,30,55,75').split(',').map(Number).entries()) {
      await video.evaluate((element, time) => new Promise(resolve => {
        element.pause();
        element.addEventListener('seeked', () => resolve(), { once: true });
        element.currentTime = time;
        setTimeout(resolve, 8000);
      }), time);
      console.log('ACTUAL:', await video.evaluate(element => ({ currentTime: element.currentTime, readyState: element.readyState, seeking: element.seeking, duration: element.duration, error: element.error?.message })));
      const name = `scratch/pantheon-clip-review/browser-${index}-${time}.png`;
      await page.screenshot({ path: path.resolve(name) });
      console.log(`FRAME ${time}: ${name}`);
    }
    console.log((await page.locator('body').innerText()).slice(0, 8000));
    await page.screenshot({ path: path.resolve('scratch/pantheon-clip-review/browser-review.png') });
    console.log('SCREENSHOT: scratch/pantheon-clip-review/browser-review.png');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
