// node tests/site.cjs [url]   Chromium and WebKit, every page, both languages.
const path = require('path'), { chromium, webkit } = require('playwright');
const entry = process.argv[2] || 'file://' + path.resolve(__dirname, '../docs/index.html');
// The first four are iPhones inside Safari, where the address bar takes its share of the height.
const SIZES = [[402, 713], [390, 664], [375, 553], [430, 740], [390, 844], [320, 568], [844, 340], [844, 390], [820, 1180], [1280, 720], [1440, 900]];
const wait = (p, ms) => p.waitForTimeout(ms);
const until = async (p, f, arg) => { for (let i = 0; i < 40; i++) { if (await p.evaluate(f, arg)) return true; await wait(p, 50); } return false; };

/* Visible text that leaves the screen, sits under the header or page bar, or overlaps other text. */
const layout = () => {
  const page = document.querySelectorAll('.page')[step], bad = [], W = innerWidth, H = innerHeight, boxes = [];
  const bar = document.querySelector('.bar').getBoundingClientRect(), head = [...document.querySelectorAll('header button, header a')].map((x) => x.getBoundingClientRect());
  if (document.documentElement.scrollWidth > W) bad.push('sideways scroll');
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, e = n.parentElement; if (!n.data.trim() || e.closest('.off,.gone,svg') || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
    if (e.closest('.entryBody') && !e.closest('.open')) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const b of r.getClientRects()) {
      const s = n.data.trim().slice(0, 14), size = parseFloat(getComputedStyle(e).fontSize), slack = Math.max(0, (b.height - size * .76) / 2), box = { s, e, l: b.left, r: b.right, t: b.top + slack, b: b.bottom - slack };
      if (box.l < 3 || box.r > W - 3 || box.t < 2 || box.b > H - 2) bad.push('off screen: ' + s);
      if (box.b > bar.top + 12 && box.r > bar.left && box.l < bar.right) bad.push('under page bar: ' + s);
      if (head.some((h) => box.t < h.bottom - 12 && box.b > h.top + 12 && box.r > h.left && box.l < h.right)) bad.push('under header: ' + s);
      for (const o of boxes) if (o.e !== e && box.l < o.r - 1 && box.r > o.l + 1 && box.t < o.b - 1 && box.b > o.t + 1) bad.push(`overlap: ${s} / ${o.s}`);
      boxes.push(box);
    }
  }
  /* Objects must not touch the header, the page bar, or the text around them. */
  const things = [...page.querySelectorAll('.book,.steps li,.ticket:not(.gone),.order,.slip:not(.off),.log,.chips button,.act,.more,.switch,.pull,.dot')].map((e) => ({ e, r: e.getBoundingClientRect() })), name = (e) => (e.className || e.tagName) + ' ' + e.textContent.trim().slice(0, 10);
  const meet = (a, b, by = 0) => a.left < b.right + by && a.right > b.left - by && a.top < b.bottom + by && a.bottom > b.top - by;
  for (const { e, r } of things) {
    for (const h of head) if (meet(r, { left: h.left, right: h.right, top: h.top + 12, bottom: h.bottom - 12 }, 2)) bad.push('object on header: ' + name(e));
    if (meet(r, { left: bar.left, right: bar.right, top: bar.top + 15, bottom: bar.bottom - 15 }, 2)) bad.push('object on page bar: ' + name(e));
    if (r.top < 0 || r.bottom > H || r.left < 0 || r.right > W) bad.push('object off screen: ' + name(e));
    for (const b of boxes) if (!e.contains(b.e) && meet(r, { left: b.l, right: b.r, top: b.t, bottom: b.b }, 2)) bad.push(`object on text: ${name(e)} / ${b.s}`);
    for (const b of boxes) if (e.contains(b.e) && (b.t < r.top || b.b > r.bottom || b.r > r.right)) bad.push(`text leaves object: ${name(e)} / ${b.s}`);
    for (const o of things) if (o.e !== e && !e.contains(o.e) && !o.e.contains(e) && meet(r, o.r, -1)) bad.push(`objects overlap: ${name(e)} / ${name(o.e)}`);
  }
  const lit = page.querySelector('canvas') && getComputedStyle(page.firstElementChild);
  if (lit) { const mid = parseFloat(lit.getPropertyValue('--mid')) / 100 * H, half = parseFloat(lit.getPropertyValue('--gap')) / 2; for (const b of boxes) if (!b.e.closest('.inGap') && b.t < mid + half + 4 && b.b > mid - half - 4) bad.push('in the light: ' + b.s); }
  for (const c of page.querySelectorAll('button,input,a')) { const r = c.getBoundingClientRect(); if (r.height < 39 || r.width < 39) bad.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${c.textContent || c.id}`); }
  return [...new Set(bad)];
};

async function run(type, args) {
  const errors = [], browser = await type.launch({ args }), name = type.name();
  const ok = (v, what) => { if (!v) errors.push(what); };
  const open = async (w, h, lang) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), p = await ctx.newPage();
    p.on('pageerror', (e) => errors.push('page error ' + e.message)); p.on('console', (m) => m.type() === 'error' && errors.push('console ' + m.text()));
    p.on('request', (r) => { if (!/^(blob|data):/.test(r.url()) && !r.url().startsWith(new URL('.', entry).href)) errors.push('external request ' + r.url()); });
    await p.goto(entry + (lang ? '?lang=en' : '')); await p.evaluate(() => document.fonts.ready); ok(await until(p, () => !!document.querySelector('.page')), 'page not built'); return p;
  };
  const look = async ([w, h, lang]) => {
    const p = await open(w, h, lang);
    for (let i = 0; i < 10; i++) { await p.evaluate((i) => go(i, false), i); ok(await until(p, (i) => step === i, i), `page ${i} not reached`); await wait(p, 120); const bad = await p.evaluate(layout); if (bad.length) errors.push(`${w}x${h} ${lang ? 'en' : 'zh'} page ${i + 1}: ${bad.join('; ')}`); }
    await p.context().close();
  };
  const use = async () => {
    const p = await open(390, 844); const at = (i) => until(p, (i) => step === i, i), text = (s) => p.locator(s).innerText();
    await p.keyboard.press('ArrowDown'); ok(await at(1), 'arrow key'); await p.keyboard.press('ArrowDown'); ok(await at(2), 'flip page'); await p.click('[data-flip="0"]'); ok(!(await p.evaluate(() => document.querySelector('#books').classList.contains('flipped'))), 'usual layout');
    await p.click('[data-flip="1"]'); await wait(p, 100);
    const near = await p.evaluate(() => { const [a, b] = [...document.querySelectorAll('.row.best')].map((x) => x.getBoundingClientRect()); return b.top - a.bottom; }); ok(near > 0 && near < 40, 'best prices meet: ' + near);
    await p.keyboard.press('ArrowDown'); ok(await at(3), 'costs page'); for (const v of [0, 3, 9]) { await p.locator('#spread').fill(String(v)); const k = await p.evaluate(() => Math.round(kept().net)); ok((await text('#left')).replace(/[^\d]/g, '') === String(Math.abs(k)), 'net at ' + v); }
    const shift = await (async () => { const q = await browser.newPage({ viewport: { width: 390, height: 844 } }); await q.goto(entry); await wait(q, 2500);
      const run = q.evaluate(async () => { const pages = [...document.querySelectorAll('.page')].slice(1, 4), still = pages.map((g) => [...g.querySelectorAll('h2,.price,.inGap span,.copy p,.switch,.result>*')]), seen = new Map(); let back = 0, last = 0;
        for (const n of [1, 2, 3]) { go(n); const from = performance.now(); while (performance.now() - from < 1100) { back = Math.max(back, last - reel.scrollTop); last = reel.scrollTop; still.forEach((list, k) => list.forEach((e) => { const y = e.getBoundingClientRect().top - pages[k].getBoundingClientRect().top, s = seen.get(e) || [y, y]; seen.set(e, [Math.min(s[0], y), Math.max(s[1], y)]); })); await new Promise(requestAnimationFrame); } }
        return Math.max(back, ...[...seen.values()].map(([a, b]) => b - a)); });
      await wait(q, 180); await q.evaluate(() => dispatchEvent(new Event('resize'))); const v = await run; await q.close(); return v; })(); ok(shift < 1, `text moves by itself while changing page: ${shift}px`);
    { const q = await browser.newPage({ viewport: { width: 402, height: 713 } }); await q.goto(entry); await q.evaluate(() => go(2, false)); await until(q, () => step === 2);
      const view = () => q.evaluate(() => [document.querySelector('#books').classList.contains('flipped'), document.querySelector('#apart').textContent]), a = await view(); ok(!a[0], 'flip page opens with the usual layout');
      ok(await until(q, () => document.querySelector('#books').classList.contains('flipped')), 'then it flips'); ok(await until(q, (was) => document.querySelector('#apart').textContent !== was, a[1]) || await until(q, (was) => document.querySelector('#apart').textContent !== was, a[1]), 'then prices move');
      await q.evaluate(() => go(6, false)); ok(await until(q, () => step === 6 && document.querySelector('#pair').classList.contains('wait')), 'next order waits'); ok(await until(q, () => document.querySelector('#pair').classList.contains('go')), 'next order goes'); await q.close(); }
    await p.evaluate(() => go(5, false)); await at(5); ok((await text('#ahead')) === '725', 'queue 725'); await p.click('#serve'); ok((await text('#ahead')) === '485', 'queue 485'); for (let i = 0; i < 4; i++) await p.click('#serve'); ok((await text('#ahead')) === '0', 'queue 0'); await p.click('#serve'); ok((await text('#ahead')) === '725', 'queue again');
    await p.evaluate(() => go(6, false)); await at(6); for (let i = 0; i < 4; i++) { await p.click(`[data-halt="${i}"]`); ok(await p.evaluate(() => document.querySelector('#pair').classList.contains('held')), 'halt ' + i); } await p.click('[data-halt="3"]'); ok(await p.evaluate(() => document.querySelector('#pair').classList.contains('go')), 'resume');
    await p.evaluate(() => go(7, false)); await at(7); for (const v of [6800, 6828, 6850]) { await p.locator('#price').fill(String(v)); ok(await p.evaluate((v) => { const s = [...document.querySelectorAll('.slip:not(.off)')].map((x) => +x.textContent); return s.length === split(v).parts.length && s.reduce((a, b) => a + b) === 1000; }, v), 'split ' + v); }
    await p.evaluate(() => go(0, false)); await at(0); const c = await p.locator('#chart').boundingBox(); await p.mouse.click(c.x + 24, c.y + c.height / 2); ok((await p.evaluate(() => day)) === 0, 'first day'); await p.mouse.click(c.x + c.width - 24, c.y + c.height / 2); ok(await p.evaluate(() => day === rows.length - 1), 'last day');
    ok(await p.evaluate(() => document.querySelector('#sum').textContent.includes(Math.round(daily.total / 100).toLocaleString('en-US'))), 'total'); await p.click('[data-open]'); ok((await p.locator('#sheet tbody tr').count()) === (await p.evaluate(() => rows.length)), 'table'); await p.click('[data-close]');
    await p.evaluate(() => go(8, false)); await at(8); await p.click('[data-story="1"]'); ok(await p.evaluate(() => document.querySelectorAll('.entry.open').length === 1 && document.querySelectorAll('.entry')[1].classList.contains('open')), 'story');
    const b = await p.locator('.bar').boundingBox(); await p.mouse.move(b.x + 18, b.y + 22); await p.mouse.down(); await p.mouse.move(b.x + b.width - 18, b.y + 22, { steps: 8 }); await p.mouse.up(); ok(await at(9), 'drag bar');
    await p.click('#lang'); ok(await p.evaluate(() => document.documentElement.lang === 'en' && step === 9), 'language keeps the page');
    await p.setViewportSize({ width: 844, height: 390 }); await wait(p, 300); ok(await p.evaluate(() => step === 9 && Math.abs(reel.scrollTop - 9 * innerHeight) < 2), 'rotate keeps the page'); await p.context().close();
    for (const [h, i] of [['trend', 0], ['market', 2], ['cost', 3], ['stop', 6]]) { const q = await browser.newPage(); await q.goto(entry + '#' + h); ok(await until(q, (i) => step === i, i), 'old link #' + h); await q.close(); }
  };
  // Safari may run the script before a slow stylesheet arrives. Page heights must still be right.
  const slow = async () => {
    const docs = path.resolve(__dirname, '../docs'), server = require('http').createServer((q, a) => { const f = path.join(docs, path.normalize(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); setTimeout(() => require('fs').readFile(f, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(f)] || 'application/octet-stream' }); a.end(d); }), f.endsWith('.css') ? 500 : 0); });
    await new Promise((y) => server.listen(0, '127.0.0.1', y));
    for (const hash of ['', '#sell']) { const q = await browser.newPage({ viewport: { width: 402, height: 713 } }); await q.goto(`http://127.0.0.1:${server.address().port}/${hash}`, { waitUntil: 'commit' });
      ok(await until(q, () => typeof size === 'number' && !!document.querySelector('.page.on') && getComputedStyle(document.querySelector('#reel')).position === 'fixed'), 'slow stylesheet: page not built'); await wait(q, 200);
      ok(await q.evaluate((i) => size === innerHeight && step === i && Math.abs(reel.scrollTop - i * size) < 2, hash ? 4 : 0), 'slow stylesheet ' + hash + ': wrong page height or position ' + await q.evaluate(() => [size, innerHeight, step])); await q.close(); }
    server.close();
  };
  const jobs = [use, slow, ...SIZES.flatMap(([w, h]) => [0, 1].map((l) => () => look([w, h, l])))];
  await Promise.all([1, 2, 3, 4].map(async () => { while (jobs.length) await jobs.shift()(); })); await browser.close();
  console.log(`${name} ${errors.length ? 'FAIL\n  ' + errors.join('\n  ') : 'PASS'} (10 pages, ${SIZES.length} sizes, 2 languages, controls, links)`); return errors.length;
}
Promise.all([run(chromium, ['--use-angle=metal', '--enable-gpu']), run(webkit)]).then((n) => process.exit(n.some(Boolean) ? 1 : 0));
