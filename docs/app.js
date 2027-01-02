'use strict';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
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
let spread = 3;
const costAt = (gap) => feeOf(BUY, SHARES) + split(BUY + gap).cost;


/* Deal the 1,000 blocks to the last twelve weeks, in proportion to what each day made or lost. */
const DAY = 864e5, stamp = (d) => Date.parse(d + 'T00:00:00Z'), weekday = (d) => (new Date(stamp(d)).getUTCDay() + 6) % 7, monday = (d) => stamp(d) - weekday(d) * DAY;
const deal = (() => {
  const last = monday(rows.at(-1)[0]), from = last - 11 * 7 * DAY, seen = rows.map((r, i) => [i, r]).filter(([, r]) => monday(r[0]) >= from), whole = seen.reduce((s, [, r]) => s + Math.abs(r[2]), 0) || 1;
  const share = seen.map(([i, r]) => { const x = Math.abs(r[2]) / whole * (1000 - seen.length); return { i, r, n: 1 + Math.floor(x), left: x % 1 }; });
  let spare = 1000 - share.reduce((s, x) => s + x.n, 0); [...share].sort((a, b) => b.left - a.left).forEach((x) => { if (spare > 0) { x.n++; spare--; } });
  const first = Math.min(...seen.map(([, r]) => monday(r[0]))), of = [];
  for (const { i, r, n } of share) for (let k = 0; k < n; k++) of.push({ day: i, k, v: r[2], col: weekday(r[0]), row: (monday(r[0]) - first) / (7 * DAY) });
  return { of, rows: (last - first) / (7 * DAY) + 1, cols: Math.max(5, ...of.map((x) => x.col + 1)) };
})();

let price = 6828, story = 0;
const two = (v) => (v / 100).toFixed(2);
const kept = () => { const g = SPREADS[spread], cost = costAt(g), gross = g * 10; return { gross, cost, net: gross - cost, blocks: Math.round(cost / gross * 1000) }; };
const STORY = () => [
  ['12.18', t('兩個市場，放進同一個畫面', 'Two markets, one screen'), t('我在手機上來回切換，等看到另一邊，價格可能已經變了。', 'By the time I switched screens, prices could have moved.')],
  ['12.21', t('帳要跟交割款對得上', 'Match the settlement'), t('差了 35.4 元。原來券商把每張賣單的零頭都捨去，我把規則寫進去，從此一元不差。', 'Off by NT$35.4. The broker drops the cents on every sell order, so I added the rule.')],
  ['12.24', t('賣完自動接下一筆', 'Send the next one by itself'), t('排到第一時再加掛，只會插自己的隊。所以讓主機等全部成交再送。', 'Adding more would jump my own queue, so the host waits for the full fill.')],
  ['12.28', t('提醒我，但不要鎖住我', 'Warn me, don’t lock me out'), t('報價 86 秒沒動，系統就不讓我下單。現在只標示時間，照樣能下。', 'Quotes sat still for 86 seconds and I was locked out. Now it only shows their age.')],
  ['12.29', t('買到整張，自動掃賣', 'Buy a lot, sweep the odd lots'), t('不用再盯著買盤一筆一筆賣。後端 3,941 項測試通過。', 'No more watching bids one by one. 3,941 backend tests passed.')],
];

