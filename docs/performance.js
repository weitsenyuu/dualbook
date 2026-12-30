// [date, two-way turnover in NT$10,000, matched net in cents].
const rows = daily.days;
const money = v => (v>0?'+':v<0?'−':'')+fmt(Math.abs(v)/100);
const niceDate = d => d.replaceAll('-','.');
const short = d => d.slice(5).replace('-','/');
const turnover = wan => {
  if (!wan) return t('&lt;1 萬','&lt;10K');
  return t(fmt(wan)+' 萬',wan>=100 ? fmt(wan/100)+'M' : fmt(wan*10)+'K');
};
const series = [];
for(const r of rows) series.push((series.at(-1)||0)+r[2]);
const delta = daily.total-series.at(-1);
let pointer=rows.length-1, mode=1, period=0;
const signClass=v=>v>0?'gain':v<0?'loss':'flat';
const months=[...new Set(rows.map(([d])=>d.slice(0,7)))];
const byDate=new Map(rows.map(([d],i)=>[d,i]));
const extremes=[1,-1].map(direction=>rows.reduce((best,r,i)=>
  direction*r[2] > (best<0?0:direction*rows[best][2]) ? i : best,-1));

function highlights(){
  return extremes.map((i,k)=>{
    const title=k?t('最大單日虧損','Largest loss'):t('最大單日獲利','Largest gain');
    if(i<0)return `<div>${title}<b>—</b></div>`;
    const [d,,v]=rows[i];
    return `<button class="${signClass(v)}" data-peak="${i}">
      <span>${title} ${icon('arrow')}</span><b>${money(v)}</b><time datetime="${d}">${short(d)}</time>
    </button>`;
  }).join('');
}
function calendarGrid(month,net){
  const [year,m]=month.split('-').map(Number);
  const last=new Date(Date.UTC(year,m,0)).getUTCDate();
  const dayKey=d=>month+'-'+String(d).padStart(2,'0');
  const weekday=d=>(new Date(Date.UTC(year,m-1,d)).getUTCDay()+6)%7;
  const weekends=rows.some(([date])=>date.startsWith(month)&&weekday(+date.slice(-2))>=5);
  const cols=weekends?7:5;
  const labels=t(['一','二','三','四','五','六','日'],['Mon','Tue','Wed','Thu','Fri','Sat','Sun']);
  const cells=Array(cols*(weekends?6:5)).fill('<span></span>');
  const offset=weekday(1),skip=offset>=cols?1:0;
  for(let d=1;d<=last;d++){
    const col=weekday(d);
    if(col>=cols)continue;
    const pos=(Math.floor((offset+d-1)/7)-skip)*cols+col;
    const date=dayKey(d),i=byDate.get(date);
    if(i===undefined){
      cells[pos]=`<span class="empty" aria-hidden="true">${d}</span>`;
      continue;
    }
    const [,wan,v]=rows[i],n=net?v:wan;
    const level=net?Math.abs(n)>=500000?4:Math.abs(n)>=150000?3:Math.abs(n)>=50000?2:1
                   :n>=200?4:n>=100?3:n>=50?2:1;
    const amount=net?money(v):turnover(wan);
    const value=net?money(Math.sign(v)*Math.round(Math.abs(v)/100)*100):wan||'&lt;1';
    const text=net&&Math.abs(v)<50&&v!==0?(v>0?'+':'−')+'&lt;1':value;
    cells[pos]=`<button class="day ${net?signClass(v):'amount'} level${level}" data-day="${i}"
      aria-pressed="${i===pointer}" aria-label="${date} ${net?t('淨收益','Net'):t('成交額約','Turnover ≈')} NT$ ${amount}">
      <span>${d}</span><b class="${text.length>6?'long':''}">${text}</b></button>`;
  }
  return `<div class="calendar" style="--cols:${cols}">${labels.slice(0,cols).map(d=>`<span class="weekday">${d}</span>`).join('')}${cells.join('')}</div>`;
}

