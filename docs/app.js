'use strict';
const $ = (s, from = document) => from.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const repo = 'https://github.com/weitsenyuu/dualbook';
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh, english) => (en ? english : zh);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fmt = (n) => n.toLocaleString('en-US');

/* Trading record. rows: [date, two-way turnover in NT$10,000, matched net in cents]. */
const rows = daily.days;
const money = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + fmt(Math.abs(v) / 100);
const short = (d) => d.slice(5).replace('-', '/');
const dots = (d) => d.replaceAll('-', '.');
const turnover = (wan) => (!wan ? t('&lt;1 萬', '&lt;10K') : t(fmt(wan) + ' 萬', wan >= 100 ? fmt(wan / 100) + 'M' : fmt(wan * 10) + 'K'));
const sign = (v) => (v > 0 ? 'gain' : v < 0 ? 'loss' : 'flat');
const running = []; for (const r of rows) running.push((running.at(-1) || 0) + r[2]);
const delta = daily.total - running.at(-1);
const byDate = new Map(rows.map(([d], i) => [d, i]));
const best = rows.reduce((b, r, i) => (r[2] > rows[b][2] ? i : b), 0), worst = rows.reduce((b, r, i) => (r[2] < rows[b][2] ? i : b), 0);
const wins = rows.filter((r) => r[2] > 0).length, losses = rows.filter((r) => r[2] < 0).length;
let day = rows.length - 1;

/* Costs, by the desk's own rule: each order's fee (0.1425% x 0.25, at least NT$1), ETF tax (0.1%, sells only)
   and sale amount are cut to whole dollars. Odd-lot orders hold up to 999 shares, so the split changes the total. */
const BUY = 6800, SHARES = 1000, SPREADS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const feeOf = (p, q) => Math.max(1, Math.floor(p * q * 1425 / 4e8));
const sellCost = (p, q) => (feeOf(p, q) + Math.floor(p * q / 1e5)) * 100 + p * q % 100;
const splits = new Map();
function split(p) {
  if (splits.has(p)) return splits.get(p);
  const cost = [0], orders = [0], first = [0], sizes = [], single = [0];
  for (let total = 1; total <= SHARES; total++) {
    let c = total <= 999 ? single[total] = sellCost(p, total) : Infinity, o = 1, f = total;
    for (let k = sizes.length - 1; k >= 0; k--) { const q = sizes[k], a = cost[total - q] + single[q], b = orders[total - q] + 1; if (a < c || (a === c && b < o)) { c = a; o = b; f = q; } }
    if (o === 1) sizes.push(total);
    cost[total] = c; orders[total] = o; first[total] = f;
  }
  const parts = []; for (let q = SHARES; q; q -= first[q]) parts.push(first[q]);
  const out = { cost: cost[SHARES] / 100, parts, plain: (sellCost(p, 999) + sellCost(p, 1)) / 100 }; splits.set(p, out); return out;
}
let spread = 3, price = 6828, story = 4;
const costAt = (gap) => feeOf(BUY, SHARES) + split(BUY + gap).cost;

const DAY = 864e5, weekday = (d) => (new Date(Date.parse(d + 'T00:00:00Z')).getUTCDay() + 6) % 7;
const two = (v) => (v / 100).toFixed(2);
const PRICES = [6800, 6850], MOST = Math.max(...Array.from({ length: PRICES[1] - PRICES[0] + 1 }, (_, i) => split(PRICES[0] + i).parts.length));
const QUEUE = [[240, 68.15], [180, 68.15], [190, 68.18], [70, 68.2], [45, 68.2], [300, 68.2, 1]];
let served = 0, flipped = reduce.matches, halt = -1;

