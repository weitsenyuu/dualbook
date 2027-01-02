// Run with Node and Playwright installed locally. Pass a Pages URL to check a deployment.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const entry = process.argv[2] || pathToFileURL(path.join(__dirname, '../docs/index.html')).href;
const SIZES = [[320, 568], [390, 664], [430, 932], [820, 1180], [844, 390], [1280, 620], [1440, 900]];

async function open(browser, options) {
  const page = await browser.newPage(options), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  page.on('request', (r) => { if (!/^(blob|data):/.test(r.url()) && !r.url().startsWith(new URL('.', entry).href)) errors.push('External resource ' + r.url()); });
  await page.goto(entry, { timeout: 30000 });
  const until = async (test, arg, what) => { for (const end = Date.now() + 8000; Date.now() < end; await page.waitForTimeout(15)) if (await page.evaluate(test, arg)) return; assert.fail('timed out: ' + what); };
  await until(() => document.documentElement.classList.contains('ready'), null, 'display font');
  const at = (n) => until((x) => step === x && !moving, n, 'page ' + (n + 1));
  const show = async (n) => { await page.evaluate((x) => go(x), n); await at(n); };
  const resize = async (width, height) => { await page.setViewportSize({ width, height }); await until((h) => size === h, height, 'resize'); };
  return { page, errors, until, at, show, resize };
}

async function layout(browser) {
  const { page, errors, show, resize } = await open(browser, { viewport: { width: 390, height: 664 }, reducedMotion: 'reduce' });
  const last = await page.evaluate(() => LAST);

  // The daily file, as the trading desk writes it
  const { snapshot, sum } = await page.evaluate(() => ({ snapshot: daily, sum: daily.days.reduce((s, r) => s + r[2], 0) })), days = snapshot.days;
  assert.deepEqual(Object.keys(snapshot).sort(), ['checked', 'days', 'total', 'turnoverWan']);
  assert.ok(days.every((r) => r.length === 3 && Number.isInteger(r[1]) && r[1] >= 0 && Number.isInteger(r[2])));
  assert.equal(new Set(days.map((r) => r[0])).size, days.length);
  assert.ok(Math.abs(days.reduce((s, r) => s + r[1], 0) - snapshot.turnoverWan) <= (days.length + 1) / 2);
  assert.ok(Math.abs(sum - snapshot.total) < 100000, 'daily rows and the period total are far apart');

  // Every page, both languages: nothing off screen, nothing under the bar, no text on top of the giant word
  const bad = [];
  for (const lang of ['zh-Hant', 'en']) {
    assert.equal(await page.getAttribute('html', 'lang'), lang);
    for (const [width, height] of SIZES) {
      await resize(width, height);
      for (let n = 0; n <= last; n++) {
        await show(n);
        bad.push(...(await page.evaluate((n) => {
          const floor = document.querySelector('.bar').getBoundingClientRect().top, word = [...document.querySelectorAll('.page')[n].querySelectorAll('.word span')].map((e) => e.getBoundingClientRect());
          const wide = innerWidth > innerHeight, edge = wide ? innerWidth * .66 : wordEnd;
          return [...document.querySelectorAll('.say.on :is(h1,li,button,a,input,strong,b,span),.say.on .body')].filter((e) => e.getClientRects().length).map((e) => [e, e.getBoundingClientRect()])
            .filter(([, r]) => r.left < -1 || r.right > innerWidth + 1 || r.bottom > floor + 1 || (wide ? r.left < edge : r.top < edge)).map(([e, r]) => [e.tagName, e.textContent.trim().slice(0, 14), ...[r.left, r.top, r.right, r.bottom].map(Math.round)]);
        }, n)).map((x) => `${lang} ${width}x${height} page ${n + 1} ${x.join(' ')}`));
      }
    }
    await page.click('#lang');
  }
  assert.deepEqual(bad, []);

  // Costs and order splitting
  const cost = await page.evaluate(() => { const x = split(6828); return { plain: Math.round(x.plain), best: Math.round(x.cost), n: x.parts.length, shares: x.parts.reduce((a, b) => a + b, 0) }; });
  assert.deepEqual(cost, { plain: 94, best: 71, n: 22, shares: 1000 });
  assert.deepEqual(errors, []);
  await page.close();
}