function syncCalendar(){
  const month=rows[pointer][0].slice(0,7);
  const node=$('#calendars');
  if(node.dataset.month!==month){
    node.dataset.month=month;
    const idx=months.indexOf(month);
    const [y,m]=month.split('-');
    $('#monthName').textContent=t(y+' 年 '+Number(m)+' 月',new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z')));
    $('[data-month="-1"]').disabled=idx===0;
    $('[data-month="1"]').disabled=idx===months.length-1;
    $('#netMap').innerHTML=calendarGrid(month,true);
    $('#amountMap').innerHTML=calendarGrid(month,false);
  }
  node.querySelectorAll('[data-day][aria-pressed="true"]').forEach(el=>el.setAttribute('aria-pressed','false'));
  node.querySelectorAll(`[data-day="${pointer}"]`).forEach(el=>el.setAttribute('aria-pressed','true'));
  const [date,wan,v]=rows[pointer];
  $('#picked').innerHTML=`<b>${short(date)}</b><span class="${signClass(v)}">${t(v>0?'獲利':v<0?'虧損':'持平','Net')} <b>${money(v)}</b></span><span>${t('成交額','Turnover')} <b>${turnover(wan)}</b></span>`;
}
function results(){
  const wins=rows.filter(r=>r[2]>0).length, losses=rows.filter(r=>r[2]<0).length;
  return `<section id="results" class="scene"><div class="wrap">
    <div class="eyebrow">${t('真實交易紀錄','Trading record')}</div>
    <h2>${t('哪天賺，哪天賠？','Which days made money?')}</h2>
    <p>${t('把當天的買賣配對，扣掉估計手續費與證交稅，再看每天的淨收益。','I match buys and sells and deduct estimated fees and tax to see what remains of the spread.')}</p>
    <div class="paper">
      <div class="bar stamp"><span>${niceDate(rows[0][0])} — ${niceDate(rows.at(-1)[0])}</span><small>${icon('reset')} ${t('每日更新 · 核對至','Daily · Checked through')} ${niceDate(daily.checked)}</small></div>
      <div class="metrics">
        <div><span>${t('配對淨收益估計','Est. matched net')} · TWD</span><strong>${money(daily.total)}</strong></div>
        <div><span>${t('累計成交額 · TWD','Turnover ≈ NT$')}</span><strong>${t('約 ','')}${turnover(daily.turnoverWan)}</strong></div>
        <div><span>${t('配對日獲利比例','Positive days')}</span><strong>${(100*wins/rows.length).toFixed(2)}%</strong></div>
      </div>
      <div class="extremes">${highlights()}</div>
      <div class="monthNav" id="month">
        <button data-month="-1" aria-label="${t('上一個有紀錄的月份','Previous active month')}">‹</button>
        <h3 id="monthName" aria-live="polite"></h3>
        <button data-month="1" aria-label="${t('下一個有紀錄的月份','Next active month')}">›</button>
      </div>
      <div id="calendars">
        <section aria-labelledby="netTitle">
          <div class="mapTitle"><h3 id="netTitle">${t('每日淨收益','Daily net')} <small>${t('元','NT$')}</small></h3>
            <div class="scaleKey"><span class="gain">${t('獲利','Gain')}</span><span class="loss">${t('虧損','Loss')}</span></div></div>
          <div id="netMap"></div>
        </section>
        <div id="picked" aria-live="polite"></div>
        <section aria-labelledby="amountTitle">
          <div class="mapTitle"><h3 id="amountTitle">${t('每日成交額','Turnover')} <small>${t('萬元','NT$10k')}</small></h3>
            <div class="scaleKey">${t('低','Low')} <i></i> ${t('高','High')}</div></div>
          <div id="amountMap"></div>
        </section>
      </div>
      <small class="mapHint">${t('點日期對照兩張圖，色深代表金額大。灰底沒有配對資料，收益格取整至元。','Select a date to compare both maps. Deeper shades mean larger amounts. Gray dates have no matched data. Net cells round to NT$1.')}</small>
      <div class="trendHead"><h3>${t('交易走勢','Trends')}</h3>
        <label>${t('範圍','Period')} <select id="period">${[0,20,10].map(n=>`<option value="${n}" ${n===period?'selected':''}>${n?t('近 '+n+' 日','Last '+n):t('全部','All')}</option>`).join('')}</select></label>
      </div>
      <div class="chartNav"><div>${[1,0,2].map(i=>`<button data-series="${i}" aria-pressed="${mode===i}">${[t('累計淨收益','Running'),t('每日淨收益','Daily net'),t('成交額','Turnover')][i]}</button>`).join('')}</div></div>
      <div id="dailyPlot" tabindex="0" role="slider" aria-label="${t('選擇配對日','Choose session')}" aria-valuemax="${rows.length}"></div>
      <div class="selection"><button data-shift="-1" aria-label="${t('前一日','Previous day')}">‹</button>
        <div id="readout" aria-live="polite"></div><button data-shift="1" aria-label="${t('下一日','Next day')}">›</button></div>
      <small class="hint" id="trendHint"></small>
      <details class="table"><summary>${t('查看全部','View all')} ${rows.length} ${t('個配對日','matched days')}</summary>
        <table><thead><tr><th>${t('日期','Day')}</th><th>${t('成交額（約）','Turnover ≈')}</th><th>${t('淨收益','Net')} (NT$)</th></tr></thead>
        <tbody>${rows.map(([d,wan,v],i)=>`<tr><td><button data-jump="${i}">${niceDate(d)}</button></td><td>${turnover(wan)}</td><td class="${signClass(v)}">${money(v)}</td></tr>`).reverse().join('')}</tbody></table>
      </details>
      <details class="method"><summary>${t('熱力圖與收益怎麼算？','How are the maps and net calculated?')}</summary>
      <p>${t(`共 ${wins} 日獲利、${losses} 日虧損、${rows.length-wins-losses} 日持平。只列同日買賣配對且有估值的日子。成交額為當日買進與賣出金額合計，未扣費稅。每天與全期各自四捨五入到萬元，逐日相加可能與全期略有差異。`,`${wins} positive, ${losses} negative and ${rows.length-wins-losses} flat. Only valued same-day pairs are included. Turnover adds all buys and sells before costs. Each day and the full period are rounded separately to the nearest NT$10,000, so daily amounts may not add up to the total.`)}</p>
      <p>${t('淨收益以金額大小分四級，分界為 500、1,500、5,000 元。紅色加號為獲利，綠色減號為虧損，0 表示持平。成交額分界為 50、100、200 萬元。各月使用相同分級。','Net amounts change shade at NT$500, NT$1,500 and NT$5,000. Red plus signs indicate gains, green minus signs indicate losses and zero indicates a flat day. Turnover changes shade at NT$500k, NT$1M and NT$2M. The scales stay fixed across months.')}</p>
      <p>${t(`累計線加總逐日估值。部分歷史日表取整，合計與保留原表精度的全期數字相差 ${fmt(Math.abs(delta)/100)} 元。配對淨收益含手動及程式輔助操作，不含未配部位。獲利日占比並非報酬率。`,`The line sums daily estimates. Rounding in earlier records causes a NT$${fmt(Math.abs(delta)/100)} difference from the full-precision period total. Matched net includes manual and assisted trades and excludes unmatched positions. The positive-day share is not a rate of return.`)}</p>
      <p>${t('台北時間每日 16:30 更新，20:30 再核對。沒有新配對日就只更新核對日期。主機離線或核對失敗時保留上次結果。','Scheduled at 16:30 and rechecked at 20:30 Taipei time. Without a new session only the check date advances. Offline or failed checks leave the last report in place.')}</p>
      </details>
    </div></div></section>`;
}
const startIndex=()=>period?Math.max(0,rows.length-period):0;
let geometry;
function draw(){
  const plot=$('#dailyPlot');
  const w=plot.clientWidth, h=w<500?222:274, right=w<500?52:68;
  const start=startIndex(), count=rows.length-start;
  const vals=rows.slice(start).map((r,i)=>mode===0?series[start+i]/100:mode===1?r[2]/100:r[1]);
  const high=Math.max(1,...vals),low=Math.min(0,...vals);
  const top=mode===1?32:16,bottom=h-(mode===1&&low<0?50:30),step=(w-right)/count;
  const x=i=>(i+.5)*step, y=v=>top+(high-v)/(high-low)*(bottom-top);
  const points=vals.map((v,i)=>x(i)+','+y(v)).join(' ');
  const labels=Math.min(count,w<480?4:7);
  geometry={step,count,start,vals,x,y};
  plot.setAttribute('aria-valuemin',start+1);
  const line=`<polygon points="${x(0)},${y(0)} ${points} ${x(count-1)},${y(0)}" fill="url(#net)"/>
    <polyline class="trace" pathLength="1" points="${points}" stroke="#6941d5" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  const bars=()=>vals.map((v,i)=>{
    const width=Math.min(30,step*.68);
    const type=mode===2?'turnover':signClass(v);
    const height=Math.abs(y(v)-y(0));
    return `<rect class="column ${type}" x="${x(i)-width/2}" y="${Math.min(y(v),y(0))}" rx="${Math.min(width/3,4)}" width="${width}" height="${height}"/>
      ${v<=0||height<2?`<circle class="${type==='turnover'?'turnoverDot':type}" cx="${x(i)}" cy="${y(v)}" r="${v<0?4:2}"/>`:''}`;
  }).join('');
  // Keep actual bar heights proportional. Label the best day and separated losses.
  const annotations=[];
  if(mode===1){
    const marker=(i,loss)=>{
      const center=Math.max(27,Math.min(w-right-27,x(i)));
      return `<text class="annotation ${loss?'loss':'gain'}" x="${center}" y="${loss?bottom+19:top-12}" text-anchor="middle">${money(rows[start+i][2])}</text>`;
    };
    if(vals.includes(high))annotations.push(marker(vals.indexOf(high),false));
    const labeled=[];
    for(const i of vals.map((_,i)=>i).filter(i=>vals[i]<0).sort((a,b)=>vals[a]-vals[b])){
      const center=Math.max(27,Math.min(w-right-27,x(i)));
      if(labeled.every(other=>Math.abs(other-center)>=60)){
        annotations.push(marker(i,true));
        labeled.push(center);
      }
    }
  }
  const ticks=[high,0];
  if(y(0)-top>65)ticks.push(high/2);
  if(bottom-y(0)>22)ticks.push(low);
  plot.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <defs><linearGradient id="net" x2="0" y2="1"><stop stop-color="#8261f2" stop-opacity=".25"/><stop offset="1" stop-color="#8261f2" stop-opacity="0"/></linearGradient></defs>
    ${ticks.map(v=>`<path d="M0 ${y(v)}H${w-right}" stroke="${v?'#dedee7':'#80798e'}" stroke-dasharray="${v?'3 4':'none'}"/><text x="${w}" y="${y(v)+4}" text-anchor="end">${fmt(Math.round(v))}</text>`).join('')}
    ${mode===0?line:bars()}
    ${Array.from({length:labels},(_,i)=>{const j=Math.round(i*(count-1)/Math.max(1,labels-1));return `<text x="${Math.max(19,x(j))}" y="${h-4}" text-anchor="middle">${short(rows[start+j][0])}</text>`;}).join('')}
    <g id="cursor"><line y1="4" y2="${bottom}" stroke="#42316c" stroke-dasharray="3 3"/><circle r="6" stroke="#fff" stroke-width="2" fill="#5721e0"/></g>${annotations.join('')}</svg>`;
  $('#trendHint').textContent=[t('累計配對淨收益（元）','Running matched net (NT$)'),t('每日淨收益（元）','Daily net (NT$)'),t('每日成交額（萬元）','Turnover (NT$10k)')][mode]+t(' · 左右滑動查日期',' · Drag to inspect');
  selectDate(pointer);
}
function chooseDay(i){
  if(i<startIndex()){
    period=0;
    $('#period').value='0';
    pointer=i;
    draw();
  }else selectDate(i);
}
function selectDate(i){
  const {step,count,start,x,y,vals}=geometry;
  pointer=Math.min(rows.length-1,Math.max(start,i));
  const j=pointer-start,[d,wan,v]=rows[pointer];
  $('#cursor').setAttribute('transform',`translate(${x(j)} 0)`);
  $('#cursor circle').setAttribute('cy',y(vals[j]));
  syncCalendar();
  $('#cursor circle').setAttribute('class',mode===1?signClass(v):mode===2?'turnoverDot':'');
  $('#dailyPlot .selected')?.classList.remove('selected');
  $('#dailyPlot').querySelectorAll('.column')[j]?.classList.add('selected');
  $('#readout').innerHTML=`<b>${short(d)}</b><span class="${signClass(v)}">${t('當日淨收益','Day net')}<b>${money(v)}</b></span><span>${t('成交額','Turnover')}<b>${wan?t('約 ','≈ '):''}${turnover(wan)}</b></span><span>${t('逐日累計','Running')}<b>${money(series[pointer])}</b></span>`;
  $('#dailyPlot').setAttribute('aria-valuenow',pointer+1);
  $('#dailyPlot').setAttribute('aria-valuetext',d+' '+$('#readout').innerText);
  $('[data-shift="-1"]').disabled=j===0;
  $('[data-shift="1"]').disabled=j===count-1;
}
function plotEvents(){
  draw();
  const plot=$('#dailyPlot');
  const move=e=>{
    const {step,start}=geometry;
    const i=start+Math.floor((e.clientX-plot.getBoundingClientRect().left)/step);
    if(i!==pointer)selectDate(i);
  };
  plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);move(e);};
  plot.onpointermove=e=>{if((e.pointerType==='mouse'&&Math.abs(e.movementX)>0)||plot.hasPointerCapture(e.pointerId)) move(e);};
  plot.onkeydown=e=>{
    const pos={ArrowRight:pointer+1,ArrowLeft:pointer-1,Home:startIndex(),End:rows.length-1}[e.key];
    if(pos!==undefined){e.preventDefault();selectDate(pos);}
  };
  $('#period').onchange=e=>{period=+e.target.value;draw();};
  $('#results').onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.dataset.shift)selectDate(pointer+Number(b.dataset.shift));
    if(b.dataset.series){
      mode=Number(b.dataset.series);
      document.querySelectorAll('[data-series]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
      draw();
    }
    if(b.dataset.day)chooseDay(+b.dataset.day);
    if(b.dataset.month){
      const month=months[months.indexOf(rows[pointer][0].slice(0,7))+Number(b.dataset.month)];
      chooseDay(rows.findLastIndex(([d])=>d.startsWith(month)));
    }
    if(b.dataset.peak){
      chooseDay(+b.dataset.peak);
      $('#netMap [aria-pressed="true"]').focus({preventScroll:true});
      $('#month').scrollIntoView({block:'start'});
    }
    if(b.dataset.jump){
      pointer=Number(b.dataset.jump);period=0;$('#period').value='0';draw();
      plot.focus({preventScroll:true});plot.scrollIntoView({block:'center'});
    }
  };
}
window.addEventListener('resize',()=>{if(document.querySelector('#dailyPlot'))draw();});