const STORY = () => [
  ['12.18', t('兩個市場，放進同一個畫面', 'Two markets, one screen'), t('以前在手機上來回切換，等看到另一邊，價格可能已經變了。', 'By the time I had switched screens, prices could have moved.')],
  ['12.21', t('帳要跟交割款對得上', 'Match the settlement'), t('差了 35.4 元。原來券商把每張賣單的零頭都捨去，我把規則寫進去，從此一元不差。', 'Off by NT$35.4. The broker drops the cents on every sell order, so I added the rule.')],
  ['12.24', t('賣完自動接下一筆', 'Send the next one by itself'), t('排到第一時再加掛，只會插自己的隊。所以讓主機等全部成交再送。', 'Adding more would jump my own queue, so the host waits for the full fill.')],
  ['12.28', t('提醒我，但不要鎖住我', 'Warn me, don’t lock me out'), t('報價 86 秒沒動，系統就不讓我下單。現在只標示時間，照樣能下。', 'Quotes sat still for 86 seconds and I was locked out. Now it only shows their age.')],
  ['12.29', t('買到整張，自動掃賣', 'Buy a lot, sweep the odd lots'), t('不用再盯著買盤一筆一筆賣。後端 3,941 項測試通過。', 'No more watching bids one by one. 3,941 backend tests passed.')],
];
const HALTS = () => [t('前一筆被改過', 'First order changed'), t('主機重啟', 'Host restarted'), t('60 秒送不出去', 'Not sent in 60 s'), t('券商沒回覆', 'No broker reply')];
const STEPS = ['days', 'open', 'flip', 'gap', 'sell', 'queue', 'next', 'split', 'story', 'end'];
const NAMES = () => [t('成績', 'Results'), t('價差', 'The gap'), t('翻面', 'Flip'), t('費稅', 'Costs'), t('自動掃賣', 'Sweep'), t('排隊', 'Queue'), t('接著賣', 'Follow-up'), t('拆單', 'Splitting'), t('開發歷程', 'Process'), t('結尾', 'End')];
const LAST = STEPS.length - 1, DARK = new Set(['days', 'open', 'gap', 'queue', 'end'].map((id) => STEPS.indexOf(id)));
const TICK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4l2.7 2.6L12 5.4"/></svg>';

