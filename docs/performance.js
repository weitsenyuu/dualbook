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
let pointer=rows.length-1, cumulative=true, period=0;
function results(){
  const wins=rows.filter(r=>r[2]>0).length, losses=rows.filter(r=>r[2]<0).length;
  return `<section id="results" class="scene"><div class="wrap">
    <div class="eyebrow">${t('真實交易紀錄','Trading record')}</div>
    <h2>${t('每一天，都有數字可查。','Every session, in numbers.')}</h2>
    <p>${t('把買進和賣出配對，扣掉估計手續費與證交稅，才知道價差最後留下多少。','I match buys and sells and deduct estimated fees and tax to see what remains of the spread.')}</p>
    <div class="paper">
      <div class="bar stamp"><span>${niceDate(rows[0][0])} — ${niceDate(rows.at(-1)[0])}</span><small>${icon('reset')} ${t('每日更新 · 核對至','Daily · Checked through')} ${niceDate(daily.checked)}</small></div>
      <div class="metrics">
        <div><span>${t('配對淨收益估計','Est. matched net')} · TWD</span><strong>${money(daily.total)}</strong></div>
        <div><span>${t('累計成交額 · TWD','Turnover ≈ NT$')}</span><strong>${t('約 ','')}${turnover(daily.turnoverWan)}</strong></div>
        <div><span>${t('配對日獲利比例','Positive days')}</span><strong>${(100*wins/rows.length).toFixed(2)}%</strong></div>
      </div>
      <div class="chartNav bar"><div>${[t('累計','Running'),t('每日','Daily')].map((n,i)=>`<button data-series="${i}" aria-pressed="${cumulative===!i}">${n}</button>`).join('')}</div>
        <label>${t('範圍','Period')} <select id="period">${[0,20,10].map(n=>`<option value="${n}" ${n===period?'selected':''}>${n?t('近 '+n+' 日','Last '+n):t('全部','All')}</option>`).join('')}</select></label>
      </div>
      <div id="dailyPlot" tabindex="0" role="slider" aria-label="${t('選擇配對日','Choose session')}" aria-valuemax="${rows.length}"></div>
      <div class="selection"><button data-shift="-1" aria-label="${t('前一日','Previous day')}">‹</button>
        <div id="readout" aria-live="polite"></div><button data-shift="1" aria-label="${t('下一日','Next day')}">›</button></div>
      <small class="hint">${t('滑動查詢｜紫線是淨收益，橘柱是成交額','Drag to inspect a day. Violet shows matched net, orange shows daily turnover.')}</small>
      <details class="table"><summary>${t('查看全部','View all')} ${rows.length} ${t('個配對日','matched days')}</summary>
        <table><thead><tr><th>${t('日期','Day')}</th><th>${t('成交額（約）','Turnover ≈')}</th><th>${t('淨收益','Net')} (NT$)</th></tr></thead>
        <tbody>${rows.map(([d,wan,v],i)=>`<tr><td><button data-jump="${i}">${niceDate(d)}</button></td><td>${turnover(wan)}</td><td>${money(v)}</td></tr>`).reverse().join('')}</tbody></table>
      </details>
      <details class="method"><summary>${t('為什麼累計差 '+fmt(Math.abs(delta)/100)+' 元？','Why a NT$'+fmt(Math.abs(delta)/100)+' difference?')}</summary>
      <p>${t(`共 ${wins} 日獲利、${losses} 日虧損、${rows.length-wins-losses} 日持平。只列同日買賣配對且有估值的日子。成交額為當日買進與賣出金額合計，未扣費稅。每天與全期各自四捨五入到萬元，逐日相加可能與全期略有差異。`,`${wins} positive, ${losses} negative and ${rows.length-wins-losses} flat. Only valued same-day pairs are included. Turnover adds all buys and sells before costs. Each day and the full period are rounded separately to the nearest NT$10,000, so daily amounts may not add up to the total.`)}</p>
      <p>${t(`累計線加總逐日估值。部分歷史日表取整，合計與保留原表精度的全期數字相差 ${fmt(Math.abs(delta)/100)} 元。配對淨收益含手動及程式輔助操作，不含未配部位。獲利日占比並非報酬率。`,`The line sums daily estimates. Rounding in earlier records causes a NT$${fmt(Math.abs(delta)/100)} difference from the full-precision period total. Matched net includes manual and assisted trades and excludes unmatched positions. The positive-day share is not a rate of return.`)}</p>
      <p>${t('台北時間每日 16:30 更新，20:30 再核對。沒有新配對日就只更新核對日期。主機離線或核對失敗時保留上次結果。','Scheduled at 16:30 and rechecked at 20:30 Taipei time. Without a new session only the check date advances. Offline or failed checks leave the last report in place.')}</p>
      </details>
    </div></div></section>`;
}
const startIndex=()=>period?Math.max(0,rows.length-period):0;
let geometry;
function draw(){
  const plot=$('#dailyPlot');
  const w=plot.clientWidth, h=w<500?242:314, right=w<500?48:65;
  const start=startIndex(), count=rows.length-start;
  const vals=(cumulative?series:rows.map(r=>r[2])).slice(start);
  const high=Math.max(100,...vals),low=Math.min(0,...vals);
  const top=15,base=h*.64,bottom=h-28,step=(w-right)/count;
  const x=i=>(i+.5)*step, y=v=>top+(high-v)/(high-low)*(base-top);
  const points=vals.map((v,i)=>x(i)+','+y(v)).join(' ');
  const max=Math.max(...rows.slice(start).map(r=>r[1]));
  const labels=Math.min(count,w<480?4:7);
  geometry={step,count,start,vals,x,y};
  plot.setAttribute('aria-valuemin',start+1);
  plot.innerHTML=`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <defs><linearGradient id="net" x2="0" y2="1"><stop stop-color="#8261f2" stop-opacity=".25"/><stop offset="1" stop-color="#8261f2" stop-opacity="0"/></linearGradient></defs>
    ${[0,.5,1].map(f=>{const v=low+(high-low)*f;return `<path d="M0 ${y(v)}H${w-right}" stroke="#dedee7" stroke-dasharray="3 4"/><text x="${w}" y="${y(v)+4}" text-anchor="end">${fmt(Math.round(v/100))}</text>`;}).join('')}
    <polygon points="${x(0)},${base} ${points} ${x(count-1)},${base}" fill="url(#net)"/>
    <polyline class="trace" pathLength="1" points="${points}" stroke="#6941d5" stroke-width="3" fill="none" stroke-linejoin="round"/>
    ${rows.slice(start).map(([,wan],i)=>{const height=Math.max(1,wan/Math.max(1,max)*h*.21), width=Math.min(26,step*.59);return `<rect class="turnover" style="--index:${i}" x="${x(i)-width/2}" y="${bottom-height}" rx="${Math.min(width/2,4)}" width="${width}" height="${height}"/>`;}).join('')}
    ${Array.from({length:labels},(_,i)=>{const j=Math.round(i*(count-1)/Math.max(1,labels-1));return `<text x="${Math.max(19,x(j))}" y="${h-4}" text-anchor="middle">${short(rows[start+j][0])}</text>`;}).join('')}
    <g id="cursor"><line y1="4" y2="${bottom}" stroke="#5930c4" stroke-dasharray="3 3"/><circle r="6" stroke="#fff" stroke-width="3" fill="#5721e0"/></g></svg>`;
  selectDate(pointer);
}
function selectDate(i){
  const {step,count,start,x,y,vals}=geometry;
  pointer=Math.min(rows.length-1,Math.max(start,i));
  const j=pointer-start,[d,wan,v]=rows[pointer];
  $('#cursor').setAttribute('transform',`translate(${x(j)} 0)`);
  $('#cursor circle').setAttribute('cy',y(vals[j]));
  $('#dailyPlot .selected')?.classList.remove('selected');
  document.querySelectorAll('.turnover')[j].classList.add('selected');
  $('#readout').innerHTML=`<b>${short(d)}</b><span>${t('當日淨收益','Day net')}<b>${money(v)}</b></span><span>${t('成交額','Turnover')}<b>${wan?t('約 ','≈ '):''}${turnover(wan)}</b></span><span>${t('逐日累計','Running')}<b>${money(series[pointer])}</b></span>`;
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
      cumulative=b.dataset.series==='0';
      document.querySelectorAll('[data-series]').forEach(btn=>btn.setAttribute('aria-pressed',btn===b));
      draw();
    }
    if(b.dataset.jump){
      pointer=Number(b.dataset.jump);period=0;$('#period').value='0';draw();
      plot.focus({preventScroll:true});plot.scrollIntoView({block:'center'});
    }
  };
}
window.addEventListener('resize',()=>{if(document.querySelector('#dailyPlot'))draw();});
