'use strict';
const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString('en-US');
const price = cents => (cents/100).toFixed(2);
const repo = 'https://github.com/weitsenyuu/dualbook';
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh,english) => en ? english : zh;
const paths = {
  arrow:'M4 12h16m-6-6 6 6-6 6', down:'M12 4v16m-6-6 6 6 6-6',
  play:'M7 4v16l13-8z', reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c-6 5-6 13 0 18 6-5 6-13 0-18Z',
  rotate:'M7 21V4m-4 4 4-4 4 4m6-5v17m-4-4 4 4 4-4',
  external:'M6 18 18 6M6 6h12v12',
  book:'M3 6h18M3 12h11M3 18h15', cross:'M5 5l14 14M5 19 19 5',
  pulse:'M2 12h5l3-8 4 16 3-8h5', check:'M4 12l5 5L20 6'
};
function icon(name) {
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
const brand = '<a href="#top" class="brand"><img width="36" height="36" src="mark.svg" alt="">DualBook</a>';
function waves(){
  const lines = Array.from({length:58},(_,i)=>`<path d="M-50 ${380+i*4} C480 ${170+i*7} 500 ${856-i*6} 913 ${408-i*2} S1320 ${-60+i*8} 1700 ${252+i*3}"/>`).join('');
  return `<svg class="waves" aria-hidden="true" viewBox="0 0 1600 740" preserveAspectRatio="none"><defs>
    <linearGradient id="flow"><stop stop-color="#709aff" stop-opacity=".04"/><stop offset=".3" stop-color="#5289ff" stop-opacity=".13"/><stop offset=".52" stop-color="#70a3ff"/><stop offset=".78" stop-color="#39ffe1"/><stop offset="1" stop-color="#64ccfc"/></linearGradient>
    </defs><g stroke="url(#flow)" stroke-width=".85" fill="none">${lines}</g></svg>`;
}
let reverse = false, levels = [0,0];
function market(k){
  const lot = k===0;
  return `<div class="market">
    <div class="market-head"><b>${lot?t('整股','Board lot'):t('零股','Odd lot')}</b><small>${lot?t('張','lots'):t('股','shares')}</small>
    <span>${t('買價','Bid')}</span><span>${t('賣價','Ask')}</span></div>
    ${[0,1,2,3,4].map(j=>{
      const i=lot?4-j:j;
      const bid=[ [28,13,19,7,11],[370,800,500,260,630] ][k][i];
      const ask=[ [4,17,11,23,9],[610,900,400,720,180] ][k][i];
      const side=(lot!==reverse)?'ask':'bid';
      return `<button data-level="${k},${i}" aria-pressed="${levels[k]===i}" class="depth ${side}" aria-label="${lot?t('整股','Board'):t('零股','Odd')} ${side==='ask'?t('賣價','Ask'):t('買價','Bid')} ${price((side==='ask'?6800+i*5:6795-i*5)+k*20)}" style="--bid:${bid/(lot?0.31:10)}%;--ask:${ask/(lot?0.31:10)}%">
        <small>${bid}</small><strong>${price(6795+k*20-i*5)}</strong><strong>${price(6800+k*20+i*5)}</strong><small>${ask}</small></button>`;
    }).join('')}
  </div>`;
}
function board(){
  const spread=(reverse?-25:15)-5*(levels[0]+levels[1]);
  return `<div class="glass quote">
    <div class="bar"><b>${icon('pulse')}${t('雙盤五檔','Market depth')}</b><small class="demo">${t('模擬行情','Simulated')}</small></div>
    ${market(0)}
    <button id="reverse" class="bridge">${icon('rotate')} ${reverse?t('買零賣整','Odd → board'):t('買整賣零','Board → odd')}
    <span aria-live="polite">${t('每股價差','Spread')} <b>${spread>0?'+':''}${price(spread)}</b></span></button>
    ${market(1)}
    <small class="hint">${t('點選兩盤價位試算，點中間切換方向。價差未扣費稅。','Tap rows to compare. Tap the spread to reverse. Before costs.')}</small>
  </div>`;
}
function results(){
  return `<section id="results" class="glass results">
    <div class="bar"><h2>${t('實際交易成果','Trading results')}</h2><small>2026.10.12 — 12.29</small></div>
    <div class="stats">
    <div><span>${t('配對淨收益估計','Est. matched net')}</span><strong class="mint">+69,259.39</strong><small>${t('新台幣 · 已扣估計手續費及證交稅','TWD · Net of estimated fees and tax')}</small></div>
    <div><span>${t('雙向成交股數','Shares traded')}</span><strong>639,624</strong><small>${t('單邊配對 312,662 股','312,662 matched shares')}</small></div>
    <div><span>${t('配對日獲利比例','Positive matched days')}</span><strong>93.94%</strong><small>${t('共 33 日 · 31 日獲利，2 日虧損','33 days · 31 positive, 2 negative')}</small></div>
    <div class="outcomes" aria-hidden="true">${'<i></i>'.repeat(33)}</div></div>
    <details><summary>${t('這些數字怎麼算？','How are these figures calculated?')}</summary>
    <p>${t('只計入同日有買賣配對且有估值的日期。雙向量是買量加賣量，單邊配對量取每日買賣股數較小者再加總。色塊按盈虧分組，沒有日期順序。','Only days with matched buys and sells and a valuation are included. Volume counts both sides. Matched shares sum the smaller side each day. Tiles group outcomes, not dates.')}</p>
    <p>${t('前期採歷史績效表，後期依成交估算費稅。包含手動交易及程式輔助操作，無法單獨歸因於自動化。配對收益不含未配部位，獲利日占比也不代表報酬率。','Earlier figures use historical summaries. Later figures estimate fees and tax from fills. Manual and assisted trading are combined, so results cannot be attributed to automation. Matched net excludes unmatched positions. The percentage is a share of days, not a rate of return.')}</p></details>
  </section>`;
}

let mode=0, s;
function reset(){
  s={floor:2940, extra:0, stage:0, sold:0, sent:0, offline:false, ahead:115, better:610, stale:false, buy:false, events:[]};
}
reset();
const tabs=()=>[t('成交掃賣','Sweep'),t('接著賣／買','Follow-up'),t('排隊估算','Queue')];
function field(label,key,values,current,format=fmt){
  return `<label>${label}<select data-field="${key}">${values.map(v=>`<option value="${v}" ${v===current?'selected':''}>${format(v)}</option>`).join('')}</select></label>`;
}
const action=(key,label,primary=false)=>`<button class="${primary?'primary':'ghost'}" data-act="${key}">${label}${primary?icon('arrow'):''}</button>`;
const bids=()=>[[2945,200],[2940,450+s.extra],[2935,500]];
const size=()=>Math.min(1000-s.sold,bids().reduce((sum,[p,q])=>sum+(p>=s.floor?q:0),0));
function sweep(){
  const open=s.stage===1 || s.stage===3;
  return `<h3>${t('買進一張，現在能賣幾股？','How many shares can I offer?')}</h3>
  <p>${t('設定零股底價，整股買單全部成交後，才檢查達標買量。累計上限 1,000 股。','Set a floor for odd lots. Only a full board-lot fill unlocks the bid check. Cap: 1,000 shares.')}</p>
  <div class="fields">${s.stage===0?field(t('最低賣價','Price floor'),'floor',[2935,2940,2945,2950],s.floor,price):`<b>${t('最低賣價','Floor')} ${price(s.floor)}</b>`}
  ${(!open && s.stage!==4)?field(t('29.40 買量','Bid size at 29.40'),'extra',[-350,0,850],s.extra,v=>fmt(450+v)):''}</div>
  <div class="bidlist">${bids().map(([p,q])=>`<div class="${p>=s.floor?'meets':''}" style="--w:${q/13}%"><b>${price(p)}</b><span>${fmt(q)} ${t('股','sh')}</span>${p>=s.floor?t('達標','Eligible'):t('低於底價','Too low')}</div>`).join('')}</div>
  <div class="bar"><span>${t('已賣出','Sold')} ${fmt(s.sold)} / 1,000</span><b>${s.stage===4?t('已結束','Finished'):t(open?'本批已送':'可試送',open?'Sent':'Eligible')+' '+fmt(open?s.sent:size())}</b></div>`;
}
function follow(){
  return `<h3>${t('還差一股，會送下一筆嗎？','One share short. Send the next order?')}</h3>
    <p>${t('先指定下一筆的價格和數量。原單整組成交才送一次，價格固定。改動或撤銷原單就停止接續。','Set the next order in advance. It is sent once at a fixed price after the group fills. Amending or cancelling the original stops it.')}</p>
    <button class="ghost" data-act="side" ${s.stage!==0?'disabled':''}>${icon('rotate')} ${s.buy?t('接著買','Follow-up buy'):t('接著賣','Follow-up sell')}</button>
    <div class="meter"><div class="bar">${t('原單成交','Original filled')}<b>${s.sold} / 500</b></div>
    <progress max="500" value="${s.sold}"></progress></div>
    <div class="bar">${t('已預設','Preset')}<b>${s.buy?t('買進','Buy'):t('賣出','Sell')} 700 × 29.55</b></div>`;
}
function queue(){
  const a=s.better,b=s.ahead;
  return `<h3>${t('我前面還有多少股？','How much volume is ahead?')}</h3>
    <p>${t('我掛賣 500 股。價格更好的賣單，以及同價較早掛出的量，都會影響等候時間。','My offer is 500 shares. Better-priced offers and earlier orders at my price both affect the wait.')}</p>
    <div class="meter"><span>${t('前方估量','Estimated ahead')}</span>
    <strong>${s.stale?t('暫停估算','Unavailable'):`≈ ${fmt(a+b)} ${t('股','shares')}`}</strong>
    ${s.stale?'':`<div class="queue"><i style="width:${a/12.25}%"></i><i style="width:${b/12.25}%"></i><i></i></div>
    <div class="bar"><span>${t('更優價','Better')} ${a}</span><span>${t('同價','Same')} ${b}</span><span>${t('我的','Mine')} 500</span></div>`}</div>`;
}
function controls(){
  if(s.offline)return action('reconnect',t('重新連線並查原單','Reconnect & reconcile'),true);
  if(mode===2)return (s.stale?'':!s.better&&!s.ahead?action('reset',t('再試一次','Try again'),true):action('advance',t('模擬前方成交','Fill orders ahead'),true))+
      action('stale',s.stale?t('恢復行情','Restore feed'):t('模擬行情失準','Misalign feed'),s.stale);
  if(s.stage===4)return action('reset',t('再試一次','Try again'),true);
  if(mode===1){
    if(s.stage===2)return action('confirm',t('收到成交回報','Receive fill'),true)+action('offline',t('模擬斷線','Disconnect'));
    return action('full',t('全部成交','Fill all'),true)+(s.stage===0?action('partial',t('只成交 499 股','Fill 499')):'')+action('cancel',t('撤原單','Cancel original'));
  }
  if(s.stage===1||s.stage===3)return (s.stage===1?action('ten',t('僅成交 10 股，撤餘','Fill 10 & cancel rest'),true):'')+
      action('filled',t('本批全成','Fill batch'),s.stage===3)+action('offline',t('模擬斷線','Disconnect'));
  return (s.stage===0?action('trigger',t('整股全部成交','Fill board lot'),true):action('refresh',t('收到新買盤','Refresh bids'),true))+
      action('cancel',t('停止掃賣','Stop'));
}
function step(key){
  let msg='';
  if(key==='reset'){reset();return;}
  if(key==='side'){s.buy=!s.buy;return;}
  if(key==='stale'){
    s.stale=!s.stale;
    msg=s.stale?t('行情與委託對不上，停止推估順位。','Feed mismatch. The estimate is suspended.'):t('已重新對齊，恢復估算。','Feed aligned. Estimates restored.');
  }
  if(key==='advance'){
    if(s.better)s.better=0;else s.ahead=0;
    msg=s.ahead?t('更優價賣單已成交，剩下同價前量。','Better offers filled. Earlier same-price orders remain.'):t('估計前量為零，仍需等成交回報。','Estimated zero ahead. A fill is still unconfirmed.');
  }
  if(key==='offline'||key==='reconnect'){
    s.offline=key==='offline';
    msg=s.offline?t('回報中斷。保留原單，停止重送，等待核對。','Connection lost. Keep the original order. No duplicate order will be sent.'):t('查回原單仍在掛單，未重複送出。','Original order confirmed open. No duplicate sent.');
  }
  if(key==='cancel'){
    s.stage=4;
    msg=mode?t('已撤原單，接續取消。','Original cancelled. Follow-up stopped.'):t('已停止掃賣，保留已成交紀錄。','Sweep stopped. Existing fills retained.');
  }
  if(key==='partial'){
    s.stage=1;s.sold=499;
    msg=t('尚差 1 股。接續單仍在等待。','One share left. Follow-up on hold.');
  }
  if(key==='full'){
    s.stage=2;s.sold=500;
    msg=t('原單全成。接續單已送出 700 股，尚待回報。','Original filled. Follow-up sent for 700 shares. Awaiting confirmation.');
  }
  if(key==='confirm'){
    s.stage=4;
    msg=t('接續單成交 700 股，任務結束。','Follow-up filled for 700 shares. Finished.');
  }
  if(key==='trigger'||key==='refresh'){
    s.sent=size();
    s.stage=s.sent?(s.sold?3:1):2;
    msg=s.sent?t(`整股已買完。以 ${price(s.floor)} 限價送出 ${fmt(s.sent)} 股，等待成交。`,`Board lot filled. Sent ${fmt(s.sent)} at limit ${price(s.floor)}. Awaiting fills.`):
      t('整股已買完，買盤未達底價。等待新行情。','Board lot filled. No eligible bids. Waiting for new quotes.');
  }
  if(key==='ten'||key==='filled'){
    const q=key==='ten'?10:s.sent;
    s.sold+=q;
    s.stage=s.sold===1000?4:2;
    msg=t(`本批成交 ${fmt(q)} 股。`,`Filled ${fmt(q)}. `)+(key==='ten'?t(`已確認撤回 ${fmt(s.sent-q)} 股。`,`Confirmed ${fmt(s.sent-q)} cancelled. `):'')+
      (s.stage===4?t('已達上限，停止。','Cap reached.'):t(`等待新買盤，最多再賣 ${fmt(1000-s.sold)} 股。`,`Awaiting new bids for up to ${fmt(1000-s.sold)} more.`));
  }
  if(msg){s.events.unshift(msg);s.events.length=Math.min(3,s.events.length);}
}
function renderLab(){
  const initial=[t('等待整股買單全部成交。','Waiting for the board lot to fill.'),t('等待前一組 500 股全部成交。','Waiting for all 500 shares to fill.'),t('順位是估算，實際結果以成交回報為準。','Queue position is an estimate. Only fills confirm execution.')][mode];
  $('#lab').innerHTML=`<div class="tabs">${tabs().map((v,i)=>`<button data-mode="${i}" aria-pressed="${i===mode}">${v}</button>`).join('')}</div>
  <div class="work"><div>${[sweep,follow,queue][mode]()}</div><div class="events">
    <div class="bar"><b>${icon('pulse')}${t('系統回應','Event log')}</b>${s.stage===4||(mode===2&&!s.better&&!s.ahead)?'':`<button class="reset" data-act="reset">${icon('reset')}${t('重設','Reset')}</button>`}</div>
    <ol>${[...s.events,initial].slice(0,3).map(m=>`<li>${m}</li>`).join('')}</ol>
    <div class="controls">${controls()}</div>
  </div></div>`;
  $('#announce').textContent=s.events[0]||initial;
}

const samples=[[1000,500,5000,2180],[1500,700,7100,3000],[1200,600,600,2330],[2200,1000,9500,4200],[1800,900,7800,3800],[800,400,-200,1710],[1400,700,7000,2900],[2000,1000,9800,3950]];
let day=0, split=false;
function chart(keepSlider=false){
  let total=0;
  const curve=samples.map(([,qty,g,c])=>total+=g-c+(split?qty:0));
  const [vol,pairs,gross,cost]=samples[day];
  const fees=cost-(split?pairs:0);
  const points=curve.map((v,i)=>[25+i*70,201-v/150]);
  const line=points.map(p=>p.join(',')).join(' ');
  const content=`<div>
    <div class="bar"><b>${t('模擬累計損益','Simulated cumulative P&L')}</b><strong>NT$ ${price(curve[day])}</strong></div>
    <svg class="plot" viewBox="0 0 540 240" role="img" aria-label="${t('八日合成損益曲線','Eight illustrative sessions')}">
    <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#55e6ce" stop-opacity=".37"/><stop offset="1" stop-color="#55e6ce" stop-opacity="0"/></linearGradient></defs>
    ${[41,81,121,161,201].map(y=>`<path stroke="#28405c" d="M0 ${y}h540"/>`).join('')}
    <polygon points="25,201 ${line} 515,201" fill="url(#shade)"/>
    <polyline points="${line}" fill="none" stroke="#65f5d6" stroke-width="3"/>
    ${points.map(([x,y],i)=>`<g data-day="${i}"><rect x="${x-33}" y="0" width="66" height="240" fill="transparent"/>
      <circle cx="${x}" cy="${y}" r="${day===i?8:4}" fill="${day===i?'#fff':'#65f5d6'}"/>
      <text x="${x}" y="230" fill="${day===i?'#fff':'#a6b8d1'}" font-size="19" text-anchor="middle">D${i+1}</text></g>`).join('')}</svg>
    <label class="range">${t('選擇模擬日','Select day')}<input type="range" id="day" min="1" max="8" value="${day+1}">D${day+1}</label></div>
    <div class="ledger"><div class="bar"><h3>${t('第 ','Day ')}${day+1}${t(' 日','')}</h3><button class="ghost" aria-pressed="${split}" id="fee">${split?'✓ ':''}${t('模擬省費拆單','Model lower fees')}</button></div>
    ${[[t('雙向成交股數','Total volume'),fmt(vol)],[t('單邊配對股數','Matched shares'),fmt(pairs)],[t('當日毛利','Gross'),price(gross)],[t('估計手續費及稅','Fees and tax'),'−'+price(fees)],[t('當日淨損益','Net for day'),'NT$ '+price(gross-fees)]].map(([a,b])=>`<div class="bar"><span>${a}</span><b>${b}</b></div>`).join('')}
    <small>${t('示意假設拆單後每配對股省 0.01 元，非實際費率。','Illustration assumes savings of NT$0.01 per matched share. Not an actual fee schedule.')}</small></div>`;
  const root=$('#chart');
  if(!keepSlider){root.innerHTML=content;return;}
  const next=document.createElement('template');
  next.innerHTML=content;
  for(const selector of ['.bar strong','.plot','.ledger']){
    root.querySelector(selector).replaceWith(next.content.querySelector(selector));
  }
  root.querySelector('.range').lastChild.textContent='D'+(day+1);
}
function milestones(){
  const decisions=[
    ['12.18',t('把兩個市場排在一起','Bringing two books together'),t('切換畫面時，上一個價格可能已經改變。我把整股五檔反向排列，讓兩盤最佳報價在中間相遇。','Quotes can change while switching screens. Reversing the board-lot rows puts both markets’ best prices together.'),t('在窄螢幕上檢查兩盤和下單區能否同時閱讀。','Check that both books and the ticket stay readable on narrow screens.')],
    ['12.24',t('讓接續單只送一次','Sending the next order once'),t('提早加掛可能改變排隊結果。我選擇讓使用者先決定下一筆，再等前一組全部成交。','Adding an order early can change queue priority. The trader presets a follow-up, which waits until the whole group fills.'),t('讓原單只剩一股，確認系統仍等待。全成後重播回報，確認沒有第二筆。','Leave one share open, verify the wait, then replay a full fill and check for duplicates.')],
    ['12.28',t('分清楚「未知」和「排第一」','Distinguishing unknown from first'),t('盤中重啟後，有些新單一直顯示順位不明。我把行情能否對齊委託，納入判斷。','Some new orders stayed unranked after a restart. The estimate depends on matching orders with market snapshots.'),t('重新啟動後分別檢查可對齊與資料不足的情境。','Check aligned and incomplete snapshots separately after restart.')],
    ['12.29',t('用成交回報決定剩餘量','Reconciling the remaining size'),t('買盤顯示的需求可能在撮合前改變。掃賣時，我讓系統先核對已成交和已撤回的量，再決定下一批。','Visible demand can change before matching. Reconcile fills and cancellations before sizing another batch.'),t('模擬送出 650 股、成交 10 股、撤回 640 股。下一輪最多只能再賣 990 股。','Send 650, fill 10, cancel 640. The next batch must stay within 990 shares.')]
  ];
  return decisions.map(([date,title,desc,test],i)=>`<details ${i===0?'open':''}><summary><time>2026.${date}</time>${title}</summary><div><p>${desc}</p><p>${icon('check')} ${test}</p></div></details>`).join('');
}
function render(){
  document.documentElement.lang=en?'en':'zh-Hant';
  document.title='DualBook · '+t('雙盤整零股交易系統','Board & odd-lot trading');
  $('#app').innerHTML=`<header id="top"><div class="wrap bar">${brand}
  <nav><a href="#results">${t('交易實績','Results')}</a><a href="#sim">${t('互動模擬','Simulator')}</a><a href="#story">${t('開發歷程','Process')}</a></nav>
  <div class="tools"><button id="lang">${icon('globe')}${en?'中文':'EN'}</button><a href="${repo}">GitHub ${icon('external')}</a></div></div></header>
  <main><div class="hero">${waves()}<div class="wrap intro">
    <div class="copy"><div class="eyebrow"><i></i>${t('雙盤　/　台股交易系統','DualBook　/　Taiwan equities')}</div>
    <h1>${t('兩個市場，<br><em>一眼看清價差。</em>','Two markets.<br><em>One clear view.</em>')}</h1>
    <p>${t('我把整股與零股的五檔放在同一個畫面。從比較報價、等待成交，到核對每一筆收益，雙盤是我為自己設計的手機交易台。','I built DualBook to trade board lots and odd lots side by side, from comparing prices to tracking fills and reconciling net results.')}</p>
    <a class="preview" href="#results"><span>${t('配對淨收益估計','Est. matched net')} <strong>NT$ +69,259.39</strong></span><small>2026.10.12 – 12.29 · ${t('已扣估計費稅','After est. costs')}</small></a>
    <div class="actions"><a href="#sim" class="primary">${icon('play')}${t('體驗交易模擬','Try simulator')}</a>
    <a href="#results">${t('查看實績','Results')} ${icon('down')}</a></div></div>
    <div id="board">${board()}</div></div></div>
    <div class="wrap">${results()}
    <section id="sim"><div class="eyebrow"><i></i>${t('合成情境 · 不連接券商','Simulation · Offline')}</div>
    <h2>${t('下一筆，什麼時候送？','When does the next order go out?')}</h2>
    <div class="glass" id="lab"></div><div id="announce" role="status" class="sr"></div>
    <div class="flow">${[t('設定條件','Set rules'),t('接收回報','Read reports'),t('判斷是否送單','Check eligibility'),t('核對成交與撤回','Reconcile')].join(icon('arrow'))}</div></section>
    <section id="cost"><h2>${t('扣完費用，還剩多少？','What remains after costs?')}</h2>
    <p>${t('以下八天全部為模擬資料，與上方實績無關。點選日期查看明細，切換拆單比較成本。','These eight days are fictional and separate from actual results. Pick a day and toggle modeled savings to compare.')}</p>
    <div id="chart" class="glass work"></div></section>
    <section id="story"><div><h2>${t('從交易問題到產品決策','From trade to design')}</h2>
    <p>${t('我負責需求、介面設計、開發與驗收，並使用 AI 工具協助實作與測試。以下是四次設計取捨與驗收案例。','I led requirements, interface design, development and validation, using AI tools to assist implementation and testing. Four decisions and their checks follow.')}</p></div>
    <div class="timeline">${milestones()}</div></section>
    </div></main>
    <footer class="wrap bar">${brand}<small>${t('個人作品集 · 僅供展示，無法下單','Personal portfolio · Demo only. No order routing.')}</small><a href="#top">${t('回到頂端','Back to top')} ↑</a></footer>`;
  renderLab();chart();
}
function focusOn(sel){$(sel)?.focus({preventScroll:true});}
document.addEventListener('click',event=>{
  const node=event.target.closest('button,[data-day]');
  if(!node)return;
  const {mode:tab,act,level,day:index}=node.dataset;
  if(node.id==='lang'){
    en=!en;
    const url=new URL(location.href);
    if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
    window.history.replaceState(null,'',url);render();focusOn('#lang');
  }else if(level||node.id==='reverse'){
    if(level){const [k,i]=level.split(',').map(Number); levels[k]=i;}
    else reverse=!reverse;
    $('#board').innerHTML=board();
    focusOn(level?`[data-level="${level}"]`:'#reverse');
  }else if(tab!==undefined){
    if(mode!==Number(tab)){mode=Number(tab);reset();renderLab();focusOn(`[data-mode="${mode}"]`);}
  }else if(act){
    step(act);renderLab();focusOn(act==='reset'?'.reset':$('#lab [data-act="'+act+'"]')?'[data-act="'+act+'"]':'.controls button');
  }else if(index!==undefined){day=Number(index);chart();}
  else if(node.id==='fee'){split=!split;chart();focusOn('#fee');}
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.field){
    s[el.dataset.field]=Number(el.value);renderLab();focusOn(`[data-field="${el.dataset.field}"]`);
  }
});
document.addEventListener('input',e=>{
  if(e.target.id!=='day')return;
  const slider=e.target;
  day=Number(slider.value)-1;
  chart(true);
});
render();