/* One book as five rows, best price first. Sample quotes: [board-lot ask, odd-lot bid] in cents. */
const QUOTES = [[6800, 6820], [6800, 6815], [6805, 6815], [6805, 6830], [6800, 6830], [6795, 6820], [6795, 6810], [6800, 6810], [6800, 6825]];
let quote = 0;
const depth = (i, side) => 18 + (quote * 37 + i * 29 + side * 53 + i * quote * 11) % 79;
const book = (name, side) => `<div class="book ${side}"><div class="rows">${[0, 1, 2, 3, 4].map((i) => `<div class="row${i ? '' : ' best'}" style="--i:${i}"><span></span>${i ? '<em><i></i></em>' : `<small>${name}</small>`}</div>`).join('')}</div></div>`;
const PAGES = () => ({
  open: `<canvas data-light="open"></canvas>
    <div class="slab up"><b class="price">68.00</b><span>${t('整股賣價', 'Board-lot ask')}</span></div>
    <div class="inGap"><span>${t('每股差', 'Gap per share')}</span><span>${t('0.20 元', 'NT$0.20')}</span></div>
    <div class="slab down"><b class="price">68.20</b><span>${t('零股買價', 'Odd-lot bid')}</span></div>
    <div class="copy"><h2>${t('同一檔股票，兩個價格。<br>我賺中間這道縫。', 'One stock, two prices. <br>I trade the gap.')}</h2><p>${t('雙盤把整股和零股擺在一起看，是我每天自己在用的台股交易工具。', 'DualBook puts Taiwan’s board-lot and odd-lot markets side by side. I built it, and I use it every trading day.')}</p></div>`,
  flip: `<div class="object"><div class="books" id="books">${book(t('整股賣價', 'Board-lot ask'), 'ask')}<div class="seam"><span id="apart"></span></div>${book(t('零股買價', 'Odd-lot bid'), 'bid')}</div></div>
    <div class="copy"><h2>${t('翻過來，<br>兩個價格就貼在一起。', 'Flip one book and the prices touch.')}</h2><p>${t('一般的排法，最好的兩個價格隔了四行，要上下找。把整股倒過來，差多少直接看到。', 'The usual layout keeps the two best prices four rows apart. Turn one book over and the gap is right there.')}</p>
    <div class="switch" role="group" aria-label="${t('排法', 'Layout')}"><button type="button" data-flip="0">${t('一般排法', 'Usual')}</button><button type="button" data-flip="1">${t('雙盤', 'DualBook')}</button></div></div>`,
  gap: `<canvas data-light="gap"></canvas>
    <div class="copy"><h2>${t('縫太小，就不值得做。', 'Too small a gap isn’t worth it.')}</h2><p>${t('買賣都要付手續費，賣出還有稅。扣完還有剩，光才會亮。', 'Every trade pays fees, and sales pay tax. The light comes on only when something is left.')}</p></div>
    <div class="result"><strong id="left"></strong><span id="gapText"></span>
    <label class="pull"><span>${t('每股價差', 'Gap per share')}<b id="gapValue"></b></span><input type="range" id="spread" min="0" max="${SPREADS.length - 1}" value="${spread}" aria-label="${t('每股價差', 'Gap per share')}"></label></div>`,
  sell: `<div class="copy"><h2>${t('買到一張，<br>零股它自己賣。', 'Buy one lot. It sells the odd lots.')}</h2><p>${t('我只決定底價。從買進成交開始，後面每一步都由家裡的主機接手。', 'I only set the lowest price. From the first fill, the computer at home takes every step.')}</p></div>
    <div class="object"><ol class="steps">${[
      [t('買進 1 張', 'Bought 1 lot'), '68.00', t('全部成交', 'Filled')],
      [t('找到 650 股買盤', 'Found 650 shares of bids'), '68.20', t('達到底價', 'Meets my minimum')],
      [t('掛賣 650 股', 'Offered 650 shares'), '68.20', t('只成交 10 股', 'Only 10 filled')],
      [t('撤回剩下的，再掃一輪', 'Cancelled, going again'), t('990 股', '990 left'), t('進行中', 'In progress')],
    ].map(([a, b, c], i) => `<li style="--i:${i}"><i>${i < 3 ? TICK : ''}</i><div><b>${a}</b><small>${c}</small></div><em>${b}</em></li>`).join('')}</ol></div>`,
  queue: `<div class="object"><div class="line" id="line">${QUEUE.map(([n, p, me], i) => `<div class="ticket${me ? ' me' : p === 68.2 ? ' same' : ''}" style="--n:${n}" data-at="${i}"><b>${n}</b><span>${me ? t('我', 'Me') : p === 68.2 ? t('同價，比我早', 'Same price, earlier') : t('賣得更便宜', 'Cheaper')}</span><em>${p.toFixed(2)}</em></div>`).join('')}</div></div>
    <div class="copy"><h2>${t('前面還有', 'Still ahead:')} <span id="ahead" class="tick"></span> ${t('股。', 'shares.')}</h2><p>${t('委託簿不會告訴你排第幾。雙盤用價格和時間，推算還要等多少股。', 'The order book never says where you stand. DualBook works it out from price and time.')}</p><button type="button" class="act" id="serve"></button></div>`,
  next: `<div class="copy"><h2>${t('賣完這筆，<br>下一筆自己送。', 'This one fills, the next one goes.')}</h2><p>${t('手機關掉也沒關係，而且只會送一次。點下面任何一種狀況，看它怎麼停手。', 'Even with my phone off, and only once. Tap a case below to see it hold back.')}</p></div>
    <div class="object"><div class="pair" id="pair"><div class="order second"><div><b>${t('賣 300 股', 'Sell 300')}</b><em>68.25</em></div><small></small></div><div class="order first"><div><b>${t('賣 300 股', 'Sell 300')}</b><em>68.20</em></div><div class="fill"><i></i></div><small></small></div></div>
    <div class="chips" role="group" aria-label="${t('停手的狀況', 'When it stops')}">${HALTS().map((x, i) => `<button type="button" data-halt="${i}">${x}</button>`).join('')}</div></div>`,
  split: `<div class="object"><div class="slips" id="slips">${Array.from({ length: MOST }, (_, i) => `<div class="slip" style="--i:${i}"><b></b><i></i><i></i></div>`).join('')}</div></div>
    <div class="copy"><h2><span id="splitHead"></span></h2><p>${t('手續費和稅的零頭都會捨去，拆得剛好，每張都少付一點。差一分錢，拆法就不一樣。', 'Fees and tax drop the cents on each order, so the right split saves a little every time. One cent changes it.')}</p>
    <label class="pull"><span>${t('賣價', 'Price')}<b id="priceValue"></b></span><input type="range" id="price" min="${PRICES[0]}" max="${PRICES[1]}" value="${price}" aria-label="${t('賣價', 'Price')}"></label></div>`,
  days: `<div class="copy"><h1>${t('這是真的交易。', 'These are real trades.')}</h1><p class="lead">${t('用自己做的雙盤，賺整股和零股的價差。', 'Made with DualBook, the tool I built to trade the gap.')}</p><strong class="sum" id="sum"></strong><p id="dayText"></p></div>
    <div class="chart" id="chart" role="slider" tabindex="0" aria-label="${t('選擇日期', 'Choose a day')}" aria-valuemin="1" aria-valuemax="${rows.length}"><svg preserveAspectRatio="none" aria-hidden="true"></svg><i class="hair"></i><i class="dot"></i></div>
    <div class="foot"><div class="chips"><button type="button" data-day="${best}">${t('賺最多', 'Best day')}</button>${losses ? `<button type="button" data-day="${worst}">${t('賠最多', 'Worst day')}</button>` : ''}<button type="button" data-day="${rows.length - 1}">${t('最近', 'Latest')}</button></div><button type="button" class="more" data-open>${t('收益怎麼算', 'How net is calculated')}</button></div>`,
  story: `<div class="copy"><h2>${t('哪裡卡住，就改哪裡。', 'Wherever it got in my way, I changed it.')}</h2></div>
    <div class="log">${STORY().map(([d, h, p], i) => `<div class="entry"><button type="button" data-story="${i}"><time>${d}</time><b>${h}</b><i></i></button><div class="entryBody"><p>${p}</p></div></div>`).join('')}</div>`,
  end: `<canvas data-light="end"></canvas>
    <div class="copy"><h2>${t('自己每天要用，<br>所以每道縫都計較。', 'I use it every day, so every gap matters.')}</h2><p>${t('需求、設計、實作和驗收都由我負責，也用 AI 協助開發與測試。', 'Requirements, design, build and validation by me, with AI assistance for development and testing.')}</p><div class="links"><a class="act" href="${repo}">${t('看 GitHub', 'View on GitHub')}</a><button type="button" class="more" data-go="0">${t('再看一次', 'Start again')}</button></div></div>`,
});

