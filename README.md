# 雙盤 DualBook

[開啟互動作品集](https://weitsenyuu.github.io/dualbook/) · [English demo](https://weitsenyuu.github.io/dualbook/?lang=en)

我在手機上交易台股時，總得在整股與零股兩個畫面之間切換。就算看見價差，願意出到我底價的人，也未必買得下整張。雙盤從這個問題開始，逐步整合行情、委託和成交核對。

## 親手試一筆

1. [看實績](https://weitsenyuu.github.io/dualbook/#results)　拖動圖表或用方向鍵，逐日比較成交量與配對淨收益。也能展開全部日期。
2. [比價](https://weitsenyuu.github.io/dualbook/#market)　上方整股、下方零股，最佳報價在中間相遇。選取兩盤價位，再按中線切換方向。
3. [買完分批賣](https://weitsenyuu.github.io/dualbook/#sim)　看完整示範，或自己一步步操作。掛賣 650 股，只有 10 股成交，手上的股票還有多少？
4. 在「接著賣／買」讓原單只成交 499 股，再試試斷線。到「排隊估算」觀察前方數量變化。

## 數字從哪來

交易圖表包含有估值的同日配對日，按台北時間每日 16:30 檢查更新，20:30 複核。主機離線或核對失敗保留上次結果，登入後補查。無新配對日只推進核對日期。累計線按每日估值加總，歷史日表取整會和全期精度產生小額差異。

公開資料欄位為核對日期、全期配對淨收益估計（分）、單邊配對股數與每日三欄彙總（日期、雙向成交股數、配對淨收益估計分）。收益已扣估計費稅，含手動與輔助操作，排除未配對部位。體驗使用虛構行情和委託，八日成本試算也與實績獨立。

## English

DualBook is a product case study exploring how I designed a mobile trading desk for Taiwan’s board-lot and odd-lot markets. Select prices in the two books, trigger partial fills, interrupt an order and reconcile the remaining volume. The project timeline explains the decisions and the checks behind them.

The results section shows daily volumes, matched net estimates and period totals across manual and assisted trading, net of estimated fees and tax. The report is checked daily at 16:30 and 20:30 Taipei time. All trading scenarios and the eight-day chart are fictional. The demo runs locally in the browser and cannot place orders.

## Development

Open `docs/index.html` directly. The site uses HTML, CSS and JavaScript with no build step. With Node.js, Playwright, Chromium and WebKit installed, run `node tests/site.cjs`. An optional first argument selects the deployed URL. The checks cover both languages, eight widths, scenario transitions, arithmetic, and external requests.

[Design notes](DESIGN.md) · [References](REFERENCES.md)