/* Steps. view: [turn, tilt, radius to fit, centre y, screen x, screen y, floor], phone then wide. */
const STEPS = [
  { id: 'open', bg: 'red', word: ['雙盤', 'DUAL'], name: ['開場', 'Opening'], shape: () => ['cube'], view: [34, 26, 13.5, 0, 0, .1, -5], loose: 0,
    text: () => `<h1>${t('我把每天的台股交易，做成自己在用的工具。', 'I turned my daily trading into a tool I use every day.')}</h1>` },
  { id: 'lot', bg: 'red', word: ['整張', 'LOT'], name: ['整張', 'Board lot'], shape: () => ['cube'], view: [-38, 58, 10.5, 0, 0, .1, -5],
    num: () => '68.00', text: () => t('這顆方塊就是一張股票，1,000 股。整張買，每股 68.00 元。', 'This cube is one board lot: 1,000 shares, bought whole at NT$68.00 each.') },
  { id: 'odd', bg: 'red', word: ['零股', 'ODD'], name: ['零股', 'Odd lots'], shape: () => ['burst'], view: [30, 12, 17.5, 0, 0, .1, -60], loose: .4,
    num: () => '68.20', text: () => t('拆成一股一股賣，有人每股多出 0.20 元。我賺的就是這個縫。', 'Sold share by share, someone pays NT$0.20 more. That gap is what I trade.') },
  { id: 'far', bg: 'ink', word: ['太遠', 'FAR'], name: ['兩個市場', 'Two markets'], shape: () => ['books', false], view: [-28, 12, 13.5, 0, 0, .1, -60],
    text: () => t('整股在一邊，零股在另一邊。照一般的排法，兩個最好的價格中間隔了四行。', 'Board lots here, odd lots there. In the usual layout, four rows sit between the two best prices.') },
  { id: 'flip', bg: 'blue', word: ['翻面', 'FLIP'], name: ['翻面', 'Flip'], shape: () => ['books', true], view: [28, 10, 13.5, 0, 0, .1, -60], loose: .25,
    num: () => '+0.20', text: () => t('把上面那盤倒過來，最好的價格就碰在一起。這就是雙盤。', 'Turn the top book over and the best prices touch. That is DualBook.') },
  { id: 'sell', bg: 'red', word: ['掃賣', 'SWEEP'], name: ['成交掃賣', 'Sweep'], shape: () => ['offer'], view: [38, 16, 12.5, 1, 0, .1, -6],
    num: () => '650', text: () => t('買到一張，主機就去看零股買盤。有 650 股達到我的底價，馬上掛賣。', 'Once a lot is bought, the host reads the odd-lot bids. 650 shares meet my minimum, so it offers them at once.') },
  { id: 'again', bg: 'green', word: ['再來', 'AGAIN'], name: ['再掃一輪', 'Next round'], shape: () => ['ten'], view: [-34, 24, 13, 2, 0, .1, -5], loose: .15,
    num: () => '10', text: () => t('只賣掉 10 股？先確認其他都撤回，再掃一輪，最多掛 990 股。', 'Only 10 sold? It confirms the rest are cancelled, then goes again with at most 990.') },
  { id: 'queue', bg: 'ink', word: ['排隊', 'QUEUE'], name: ['排隊', 'Queue'], shape: () => ['queue'], view: [14, 46, 21, -2, 0, .1, -2.6], loose: .6,
    num: () => '725', text: () => t('<i class="b"></i>藍色是我。前面 725 股：<i class="w"></i>610 股賣得更便宜，<i class="y"></i>115 股同價但比我早。', '<i class="b"></i>Blue is me. 725 ahead: <i class="w"></i>610 cheaper, <i class="y"></i>115 at my price but earlier.') },
  { id: 'next', bg: 'blue', word: ['接著', 'NEXT'], name: ['接著賣', 'Follow-up'], shape: () => ['pair', true], view: [36, 14, 14, 2, 0, .1, -60], loose: .3,
    text: () => t('前一組全部成交，下一筆才自動送出，而且只送一次。手機關掉也沒關係。', 'The next order goes out only when the first has filled completely, and only once. My phone can be off.') },
  { id: 'stop', bg: 'gold', word: ['停手', 'STOP'], name: ['什麼時候停', 'When it stops'], shape: () => ['stop'], view: [-40, 30, 11, 0, 0, .1, -5],
    text: () => `<ul>${[t('前一組被改過或撤掉', 'The first order was changed or cancelled'), t('主機重啟或收盤', 'The host restarted or the market closed'), t('60 秒內送不出去', 'It could not be sent within 60 seconds'), t('券商沒有明確回覆', 'The broker gave no clear answer')].map((x) => `<li>${x}</li>`).join('')}</ul>` },
  { id: 'gap', bg: 'ink', word: ['價差', 'GAP'], name: ['費稅', 'Costs'], shape: () => ['gap', { cost: kept().blocks }], view: [36, 20, 12.5, 0, 0, .1, -8],
    num: () => `<span id="left"></span>`, text: () => `<span id="gapText"></span><label class="pull"><input type="range" id="spread" min="0" max="${SPREADS.length - 1}" value="${spread}" aria-label="${t('每股價差', 'Gap per share')}"></label>` },
  { id: 'split', bg: 'gold', word: ['拆單', 'SPLIT'], name: ['自動拆單', 'Splitting'], shape: () => ['split', split(price).parts], view: [26, 18, 17, 0, 0, .1, -60], loose: .2,
    num: () => `<span id="saved"></span>`, text: () => `<span id="splitText"></span><label class="pull"><input type="range" id="price" min="6800" max="6850" value="${price}" aria-label="${t('賣價', 'Price')}"></label>` },
  { id: 'days', bg: 'ink', word: ['成績', 'DAYS'], name: ['每天的成績', 'Each day'], shape: () => ['days', deal, day], view: [-32, 34, 25, 5, 0, .1, 0], loose: .5,
    num: () => `<span id="dayNet"></span>`, text: () => `<span id="dayText"></span><span class="picks"><button type="button" data-day="${best}">${t('賺最多', 'Best')}</button>${losses ? `<button type="button" data-day="${worst}">${t('賠最多', 'Worst')}</button>` : ''}<button type="button" data-day="${rows.length - 1}">${t('最近', 'Latest')}</button></span>` },
  { id: 'total', bg: 'red', word: ['累積', 'TOTAL'], name: ['累計', 'Running total'], shape: () => ['climb', running], view: [20, 10, 16.5, 0, 0, .1, -13], loose: .5,
    num: () => `<span id="sum" class="long"></span>`, text: () => t(`這是真的交易。${rows.length} 個配對日，${wins} 天賺、${losses} 天賠，成交 ${turnover(daily.turnoverWan)}。已扣估計費稅，新台幣。`, `Real trades. ${rows.length} matched days, ${wins} up and ${losses} down, ${turnover(daily.turnoverWan)} traded. NT$, after estimated costs.`) },
  { id: 'story', bg: 'ink', word: ['改過', 'FIXED'], name: ['開發歷程', 'Process'], shape: () => ['five', story], view: [-14, 18, 20, 0, 0, .1, -4],
    text: () => `<span class="dates">${STORY().map(([d], i) => `<button type="button" data-story="${i}">${d}</button>`).join('')}</span><b id="storyTitle"></b><span id="storyText"></span>` },
  { id: 'end', bg: 'red', word: ['雙盤', 'DUAL'], name: ['結尾', 'End'], shape: () => ['cube'], view: [-34, 22, 13.5, 0, 0, .1, -5], loose: .6,
    text: () => `${t('需求、設計、實作和驗收都由我負責，也用 AI 協助開發與測試。', 'Requirements, design, build and validation by me, with AI assistance for development and testing.')}<span class="picks"><a href="${repo}">GitHub</a><button type="button" data-open>${t('收益怎麼算', 'How net is calculated')}</button></span>` },
];
const LAST = STEPS.length - 1;
const names = () => STEPS.map((s) => t(...s.name));