let step = -1, size = innerHeight, held = null;
function render() {
  root.lang = en ? 'en' : 'zh-Hant'; document.title = t('雙盤 DualBook：整股買，零股賣', 'DualBook: trading the gap');
  const pages = PAGES();
  $('#reel').innerHTML = STEPS.map((id, i) => `<section class="page ${DARK.has(i) ? 'dark' : ''}" id="p-${id}" aria-label="${NAMES()[i]}"><div class="in">${pages[id]}</div></section>`).join('');
  $('#front').innerHTML = `<header><button type="button" class="brand" data-go="0"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 3h20v7H2zM2 14h20v7H2z"/></svg>${t('雙盤', 'DualBook')}</button><span><button id="lang" type="button">${en ? '中文' : 'English'}</button><a href="${repo}">GitHub</a></span></header>
    <div class="bar" role="slider" tabindex="0" aria-label="${t('拖曳換頁', 'Drag to change page')}" aria-valuemin="1" aria-valuemax="${LAST + 1}">${'<i></i>'.repeat(LAST + 1)}</div>`;
  $('#sheet').innerHTML = `<div class="sheet"><div class="sheetHead"><h3 id="sheetTitle">${t('收益怎麼算', 'How net is calculated')}</h3><button type="button" data-close aria-label="${t('關閉', 'Close')}">${t('關閉', 'Close')}</button></div>
    <div class="sum1"><span>${t('賣出金額', 'Sold')}</span><i>−</i><span>${t('買進金額', 'Bought')}</span><i>−</i><span>${t('估計費稅', 'Est. costs')}</span><i>=</i><b>${t('淨收益', 'Net')}</b></div>
    <ul class="notes">${[
      t('只算同一天有買也有賣、能配對的股數。還沒賣掉的不算。', 'Only shares bought and sold on the same day are counted. Shares still held are left out.'),
      t('手動下單和程式輔助的都算在內。', 'Manual and assisted trades both count.'),
      t(`${rows.length} 個配對日裡，${wins} 天賺、${losses} 天賠。這是天數比例，不是報酬率。`, `${wins} of ${rows.length} days were positive and ${losses} negative. That is a share of days, not a rate of return.`),
      t('成交額是買進加賣出，四捨五入到萬元。', 'Turnover is buys plus sells, rounded to NT$10,000.'),
      t(`每天的數字加起來，會和總數差 ${fmt(Math.abs(delta) / 100)} 元，因為早期的紀錄取過整數。`, `Daily figures differ from the total by NT$${fmt(Math.abs(delta) / 100)} because early records were rounded.`),
      t(`每個交易日 16:30 更新，20:30 再核對一次。最近核對：${dots(daily.checked)}。`, `Updated at 16:30 and rechecked at 20:30 Taipei time. Last checked ${dots(daily.checked)}.`),
    ].map((x) => `<li>${x}</li>`).join('')}</ul>
    <table><thead><tr><th>${t('日期', 'Day')}</th><th>${t('成交額（約）', 'Turnover')}</th><th>${t('淨收益', 'Net')} (NT$)</th></tr></thead><tbody>${rows.map(([d, wan, v]) => `<tr><td>${dots(d)}</td><td>${turnover(wan)}</td><td class="${sign(v)}">${money(v)}</td></tr>`).reverse().join('')}</tbody></table></div>`;
  lights.length = 0; $$('canvas[data-light]').forEach((c) => { const draw = Light.start(c), box = c.parentElement; box.classList.toggle('plain', !draw); lights.push({ id: c.dataset.light, draw, box }); });
  const keep = Math.max(step, 0); step = -1;
  showFlip(flipped); showQuote(false); showGap(); showQueue(); showHalt(halt); showSplit(); drawChart(); showDay(day); showStory(story); arrive(keep);
  for (const l of lights) { const s = now[l.id] || aim[l.id]; l.box.style.setProperty('--gap', s.gap + 'px'); l.box.style.setProperty('--power', clamp(s.power)); }
}

