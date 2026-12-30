# 雙盤 DualBook

[閱讀雙盤作品集](https://weitsenyuu.github.io/dualbook/) · [English version](https://weitsenyuu.github.io/dualbook/?lang=en)

我在手機上交易台股時，總得在整股與零股兩個畫面之間切換。就算看見價差，願意出到我底價的人，也未必買得下整張。雙盤從這個問題開始，逐步整合行情、委託和成交核對。

## 從交易經驗到產品設計

1. [看實績](https://weitsenyuu.github.io/dualbook/#results)　點選每日淨收益與成交額熱力圖，對照同一天的兩項數字。紅色加號代表獲利，綠色減號代表虧損。走勢圖可切換每日、累計淨收益及成交額，支援拖曳與方向鍵。
2. [比價](https://weitsenyuu.github.io/dualbook/#market)　上方整股、下方零股，最佳報價在中間相遇。每股差 0.20 元，願意出這個價的買家卻只要 200 股。
3. [分批賣出](https://weitsenyuu.github.io/dualbook/#sim)　用一張圖看懂掛賣 650 股、成交 10 股後，為什麼仍有 990 股。
4. [委託管理](https://weitsenyuu.github.io/dualbook/#wait)　排隊估算怎麼處理未知資訊，接續委託為什麼差一股都不能早送。
5. [設計與驗收](https://weitsenyuu.github.io/dualbook/#story)　四次產品決策，以及我如何檢查每次修改。

## 數字從哪來

交易圖表包含有估值的同日配對日，按台北時間每日 16:30 檢查更新，20:30 複核。主機離線或核對失敗保留上次結果，登入後補查。無新配對日只推進核對日期。累計線按每日估值加總，歷史日表取整會和全期精度產生小額差異。

公開資料欄位為核對日期、全期配對淨收益估計（分）、全期成交額（萬元）與每日三欄彙總（日期、成交額萬元、配對淨收益估計分）。成交額為配對日全部買進與賣出金額之和，未扣費稅。每日和全期分別四捨五入到萬元，合計會有取整差異。收益已扣估計費稅，含手動與輔助操作，排除未配對部位。功能圖解中的行情、委託與成本是獨立示例。

## English

DualBook is a product case study exploring how I designed a mobile trading desk for Taiwan’s board-lot and odd-lot markets. The illustrations explain price comparison, partial fills, queue position and follow-up orders. The project timeline explains the decisions and the checks behind them.

Two linked calendars show daily gains and losses alongside turnover. Each day is labeled with its value. The results section shows daily buy and sell turnover rounded to NT$10,000, matched net estimates and period totals across manual and assisted trading, net of estimated fees and tax. The report is checked daily at 16:30 and 20:30 Taipei time. Order and fee examples are illustrative. The website cannot place orders.

## Development

Open `docs/index.html` directly. The site uses HTML, CSS and JavaScript with no build step. With Node.js, Playwright, Chromium and WebKit installed, run `node tests/site.cjs`. An optional first argument selects the deployed URL. The checks cover both languages, eight widths, illustrated examples, arithmetic, and external requests.

[Design notes](DESIGN.md) · [References](REFERENCES.md)
