function render(){
  document.documentElement.lang=en?'en':'zh-Hant';
  document.title='DualBook · '+t('從交易經驗到雙盤','From trading to product');
  $('#app').innerHTML=`<header id="top"><div class="wrap bar"><a href="#top" class="brand">${brand}</a>
    <nav><a href="#results">${t('交易實績','Results')}</a><a href="#market">${t('雙盤設計','Design')}</a><a href="#sim">${t('委託管理','Orders')}</a><a href="#story">${t('開發歷程','Process')}</a></nav>
    <div class="tools"><button id="lang">${icon('globe')}${en?'中文':'EN'}</button><a href="${repo}">GitHub ${icon('external')}</a></div>
  </div></header>
  <main>
  <section id="intro"><div class="wrap hero">
    <div class="lead"><div class="eyebrow">${t('雙盤　/　個人產品作品集','DualBook　/　A product case study')}</div>
      <h1>${t('我把每天的交易，<br>做成了<em>雙盤。</em>','From trading<br>to <em>DualBook.</em>')}</h1>
      <p>${t('我交易台股時，得在整股和零股之間來回切換。等我記住兩邊的價格，買盤可能已經變了。於是我為自己做了一套手機交易台。','I kept switching between two order books to trade Taiwan stocks. By the time I compared prices, the bids could be gone. So I built my own mobile trading desk.')}</p>
      <div class="actions"><a class="primary" href="#results">${t('看交易實績','View results')} ${icon('down')}</a>
        <a href="#market">${t('看我怎麼設計','Read the story')} ${icon('arrow')}</a></div>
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
      <p>${t('例如整股每股 68.00 元就能買到，零股有人出 68.20 元。每股差 0.20 元，但這個價位只接得下 200 股。','I could buy at NT$68.00 and see an odd-lot bid for NT$68.20. The spread is NT$0.20, but that buyer wants just 200 shares.')}</p>
      <a href="#sim">${t('有價差，就能賣完嗎？','Can the bids cover a whole lot?')} ${icon('down')}</a>
    </div>
    <div id="board">${board()}</div>
  </div></section>
  <section id="sim" class="scene"><div class="wrap split">
    <div class="narrative">
      <div class="eyebrow">${t('成交後分批賣出','Selling in batches')}</div>
      <h2>${t('掛賣 650 股，<br>只賣掉了 10 股。','650 offered.<br>Only 10 sold.')}</h2>
      <p>${t('假設我的最低賣價是 68.15 元。我買完一張（1,000 股）時，有人出 68.20 元買 200 股，另有人出 68.15 元買 450 股。雙盤先掛賣這 650 股。','I set a minimum of NT$68.15. Once I buy 1,000 shares, DualBook checks the bids. Bids for 200 shares at NT$68.20 and 450 at NT$68.15 qualify. DualBook offers 650 shares.')}</p>
      <p>${t('等到撮合，只成交 10 股。為了避免重複賣出，我讓雙盤先確認剩下的 640 股已撤回，再依新的買盤掛下一筆。這就是「成交掃賣」。','Only 10 shares sell. I designed the system to confirm cancellation of the other 640 before sending a new order. DualBook waits for confirmed fills and cancellations before it checks fresh demand for the next batch.')}</p>
    </div>
    <figure class="balance paper">
      <figcaption>${t('一張股票的去向','Where the 1,000 shares went')}<small>${t('示例 · 每格 10 股','Example · 10 shares per tile')}</small></figcaption>
      <div class="tiles" aria-hidden="true">${'<i></i>'.repeat(100)}</div>
      <dl>${[[t('實際賣掉','Sold'),10],[t('沒成交，已撤回','Unfilled and cancelled'),640],[t('這次沒掛賣','Never offered'),350]].map(([label,n])=>`<div><dt>${label}</dt><dd>${n} ${t('股','sh')}</dd></div>`).join('')}</dl>
      <div class="leftover"><small>${t('手上還剩','Still held')}</small><strong>640 + 350 = 990 ${t('股','sh')}</strong></div>
      <p>${t('即使下一刻有人想買 1,500 股，雙盤最多也只會再掛賣 990 股。','Even if new buyers want 1,500 shares, the next offer is capped at 990.')}</p>
    </figure>
  </div></section>
  <section id="wait" class="scene"><div class="wrap">
    <div class="eyebrow">${t('等成交時，我想知道的兩件事','While an order is open')}</div>
    <h2>${t('前面還有多少股？下一筆何時送？','How long is the queue? What happens next?')}</h2>
    <div class="pair">
      <article><h3>${t('估算排隊順位','Estimating queue position')}</h3>
        <p>${t('我掛賣 500 股，光看同價位會低估等待時間。我把賣得更便宜的 610 股，和同價排在我前面的 115 股分開標示。','For my 500-share offer, I separate the 610 shares at better prices from the 115 already ahead at my price.')}</p>
        <div class="queueLine" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="legend"><span>${t('更低價','Lower')} 610</span><span>${t('同價','Same')} 115</span><span>${t('我的','Mine')} 500</span></div>
        <strong>${t('前方估計 725 股','About 725 shares ahead')}</strong>
        <p>${t('行情和委託對不上時，我讓系統顯示「順位不明」，避免把缺少資料誤讀成排在第一。','If quotes and orders cannot be aligned, I show “unknown” so missing data never looks like first place.')}</p>
      </article>
      <article><h3>${t('接著賣、接著買','Waiting for a complete fill')}</h3>
        <p>${t('我排在前面時，不想為了加掛一筆影響原本的順位。於是我先設好下一筆的價格和數量，讓主機等原單全部成交。','To avoid disturbing my place in line, I set the price and size of the next order and let the host wait for the first to fill.')}</p>
        <div class="checks"><div><b>499 / 500</b><span>${t('還差一股，繼續等','One left. Wait.')}</span></div>
        <div><b>500 / 500</b><span>${t('全部成交，送出一次','Filled. Send once.')}</span></div></div>
        <p>${t('原單撤掉、減量或改價，接續就取消。遇到斷線，先查原單，結果不明時不重送。','Cancelling, reducing or repricing stops the follow-up. After a disconnect, reconcile the order first. Never resubmit an uncertain order.')}</p>
      </article>
    </div>
  </div></section>
  <section id="cost" class="scene"><div class="wrap split">
    <div><div class="eyebrow">${t('交易成本','Transaction costs')}</div>
    <h2>${t('毛利 50 元，<br>實際留下多少？','A NT$50 gain.<br>How much stays?')}</h2>
    <p>${t('我在送單前就試算費稅與拆單的差異。成交後，每段配對都能展開核對，讓我知道價差有多少被成本吃掉。','I estimate fees and tax before submitting an order and compare split sizes. After fills, I can inspect each matched trade to see how much the costs took.')}</p></div>
    <figure class="receipt paper"><figcaption>${t('一筆配對收益','One matched trade')}<small>${t('示例 · 新台幣','Example · TWD')}</small></figcaption>
      <dl><div><dt>${t('價差毛利','Gross gain')}</dt><dd>+50.00</dd></div><div><dt>${t('手續費與證交稅','Fees and tax')}</dt><dd>−21.80</dd></div>
      <div><dt>${t('淨收益估計','Estimated net')}</dt><dd>+28.20</dd></div></dl></figure>
  </div></section>
  <section id="story" class="scene"><div class="wrap split">
    <div class="narrative"><div class="eyebrow">${t('設計與驗收','Design & validation')}</div>
    <h2>${t('我怎麼知道，<br>這次改對了？','Did the change<br>actually work?')}</h2>
    <p>${t('從定義需求、畫介面到實作和驗收，我用自己的交易經驗提出問題，再用可重現的情境驗證，也使用 AI 工具協助開發與測試。','I owned requirements, interface design, implementation and validation. I used my trading experience to identify problems and reproducible scenarios to test fixes, with AI assistance for development and testing.')}</p></div>
    <div class="timeline">${milestones()}</div>
  </div></section>
  </main>
  <footer class="wrap bar"><span class="brand">${brand}</span><small>${t('個人作品集 · 展示頁無法下單','Portfolio · No order routing')}</small><a href="#top">${t('回到頂端','Back to top')} ↑</a></footer>`;
  plotEvents();motion();
}
let watcher;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function motion(){
  watcher?.disconnect();
  watcher=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');watcher.unobserve(e.target);}
  },{threshold:0.06});
  document.querySelectorAll('.scene h2,.paper,#board,.pair article,.timeline details').forEach(el=>{
    el.classList.add('reveal');watcher.observe(el);
  });
  scrollScene();
}
function scrollScene(){
  const y=reduce.matches?0:Math.min(1,Math.max(0,scrollY/innerHeight));
  const a=$('.art');
  if(a)a.style.setProperty('--drift',y);
}
window.addEventListener('scroll',scrollScene,{passive:true});
