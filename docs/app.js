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
let reverse = false, levels = [0,0];
function market(k){
  const lot = k===0;
  return `<div class="market">
    <div class="market-head"><b>${lot?t('整股','Board lot'):t('零股','Odd lot')}</b><small>${lot?t('張','lots'):t('股','shares')}</small>
    <span>${t('買價','Bid')}</span><span>${t('賣價','Ask')}</span></div>
    ${[0,1,2,3,4].map(j=>{
      const i=lot?4-j:j;
      const bid=[ [28,13,19,7,11],[200,450,500,260,630] ][k][i];
      const ask=[ [4,17,11,23,9],[610,900,400,720,180] ][k][i];
      const side=(lot!==reverse)?'ask':'bid';
      return `<button data-level="${k},${i}" aria-pressed="${levels[k]===i}" class="depth ${side}" aria-label="${lot?t('整股','Board'):t('零股','Odd')} ${side==='ask'?t('賣價','Ask'):t('買價','Bid')} ${price((side==='ask'?6800+i*5:6795-i*5)+k*25)}" style="--bid:${bid/(lot?0.31:10)}%;--ask:${ask/(lot?0.31:10)}%">
        <small>${bid}</small><strong>${price(6795+k*25-i*5)}</strong><strong>${price(6800+k*25+i*5)}</strong><small>${ask}</small></button>`;
    }).join('')}
  </div>`;
}
function board(){
  const spread=(reverse?-30:20)-5*(levels[0]+levels[1]);
  return `<div class="glass quote">
    <div class="bar"><b>${icon('pulse')}${t('雙盤五檔','Market depth')}</b><small class="demo">${t('模擬行情','Simulated')}</small></div>
    ${market(0)}
    <button id="reverse" class="bridge">${icon('rotate')} ${reverse?t('買零賣整','Odd → board'):t('買整賣零','Board → odd')}
    <span aria-live="polite">${t('每股價差','Spread')} <b>${spread>0?'+':''}${price(spread)}</b></span></button>
    ${market(1)}
    <small class="hint">${t('點選兩盤價位試算，點中間切換方向。價差未扣費稅。','Tap rows to compare. Tap the spread to reverse. Before costs.')}</small>
  </div>`;
}
let mode=0, s;
function reset(){
  s={floor:6815, extra:0, stage:0, sold:0, sent:0, offline:false, ahead:115, better:610, stale:false, buy:false, events:[]};
}
reset();
const tabs=()=>[t('買完分批賣','Sell in batches'),t('接著賣／買','Follow-up'),t('排隊估算','Queue')];
function field(label,key,values,current,format=fmt){
  return `<label>${label}<select data-field="${key}">${values.map(v=>`<option value="${v}" ${v===current?'selected':''}>${format(v)}</option>`).join('')}</select></label>`;
}
const action=(key,label,primary=false)=>`<button class="${primary?'primary':'ghost'}" data-act="${key}">${label}${primary?icon('arrow'):''}</button>`;
const bids=()=>[[6820,200],[6815,450+s.extra],[6810,500]];
const size=()=>Math.min(1000-s.sold,bids().reduce((sum,[p,q])=>sum+(p>=s.floor?q:0),0));
function follow(){
  return `<h3>${t('還差一股，會送下一筆嗎？','One share short. Send the next order?')}</h3>
    <p>${t('先指定下一筆的價格和數量。原單整組成交才送一次，價格固定。改動或撤銷原單就停止接續。','Set the next order in advance. It is sent once at a fixed price after the group fills. Amending or cancelling the original stops it.')}</p>
    <button class="ghost" data-act="side" ${s.stage!==0?'disabled':''}>${icon('rotate')} ${s.buy?t('接著買','Follow-up buy'):t('接著賣','Follow-up sell')}</button>
    <div class="meter"><div class="bar">${t('原單成交','Original filled')}<b>${s.sold} / 500</b></div>
    <progress max="500" value="${s.sold}"></progress></div>
    <div class="bar">${t('已預設','Preset')}<b>${s.buy?t('買進','Buy'):t('賣出','Sell')} 700 × 68.25</b></div>`;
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
  if(s.stage===4)return action('reset',t('再試一次','Try again'),true)+action('next',tabs()[(mode+1)%3]+' →');
  if(mode===1){
    if(s.stage===2)return action('confirm',t('收到成交回報','Receive fill'),true)+action('offline',t('模擬斷線','Disconnect'));
    return action('full',t('全部成交','Fill all'),s.stage!==0)+(s.stage===0?action('partial',t('只成交 499 股','Fill 499'),true):'')+action('cancel',t('撤原單','Cancel original'));
  }
}
function step(key){
  let msg='';s.adjust=false;s.justChecked=key==='reconnect';
  if(key==='next'){mode=(mode+1)%3;reset();return;}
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
      t('整股已買完，買盤未達底價。等候中，可重設調低底價。','Board lot filled. No eligible bids. Waiting for new quotes.');
  }
  if(key==='ten'||key==='filled'){
    const q=key==='ten'?10:s.sent;
    s.sold+=q;
    s.stage=s.sold===1000?4:2;
    if(s.stage===2)s.extra=850;
    msg=t(`本批成交 ${fmt(q)} 股。`,`Filled ${fmt(q)}. `)+(key==='ten'?t(`已確認撤回 ${fmt(s.sent-q)} 股。`,`Confirmed ${fmt(s.sent-q)} cancelled. `):'')+
      (s.stage===4?t('已達上限，停止。','Cap reached.'):t(`新買盤已出現。最多再賣 ${fmt(1000-s.sold)} 股。`,`New bids. Limit: ${fmt(1000-s.sold)} more.`));
  }
  if(msg){s.events.unshift(msg);s.events.length=Math.min(8,s.events.length);}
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
    <defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#9970ee" stop-opacity=".37"/><stop offset="1" stop-color="#9970ee" stop-opacity="0"/></linearGradient></defs>
    ${[41,81,121,161,201].map(y=>`<path stroke="#d5cae7" d="M0 ${y}h540"/>`).join('')}
    <polygon points="25,201 ${line} 515,201" fill="url(#shade)"/>
    <polyline points="${line}" fill="none" stroke="#7742c7" stroke-width="3"/>
    ${points.map(([x,y],i)=>`<g data-day="${i}"><rect x="${x-33}" y="0" width="66" height="240" fill="transparent"/>
      <circle cx="${x}" cy="${y}" r="${day===i?8:4}" fill="${day===i?'#16141c':'#7742c7'}"/>
      <text x="${x}" y="230" fill="${day===i?'#16141c':'#544465'}" font-size="19" text-anchor="middle">D${i+1}</text></g>`).join('')}</svg>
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
function focusOn(sel){$(sel)?.focus({preventScroll:true});}
document.addEventListener('click',event=>{
  const node=event.target.closest('button,[data-day]');
  if(!node)return;
  const {mode:tab,act,level,day:index}=node.dataset;
  if(node.id==='lang'){
    stopMovie();en=!en;reset();
    const url=new URL(location.href);
    if(en)url.searchParams.set('lang','en');else url.searchParams.delete('lang');
    window.history.replaceState(null,'',url);render();focusOn('#lang');
  }else if(level||node.id==='reverse'){
    if(level){const [k,i]=level.split(',').map(Number); levels[k]=i;}
    else reverse=!reverse;
    $('#board').innerHTML=board();
    focusOn(level?`[data-level="${level}"]`:'#reverse');
  }else if(tab!==undefined){
    if(mode!==Number(tab)){stopMovie();mode=Number(tab);reset();renderLab();showResponse();focusOn(`[data-mode="${mode}"]`);}
  }else if(act){
    stopMovie();step(act);renderLab();showResponse();focusOn(act==='reset'?'.reset':$('#lab [data-act="'+act+'"]')?'[data-act="'+act+'"]':'.controls button');
  }else if(index!==undefined){day=Number(index);chart();}
  else if(node.id==='fee'){split=!split;chart();focusOn('#fee');}
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.field){
    stopMovie();s.adjust=true;s[el.dataset.field]=Number(el.value);renderLab();focusOn(`[data-field="${el.dataset.field}"]`);
  }
});
document.addEventListener('input',e=>{
  if(e.target.id!=='day')return;
  const slider=e.target;
  day=Number(slider.value)-1;
  chart(true);
});
render();
