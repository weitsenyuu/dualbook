# 雙盤 DualBook

[閱讀雙盤作品集](https://weitsenyuu.github.io/dualbook/) · [English version](https://weitsenyuu.github.io/dualbook/?lang=en)

[![示例動畫：整股賣 68.00，零股有人出 68.20，把整股翻過來後兩個價格相鄰。買到一張後，自動掛賣 650 股零股。](docs/demo.zh-TW.gif)](https://weitsenyuu.github.io/dualbook/)

我在手機上交易台股時，總得在整股與零股兩個畫面之間切換。就算看見價差，願意出到我底價的人，也未必買得下整張。雙盤從這個問題開始，逐步整合行情、委託和成交核對。

## 從交易經驗到產品設計

一張股票是 1,000 股，介紹網站就用 1,000 個方塊講完整件事。一次滑一格，左右撥動可以轉，底部那排小方塊可以拖。

1. [看實績](https://weitsenyuu.github.io/dualbook/#days)　最近十二週，一柱是一天，點一柱看那天的淨收益與成交額，接著看[累計](https://weitsenyuu.github.io/dualbook/#total)。
2. [比價](https://weitsenyuu.github.io/dualbook/#flip)　上方整股、下方零股，最佳報價在中間相遇。每股差 0.20 元，願意出這個價的買家卻只要 200 股。
3. [成交掃賣](https://weitsenyuu.github.io/dualbook/#sell)　整股買單全部成交後，主機看零股買盤，達到底價就掛賣。
4. [排隊](https://weitsenyuu.github.io/dualbook/#queue)與[接著賣](https://weitsenyuu.github.io/dualbook/#next)　排隊估算怎麼處理未知資訊，接續委託什麼時候送、什麼時候停。
5. [費稅](https://weitsenyuu.github.io/dualbook/#gap)　拉價差，看要差多少才有賺。
6. [自動拆單](https://weitsenyuu.github.io/dualbook/#split)　1,000 股依價格拆成好幾組，例如 68.28 元時拆 22 組，每組手續費與稅的零頭都捨去。
7. [開發歷程](https://weitsenyuu.github.io/dualbook/#story)　遇到什麼、怎麼改、怎麼驗證。

## 數字從哪來

交易圖表包含有估值的同日配對日，按台北時間每日 16:30 檢查更新，20:30 複核。主機離線或核對失敗保留上次結果，登入後補查。無新配對日只推進核對日期。累計線按每日估值加總，歷史日表取整會和全期精度產生小額差異。

公開資料欄位為核對日期、全期配對淨收益估計（分）、全期成交額（萬元）與每日三欄彙總（日期、成交額萬元、配對淨收益估計分）。成交額為配對日全部買進與賣出金額之和，未扣費稅。每日和全期分別四捨五入到萬元，合計會有取整差異。收益已扣估計費稅，含手動與輔助操作，排除未配對部位。功能圖解中的行情、委託與成本是獨立示例。

## English

[![Example animation: board lots sell at 68.00 while an odd-lot buyer bids 68.20. Flipping one book puts the two prices next to each other. Once a lot is bought, 650 odd-lot shares are offered for sale.](docs/demo.gif)](https://weitsenyuu.github.io/dualbook/?lang=en)

DualBook is a product case study exploring how I designed a mobile trading desk for Taiwan’s board-lot and odd-lot markets. The illustrations explain price comparison, partial fills, queue position and follow-up orders. The project timeline explains the decisions and the checks behind them.

The site moves one full page per swipe, and the same 1,000 blocks, one for each share in a board lot, rearrange into the next idea. Drag sideways to turn them. The last twelve weeks appear as one column per day, followed by a running total. Fee and order-splitting figures are calculated on the page. The results section shows daily buy and sell turnover rounded to NT$10,000, matched net estimates and period totals across manual and assisted trading, net of estimated fees and tax. The report is checked daily at 16:30 and 20:30 Taipei time. Order and fee examples are illustrative. The website cannot place orders.

## Development

Open `docs/index.html` directly. The site uses HTML, CSS and JavaScript with no build step; `docs/three.min.js` is a prebuilt subset of three.js. With Node.js, Playwright, Chromium and WebKit installed, run `node tests/site.cjs`. An optional first argument selects the deployed URL. The checks cover both languages, seven screen sizes, page moves, the block count, the draggable bar, both sliders, and picking a day.

[Design notes](DESIGN.md) · [References](REFERENCES.md) · [Third-party licences](docs/licenses.txt)