function render() {
  root.lang = en ? 'en' : 'zh-Hant'; document.title = t('雙盤 DualBook · 整零股交易系統', 'DualBook · From trading to product');
  $('#reel').innerHTML = STEPS.map((s) => `<section class="page ${s.bg}" id="p-${s.id}"><div class="word" aria-hidden="true">${en ? `<span>${s.word[1]}</span>` : [...s.word[0]].map((c) => `<span>${c}</span>`).join('')}</div></section>`).join('');
  $('#front').innerHTML = `<header><button type="button" class="brand" data-go="0">DualBook</button><span><button id="lang" type="button">${en ? '中文' : 'EN'}</button><a href="${repo}">GitHub</a></span></header>
    ${STEPS.map((s, i) => `<article class="say ${s.bg}" data-step="${i}"><h2 class="sr">${t(...s.word)}</h2>${s.num ? `<strong class="num">${s.num()}</strong>` : ''}<div class="body">${s.text()}</div></article>`).join('')}
    <div class="bar" role="slider" tabindex="0" aria-label="${t('拖曳換頁', 'Drag to change page')}" aria-valuemin="1" aria-valuemax="${LAST + 1}"><output></output><div class="track">${'<i></i>'.repeat(LAST + 1)}</div></div>`;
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
  step = -1; showGap(); showSplit(); showDay(day); showStory(story); fit();
}
function showGap() {
  const k = kept(), g = two(SPREADS[spread]);
  $('#left').innerHTML = `${k.net < 0 ? '−' : '+'}${fmt(Math.abs(Math.round(k.net)))}<small>${t('元', ' NT$')}</small>`;
  $('#gapText').innerHTML = t(`每股差 <b>${g}</b>，一張賺 ${fmt(k.gross)} 元。灰色的方塊拿去付費稅 ${Math.round(k.cost)} 元，紅色才是我的。拉拉看。`, `A gap of <b>${g}</b> makes ${fmt(k.gross)} a lot. Grey blocks pay ${Math.round(k.cost)} in fees and tax. Red ones are mine. Drag it.`);
}
function showSplit() {
  const x = split(price), n = x.parts.length;
  $('#saved').innerHTML = `${n}<small>${t('組', ' orders')}</small>`;
  $('#splitText').innerHTML = t(`賣 <b>${two(price)}</b> 元，拆成 ${n} 組最省，少付 ${Math.round(x.plain - x.cost)} 元費稅。差一分錢，拆法就不一樣。`, `At <b>${two(price)}</b>, ${n} orders is cheapest and saves NT$${Math.round(x.plain - x.cost)}. One cent changes the whole split.`);
}
function showDay(i) {
  day = clamp(i, 0, rows.length - 1); const [d, wan, v] = rows[day], wd = weekday(d);
  $('#dayNet').innerHTML = `${money(Math.round(v / 100) * 100)}<small>${t('元', ' NT$')}</small>`;
  $('#dayText').innerHTML = t(`<b>${short(d)} 週${'一二三四五六日'[wd]}</b>，成交 ${turnover(wan)}。一柱是一天，越高賺越多，綠色是賠。點一柱看那天。`, `<b>${short(d)} ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][wd]}</b>, ${turnover(wan)} traded. One tower is one day. Green lost money. Tap one.`);
  $$('[data-day]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.day === day));
}
function showStory(i) { story = i; const [, a, b] = STORY()[i]; $('#storyTitle').textContent = a; $('#storyText').textContent = b; $$('[data-story]').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.story === i)); }