/* What each page shows. */
function showFlip(on) { flipped = on; $('#books').classList.toggle('flipped', on); $$('[data-flip]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.flip === on)); }
function showQuote(flash = true) {
  const [ask, bid] = QUOTES[quote], gap = bid - ask; $('#apart').textContent = t(`差 ${two(gap)}`, `${two(gap)} apart`);
  $('#books').style.setProperty('--lit', clamp((gap - 5) / 30).toFixed(2));
  for (const [side, best, way] of [['ask', ask, 5], ['bid', bid, -5]]) $$(`.${side} .row`).forEach((row, i) => {
    const cell = row.firstChild, text = two(best + way * i); if (cell.textContent !== text) { cell.textContent = text; if (flash) cell.animate([{ opacity: .25 }, { opacity: 1 }], 420); }
    $('i', row)?.style.setProperty('--w', depth(i, side === 'ask' ? 0 : 1) / 100);
  });
}
/* Pages that show a before and an after. The story starts when the page arrives and stops when it leaves. */
let acts = [];
const later = (f, ms) => acts.push(setTimeout(f, ms));
function perform() {
  acts.forEach(clearTimeout); acts = []; if (reduce.matches) return; const id = STEPS[step];
  if (id !== 'flip') { quote = 0; showFlip(false); showQuote(false); } if (id !== 'split') showSplit(true);
  if (id === 'flip') { later(() => showFlip(true), 1500); const move = () => { quote = (quote + 1) % QUOTES.length; showQuote(); later(move, 1500); }; later(move, 3300); }
  if (id !== 'next') { sent = false; showHalt(-1); } else later(() => { if (!sent) { sent = true; showHalt(-1); } }, 1500);
  if (id === 'split') later(() => showSplit(), 900);
}
const kept = () => { const g = SPREADS[spread], cost = costAt(g), gross = g * 10; return { gross, cost, net: gross - cost }; };
function showGap() {
  const k = kept(), net = Math.round(k.net), g = two(SPREADS[spread]);
  $('#left').innerHTML = `${net < 0 ? '−' : '+'}${fmt(Math.abs(net))}<small>${t('元', ' NT$')}</small>`;
  $('#left').className = net > 0 ? 'on' : '';
  $('#gapText').textContent = t(`一張的價差 ${fmt(k.gross)} 元，費稅 ${Math.round(k.cost)} 元`, `NT$${fmt(k.gross)} of gap on one lot, NT$${Math.round(k.cost)} in fees and tax`);
  $('#gapValue').textContent = g; $('#spread').style.setProperty('--at', spread / (SPREADS.length - 1)); aim.gap = lightFor();
}
function showQueue() {
  const ahead = QUEUE.slice(served, -1).reduce((s, [n]) => s + n, 0), done = served >= QUEUE.length - 1;
  const base = innerHeight < 620 ? 1200 : innerHeight < 760 ? 420 : 230, total = QUEUE.reduce((s, [n]) => s + n + base, 0); let top = 0;
  $('#ahead').textContent = ahead; $$('#line .ticket').forEach((x, i) => { x.classList.toggle('gone', i < served); const h = (QUEUE[i][0] + base) / total * 100; x.style.setProperty('--top', (i < served ? 0 : top) / 100); x.style.setProperty('--h', h / 100); if (i >= served) top += h; });
  $('#line').style.setProperty('--gone', served); $('#serve').textContent = done ? t('輪到我了，重新排', 'My turn. Line up again') : t('前面成交一筆', 'Fill the next one ahead');
}
let sent = reduce.matches;
function showHalt(i) {
  halt = i; if (i >= 0) sent = true; const p = $('#pair');
  p.className = `pair ${i >= 0 ? 'held' : sent ? 'go' : 'wait'}${i === 0 ? ' cut' : ''}`;
  p.querySelector('.first small').textContent = i === 0 ? t('改過價格，不算原本那筆', 'Price edited, no longer the same order') : t('300／300 股，全部成交', '300 of 300 filled');
  p.querySelector('.second small').textContent = i < 0 ? sent ? t('已自動送出', 'Sent by itself') : t('等前一筆賣完', 'Waiting for the first to fill') : [t('停手，等我自己決定', 'On hold until I decide'), t('停手，重啟後不補送', 'On hold, never resent after a restart'), t('停手，過時的單不送', 'On hold, a late order stays out'), t('停手，先查清楚再說', 'On hold until the order is confirmed')][i];
  $$('[data-halt]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.halt === i));
}
function showSplit(whole = false) {
  const x = split(price), n = x.parts.length, slips = whole ? [999, 1] : x.parts, save = Math.round(x.plain - x.cost);
  $('#splitHead').innerHTML = t(`拆成 <b class="tick">${n}</b> 張單，<br>少付 <b class="tick">${save}</b> 元。`, `Split into <b class="tick">${n}</b> orders, save NT$<b class="tick">${save}</b>.`);
  $('#priceValue').textContent = two(price); $('#price').style.setProperty('--at', (price - PRICES[0]) / (PRICES[1] - PRICES[0]));
  $$('#slips .slip').forEach((s, i) => { s.classList.toggle('off', i >= slips.length); if (i < slips.length) s.firstChild.textContent = slips[i]; });
}
const top0 = Math.max(0, ...running), low0 = Math.min(0, ...running), chartY = (v) => 6 + (1 - (v - low0) / (top0 - low0 || 1)) * 88;
function drawChart() {
  const n = Math.max(1, running.length - 1), line = running.map((v, i) => `${(i / n * 1000).toFixed(1)} ${chartY(v).toFixed(2)}`).join('L');
  $('#chart svg').setAttribute('viewBox', '0 0 1000 100');
  $('#chart svg').innerHTML = `<defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0402f" stop-opacity=".26"/><stop offset=".7" stop-color="#f0402f" stop-opacity="0"/></linearGradient><clipPath id="past"><rect x="0" y="-10" height="120"/></clipPath></defs><path class="rest" d="M${line}"/><g clip-path="url(#past)"><path fill="url(#wash)" d="M${line}L1000 100L0 100Z"/><path class="done" d="M${line}"/></g>`;
}
function showDay(i) {
  day = clamp(i, 0, rows.length - 1); const [d, wan, v] = rows[day], at = day / Math.max(1, rows.length - 1), last = day === rows.length - 1, c = $('#chart');
  $('#sum').innerHTML = `${money(Math.round((last ? daily.total : running[day]) / 100) * 100)}<small>${t('元', ' NT$')}</small>`;
  $('#dayText').innerHTML = t(`到 ${short(d)} 週${'一二三四五六日'[weekday(d)]}的累計，已扣估計費稅。當天 <b class="${sign(v)}">${money(Math.round(v / 100) * 100)}</b> 元，成交 ${turnover(wan)}。`, `Running total to ${short(d)}, after estimated costs. That day <b class="${sign(v)}">${money(Math.round(v / 100) * 100)}</b>, ${turnover(wan)} traded.`);
  c.style.setProperty('--x', at); c.style.setProperty('--y', chartY(running[day]) / 100); $('#past rect').setAttribute('width', at * 1000 + .01);
  c.setAttribute('aria-valuenow', day + 1); c.setAttribute('aria-valuetext', `${dots(d)} ${money(v)}`);
  $$('[data-day]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.day === day));
}
function showStory(i) { story = i; $$('.entry').forEach((e, k) => { e.classList.toggle('open', k === i); e.firstChild.setAttribute('aria-expanded', k === i); }); }

/* On first load the line runs from the first day to the latest. Any touch ends it. */
let replaying = false;
function replay() {
  if (reduce.matches || step !== 0 || rows.length < 3) return; replaying = true; const from = performance.now() + 250;
  requestAnimationFrame(function run(ms) { if (!replaying) return; const p = clamp((ms - from) / 1900), at = Math.round((1 - (1 - p) ** 3) * (rows.length - 1)); if (at !== day || !p) showDay(at); if (p < 1) requestAnimationFrame(run); else replaying = false; });
}

/* Light. Each canvas eases toward its target and only draws while it is on screen. */
const lights = [], aim = { open: null, gap: null, end: null }, now = {};
const wide = () => innerWidth >= 840;
function lightFor() { const n = kept().net, full = SPREADS[spread] / 50; return { gap: 4 + full * (wide() ? 84 : 72), power: n > 0 ? .85 + .3 * clamp(n / 350) : .1, heat: n > 0 ? 1 : 0 }; }
function targets() { aim.open = { gap: 40, power: 1, heat: 1 }; aim.gap = lightFor(); aim.end = { gap: step === LAST ? 2.5 : 30, power: step === LAST ? 1 : .6, heat: 1 }; }
let clock = 0;
function tick(ms) {
  const dt = Math.min(.05, (ms - clock) / 1000 || 0); clock = ms;
  for (const l of lights) {
    const r = l.box.getBoundingClientRect(), to = aim[l.id]; if (!to || r.bottom < 1 || r.top > innerHeight - 1) continue;
    const s = now[l.id] ||= { ...to };
    const ease = reduce.matches ? 1 : 1 - Math.exp(-dt * 8); for (const k in to) s[k] += (to[k] - s[k]) * ease;
    const mid = parseFloat(getComputedStyle(l.box).getPropertyValue('--mid')) / 100 * r.height;
    l.box.style.setProperty('--gap', s.gap.toFixed(2) + 'px'); l.box.style.setProperty('--power', clamp(s.power).toFixed(3));
    l.draw?.({ ...s, mid, time: reduce.matches ? 2 : ms / 1000 % 600 });
  }
  requestAnimationFrame(tick);
}

/* Moving between pages: native snap, with one page per wheel gesture. #reel scrolls instead of the document,
   so a phone's address bar stays put and never resizes the page in the middle of a swipe. */
const reel = $('#reel');
function arrive(i) {
  if (i === step) return; step = i; const dark = DARK.has(i);
  root.classList.toggle('onDark', dark); root.style.background = $('meta[name=theme-color]').content = dark ? '#08090b' : ['sell', 'next', 'split', 'story'].includes(STEPS[i]) ? '#f3f4f6' : '#ffffff';
  $$('.page').forEach((p, k) => p.classList.toggle('on', k === i));
  const bar = $('.bar'); [...bar.children].forEach((x, k) => x.classList.toggle('on', k === i)); bar.setAttribute('aria-valuenow', i + 1); bar.setAttribute('aria-valuetext', NAMES()[i]); targets(); perform();
}
const go = (i, smooth = true) => { i = clamp(i, 0, LAST); reel.scrollTo({ top: i * size, behavior: smooth && !reduce.matches ? 'smooth' : 'instant' }); return i; };
let resizing = false, goal = -1;
reel.addEventListener('scroll', () => { if (!resizing) arrive(clamp(Math.round(reel.scrollTop / size), 0, LAST)); }, { passive: true });
let across = innerWidth;
addEventListener('resize', () => { if (!$('.page') || $('.page').offsetHeight === size && innerWidth === across) return; across = innerWidth; const at = step; resizing = true; size = $('.page').offsetHeight; go(at, false); requestAnimationFrame(() => { size = $('.page').offsetHeight; go(at, false); resizing = false; targets(); showQueue(); }); });
let wheelAt = 0, wheelBusy = 0;
addEventListener('wheel', (e) => {
  if (e.ctrlKey || $('#sheet').open) return; e.preventDefault(); const t0 = performance.now(), fresh = t0 - wheelAt > 140; wheelAt = t0;
  if (Math.abs(e.deltaY) < 4 || t0 < wheelBusy || (!fresh && Math.abs(e.deltaY) < 60)) return; wheelBusy = t0 + 700; go(step + Math.sign(e.deltaY));
}, { passive: false });
addEventListener('keydown', (e) => {
  if ($('#sheet').open || e.target.matches('input')) return; const k = e.key;
  if (e.target.id === 'chart' && /Arrow(Left|Right)/.test(k)) { e.preventDefault(); return showDay(day + (k === 'ArrowRight' ? 1 : -1)); }
  const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[k] ?? (e.target.matches('.bar') ? { ArrowRight: 1, ArrowLeft: -1 }[k] : 0) ?? 0;
  if (d) { e.preventDefault(); go(step + d); } else if (k === 'Home' || k === 'End') { e.preventDefault(); go(k === 'End' ? LAST : 0); }
});
const barTo = (x) => { const r = $('.bar').getBoundingClientRect(); return clamp(Math.floor((x - r.left - 8) / (r.width - 16) * (LAST + 1)), 0, LAST); };
const chartTo = (x) => { const r = $('#chart').getBoundingClientRect(), pad = parseFloat(getComputedStyle($('#chart')).getPropertyValue('--pad')); showDay(Math.round(clamp((x - r.left - pad) / (r.width - pad * 2)) * (rows.length - 1))); };
addEventListener('pointerdown', (e) => { if (replaying) { replaying = false; showDay(rows.length - 1); } held = e.target.closest('.bar') ? 'bar' : e.target.closest('#chart') ? 'chart' : null; if (held === 'bar') go(barTo(e.clientX)); if (held === 'chart') chartTo(e.clientX); });
addEventListener('pointermove', (e) => { if (held === 'bar') { const i = barTo(e.clientX); if (i !== goal) { goal = i; go(i, false); } } if (held === 'chart') chartTo(e.clientX); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = null; goal = -1; });
addEventListener('input', (e) => { if (e.target.id === 'spread') { spread = +e.target.value; showGap(); } if (e.target.id === 'price') { acts.forEach(clearTimeout); price = +e.target.value; showSplit(); } });
addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'sheet') $('#sheet').close(); return; }
  const d = b.dataset;
  if (d.go) go(+d.go); else if (d.flip) { acts.splice(0, 1).forEach(clearTimeout); showFlip(!!+d.flip); } else if (d.halt) showHalt(+d.halt === halt ? -1 : +d.halt); else if (d.day) showDay(+d.day); else if (d.story) showStory(+d.story);
  else if (b.id === 'serve') { served = served >= QUEUE.length - 1 ? 0 : served + 1; showQueue(); }
  else if (b.id === 'lang') { en = !en; const u = new URL(location.href); en ? u.searchParams.set('lang', 'en') : u.searchParams.delete('lang'); history.replaceState(null, '', u); render(); go(step, false); }
  else if ('open' in d) $('#sheet').showModal(); else if ('close' in d) $('#sheet').close();
});

/* Safari can run this script before the stylesheet arrives. Measuring then gives the wrong page height, so wait for it. */
(function boot() {
  if (getComputedStyle(reel).position !== 'fixed') return void setTimeout(boot, 16);
  render(); size = $('.page').offsetHeight; requestAnimationFrame(tick);
  const old = { lot: 'open', odd: 'open', far: 'flip', market: 'flip', cost: 'gap', again: 'sell', stop: 'next', trend: 'days', total: 'days' }, id = location.hash.slice(1), at = STEPS.indexOf(old[id] || id); if (at > 0) go(at, false); else replay();
})();
