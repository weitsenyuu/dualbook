'use strict';
const $ = s => document.querySelector(s);
const fmt = n => n.toLocaleString('en-US');
const price = cents => (cents/100).toFixed(2);
const repo = 'https://github.com/weitsenyuu/dualbook';
let en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh,english) => en ? english : zh;
const paths = {
  arrow:'M4 12h16m-6-6 6 6-6 6', down:'M12 4v16m-6-6 6 6 6-6',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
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
function market(k){
  const lot = k===0;
  return `<div class="market">
    <div class="market-head"><b>${lot?t('整股','Board lot'):t('零股','Odd lot')}</b><small>${lot?t('張','lots'):t('股','shares')}</small>
    <span>${t('買價','Bid')}</span><span>${t('賣價','Ask')}</span></div>
    ${[0,1,2,3,4].map(j=>{
      const i=lot?4-j:j;
      const bid=[ [28,13,19,7,11],[200,450,500,260,630] ][k][i];
      const ask=[ [4,17,11,23,9],[610,900,400,720,180] ][k][i];
      const side=lot?'ask':'bid';
      return `<div class="depth ${side} ${i===0?'best':''}" style="--bid:${bid/(lot?0.31:10)}%;--ask:${ask/(lot?0.31:10)}%">
        <small>${bid}</small><strong>${price(6795+k*25-i*5)}</strong><strong>${price(6800+k*25+i*5)}</strong><small>${ask}</small></div>`;
    }).join('')}
  </div>`;
}
function board(){
  return `<div class="glass quote">
    <div class="bar"><b>${icon('pulse')}${t('雙盤五檔','Market depth')}</b><small class="demo">${t('模擬行情','Simulated')}</small></div>
    ${market(0)}
    <div class="bridge">${t('買整賣零','Board → odd')}
    <span>${t('每股價差','Spread')} <b>+0.20</b></span></div>
    ${market(1)}
    <small class="hint">${t('框線標出整股賣價與零股買價，價差未扣費稅。','Outlined prices show the board ask and odd-lot bid, before costs.')}</small>
  </div>`;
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

document.addEventListener('click',event=>{
  if(!event.target.closest('#lang'))return;
  en=!en;
  const url=new URL(location.href);
  if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
  window.history.replaceState(null,'',url);
  render();
  $('#lang').focus({preventScroll:true});
});
render();