/* Each word fills its page: two characters stacked on a phone, side by side on a wide screen. */
const pen = document.createElement('canvas').getContext('2d');
let wordEnd = 0;   // on a phone the word stops where the tallest text begins
function fitWords() {
  const w = innerWidth, h = size, wide = w > h; root.style.setProperty('--say', 'auto');
  wordEnd = wide ? h : Math.min(h * .7, h - 76 - Math.max(...$$('.say').map((e) => e.offsetHeight))); root.style.setProperty('--say', wide ? 'auto' : wordEnd + 8 + 'px');
  const pad = Math.min(w, h) * .035, boxW = wide ? w * .64 : w - pad * 2, top = wide ? 48 : 54, boxH = wide ? h - 48 - pad * 1.5 : wordEnd - 54;
  pen.font = '200px Display';
  $$('.word').forEach((el) => {
    const marks = [...el.children], rows = wide || en ? 1 : marks.length, cols = marks.length / rows, gap = pad * .5, cw = (boxW - gap * (cols - 1)) / cols, ch = (boxH - gap * (rows - 1)) / rows;
    marks.forEach((m, i) => {
      const q = pen.measureText(m.textContent), gw = q.actualBoundingBoxLeft + q.actualBoundingBoxRight, gh = q.actualBoundingBoxAscent + q.actualBoundingBoxDescent, sx = cw / gw, sy = ch / gh, c = i % cols, r = Math.floor(i / cols);
      m.style.transform = `translate(${pad + c * (cw + gap)}px,${top + r * (ch + gap)}px) scale(${sx},${sy}) translate(${q.actualBoundingBoxLeft}px,${q.actualBoundingBoxAscent - q.fontBoundingBoxAscent}px)`;
    });
  });
}

