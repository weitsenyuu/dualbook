// Run with Node and Playwright installed locally. Pass a Pages URL to check a deployment.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const entry = process.argv[2] || pathToFileURL(path.join(__dirname, '../docs/index.html')).href;
const SIZES = [[320, 568], [390, 664], [430, 932], [820, 1180], [1280, 620], [1440, 900]];

async function run(engine) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    page.on('request', (r) => { if (!r.url().startsWith(new URL('.', entry).href)) errors.push('External resource ' + r.url()); });
    page.setDefaultTimeout(6000);
    await page.goto(entry, { timeout: 30000 });
    const last = await page.evaluate(() => LAST);
    const at = async (n) => {   // polled from here: the page's own security policy blocks waitForFunction
      for (const end = Date.now() + 6000; Date.now() < end; await page.waitForTimeout(15)) if (await page.evaluate((x) => step === x && !moving, n)) return;
      assert.fail('never reached page ' + (n + 1));
    };
    const resize = async (width, height) => {   // wait for the page's own resize handler, or it scrolls back later
      await page.setViewportSize({ width, height });
      for (let k = 0; k < 200 && await page.evaluate((h) => size !== h, height); k++) await page.waitForTimeout(10);
    };
    const show = async (n) => { await page.evaluate((x) => go(x), n); await at(n); };
    const has = async (sel, value) => {   // WebKit reports the scroll a frame after the drag
      for (let k = 0; k < 60 && !(await page.innerText(sel)).includes(value); k++) await page.waitForTimeout(16);
      assert.ok((await page.innerText(sel)).includes(value), `${sel} missing ${value}`);
    };

    // The daily file, as the trading desk writes it
    const { snapshot, sum } = await page.evaluate(() => ({ snapshot: daily, sum: daily.days.reduce((s, r) => s + r[2], 0) }));
    const days = snapshot.days;
    assert.deepEqual(Object.keys(snapshot).sort(), ['checked', 'days', 'total', 'turnoverWan']);
    assert.ok(days.every((r) => r.length === 3 && Number.isInteger(r[1]) && r[1] >= 0 && Number.isInteger(r[2])));
    assert.equal(new Set(days.map((r) => r[0])).size, days.length);
    assert.ok(Math.abs(days.reduce((s, r) => s + r[1], 0) - snapshot.turnoverWan) <= (days.length + 1) / 2);
    assert.ok(Math.abs(sum - snapshot.total) < 100000, 'daily rows and the period total are far apart');

    // Every page, both languages: nothing sideways, nothing under the bar
    for (const lang of ['zh-Hant', 'en']) {
      assert.equal(await page.getAttribute('html', 'lang'), lang);
      for (const [width, height] of SIZES) {
        await resize(width, height);
        for (let n = 0; n <= last; n++) {
          await show(n);
          const bad = await page.evaluate(() => {
            const floor = document.querySelector('.bar').getBoundingClientRect().top;
            return [...document.querySelectorAll('.page.on :is(h1,h2,p,button,a,input,.fig > *,.row,.best,.read b)')]
              .filter((e) => !e.closest('[data-off]') && e.getClientRects().length)
              .map((e) => [e, e.getBoundingClientRect()]).filter(([, r]) => r.left < -1 || r.right > innerWidth + 1 || r.bottom > floor)
              .map(([e, r]) => [e.tagName, e.textContent.trim().slice(0, 16), Math.round(r.right), Math.round(r.bottom)]);
          });
          if (bad.length) errors.push(`${lang} ${width}x${height} page ${n + 1} ` + JSON.stringify(bad));
        }
      }
      if (lang !== 'en') await page.click('#lang');
    }
    await page.click('#lang');

    // Only the current page is on screen, and the two sides of the calendar never show together
    await show(8);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.page *')].filter((e) => getComputedStyle(e).visibility === 'visible' && !e.closest('#p-sell')).length), 0);

    // The bar: drag, click and arrow keys
    await resize(1280, 720);
    await show(last);
    const rail = await page.locator('.track').boundingBox(), y = rail.y + rail.height / 2;
    await page.mouse.move(rail.x + rail.width, y); await page.mouse.down();
    await page.mouse.move(rail.x + rail.width * 8.2 / last, y, { steps: 6 });
    await has('.bar output', `9/${last + 1}`);
    await page.mouse.up(); await at(8);
    await page.mouse.click(rail.x + rail.width * 2 / last, y); await at(2);
    await page.locator('.bar').press('ArrowRight'); await at(3);
    assert.equal(await page.getAttribute('.bar', 'aria-valuenow'), '4');

    // Costs and order splitting
    const cost = await page.evaluate(() => { const x = split(6828); return { plain: Math.round(x.plain), best: Math.round(x.cost), n: x.parts.length, shares: x.parts.reduce((a, b) => a + b, 0) }; });
    assert.deepEqual(cost, { plain: 94, best: 71, n: 22, shares: 1000 });
    assert.deepEqual(errors, []);
    console.log(engine.name(), `PASS • ${last + 1} pages × ${SIZES.length} sizes × 2 languages, bar, figures`);
  } finally { await browser.close(); }
}
(async () => { for (const engine of [chromium, webkit]) await run(engine); })().catch((e) => { console.error(e); process.exitCode = 1; });
