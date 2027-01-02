'use strict';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const root = document.documentElement;
const repo = 'https://github.com/weitsenyuu/dualbook';
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh, english) => (en ? english : zh);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fmt = (n) => n.toLocaleString('en-US');
const paths = { down: 'M12 4v16m-6-6 6 6 6-6', external: 'M6 18 18 6M6 6h12v12', globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18Z', again: 'M4 11a8 8 0 1 1 2 6M4 4v7h7', check: 'M4 12l5 5L20 6', close: 'M6 6l12 12M18 6 6 18' };
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[n]}"/></svg>`;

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

/* Heat maps: one row per week, so the whole record fits on one screen. Newest 12 weeks first, older ones behind the arrows. */
const DAY = 864e5, SHOW = 12, stamp = (d) => Date.parse(d + 'T00:00:00Z'), iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const monday = (d) => stamp(d) - ((new Date(stamp(d)).getUTCDay() + 6) % 7) * DAY;
const firstWeek = monday(rows[0][0]), weeks = (monday(rows.at(-1)[0]) - firstWeek) / (7 * DAY) + 1, sheets = Math.ceil(weeks / SHOW);
const weekOf = (i) => (monday(rows[i][0]) - firstWeek) / (7 * DAY), sheetOf = (i) => Math.floor((weeks - 1 - weekOf(i)) / SHOW);
const topGain = Math.max(1, ...rows.map((r) => r[2])), topLoss = Math.max(1, ...rows.map((r) => -r[2])), topWan = Math.max(1, ...rows.map((r) => r[1]));
const tint = (c, x) => `rgb(${c.map((v) => Math.round(255 + (v - 255) * x))})`;
const paintNet = (v) => { const x = Math.sqrt(Math.abs(v) / (v < 0 ? topLoss : topGain)); return `--c:${tint(v < 0 ? [0, 107, 83] : [186, 33, 62], .1 + x * .9)}`; };
const whole = (v) => (v < 0 ? '−' : '') + (v && Math.abs(v) < 50 ? '&lt;1' : fmt(Math.round(Math.abs(v) / 100)));
function heat(sheet, net) {
  const end = weeks - sheet * SHOW, start = Math.max(0, end - SHOW), wide = rows.some(([d]) => (new Date(stamp(d)).getUTCDay() + 6) % 7 > 4) ? 7 : 5;
  const totals = Array(weeks).fill(0); rows.forEach((r, i) => { totals[weekOf(i)] += net ? r[2] : r[1]; });
  const topWeek = Math.max(1, ...totals.map(Math.abs)), names = t(['一', '二', '三', '四', '五', '六', '日'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']).slice(0, wide);
  let html = `<span></span>${names.map((n) => `<span class="weekday">${n}</span>`).join('')}<span class="weekday sumHead">${t('整週', 'Week')}</span>`, before = '';
  for (let w = start; w < end; w++) {
    const from = firstWeek + w * 7 * DAY, label = iso(from), fresh = label.slice(0, 7) !== before; before = label.slice(0, 7);
    html += `<span class="week${fresh ? ' newMonth' : ''}">${short(label)}</span>`;
    for (let k = 0; k < wide; k++) {
      const date = iso(from + k * DAY), i = byDate.get(date), order = (w - start) + k;
      if (i === undefined) { html += `<span class="none"></span>`; continue; }
      const [, wan, v] = rows[i];
      html += `<button type="button" class="day ${net ? sign(v) : 'level'}" style="--i:${order};${net ? paintNet(v) : `--n:${Math.max(.03, wan / topWan)}`}" data-day="${i}" aria-label="${date} ${net ? t('淨收益', 'Net') + ' NT$ ' + money(v) : t('成交額約', 'Turnover about') + ' ' + turnover(wan)}"></button>`;
    }
    html += `<span class="sumCell ${net ? sign(totals[w]) : ''}" style="--i:${w - start};--w:${Math.abs(totals[w]) / topWeek * 100}%"><b>${totals[w] || rows.some((_, i) => weekOf(i) === w) ? (net ? whole(totals[w]) : fmt(totals[w])) : ''}</b></span>`;
  }
  return `<div class="heat new" style="--cols:${wide};--rows:${end - start}">${html}</div>`;
}
function showDay(i) {
  day = clamp(i, 0, rows.length - 1);
  const sheet = sheetOf(day), box = $('.flip');
  if (box.dataset.sheet !== String(sheet)) {
    box.dataset.sheet = sheet; $('.older').disabled = sheet >= sheets - 1; $('.newer').disabled = sheet === 0;
    $('#net').innerHTML = heat(sheet, true); $('#amount').innerHTML = heat(sheet, false);
  }
  $$('.day').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.day === day));
  const [date, wan, v] = rows[day], wd = new Date(stamp(date)).getUTCDay();
  $('#picked').innerHTML = [[short(date), t('週' + '日一二三四五六'[wd], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd]), ''], [money(v), t('淨收益', 'Net'), sign(v)], [turnover(wan), t('成交額', 'Turnover'), '']].map(([b, k, c]) => `<div><small>${k}</small><b class="${c}">${b}</b></div>`).join('');
  point();
}

