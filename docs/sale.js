// One question per frame. Quantities are fictional and never sent anywhere.
function explainSale(){
  const floor=price(s.floor), left=1000-s.sold, offer=size();
  const eligible=bids().filter(([p])=>p>=s.floor).map(([,q])=>q);
  const demand=eligible.reduce((a,b)=>a+b,0);
  const parts=eligible.map(fmt).join(' + ') || '0';
  const waiting=s.stage===1||s.stage===3;
  const receipt=s.events[0]||'';
  const choices=`<details class="options" ${s.adjust?'open':''}><summary>${t('自己改價格或買量','Change example')}</summary>
    <div class="fields">${s.stage===0?field(t('最低賣價','Minimum price'),'floor',[6810,6815,6820,6825],s.floor,price):''}
    ${field(t('68.15 的買量','Shares at 68.15'),'extra',[-350,0,850],s.extra,v=>fmt(450+v))}</div></details>`;
  const book=`<div class="offers">${bids().map(([p,q])=>`<div class="${p>=s.floor?'yes':'no'}">
    <span>${t('出','Bid ')} ${price(p)}${t(' 元','')}</span><b>${fmt(q)} ${t('股','sh')}</b><span>${p>=s.floor?t('可賣','Meets'):t('太低','Too low')}</span></div>`).join('')}</div>`;
  let title,body,figure,button,more='',note='';
  const formula=(txt,label)=>`<div class="equation"><span>${label}</span><strong>${txt}</strong></div>`;
  const stack=(a,b,c)=>`<div class="lots"><div class="segments">${[a,b,c].map(n=>`<i style="width:${n/10}%"></i>`).join('')}</div>
    ${[t('已賣掉','Sold'),t('掛賣中','On offer'),t('還沒掛賣','Not offered')].map((label,i)=>`<div><span>${label}</span><b>${fmt([a,b,c][i])} ${t('股','sh')}</b></div>`).join('')}</div>`;
  if(s.stage===0){
    title=t('零股市場，誰願意買？','Who will buy my shares?');
    body=t(`我先設定每股至少賣 ${floor} 元。買進一整張（1,000 股）後，雙盤才看哪些人出得夠高。`,`I set a minimum of NT$${floor}. Only after I buy a full 1,000-share lot does DualBook check the bids.`);
    figure=book+formula((eligible.length>1?parts+' = ':'')+fmt(demand),t('願意出到底價的股數','Shares at or above my minimum'));
    button=action('trigger',t('模擬買進一張','Simulate buying one lot'),true);
    more=choices;
  }else if(waiting){
    title=s.stage===1?t(`掛賣 ${fmt(s.sent)} 股，就賣掉了嗎？`,`Offered ${fmt(s.sent)}. Sold yet?`):t('買的人變多，能賣多少？','More bids. How much can I sell?');
    body=s.stage===1?t(`買進 1,000 股後，雙盤依當時的買量掛賣 ${fmt(s.sent)} 股。送出委託到成交之間，買方可能改變心意。`,`After the purchase, DualBook offered ${fmt(s.sent)} shares. Buyers can still change their bids before matching.`):
      t(`新買盤願意買 ${fmt(demand)} 股。我只剩 ${fmt(left)} 股，所以這次只掛賣 ${fmt(s.sent)} 股。`,`Bids cover ${fmt(demand)}. I have ${fmt(left)} left, so the system offers ${fmt(s.sent)}.`);
    figure=stack(s.sold,s.sent,left-s.sent);
    button=s.stage===1?action('ten',t('看實際賣掉幾股','See what filled'),true):action('filled',t('看這次的成交結果','See the result'),true);
    more=`<details class="options"><summary>${t('試試其他結果','Other outcomes')}</summary><div class="controls">${s.stage===1?action('filled',t('這批全賣掉','Fill entire batch')):''}${action('offline',t('模擬斷線','Disconnect'))}</div></details>`;
  }else if(s.stage===2&&!offer){
    title=t('沒人願意出到底價。','No bids meet the minimum.');
    body=t(`最高只有 ${price(bids()[0][0])} 元，低於你設定的 ${floor} 元。雙盤會等，不會自己降價。`,`The best bid is ${price(bids()[0][0])}, below ${floor}. DualBook waits without lowering the price.`);
    figure=book;
    button=action('reset',t('重新設定底價','Change my minimum'),true)+action('cancel',t('停止','Stop'));
  }else if(s.stage===2){
    title=t(`賣掉 ${fmt(s.sold)} 股，還剩多少？`,`Sold ${fmt(s.sold)}. What remains?`);
    body=s.sold===10?t(`剛才掛賣 ${fmt(s.sent)} 股，只有 10 股成交。剩下 ${fmt(s.sent-10)} 股已確認撤回，仍然是我的股票。`,`Only 10 of ${fmt(s.sent)} shares sold. The other ${fmt(s.sent-10)} were cancelled and are still mine.`):
      t('雙盤核對完這批成交，下一次只會賣剩餘的股票。','The batch was reconciled. Only the remaining shares can be offered again.');
    figure=formula(`1,000 − ${fmt(s.sold)} = ${fmt(left)}`,t('手上還有（股）','Shares I still own'))+stack(s.sold,0,left);
    button=action('refresh',t('看看下一批買家','Meet the next buyers'),true);
    more=choices+action('cancel',t('先停在這裡','Stop here'));
  }else{
    title=left?t('已停止，保留剩下的股票。','Stopped with shares remaining.'):t('一張賣完，系統就停了。','All 1,000 sold. The system stops.');
    figure=stack(s.sold,0,left);
    body=left?t(`還有 ${fmt(left)} 股沒有賣掉，雙盤不再接著送單。`,`${fmt(left)} shares remain. No further orders will be sent.`):
      t(`這就是「成交掃賣」。我先決定最低賣價，雙盤等整張買完，再照買家願意接的量分批賣。每次都核對實際成交，才知道下一次還能賣多少。`,'That’s a sweep. I set a minimum price. After the board lot fills, DualBook sells in batches based on demand and checks actual fills before continuing.');
    button=action('reset',t('再試一次','Try again'),true)+action('next',t('體驗接著賣','Try follow-up'));
  }
  if(s.offline){
    title=t('斷線了，剛才有賣掉嗎？','Disconnected. Did it sell?');
    body=t('現在還不知道。先查原本那筆賣單，才不會把同一批股票賣兩次。','I don’t know yet. Check the original offer first to avoid a duplicate.');
    figure=formula('?',t('等待成交回報','Awaiting a report'));
    button=action('reconnect',t('重新連線並查原單','Reconnect and check'),true);
    more='';
  }
  if(receipt&&s.stage!==2&&s.stage!==4&&!s.offline&&s.justChecked)note=receipt;
  return `<div class="lesson work"><div>${figure}</div>
    <div class="events"><h3>${title}</h3><p>${body}</p>${note?`<p>${note}</p>`:''}
    <div class="controls">${button}</div>
    </div></div>
    <div class="variants">${more}${s.stage!==4&&!(s.stage===2&&!offer)?`<button class="reset" data-act="reset">${icon('reset')}${t('重設','Reset')}</button>`:''}</div>
    ${receipt?`<details class="pastLog"><summary>${t('查看系統紀錄','Order history')}</summary><ol>${s.events.map(r=>`<li>${r}</li>`).join('')}</ol></details>`:''}`;
}
