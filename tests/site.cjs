// Run with Node and Playwright installed locally. Pass a Pages URL to check a deployment.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const entry=process.argv[2]||pathToFileURL(path.join(__dirname,'../docs/index.html')).href;
async function run(engine){
  const browser=await engine.launch();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)errors.push(String(r.status())+' '+r.url());});
    page.on('request',r=>{if(!r.url().startsWith(new URL('.',entry).href))errors.push('External resource '+r.url());});
    page.setDefaultTimeout(6000);
    await page.goto(entry,{timeout:30000});
    const click=sel=>page.locator(sel).click();
    const act=name=>click('[data-act="'+name+'"]');
    const tab=i=>click('[data-mode="'+i+'"]');
    const has=async(sel,value)=>assert.ok((await page.innerText(sel)).includes(value),sel+' missing '+value);
    for(const lang of ['zh-Hant','en']){
      assert.equal(await page.getAttribute('html','lang'),lang);
      for(const width of [320,375,390,430,768,844,1024,1440]){
        await page.setViewportSize({width,height:844});
        const issues=await page.evaluate(()=>{
          const all=Array.from(document.querySelectorAll('button,a,select,summary,.work,section,header,.stats,.market,.bar,h1,h2'));
          return all.filter(el=>el.clientWidth && (el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1||el.getBoundingClientRect().left<0||el.matches('button,a,summary,select')&&el.getBoundingClientRect().height<44)).map(el=>[el.className,el.textContent.slice(0,24)]);
        });
        assert.deepEqual(issues,[],lang+' '+width+' '+JSON.stringify(issues));
        if(process.env.SHOTS&&[390,1440].includes(width))await page.screenshot({path:path.join(process.env.SHOTS,engine.name()+lang+width+'.png'),fullPage:true});
      }
      if(lang!=='en')await click('#lang');
    }
    await page.setViewportSize({width:390,height:844});
    await has('#results','639,624');await has('#results','69,259.39');
    await click('#results summary');await has('#results','unmatched');
    await click('[data-level="0,2"]');await has('#reverse','+0.05');
    await click('#reverse');await has('#reverse','-0.35');
    await click('#lang');await has('#reverse','買零賣整');
    await has('#lab','650');await act('trigger');await has('li:first-child','650');
    await act('offline');await has('li:first-child','停止重送');
    assert.equal(await page.locator('.controls button').count(),1);
    await act('reconnect');await act('ten');await has('li:first-child','640');
    await page.selectOption('[data-field="extra"]','850');await act('refresh');
    await has('li:first-child','990');await act('filled');await has('li:first-child','已達上限');
    await act('reset');await page.selectOption('[data-field="floor"]','2950');
    await act('trigger');await has('li:first-child','未達底價');await act('cancel');
    await tab(1);await act('partial');await has('li:first-child','尚差 1 股');
    await act('cancel');await has('li:first-child','接續取消');
    await act('reset');await act('side');await act('full');await has('#lab','買進');
    await act('offline');await act('reconnect');await act('confirm');await has('li:first-child','成交 700');
    await tab(2);await has('#lab','725');await act('advance');await has('#lab','115');
    await act('stale');await has('#lab','暫停估算');await act('stale');await act('advance');await has('#lab','≈ 0');
    await has('#chart','28.20');await click('#fee');await has('#chart','33.20');
    await page.locator('#day').press('ArrowRight');await has('.ledger','第 2 日');
    await click('.plot g[data-day="7"]');await has('.ledger','第 8 日');
    await click('#lang');await has('.ledger','Day 8');
    await click('.timeline details:last-child summary');await has('.timeline','990');
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'PASS • 8 widths × 2 languages, market, results, sweep, follow-up, queue, reconciliation, costs & milestones');
  }finally{await browser.close();}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine);})().catch(e=>{console.error(e);process.exitCode=1;});