/* Trend: the daily bars climb onto each other and become the running total. */
let chart;
function drawTrend(fresh) {
  const box = $('#plot'), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  const n = rows.length, right = 52, top = 18, gap = (w - right) / n, bar = Math.min(8, Math.max(2, gap * .5)), x = (i) => (i + .5) * gap;
  const scale = (list, foot) => { const high = Math.max(1, ...list), low = Math.min(0, ...list), bottom = h - foot; return { high, y: (v) => top + (high - v) / (high - low) * (bottom - top) }; };
  const one = scale(rows.map((r) => r[2]), 46), all = scale(running, 30), y1 = one.y, y2 = all.y;
  const from = rows.map((r) => [Math.min(y1(r[2]), y1(0)), Math.abs(y1(r[2]) - y1(0)), y1(r[2])]);
  const to = rows.map((r, i) => { const a = y2(running[i]), b = y2(running[i] - r[2]); return [Math.min(a, b), Math.abs(a - b), a]; });
  chart = { from, to, x, gap, f: chart?.f ?? 0 };
  const axis = (s, id) => `<g id="${id}">${[s.high, s.high / 2, 0].map((v) => `<path d="M0 ${s.y(v)}H${w - right}" stroke="${v ? '#e3e8ef' : '#8c9ab0'}"/><text x="${w}" y="${s.y(v) + 4}" text-anchor="end">${fmt(Math.round(v / 100))}</text>`).join('')}</g>`;
  const points = running.map((v, i) => `${x(i)},${y2(v)}`).join(' '), labels = Math.min(n, w < 480 ? 4 : 7);
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${axis(one, 'axis1')}${axis(all, 'axis2')}${rows.map((r, i) => `<rect class="col ${sign(r[2])}" style="--i:${i};transform-origin:50% ${r[2] < 0 ? 0 : 100}%" x="${x(i) - bar / 2}" width="${bar}" rx="1"/>`).join('')}<polyline id="line" points="${points}" stroke="#174bc2" stroke-width="1.75" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${Array.from({ length: labels }, (_, k) => { const i = Math.round(k * (n - 1) / Math.max(1, labels - 1)); return `<text x="${Math.max(17, x(i))}" y="${h - 4}" text-anchor="middle">${short(rows[i][0])}</text>`; }).join('')}<g id="mark"><path d="M0 ${top - 14}V${h - 26}" stroke="#8c9ab0"/><circle r="4.5" stroke="#174bc2" stroke-width="2" fill="#fff"/></g></svg>`;
  box.classList.toggle('fresh', !!fresh); point();
}
function climb(f) {
  if (!chart || !$('#line')) return; chart.f = f;
  const n = rows.length;
  $$('#plot .col').forEach((el, i) => {   // left bars move first, so the total builds up day by day
    const e = clamp(f * 1.8 - i / n * .8), k = e * e * (3 - 2 * e), a = chart.from[i], b = chart.to[i];
    el.setAttribute('y', a[0] + (b[0] - a[0]) * k); el.setAttribute('height', Math.max(1.5, a[1] + (b[1] - a[1]) * k));
  });
  $('#axis1').style.opacity = 1 - clamp(f * 2.5); $('#axis2').style.opacity = clamp(f * 2.5 - 1.5);
  const show = clamp(f * 4 - 3); $('#line').style.opacity = show;
  const a = chart.from[day][2], b = chart.to[day][2]; $('#mark circle').setAttribute('cy', a + (b - a) * f);
}
function point() {
  const [d, wan, v] = rows[day], box = $('#plot');
  $('#readout').innerHTML = [[short(d), t('日期', 'Date'), ''], [money(v), t('當日', 'Day'), sign(v)], [money(running[day]), t('累計', 'Running'), ''], [turnover(wan), t('成交額', 'Turnover'), '']].map(([b, k, c]) => `<div><small>${k}</small><b class="${c}">${b}</b></div>`).join('');
  box.setAttribute('aria-valuenow', day + 1); box.setAttribute('aria-valuetext', `${d} NT$ ${money(v)}`);
  if (!chart || !$('#mark')) return;
  $('#mark').setAttribute('transform', `translate(${chart.x(day)} 0)`); climb(chart.f);
}

/* Order books */
const price = (cents) => (cents / 100).toFixed(2);
const BIDS = [[28, 13, 19, 7, 11], [200, 450, 500, 260, 630]], ASKS = [[4, 17, 11, 23, 9], [610, 900, 400, 720, 180]];
function field(k) {   // 30 fine lines a side; their ends follow the five price levels, best price first
  const n = 30, side = (list, right) => { const top = Math.max(...list); return Array.from({ length: n }, (_, i) => {
    const at = i / (n - 1) * 4, a = Math.min(3, Math.floor(at)), e = at - a, v = list[a] + (list[a + 1] - list[a]) * e * e * (3 - 2 * e), w = 8 + v / top * 23, y = (i + .5) * 100 / n;
    return `<path d="M${right ? 100 : 0} ${y}H${right ? 100 - w : w}"/>`; }).join(''); };
  return `<svg class="field ${k ? 'odd' : 'lot'}" viewBox="0 0 100 100" preserveAspectRatio="none"><g class="bid">${side(BIDS[k], false)}</g><g class="ask">${side(ASKS[k], true)}</g></svg>`;
}
const books = () => `<div class="books" aria-hidden="true">${field(0)}${field(1)}<div class="best lot"><small>${t('整股，有人賣', 'Board lot, selling')}</small><b class="ask">68.00</b></div><div class="apart"><span>${t('差', 'Gap')} <b>0.20</b></span></div><div class="far"><span>${t('隔 4 行', '4 rows apart')}</span></div><div class="best odd"><b class="bid">68.20</b><small>${t('零股，有人買', 'Odd lot, buying')}</small></div></div>`;
/* One fine line stands for ten shares, on every page that counts shares. */
const lines = (n, cls = '') => `<div class="lines ${cls}" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`;
const unit = () => `<span class="example">${t('示例，一條線是 10 股', 'Example, one line is 10 shares')}</span>`;

const DECISIONS = () => [
  ['12.18', t('兩個市場，放進同一個畫面', 'Two markets, one screen'),
    t('我在手機上來回切換整股和零股，等看到另一邊，價格可能已經變了。', 'I kept switching screens on my phone. By the time I saw the other book, prices could have moved.'),
    t('整股在上、零股在下，兩邊最好的價格上下相鄰。', 'Board lots on top, odd lots below, with the best prices next to each other.'),
    t('手機流程會在四種螢幕尺寸、兩種瀏覽器引擎上檢查。', 'Phone flows are checked at four screen sizes in two browser engines.')],
  ['12.21', t('帳要跟交割款對得上', 'Match the settlement'),
    t('交易台算的淨收益，和券商實際交割的金額差了幾十元。', 'My net figure was off from the broker’s settlement by a few dozen dollars.'),
    t('券商把每張賣單的零頭捨去到元。115 筆賣單加起來少收 35.4 元，我把這條規則寫進計算。', 'The broker drops the cents on every sell order. Across 115 orders that came to NT$35.4, so I added the rule.'),
    t('扣掉以後是 402 元，和交割款一致。12/18 那天也對得上。', 'The result, NT$402, equals the settlement. 18 December matches too.')],
  ['12.24', t('賣完自動接下一筆', 'Send the next order by itself'),
    t('我已經排第一，後面還有人。這時加掛，不是搶到自己前面，就是排到別人後面。', 'I was first in line with others behind. Adding more would jump my own order or go to the back.'),
    t('先設好下一筆，前一組全部成交後由主機送出。價格固定，不追價。', 'Preset the next order. The host sends it once the first group fills, at a fixed price.'),
    t('先用模擬券商測試。每一筆有固定編號，重試也只會有一筆委託。', 'Tested on a simulated broker first. Each order has a fixed ID, so a retry cannot create a second one.')],
  ['12.28', t('提醒我，但不要鎖住我', 'Warn me, don’t lock me out'),
    t('盤中報價 86 秒沒變，系統以為行情過期，不讓我下單。', 'Quotes sat still for 86 seconds. The system called them stale and blocked my order.'),
    t('報價沒動只標示時間，照樣能下單。會買到沒股票可賣時，才要多確認三步。', 'Quiet quotes now only show their age. A three-step check appears only when I would buy more than I can sell.'),
    t('當天帶著 15 筆掛單重啟，547 筆委託紀錄前後完全相同。', 'I restarted that day with 15 open orders. All 547 order records were identical before and after.')],
  ['12.29', t('買到整張，自動掃賣零股', 'Buy a lot, sell the odd lots'),
    t('整張買到以後，還得盯著零股買盤，一筆一筆賣。', 'After buying a lot I still had to watch odd-lot bids and sell piece by piece.'),
    t('主機替我盯盤。每一輪都先核對成交和撤回，再決定下一輪賣多少。', 'The host watches for me. Each round settles fills and cancels before sizing the next.'),
    t('後端 3,941 項測試通過，手機流程在兩種瀏覽器各重跑 8 輪。當天還沒用真單驗收。', '3,941 backend tests passed and phone flows ran 8 times in each browser. It had not yet been tried with a real order that day.')],
];
function showDecision(n) {
  const [, title, met, changed, proof] = DECISIONS()[n], el = $('#decision');
  $$('[data-decision]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.decision === n));
  el.className = ''; el.innerHTML = `<h3>${title}</h3><dl>${[[t('遇到', 'Problem'), met], [t('改法', 'Change'), changed], [t('驗證', 'Check'), proof]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`; void el.offsetWidth; el.className = 'turn';
}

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
function drawCost() {
  const box = $('#costPlot'), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
  const pad = 11, foot = 8, top = 12, x = (g) => pad + (g - 5) / 45 * (w - pad * 2), y = (v) => h - foot - v / 500 * (h - foot - top);
  const gaps = Array.from({ length: 46 }, (_, i) => i + 5), gross = gaps.map((g) => `${x(g)},${y(g * 10)}`), cost = gaps.map((g) => `${x(g)},${y(costAt(g))}`);
  const even = gaps.find((g) => g * 10 > costAt(g)), g = SPREADS[spread], a = y(g * 10), b = y(costAt(g));
  box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${[0, 100, 200, 300, 400, 500].map((v) => `<path class="grid" d="M0 ${y(v)}H${w}"/>${v && v < 500 ? `<text x="0" y="${y(v) - 4}">${v}</text>` : ''}`).join('')}
    <polygon class="won" points="${gross.slice(even - 5).join(' ')} ${cost.slice(even - 5).reverse().join(' ')}"/><polygon class="lost" points="${gross.slice(0, even - 4).join(' ')} ${cost.slice(0, even - 4).reverse().join(' ')}"/>
    <polyline class="grossLine" points="${gross.join(' ')}"/><polyline class="costLine" points="${cost.join(' ')}"/>
    <text class="grossText" x="${x(41)}" y="${y(410) - 12}" text-anchor="end">${t('價差收入', 'Gross')}</text><text class="costText" x="${w - pad}" y="${y(costAt(50)) + 18}" text-anchor="end">${t('手續費與稅', 'Fees and tax')}</text>
    <path class="span ${g * 10 < costAt(g) ? 'loss' : 'gain'}" d="M${x(g)} ${a}V${b}"/><path class="drop" d="M${x(g)} ${Math.max(a, b)}V${h}"/><circle cx="${x(g)}" cy="${a}" r="4"/><circle cx="${x(g)}" cy="${b}" r="4"/></svg>`;
}
function showCost(k) {
  spread = k; const gap = SPREADS[k], gross = gap * SHARES / 100, cost = costAt(gap), net = gross - cost;
  $('#costRead').innerHTML = [['+' + (gap / 100).toFixed(2), t('每股價差', 'Gap'), ''], [fmt(Math.round(cost)), t('費稅', 'Costs'), ''], [(net < 0 ? '−' : '+') + fmt(Math.abs(Math.round(net))), t('留下', 'Kept'), sign(net)]].map(([b, n, c]) => `<div><small>${n}</small><b class="${c}">${b}</b></div>`).join('');
  $('#spread').setAttribute('aria-valuetext', `${(gap / 100).toFixed(2)}, ${net < 0 ? '−' : '+'}${Math.abs(Math.round(net))}`); drawCost();
}

/* Splitting 1,000 shares: one block breaks into the cheapest set of orders for that price. */
let sale = 6828, breaking;
function showSplit(p, play) {
  sale = p; const x = split(p), n = x.parts.length, saved = Math.round(x.plain - x.cost);
  $$('.pieces').forEach((el) => { el.textContent = n; }); $('#at').textContent = price(p); $$('#stems i').forEach((el, i) => el.toggleAttribute('data-now', i === p - 6800)); $('#saved').textContent = saved;
  $('#plain').textContent = fmt(Math.round(x.plain)); $('#best').textContent = fmt(Math.round(x.cost));
  $('#blocks').innerHTML = x.parts.map((v, i) => `<i style="flex:${v};--i:${i}"></i>`).join('');
  $('#price').setAttribute('aria-valuetext', `${price(p)}, ${n}`);
  clearTimeout(breaking); $('#p-split').classList.toggle('whole', !!play && !flat && !reduce.matches);
  if ($('#p-split').classList.contains('whole')) breaking = setTimeout(() => $('#p-split').classList.remove('whole'), 1100);
}

/* How many orders the cheapest split needs, for every price on the dial. */
function drawStems() {
  const box = $('#stems'); if (box.childElementCount) return;
  const list = Array.from({ length: 51 }, (_, i) => split(6800 + i).parts.length), top = Math.max(...list);
  box.innerHTML = list.map((n, i) => `<i style="--h:${n / top * 100}%"${i === sale - 6800 ? ' data-now' : ''}></i>`).join('');
}

/* Numbers that count */
const counters = new Map();
function count(el, from, to, time, text) {
  const mine = (counters.get(el.id) || 0) + 1; counters.set(el.id, mine);
  if (reduce.matches || flat) { el.textContent = text(to); return; }
  const begin = performance.now();
  requestAnimationFrame(function tick(at) { if (counters.get(el.id) !== mine || !el.isConnected) return; const x = clamp((at - begin) / time); el.textContent = text(from + (to - from) * (1 - (1 - x) ** 4)); if (x < 1) requestAnimationFrame(tick); });
}
const cash = (v) => '+' + (Math.round(v) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let filling;
function playFill() {
  clearTimeout(filling); const set = (full) => { $('#p-next').classList.toggle('full', full); $('#filled').textContent = full ? 500 : 499; $('#sent').textContent = full ? t('已送出', 'Sent') : t('等前一組', 'Waiting'); $('#done').textContent = full ? t('全部成交', 'Filled') : t('還差 1 股', '1 to go'); };
  set(false); if (flat || reduce.matches) set(true); else filling = setTimeout(() => set(true), 1700);
}

/* Pages. at = first step, to = last step. */
const PAGES = [
  { id: 'open', at: 0, to: 0 }, { id: 'total', at: 1, to: 1 }, { id: 'days', at: 2, to: 3 }, { id: 'trend', at: 4, to: 5 }, { id: 'market', at: 6, to: 7 }, { id: 'sell', at: 8, to: 9 },
  { id: 'queue', at: 10, to: 10 }, { id: 'next', at: 11, to: 12 }, { id: 'cost', at: 13, to: 13 }, { id: 'split', at: 14, to: 15 }, { id: 'story', at: 16, to: 16 }, { id: 'end', at: 17, to: 17 },
];
const LAST = 17;
const names = () => [t('開場', 'Opening'), t('總收益', 'Total'), t('每日淨收益', 'Daily net'), t('每日成交額', 'Turnover'), t('每天賺多少', 'Each day'), t('累計', 'Running total'), t('兩個市場', 'Two markets'), t('雙盤', 'DualBook'), t('成交掃賣', 'Sweep'), t('再掃一輪', 'Next round'), t('排隊', 'Queue'), t('接著賣', 'Follow-up'), t('什麼時候停', 'When it stops'), t('費稅', 'Costs'), t('自動拆單', 'Splitting'), t('每個價格都不同', 'Every price differs'), t('開發歷程', 'Process'), t('結尾', 'End')];

const swap = (a, b) => `<div class="swap"><div data-side="0">${a}</div><div data-side="1" data-off>${b}</div></div>`;
const ruler = () => { const n = LAST * 4, big = new Set(PAGES.map((g) => g.at * 4)); return `<svg viewBox="0 0 ${n} 14" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: n + 1 }, (_, i) => `<path d="M${i} 14V${big.has(i) ? 0 : i % 4 ? 10 : 6}"/>`).join('')}</svg>`; };
const scaleTicks = (n) => `<div class="ticks" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`;

function render() {
  root.lang = en ? 'en' : 'zh-Hant'; document.title = t('雙盤 DualBook · 整零股交易系統', 'DualBook · From trading to product');
  const menu = [[1, t('實績', 'Results')], [6, t('兩個市場', 'Two markets')], [8, t('成交掃賣', 'Sweep')], [10, t('排隊', 'Queue')], [11, t('接著賣', 'Follow-up')], [13, t('費稅', 'Costs')], [14, t('自動拆單', 'Splitting')], [16, t('開發歷程', 'Process')]];
  $('#app').innerHTML = `
  <header><a class="brand" href="#1" data-go="0"><img src="mark.svg" alt="">DualBook</a><div class="tools"><button id="lang" type="button">${en ? '中文' : 'EN'}</button><a href="${repo}">GitHub</a></div></header>
  <div class="bar" role="slider" tabindex="0" aria-label="${t('拖曳換頁', 'Drag to change page')}" aria-valuemin="1" aria-valuemax="${LAST + 1}"><output></output><div class="track">${ruler()}<div class="past">${ruler()}</div><i class="knob"></i></div></div>
  <main>
  <section class="page" id="p-open"><div class="in"><div class="say"><h1>${t('我把每天的交易，<br>做成了雙盤。', 'From trading to DualBook.')}</h1>
      <p>${t('我交易台股時，得在整股和零股之間來回切換。等我記住兩邊的價格，買盤可能已經變了。', 'I kept switching between two order books to trade Taiwan stocks. By the time I compared prices, the bids could be gone.')}</p></div>
      <div class="fig">${books()}</div></div></section>

  <section class="page" id="p-total"><div class="in"><div class="say"><h2>${t('真的拿來交易。', 'Used for real trades.')}</h2><div class="sum" id="sum">${cash(daily.total)}</div>
      <p>${t('配對淨收益估計，新台幣，已扣估計費稅', 'Estimated matched net in NT$, after estimated costs')}<br>${dots(rows[0][0])} – ${dots(rows.at(-1)[0])}</p></div>
      <div class="fig"><div class="facts"><div class="tally"><span>${t(`${rows.length} 個配對日，${wins} 天賺、${losses} 天賠`, `${rows.length} matched days: ${wins} up, ${losses} down`)}</span><div class="pips" aria-hidden="true">${rows.map((r, i) => `<i class="${sign(r[2])}" style="--i:${i}"></i>`).join('')}</div></div>
      <div class="row"><span>${t('配對日獲利比例', 'Positive days')}</span><b>${(100 * wins / rows.length).toFixed(1)}%</b></div><div class="row"><span>${t('累計成交額', 'Turnover')}</span><b>${turnover(daily.turnoverWan)}</b></div>
      <button type="button" class="row" data-peak="${best}"><span>${t('最大單日獲利', 'Best day')}<small>${short(rows[best][0])}</small></span><b class="gain">${money(rows[best][2])}</b></button>${losses ? `<button type="button" class="row" data-peak="${worst}"><span>${t('最大單日虧損', 'Worst day')}<small>${short(rows[worst][0])}</small></span><b class="loss">${money(rows[worst][2])}</b></button>` : ''}</div></div></div></section>

  <section class="page" id="p-days"><div class="in"><div class="say">${swap(`<h2>${t('哪天賺，哪天賠？', 'Which days made money?')}</h2><p>${t('紅色是賺，綠色是賠。顏色越深，金額越大。點一格看那天。', 'Red is a gain, green a loss. Deeper means larger. Tap a day.')}</p>`,
      `<h2>${t('那天，做了多少？', 'How much was traded?')}</h2><p>${t('線越長，成交越多。單位是萬元，買進加賣出。', 'A longer line means more turnover, buys plus sells, in NT$10,000.')}</p>`)}
      <div id="picked" class="read" aria-live="polite"></div><div class="quick"><button type="button" data-day="${best}">${t('賺最多', 'Best')} ${short(rows[best][0])}</button>${losses ? `<button type="button" data-day="${worst}">${t('賠最多', 'Worst')} ${short(rows[worst][0])}</button>` : ''}<span class="turnSheet"${sheets > 1 ? '' : ' hidden'}><button type="button" class="older" data-sheet="1">${t('更早', 'Older')}</button><button type="button" class="newer" data-sheet="-1">${t('更新', 'Newer')}</button></span></div></div>
      <div class="fig flipBox"><div class="flip"><div class="face" id="net"></div><div class="face back" id="amount"></div></div></div></div></section>

  <section class="page" id="p-trend"><div class="in"><div class="say">${swap(`<h2>${t('每天，賺多少？', 'How much each day?')}</h2>`, `<h2>${t('一天一天，加起來。', 'Day after day, it adds up.')}</h2>`)}
      <div id="readout" class="read" aria-live="polite"></div><button type="button" class="link" data-open>${t('每日明細和算法', 'Daily table and method')}</button></div>
      <div class="fig"><div class="plotPanel"><div id="plot" tabindex="0" role="slider" aria-label="${t('選擇日期', 'Choose a day')}" aria-valuemin="1" aria-valuemax="${rows.length}"></div></div></div></div></section>

  <section class="page" id="p-market"><div class="in"><div class="say">${swap(`<h2>${t('最好的價格，離得很遠。', 'The best prices sit far apart.')}</h2><p>${t('整股賣 68.00，零股有人出 68.20。可是照一般的排法，中間隔了四行。', 'Board lots sell at 68.00 and an odd-lot buyer offers 68.20. In the usual order, four rows sit between them.')}</p>`,
      `<h2>${t('把上面那盤，倒過來。', 'So I turned the top book over.')}</h2><p>${t('兩邊的最佳價在中間相遇，看一眼就知道差 0.20 元。這個價位只接得下 200 股。', 'The best quotes meet in the middle, NT$0.20 apart. That buyer wants just 200 shares.')}</p>`)}</div>
      <div class="fig">${books()}<span class="example">${t('示意，價差未扣費稅', 'Illustration, before costs')}</span></div></div></section>

  <section class="page" id="p-sell"><div class="in"><div class="say">${swap(`<h2>${t('買到一張，它就開始賣。', 'One lot bought. It starts selling.')}</h2><p>${t('我先設好最低賣價 68.15 元。整股買單全部成交，主機就去看零股買盤：200 股和 450 股達標，就掛賣 650 股。手機離線也照跑。', 'I set a minimum of NT$68.15. Once the lot is bought, the host reads the odd-lot bids. 200 and 450 shares qualify, so it offers 650, even if my phone is offline.')}</p>`,
      `<h2>${t('只賣掉 10 股，它再掃一輪。', 'Only 10 sold. It goes again.')}</h2><p>${t('先確認沒成交的 640 股都撤回了，再看新的買盤。賣掉的加起來最多 1,000 股，所以下一輪最多掛 990 股，不會賣超過。', 'It confirms the other 640 are cancelled, then reads the new bids. The total is capped at 1,000, so the next round offers at most 990.')}</p>`)}</div>
      <div class="fig">${swap(`<div class="wants">${BIDS[1].map((q, i) => `<div class="${i < 2 ? 'hit' : ''}"><i style="--w:${q}"></i>${i < 2 ? `<b>${q}</b>` : ''}</div>${i === 1 ? `<p class="limit"><span>${t('最低賣價', 'My minimum')}</span></p>` : ''}`).join('')}</div>`,
      `<div class="read rounds"><div><small>${t('掛賣', 'Offered')}</small><b>650</b></div><div><small>${t('成交', 'Sold')}</small><b class="ask">10</b></div><div><small>${t('撤回', 'Cancelled')}</small><b>640</b></div><div><small>${t('下一輪最多', 'Next, at most')}</small><b class="own">990</b></div></div>`)}
      <div class="stock">${lines(100)}<div class="keys" id="keys"></div></div>${unit()}</div></div></section>

  <section class="page" id="p-queue"><div class="in"><div class="say"><h2>${t('前面，還有多少股？', 'How long is the queue?')}</h2><div class="sum"><span id="ahead">725</span><small>${t('股', 'shares')}</small></div>
      <p>${t('只看同價位會低估等待時間，所以我把兩種分開算。行情和委託對不上時，就顯示「順位不明」，不會讓人誤以為排第一。', 'Looking at one price alone underestimates the wait, so I count both. If quotes and orders do not line up, it says “unknown”, never first place.')}</p></div>
      <div class="fig"><div class="front"><span>${t('排在我前面', 'Ahead of me')}</span></div>${lines(122, 'line')}
      <div class="legend"><div class="row better"><span>${t('賣得更便宜', 'Cheaper')}</span><b>610</b></div><div class="row same"><span>${t('同價，排在我前面', 'Same price, ahead of me')}</span><b>115</b></div><div class="row mineRow"><span>${t('我的', 'Mine')}</span><b>500</b></div></div>${unit()}</div></div></section>

  <section class="page" id="p-next"><div class="in"><div class="say">${swap(`<h2>${t('前一組賣完，它自動送下一筆。', 'The first group fills. The next goes out.')}</h2><p>${t('價格和股數由我先設好，手機可以關掉。差一股也會等，全部成交才送，而且只送一次。', 'I set the price and size, then put my phone away. It waits for the very last share, and sends only once.')}</p>`,
      `<h2>${t('情況變了，它就停手。', 'If anything changes, it stops.')}</h2><p>${t('遇到這四種情況，下一筆不會自己送出。', 'In these four cases, the next order does not go out.')}</p>`)}</div>
      <div class="fig">${swap(`<div class="chain"><div class="group"><span>${t('前一組', 'First group')}</span><b><i id="filled">499</i> / 500</b></div>${lines(50, 'first')}<small id="done"></small><div class="wire" aria-hidden="true"></div><div class="group"><span>${t('下一筆', 'Next order')}</span><b>500</b></div>${lines(50, 'second')}<small id="sent"></small></div><button type="button" class="link" data-fill>${t('再看一次', 'Play again')}</button>`,
      `<ul class="stops">${[
          [t('前一組被動過', 'The first group is touched'), t('撤單、減量或改價，就取消下一筆。', 'Cancel, reduce or reprice it, and the next order is dropped.')],
          [t('主機重啟或收盤', 'Restart or market close'), t('不會自己恢復，要我重新設定。', 'It never revives by itself. I set it again.')],
          [t('60 秒內送不出去', 'Not sent within 60 seconds'), t('庫存還沒核對完就每秒再試，超過就取消。', 'It retries each second while holdings settle, then gives up.')],
          [t('券商沒有明確回覆', 'No clear answer from the broker'), t('不重送，請我自己核對委託。', 'It does not resend. It asks me to check.')],
        ].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`)}</div></div></section>

  <section class="page" id="p-cost"><div class="in"><div class="say"><h2>${t('價差要多大，才有賺？', 'How wide must the gap be?')}</h2><p>${t('費稅看成交金額，不看你賺多少。所以價差變大，費稅幾乎不變，多出來的才是賺的。拉拉看。', 'Costs follow the amount traded, not the gain. Widen the gap and costs barely move. Drag it.')}</p></div>
      <div class="fig"><div class="plotBox"><div id="costRead" class="read"></div><div id="costPlot"></div>
        <input type="range" id="spread" min="0" max="${SPREADS.length - 1}" step="1" value="${spread}" aria-label="${t('每股價差', 'Gap per share')}"><div class="ends"><span>0.05</span><span>0.50</span></div></div>
        <span class="example">${t('示例：68.00 元買 1,000 股 ETF，再拆成零股賣。手續費以 2.5 折、每筆最低 1 元計，賣出稅 0.1%。', 'Example: 1,000 ETF shares bought at 68.00 and sold as odd lots. Fee at 25% of the standard rate, NT$1 minimum, 0.1% sales tax.')}</span></div></div></section>

  <section class="page" id="p-split"><div class="in"><div class="say">${swap(`<h2>${t('1,000 股，拆成 <span class="pieces"></span> 組賣。', '1,000 shares. <span class="pieces"></span> orders.')}</h2><p>${t('手續費和稅都是每組各算各的，不到一元的零頭就捨去。拆得剛好，捨掉的最多。', 'Fees and tax are worked out per order, and anything under NT$1 is dropped. The right split drops the most.')}</p>`,
      `<h2>${t('差一分錢，拆法就不一樣。', 'One cent changes the whole split.')}</h2><p>${t('每組的零頭都捨去，但拆太碎又會碰到每筆最低 1 元。送單前，雙盤先算出這個價格最省的組合。', 'Every order drops its cents, but tiny orders hit the NT$1 minimum. DualBook finds the cheapest mix for the price before sending.')}</p>`)}</div>
      <div class="fig"><div class="plotBox"><div class="read save"><div><small>${t('不特別拆', 'Unsplit')}</small><b id="plain"></b></div><div><small>${t('拆成', 'In')} <i class="pieces"></i> ${t('組', 'orders')}</small><b id="best"></b></div><div><small>${t('少付（元）', 'Saved (NT$)')}</small><b id="saved" class="own"></b></div></div><div id="blocks" aria-hidden="true"></div><div class="ends"><span>0</span><span>${t('1,000 股', '1,000 shares')}</span></div><span class="example">${t('依交易台的公式：手續費 2.5 折、每筆最低 1 元，ETF 賣出稅 0.1%。金額含價金捨去的零頭。不特別拆是 999 + 1 股。', 'By the desk’s own formula: fee at 25% of the standard rate, NT$1 minimum, 0.1% ETF sales tax, dropped cents included. Unsplit means 999 + 1.')}</span>
      ${swap(``, `<div class="dial"><label for="price">${t('賣價', 'Price')} <b id="at"></b><small>${t('線越高，拆越多組', 'Taller means more orders')}</small></label><div id="stems" aria-hidden="true"></div><input type="range" id="price" min="6800" max="6850" step="1" value="${sale}"><div class="ends"><span>68.00</span><span>68.50</span></div></div>`)}</div></div></div></section>

  <section class="page" id="p-story"><div class="in"><div class="say"><h2>${t('用了才發現，發現就改。', 'Found by using it. Then fixed.')}</h2></div><div class="fig"><div class="dates">${DECISIONS().map(([d], i) => `<button type="button" data-decision="${i}" aria-pressed="false">${d}</button>`).join('')}</div><div id="decision" aria-live="polite"></div></div></div></section>

  <section class="page" id="p-end"><div class="in"><div class="say"><h2>${t('從一個交易者的困擾，到自己在用的工具。', 'From a trader’s problem to a tool I trade with.')}</h2>
      <p>${t('需求、設計、實作和驗收都由我負責，也使用 AI 工具協助開發與測試。', 'I owned requirements, design, implementation and validation, with AI assistance for development and testing.')}</p>
      <div class="foot"><a class="primary" href="${repo}">${t('看 GitHub', 'View on GitHub')}</a><button type="button" class="link" data-open>${t('收益怎麼算', 'How net is calculated')}</button></div></div>
      <div class="fig"><div class="menu">${menu.map(([n, x]) => `<button type="button" class="row" data-go="${n}"><span>${x}</span><small>${n + 1}</small></button>`).join('')}</div><span class="example">${t('個人作品集，展示頁無法下單', 'Portfolio. No order routing.')}</span></div></div></section>
  </main>
  <dialog aria-labelledby="sheetTitle"><div class="sheet"><div class="sheetHead"><h3 id="sheetTitle">${t('收益怎麼算', 'How net is calculated')}</h3><button type="button" data-close aria-label="${t('關閉', 'Close')}">${icon('close')}</button></div>
    <div class="sum1"><span>${t('賣出金額', 'Sold')}</span><i>−</i><span>${t('買進金額', 'Bought')}</span><i>−</i><span>${t('估計費稅', 'Est. costs')}</span><i>=</i><b>${t('淨收益', 'Net')}</b></div>
    <ul class="notes">${[
      t('只算同一天有買也有賣、能配對的股數。還沒賣掉的不算。', 'Only shares bought and sold on the same day are counted. Shares still held are left out.'),
      t('手動下單和程式輔助的都算在內。', 'Manual and assisted trades both count.'),
      t(`${rows.length} 個配對日裡，${wins} 天賺、${losses} 天賠。這是天數比例，不是報酬率。`, `${wins} of ${rows.length} days were positive and ${losses} negative. That is a share of days, not a rate of return.`),
      t('成交額是買進加賣出，四捨五入到萬元。', 'Turnover is buys plus sells, rounded to NT$10,000.'),
      t(`每天的數字加起來，會和總數差 ${fmt(Math.abs(delta) / 100)} 元，因為早期的紀錄取過整數。`, `Daily figures differ from the total by NT$${fmt(Math.abs(delta) / 100)} because early records were rounded.`),
      t(`每個交易日 16:30 更新，20:30 再核對一次。最近核對：${dots(daily.checked)}。`, `Updated at 16:30 and rechecked at 20:30 Taipei time. Last checked ${dots(daily.checked)}.`),
    ].map((x) => `<li>${x}</li>`).join('')}</ul>
    <table><thead><tr><th>${t('日期', 'Day')}</th><th>${t('成交額（約）', 'Turnover')}</th><th>${t('淨收益', 'Net')} (NT$)</th></tr></thead><tbody>${rows.map(([d, wan, v]) => `<tr><td>${dots(d)}</td><td>${turnover(wan)}</td><td class="${sign(v)}">${money(v)}</td></tr>`).reverse().join('')}</tbody></table></div></dialog>`;
  if (!en) $$('h1,h2').forEach((h) => { if (!h.querySelector('br')) h.innerHTML = h.innerHTML.split('，').map((x, i, all) => `<span class="phrase">${x}${i < all.length - 1 ? '，' : ''}</span>`).join(''); });   // break lines at the comma
  step = -1; chart = null; showDay(day); showDecision(0); playFill(); shares(false); showCost(spread); showSplit(sale); fit();
}
function shares(sold) {
  $('.stock').classList.toggle('sold', sold);
  $('#keys').innerHTML = (sold ? [['ask', t('賣掉', 'Sold'), 10], ['rest', t('還在手上', 'Still held'), 990]] : [['own', t('掛賣', 'Offered'), 650], ['rest', t('先留著', 'Kept back'), 350]]).map(([c, x, n]) => `<span class="${c}">${x} <b>${n}</b></span>`).join('');
}


/* Scroll position to picture */
let step = -1, size = 1, flat = false;
const position = () => clamp(scrollY / size, 0, LAST);
function paint() {
  if (flat) return;
  const p = position(), calm = reduce.matches, soft = (x) => x * x * (3 - 2 * x), shift = Math.min(150, size * .2);
  for (const g of PAGES) {   // one move everywhere: the old page leaves before the new one arrives, so text never overlaps
    const s = $('#p-' + g.id).style, i = clamp(p - g.at + 1), x = clamp(p - g.to), shown = i > .5 && x < .5;
    s.visibility = shown ? 'visible' : 'hidden'; if (!shown) continue;
    const into = soft(clamp(i * 2 - 1)), out = soft(clamp(x * 2));
    s.opacity = into * (1 - out); s.transform = calm ? '' : `translateY(${(1 - into) * shift - out * shift}px)`;
  }
  const turn = (sel, f) => { const st = $(sel).style; st.setProperty('--f', f); st.setProperty('--s', Math.max(.02, Math.abs(1 - 2 * f))); };
  turn('.flip', calm ? +(p > 2.5) : soft(clamp(p - 2))); $('.flip').classList.toggle('turned', p > 2.5);
  turn('#p-market .books', calm ? +(p > 6.5) : soft(clamp(p - 6)));
  climb(calm ? +(p > 4.5) : clamp(p - 4));
  $('.bar').style.setProperty('--p', p / LAST);
  const now = Math.round(p); if (now !== step) arrive(now);
}
function side(id, second) { $$(`#p-${id} [data-side]`).forEach((s) => { const off = second !== (s.dataset.side === '1'); s.toggleAttribute('data-off', off); s.inert = off && !(flat && (id === 'next' || id === 'split')); }); }
function arrive(n) {
  const before = step; step = n; const g = PAGES.find((q) => n >= q.at && n <= q.to);
  PAGES.forEach((q) => { const el = $('#p-' + q.id); el.classList.toggle('on', q === g); el.inert = q !== g; });
  $('.bar').setAttribute('aria-valuenow', n + 1); $('.bar').setAttribute('aria-valuetext', names()[n]); $('.bar output').innerHTML = `<b>${names()[n]}</b><span>${n + 1}/${LAST + 1}</span>`;
  side('days', n >= 3); side('trend', n >= 5); side('market', n >= 7); side('sell', n >= 9); shares(n >= 9); side('next', n >= 12); side('split', n >= 15); $('#p-split').classList.toggle('dialing', n >= 15); $('#price').disabled = n < 15;
  $('#p-days').classList.toggle('volume', n === 3);
  $('#net').inert = n >= 3; $('#amount').inert = n < 3;
  if (n === 1) count($('#sum'), 0, daily.total, 1700, cash);
  if (n === 4 && before < 4) drawTrend(true);
  if (n === 13) drawCost();
  if (n === 14 || n === 15) drawStems();
  if (n === 10) count($('#ahead'), 0, 725, 1100, (v) => Math.round(v));
  if (n === 11 && before !== 12) playFill();
  if (n === 14 && before !== 15) showSplit(sale, true);
}
function fit() {
  const was = flat; flat = innerHeight < 540; root.classList.toggle('flat', flat); root.classList.toggle('steps-js', matchMedia('(pointer: fine)').matches);
  size = $('.stop').offsetHeight || innerHeight;
  if (flat) {
    PAGES.forEach((g) => { const el = $('#p-' + g.id); el.classList.add('on'); el.inert = false; }); $('#net').inert = false; $('#amount').inert = true;
    side('days', false); side('trend', true); side('market', true); side('sell', true); shares(true); side('next', false); side('split', false); $('#p-split').classList.add('dialing'); $('#price').disabled = false; showSplit(sale); $('#p-market .books').style.cssText = '--f:1;--s:1'; $('.flip').style.cssText = '--f:0'; drawStems(); drawCost(); playFill(); step = -1;
  } else { if (was) step = -1; paint(); }
  drawTrend(); if (flat) climb(1); if (step === 13) drawCost(); if ($('#p-split').classList.contains('on') || flat) showSplit(sale);
}

/* Moving: touch uses the browser's own snapping. Wheel, trackpad and keys move exactly one page. */
let moving = 0, target = 0;
function go(n) {
  n = clamp(n, 0, LAST);
  if (flat) { $('#p-' + PAGES.find((q) => n >= q.at && n <= q.to).id).scrollIntoView(); return; }
  if (reduce.matches) { scrollTo(0, n * size); root.style.scrollSnapType = ''; return; }
  const from = scrollY, to = n * size, begin = performance.now(), mine = ++moving, time = Math.min(1500, 850 + 90 * (Math.abs(n - position()) - 1)); target = n;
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
  if (flat || e.ctrlKey || $('dialog').open || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 32 : 1), a = Math.abs(d);
  if (now - lastWheel > 160 || (!moving && a > lastSize * 1.7 + 6)) { spent = false; sum = 0; }   // a new swipe, not the tail of the last one
  lastWheel = now; lastSize = a;
  if (moving || spent) return;
  sum += d; if (Math.abs(sum) < 24) return;
  spent = true; go(Math.round(position()) + Math.sign(sum));
}, { passive: false });
addEventListener('keydown', (e) => {
  if (e.target.id === 'plot') { const to = { ArrowRight: day + 1, ArrowLeft: day - 1 }[e.key]; if (to !== undefined) { e.preventDefault(); showDay(to); return; } }
  if (e.target.classList?.contains('bar') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go((moving ? target : Math.round(position())) + (e.key === 'ArrowRight' ? 1 : -1)); return; }
  if (flat || $('dialog').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const by = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key] ?? (e.key === ' ' && !e.target.closest('button,a') ? (e.shiftKey ? -1 : 1) : 0);
  if (by) { e.preventDefault(); go((moving ? target : Math.round(position())) + by); }
  if (e.key === 'Home') { e.preventDefault(); go(0); } if (e.key === 'End') { e.preventDefault(); go(LAST); }
});
addEventListener('touchstart', () => { if (moving) { moving = 0; root.style.scrollSnapType = ''; } }, { passive: true });
addEventListener('scroll', paint, { passive: true });
addEventListener('resize', () => { const keep = step, was = size; fit(); if (!flat && size !== was && keep >= 0) scrollTo(0, keep * size); });
let dragging = false, scrubbing = false;
/* The bar at the bottom: drag to look through the pages, let go to land on the nearest one. */
const scrub = (e) => { const b = $('.track').getBoundingClientRect(); scrollTo(0, clamp((e.clientX - b.left) / b.width) * LAST * size); };
document.addEventListener('pointerdown', (e) => {
  const bar = e.target.closest?.('.bar'); if (!bar || e.button) return;
  e.preventDefault(); try { bar.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
  moving = 0; scrubbing = true; bar.classList.add('held'); root.style.scrollSnapType = 'none'; scrub(e);
});
document.addEventListener('pointermove', (e) => { if (scrubbing) scrub(e); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { if (!scrubbing) return; scrubbing = false; $('.bar').classList.remove('held'); go(Math.round(position())); });
document.addEventListener('pointerover', (e) => { const b = e.pointerType === 'mouse' && e.target.closest?.('.heat .day'); if (b && +b.dataset.day !== day) showDay(+b.dataset.day); });
const drag = (e) => { if (chart) { const i = clamp(Math.floor((e.clientX - $('#plot').getBoundingClientRect().left) / chart.gap), 0, rows.length - 1); if (i !== day) showDay(i); } };
document.addEventListener('pointerdown', (e) => { if (e.target.closest('#plot')) { dragging = true; drag(e); } });
document.addEventListener('pointermove', (e) => { if (dragging || (e.pointerType === 'mouse' && e.target.closest?.('#plot'))) drag(e); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { dragging = false; });
document.addEventListener('input', (e) => { if (e.target.id === 'spread') showCost(+e.target.value); if (e.target.id === 'price') showSplit(+e.target.value); });
document.addEventListener('click', (e) => {
  if (e.target.tagName === 'DIALOG') { e.target.close(); return; }
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.go) { e.preventDefault(); go(+b.dataset.go); }
  if (b.dataset.day) showDay(+b.dataset.day);
  if (b.dataset.sheet) { const to = sheetOf(day) + +b.dataset.sheet, i = rows.findLastIndex((_, n) => sheetOf(n) === to); if (i >= 0) showDay(i); }
  if (b.dataset.peak) { showDay(+b.dataset.peak); go(2); }
  if (b.dataset.decision) showDecision(+b.dataset.decision);
  if ('fill' in b.dataset) playFill();
  if ('open' in b.dataset) $('dialog').showModal();
  if ('close' in b.dataset) $('dialog').close();
  if (b.id === 'lang') {
    en = !en; try { const u = new URL(location.href); if (en) u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang'); history.replaceState(null, '', u); } catch { /* preview frame */ }
    render(); $('#lang').focus({ preventScroll: true });
  }
});
document.body.insertAdjacentHTML('beforeend', `<div aria-hidden="true">${'<div class="stop"></div>'.repeat(LAST + 1)}</div>`);
render();
{ const at = PAGES.find((g) => '#' + g.id === location.hash); if (at && !flat) scrollTo({ top: at.at * size, behavior: 'instant' }); }