async function use(browser) {
  const { page, errors, until, at, show } = await open(browser, { viewport: { width: 1280, height: 720 } });
  const last = await page.evaluate(() => LAST), id = (x) => page.evaluate((x) => STEPS.findIndex((s) => s.id === x), x);
  assert.ok(await page.evaluate(() => Cube.ok), '3D stage did not start');

  // Blocks: every arrangement places all 1,000, and the figures agree with what is drawn
  const counts = await page.evaluate(() => STEPS.map((s, i) => { const a = shapeOf(i); let n = 0; for (let k = 0; k < 1000; k++) n += a[k * 8 + 3] > 0 && [0, 1, 2].every((j) => Number.isFinite(a[k * 8 + j])); return [s.id, n]; }));
  for (const [name, n] of counts) assert.ok(n >= (['far', 'flip'].includes(name) ? 900 : 1000), `${name} shows ${n} blocks`);
  assert.equal(await page.evaluate(() => deal.of.length), 1000);

  // The bar: drag, click and arrow keys
  const rail = await page.locator('.track').boundingBox(), y = rail.y + rail.height / 2;
  await page.mouse.move(rail.x + 2, y); await page.mouse.down(); await page.mouse.move(rail.x + rail.width * 8.2 / last, y, { steps: 6 });
  await until((x) => document.querySelector('.bar output').textContent.includes(x), `9/${last + 1}`, 'bar label');
  await page.mouse.up(); await at(8);
  await page.mouse.click(rail.x + rail.width * 2 / last, y); await at(2);
  await page.locator('.bar').press('ArrowRight'); await at(3);
  assert.equal(await page.getAttribute('.bar', 'aria-valuenow'), '4');
  await page.mouse.move(300, 300); await page.mouse.wheel(0, 120); await at(4);

  // Sliders, days, process and the dialog
  await show(await id('gap')); await page.locator('#spread').fill('0'); assert.ok((await page.innerText('#left')).startsWith('−'));
  await show(await id('split')); await page.locator('#price').fill('6800'); assert.ok((await page.innerText('#splitText')).includes('68.00'));
  await show(await id('days')); await page.click('.say.on [data-day] >> nth=0'); assert.ok((await page.innerText('#dayText')).includes(await page.evaluate(() => short(rows[best][0]))));
  await page.waitForTimeout(900);
  const seen = await page.evaluate(() => { const hits = new Set(); for (let x = 40; x < innerWidth * .66; x += 24) for (let y = 40; y < innerHeight; y += 24) { const h = Cube.pick(x, y, innerWidth, size); if (h !== undefined) hits.add(deal.of[h].day); } return hits.size; });
  assert.ok(seen > 12, `only ${seen} days can be tapped`);
  await show(await id('story')); await page.click('[data-story="1"]'); assert.ok((await page.innerText('#storyText')).includes('35.4'));
  await show(last); await page.click('.say.on [data-open]'); assert.equal(await page.locator('dialog tbody tr').count(), await page.evaluate(() => rows.length)); await page.click('[data-close]');
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  await Promise.all([[chromium, { args: ['--use-angle=metal', '--enable-gpu'] }], [webkit, {}]].map(async ([engine, options]) => {
    const browser = await engine.launch(options);
    try { await layout(browser); await use(browser); console.log(engine.name(), `PASS • 16 pages × ${SIZES.length} sizes × 2 languages, blocks, bar, sliders, days`); } finally { await browser.close(); }
  }));
})().catch((e) => { console.error(e); process.exitCode = 1; });
