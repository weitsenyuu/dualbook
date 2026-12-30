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
    const has=async(sel,value)=>assert.ok((await page.innerText(sel)).includes(value),sel+' missing '+value);
    for(const lang of ['zh-Hant','en']){
      assert.equal(await page.getAttribute('html','lang'),lang);
      for(const width of [320,375,390,430,768,844,1024,1440]){
        await page.setViewportSize({width,height:844});

        const issues=await page.evaluate(()=>{
          const all=Array.from(document.querySelectorAll('button,a,select,summary,.balance,.pair article,.receipt,section,header,.metrics,.market,.bar,h1,h2'));
          return all.filter(el=>el.clientWidth && (el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1||el.getBoundingClientRect().left<0||el.matches('button,a,summary,select')&&el.getBoundingClientRect().height<44)).map(el=>[el.className,el.textContent.slice(0,24)]);
        });
        assert.deepEqual(issues,[],lang+' '+width+' '+JSON.stringify(issues));
        if(process.env.SHOTS&&[390,1440].includes(width))await page.screenshot({path:path.join(process.env.SHOTS,engine.name()+lang+width+'.png'),fullPage:true});
      }
      if(lang!=='en')await click('#lang');
    }
    await page.setViewportSize({width:390,height:844});
    const snapshot=await page.evaluate(()=>daily);
    const days=snapshot.days;
    const original=days.filter(([date])=>date<='2026-12-29');
    const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0);
    const cents=sum(days,2)-snapshot.total;
    assert.equal(sum(original,1),639624);
    assert.equal(sum(original,2)-cents,6925939);
    assert.deepEqual(days.find(r=>r[0]==='2026-12-30'),['2026-12-30',31200,211000]);
    assert.equal(new Set(days.map(r=>r[0])).size,days.length);
    await has('#results',sum(days,1).toLocaleString('en-US'));
    await has('#results',(snapshot.total/100).toLocaleString('en-US'));
    assert.equal(await page.locator('.vol').count(),days.length);
    await click('[data-series="1"]');
    await page.locator('#dailyPlot').press('Home');
    await has('#readout','10/12');await has('#readout','4,900');
    await page.selectOption('#period','10');
    assert.equal(await page.locator('.vol').count(),10);
    await click('.table summary');
    assert.equal(await page.locator('tbody tr').count(),days.length);
    await click('[data-jump="11"]');await has('#readout','−297');
    await click('.table summary');
    await click('.method summary');await has('#results','unmatched');
    assert.equal(await page.locator('#movie,#lab,[data-act],#market button,#sim button,#cost button').count(),0);
    assert.equal(await page.locator('.depth').count(),10);
    await has('.bridge','+0.20');
    assert.equal(await page.locator('.tiles i').count(),100);
    for(const [selector,values] of [
      ['.balance',['10','640','350','640 + 350 = 990','1,500']],
      ['#wait',['610','115','725','499 / 500','500 / 500']],
      ['#cost',['50.00','21.80','28.20']]
    ])for(const value of values)await has(selector,value);
    await click('#lang');await has('#sim','只賣掉了 10 股');
    await has('#wait','不重送');await has('#cost','28.20');
    await click('#lang');
    await click('.timeline details:last-child summary');await has('.timeline','990');
    assert.deepEqual(errors,[]);
    console.log(engine.name(),'PASS • 8 widths × 2 languages, market, results, allocation, order diagrams, costs & milestones');
  }finally{await browser.close();}
}
(async()=>{for(const engine of [chromium,webkit])await run(engine);})().catch(e=>{console.error(e);process.exitCode=1;});