/* Scroll position to picture */
let step = -1, size = 1, turn = 0, push = 0, tween = 0, mood = [], shapes = [];
const position = () => clamp(scrollY / size, 0, LAST);
const view = (i) => { const [a, tilt, fit, cy, , , floor] = STEPS[i].view, wide = innerWidth > size; return wide ? [a, tilt, fit * 1.02, cy, -.16, .01, floor] : [a, tilt, fit * .94, cy, 0, .5 - (54 + wordEnd) / 2 / size, floor]; };
const shapeOf = (i) => shapes[i] || (shapes[i] = (([name, ...a]) => Cube.shapes[name](...a))(STEPS[i].shape()));
function reshape(id) { const i = STEPS.findIndex((s) => s.id === id); mood = [i, shapes[i], performance.now()]; shapes[i] = null; if (reduce.matches) mood = []; }   // the blocks rearrange in place
function paint() {
  const p = position(), now = Math.round(p);
  $$('.say').forEach((el, i) => { const d = p - i, near = Math.abs(d) < .5; el.style.visibility = near ? 'visible' : 'hidden'; if (near) { el.style.opacity = clamp(1.25 - Math.abs(d) * 3.2); el.style.transform = reduce.matches ? '' : `translateY(${-d * size * .55}px)`; } });
  if (now !== step) { const was = step; step = now; arrive(now, was); }
}
function frame(at) {
  requestAnimationFrame(frame);
  if (!Cube.ok || document.hidden || $('dialog').open) return;
  const p = position(), i = Math.min(LAST - 1, Math.floor(p)), f = reduce.matches ? Math.round(p - i) : p - i, w = innerWidth, h = size;
  const k = mood[2] ? (at - mood[2]) / 700 : 1;
  if (k >= 1) mood = [];
  if (mood[2] && mood[0] === Math.round(p) && Math.abs(p - Math.round(p)) < .01) Cube.pose(mood[1], shapeOf(mood[0]), clamp(k), .12, 'm' + mood[2] + k);
  else Cube.pose(shapeOf(i), shapeOf(i + 1), f, STEPS[i + 1].loose ?? .12, i + ':' + f.toFixed(4) + ':' + tween);
  const a = view(i), b = view(i + 1), e = f * f * (3 - 2 * f); push *= .94; turn += push; if (!pulling) turn *= .985;
  Cube.size(w, h); Cube.look(a.map((v, n) => v + (b[n] - v) * (n === 6 ? +(f > .5) : e)), w, h, turn + (reduce.matches ? 0 : Math.sin(at / 2600) * 5)); Cube.draw();
}
let counting = 0;
function count() {   // the total runs up when its page arrives
  const el = $('#sum'), mine = ++counting, begin = performance.now(), put = (v) => { el.textContent = '+' + (Math.round(v) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  put(daily.total); if (reduce.matches) return;
  requestAnimationFrame(function tick(at) { if (mine !== counting || !el.isConnected) return; const x = clamp((at - begin) / 1500); put(daily.total * (1 - (1 - x) ** 4)); if (x < 1) requestAnimationFrame(tick); });
}
function arrive(n) {
  $$('.say').forEach((el, i) => { el.inert = i !== n; el.classList.toggle('on', i === n); });
  const bar = $('.bar'); bar.setAttribute('aria-valuenow', n + 1); bar.setAttribute('aria-valuetext', names()[n]); $('.bar output').innerHTML = `<b>${names()[n]}</b><span>${n + 1}/${LAST + 1}</span>`;
  $$('.track i').forEach((el, i) => { el.className = i < n ? 'past' : i === n ? 'here' : ''; });
  $('#front').className = STEPS[n].bg; if (STEPS[n].id === 'total') count();
}
function fit() { size = $('.page').offsetHeight || innerHeight; root.classList.toggle('wheel', matchMedia('(pointer: fine)').matches); fitWords(); paint(); }

/* Moving: touch uses the browser's own snapping. Wheel, trackpad and keys move exactly one page. */
let moving = 0, target = 0;
function go(n) {
  n = clamp(n, 0, LAST);
  if (reduce.matches) { scrollTo(0, n * size); root.style.scrollSnapType = ''; return; }
  const from = scrollY, to = n * size, begin = performance.now(), mine = ++moving, time = Math.min(2200, 1050 + 90 * (Math.abs(n - position()) - 1)); target = n;
  root.style.scrollSnapType = 'none';
  const ease = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  requestAnimationFrame(function tick(at) {
    if (mine !== moving) return;
    const x = clamp((at - begin) / time); scrollTo(0, from + (to - from) * ease(x));
    if (x < 1) requestAnimationFrame(tick); else { moving = 0; root.style.scrollSnapType = ''; }
  });
}
let lastWheel = 0, lastSize = 0, spent = false, sum = 0;
addEventListener('wheel', (e) => {
  if (e.ctrlKey || $('dialog').open || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1), a = Math.abs(d);
  if (now - lastWheel > 160 || (!moving && a > lastSize * 1.7 + 6)) { spent = false; sum = 0; }   // a new swipe, not the tail of the last one
  lastWheel = now; lastSize = a;
  if (moving || spent) return;
  sum += d; if (Math.abs(sum) < 24) return;
  spent = true; go(Math.round(position()) + Math.sign(sum));
}, { passive: false });
addEventListener('keydown', (e) => {
  if ($('dialog').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const here = moving ? target : Math.round(position());
  if (e.target.classList?.contains('bar') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go(here + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  if (e.target.type === 'range' && e.key.startsWith('Arrow')) return;
  const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0);
  if (by) { e.preventDefault(); go(here + by); }
  if (step === STEPS.findIndex((s) => s.id === 'days') && /^Arrow(Left|Right)$/.test(e.key)) { showDay(day + (e.key === 'ArrowRight' ? 1 : -1)); reshape('days'); }
  if (e.key === 'Home') { e.preventDefault(); go(0); } if (e.key === 'End') { e.preventDefault(); go(LAST); }
});
addEventListener('touchstart', () => { if (moving) { moving = 0; root.style.scrollSnapType = ''; } }, { passive: true });
addEventListener('scroll', paint, { passive: true });
addEventListener('resize', () => { const keep = step, was = size; fit(); if (size !== was && keep >= 0) scrollTo(0, keep * size); });

/* The row of blocks at the bottom: drag through the pages, let go to land on the nearest. */
let scrubbing = false, pulling = null;
const scrub = (e) => { const b = $('.track').getBoundingClientRect(); scrollTo(0, clamp((e.clientX - b.left) / b.width) * LAST * size); };
document.addEventListener('pointerdown', (e) => {
  if (e.button) return; const bar = e.target.closest?.('.bar');
  if (bar) { e.preventDefault(); try { bar.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } moving = 0; scrubbing = true; root.style.scrollSnapType = 'none'; scrub(e); return; }
  if (!e.target.closest?.('button,a,label,dialog')) pulling = { x: e.clientX, y: e.clientY, far: 0 };   // anywhere else: pull sideways to spin the blocks
});
document.addEventListener('pointermove', (e) => { if (scrubbing) scrub(e); else if (pulling) { const d = e.clientX - pulling.x; pulling.x = e.clientX; pulling.far += Math.abs(d); turn -= d * .35; push = -d * .12; } });
document.addEventListener('pointerup', (e) => {
  if (pulling && pulling.far < 6 && Math.abs(e.clientY - pulling.y) < 8 && STEPS[step].id === 'days') { const hit = Cube.pick(e.clientX, e.clientY, innerWidth, size); if (hit !== undefined) { showDay(deal.of[hit].day); reshape('days'); } }
});
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { pulling = null; if (!scrubbing) return; scrubbing = false; go(Math.round(position())); });
document.addEventListener('input', (e) => { if (e.target.id === 'spread') { spread = +e.target.value; showGap(); reshape('gap'); } if (e.target.id === 'price') { price = +e.target.value; showSplit(); reshape('split'); } });
document.addEventListener('click', (e) => {
  if (e.target.tagName === 'DIALOG') { e.target.close(); return; }
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.go) go(+b.dataset.go);
  if (b.dataset.day) { showDay(+b.dataset.day); reshape('days'); }
  if (b.dataset.story) { showStory(+b.dataset.story); reshape('story'); }
  if ('open' in b.dataset) $('dialog').showModal();
  if ('close' in b.dataset) $('dialog').close();
  if (b.id === 'lang') {
    en = !en; try { const u = new URL(location.href); if (en) u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang'); history.replaceState(null, '', u); } catch { /* preview frame */ }
    render(); $('#lang').focus({ preventScroll: true });
  }
});
Cube.start($('#stage'));
render();
document.fonts.load('200px Display', '雙盤A0').then(() => { fitWords(); root.classList.add('ready'); });
{ const old = { trend: 'total', market: 'flip', cost: 'gap' }, id = location.hash.slice(1), at = STEPS.findIndex((s) => s.id === (old[id] || id)); if (at > 0) scrollTo({ top: at * size, behavior: 'instant' }); }
requestAnimationFrame(frame);
