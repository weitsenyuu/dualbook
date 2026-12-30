// A self-contained, fictional trading session.
let movie=null, playing=false;
function stopMovie(){
  clearTimeout(movie);
  playing=false;
}
function progress(){
  const names=mode===0?[t('看買家','Buyers'),t('掛賣','Offer'),t('算餘量','Check'),t('再賣','Resell'),t('結束','End')]:
    mode===1?[t('等候','Wait'),t('部分成交','Partial'),t('接續','Follow'),t('結束','End')]:
    [t('更優價','Better'),t('同價','Same'),t('我的單','Mine')];
  const idx=mode===0?s.stage:mode===2?(s.better?0:s.ahead?1:2):s.stage===4?3:mode===0&&s.stage===3?1:s.stage;
  return `<div class="steps">${names.map((n,i)=>`<span class="${i===idx?'active':i<idx?'past':''}">${i<idx?icon('check'):i+1} ${n}</span>`).join('')}</div>`;
}
function replay(){
  if(playing){stopMovie();renderLab();return;}
  reset();playing=true;
  const script=[['trigger','ten','liquidity','filled'],['partial','full','offline','reconnect','confirm'],['advance','stale','stale','advance']][mode];
  function next(){
    const event=script.shift();
    if(event==='liquidity'){s.extra=850;step('refresh');}
    else step(event);
    if(!script.length)stopMovie();
    renderLab();showResponse();
    if(playing)movie=setTimeout(next,4800);
  }
  renderLab();movie=setTimeout(next,3400);
}
function renderLab(){
  const initial=[t(`買一張後，願意出 ${price(s.floor)} 元以上的買盤共 ${fmt(size())} 股${size()===1000?'，剛好達到上限。':`，還差 ${fmt(1000-size())} 股。`}`,`At ${price(s.floor)} or better I can offer ${fmt(size())} of 1,000 shares.`),t('先看原單只成交 499 股時，系統會不會提早送單。','Try filling just 499 shares. Will the next order go out?'),t('我掛賣 500 股。試著讓前面的委託成交，看看順位怎麼移動。','My offer is 500 shares. Fill earlier orders to move through the queue.')][mode];
  const done=s.stage===4||(mode===0&&s.stage===2&&!size())||(mode===2&&!s.better&&!s.ahead);
  const current=s.events[0]||initial;
  $('#lab').innerHTML=`<div class="tabs">${tabs().map((v,i)=>`<button data-mode="${i}" aria-pressed="${i===mode}">${v}</button>`).join('')}</div>
    <div id="console">
    <div class="bar"><span class="demo">${t('模擬交易','Simulation')}</span><button id="movie">${playing?'Ⅱ':icon('play')}${playing?t('暫停，換我操作','Pause & take over'):t('看完整示範','Play demo')}</button></div>
    ${progress()}
    ${mode===0?explainSale():`<div class="work">
      <div class="order">${[null,follow,queue][mode]()}</div>
      <div class="events">
        <div class="bar"><b>${icon('pulse')}${s.offline?t('連線中斷','Disconnected'):t('系統回應','System response')}</b>${done?'':`<button class="reset" data-act="reset">${icon('reset')}${t('重設','Reset')}</button>`}</div>
        <ol><li>${current}</li></ol>
        <div class="controls">${controls()}</div>
      </div>
    </div>
    ${s.events.length>1?`<details class="pastLog"><summary>${t('前面的回報','Previous events')}</summary>${s.events.slice(1).map(m=>`<p>${m}</p>`).join('')}</details>`:''}`}</div>`;
  $('#movie').onclick=()=>{replay();$('#console').scrollIntoView({block:'start'});showResponse();};


  $('#announce').textContent=mode===0?$('.events').innerText:current;
}
function showResponse(){
  requestAnimationFrame(()=>{
    const box=$('#console').getBoundingClientRect();
    const height=window.visualViewport?.height||innerHeight;
    const bottom=$('.events').getBoundingClientRect().bottom;
    if(box.bottom<=0||box.top>=height)return;
    if(playing&&box.top>16)$('#console').scrollIntoView({block:'start'});
    if(bottom>height-8&&box.top<height){
      $('.events').scrollIntoView({block:'nearest'});
    }
  });
}
function render(){
  document.documentElement.lang=en?'en':'zh-Hant';
  document.title='DualBook · '+t('從交易經驗到雙盤','From trading to product');
  $('#app').innerHTML=`<header id="top"><div class="wrap bar">${brand}
    <nav><a href="#results">${t('交易實績','Results')}</a><a href="#market">${t('雙盤設計','Design')}</a><a href="#sim">${t('互動體驗','Simulator')}</a><a href="#story">${t('開發歷程','Process')}</a></nav>
    <div class="tools"><button id="lang">${icon('globe')}${en?'中文':'EN'}</button><a href="${repo}">GitHub ${icon('external')}</a></div>
  </div></header>
  <main>
  <section id="intro"><div class="wrap hero">
    <div class="lead"><div class="eyebrow">${t('雙盤　/　個人產品作品集','DualBook　/　A product case study')}</div>
      <h1>${t('我把每天的交易，<br>做成了<em>雙盤。</em>','From trading<br>to <em>DualBook.</em>')}</h1>
      <p>${t('我交易台股時，得在整股和零股之間來回切換。等我記住兩邊的價格，買盤可能已經變了。於是我為自己做了一座手機交易台。','I kept switching between two order books to trade Taiwan stocks. By the time I compared prices, the bids could be gone. So I built my own mobile trading desk.')}</p>
      <div class="actions"><a class="primary" href="#results">${t('看交易實績','View results')} ${icon('down')}</a>
        <a href="#sim">${icon('play')}${t('試一筆交易','Try a trade')}</a></div>
    </div>
    <div class="art" aria-label="${t('合成價差示意','Illustrative quotes')}">
      <div class="orb"></div>
      ${[0,1].map(k=>`<div class="ticket t${k}">
        <div class="bar"><b>${k?t('零股買價','Odd-lot bid'):t('整股賣價','Board-lot ask')}</b><span>${k?t('200 股','200 sh'):t('1 張','1 lot')}</span></div>
        <strong>${k?'68.20':'68.00'}</strong>
        <svg viewBox="0 0 270 50" aria-hidden="true">${[18,23,12,17,31,20,24,28,34,20,31,35,29,30,41,36,48,33,37,23,31,28,23,31,33,39,31,46,36,38].map((v,i)=>`<rect x="${i*9}" y="${50-(k?v:50-v)}" width="5" height="${k?v:50-v}" rx="2.5"/>`).join('')}</svg>
      </div>`).join('')}
      <div class="chip">${icon('rotate')} ${t('模擬價差','Spread')} <b>+0.20</b></div>
    </div></div>
    <div class="wrap ribbon"><a href="#results"><span>${t('實際配對淨收益估計 · 已扣估計費稅','Matched net after estimated costs')}</span><strong>NT$ ${money(daily.total)}</strong>${icon('arrow')}</a></div>
  </section>
  ${results()}
  <section id="market" class="scene"><div class="wrap split">
    <div class="narrative"><div class="eyebrow">${t('我的第一個改動','The first change')}</div>
      <h2>${t('讓兩邊的價格，<br>在中間相遇。','Meet in<br>the middle.')}</h2>
      <p>${t('我把上面那盤倒過來，讓最佳買賣價上下相鄰。現在看一眼中線，就知道兩盤差多少。','I inverted the top book so the best quotes sit together. The center line now tells me the spread.')}</p>
      <p>${t('試著點不同檔位。中線會重算價差，點它還能反過來看買零賣整。','Pick different prices to recalculate the spread. Tap the middle to reverse the trade.')}</p>
      <a href="#sim">${t('有價差，就能賣完嗎？','Can the bids cover a whole lot?')} ${icon('down')}</a>
    </div>
    <div id="board">${board()}</div>
  </div></section>
  <section id="sim" class="scene"><div class="wrap">
    <div class="eyebrow">${t('親手試一筆 · 模擬行情','Hands-on simulation')}</div>
    <h2>${t('買了一張，零股能賣完嗎？','Can I sell all 1,000 shares?')}</h2>
    <p>${t('我買進一張有 1,000 股，但零股買家可能只想買幾百股。以前我得盯著畫面，現在我先訂好最低賣價，剩下交給雙盤。','A favorable price might only be available for a few shares. I turned the checks I used to do by hand into conditions I could set in advance.')}</p>
    <div id="lab"></div><div class="sr" id="announce" role="status"></div>
  </div></section>
  <section id="cost" class="scene"><div class="wrap">
    <div class="eyebrow">${t('成本試算 · 合成範例','Cost model · Fictional example')}</div>
    <h2>${t('毛利 50 元，最後剩多少？','A NT$50 spread. What’s left?')}</h2>
    <p>${t('有時價差賺到了，成本卻吃掉大半。這八天是獨立模擬資料，切換拆單，比較相同成交量下的成本差異。','Costs can absorb much of a spread. Compare two fee assumptions on eight fictional days, separate from my actual results.')}</p>
    <div id="chart" class="paper work"></div></div>
  </section>
  <section id="story" class="scene"><div class="wrap split">
    <div class="narrative"><div class="eyebrow">${t('設計與驗收','Design & validation')}</div>
    <h2>${t('我怎麼知道，<br>這次改對了？','Did the change<br>actually work?')}</h2>
    <p>${t('從定義需求、畫介面到實作和驗收，我用自己的交易經驗提出問題，再用可重現的情境驗證，也使用 AI 工具協助開發與測試。','I owned requirements, interface design, implementation and validation. I used my trading experience to identify problems and reproducible scenarios to test fixes, with AI assistance for development and testing.')}</p></div>
    <div class="timeline">${milestones()}</div>
  </div></section>
  </main>
  <footer class="wrap bar">${brand}<small>${t('個人作品集 · 展示頁無法下單','Portfolio · No order routing')}</small><a href="#top">${t('回到頂端','Back to top')} ↑</a></footer>`;
  plotEvents();renderLab();chart();motion();
}
let watcher;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function motion(){
  watcher?.disconnect();
  watcher=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');watcher.unobserve(e.target);}
  },{threshold:0.06});
  document.querySelectorAll('.scene h2,.paper,#board,#lab,.timeline details').forEach(el=>{
    el.classList.add('reveal');watcher.observe(el);
  });
  scrollScene();
}
function scrollScene(){
  if(playing){const rect=$('#lab').getBoundingClientRect();if(rect.top>innerHeight||rect.bottom<0){stopMovie();renderLab();}}
  const y=reduce.matches?0:Math.min(1,Math.max(0,scrollY/innerHeight));
  const a=$('.art');
  if(a)a.style.setProperty('--drift',y);
}
window.addEventListener('scroll',scrollScene,{passive:true});
