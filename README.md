# 雙盤 DualBook

[開啟互動作品集](https://weitsenyuu.github.io/dualbook/) · [English demo](https://weitsenyuu.github.io/dualbook/?lang=en)

買進一張，零股買盤只剩 650 股，接下來會發生什麼？我把自己在手機上比價、等單和核對成交的經驗，整理成可以親手操作的交易系統案例。

## 一分鐘體驗

1. 在雙五檔選取兩個價格，切換整股與零股的買賣方向，觀察每股價差。
2. 在「成交掃賣」按「整股全部成交」，再選「僅成交 10 股，撤餘」。將 29.40 的買量改成 1,300 股，讀取新買盤，檢查為何最多只能再送 990 股。
3. 在「接著賣／買」模擬只成交 499 股，再讓原單全成。模擬斷線並查回原單，觀察委託狀態。
4. 在排隊估算中讓行情失準，再到八日試算切換費用假設，觀察日損益和累計曲線的差異。

交易成果僅列 2026 年 10 月 12 日至 12 月 29 日、同日有買賣配對且有估值的彙總。配對淨收益已扣估計費稅，涵蓋手動及程式輔助操作。模擬情境及八日曲線全為合成資料。本站沒有下單功能。

## English

DualBook is a product case study exploring how I designed a mobile trading desk for Taiwan’s board-lot and odd-lot markets. Select prices in the two books, trigger partial fills, interrupt an order and reconcile the remaining volume. The project timeline explains the decisions and the checks behind them.

The results section shows period-level aggregates across manual and assisted trading, net of estimated fees and tax. All interactive scenarios and the eight-day chart are fictional. The demo runs locally in the browser and cannot place orders.

## Development

Open `docs/index.html` directly. The site uses HTML, CSS and JavaScript with no build step. With Node.js, Playwright, Chromium and WebKit installed, run `node tests/site.cjs`. An optional first argument selects the deployed URL. The checks cover both languages, eight widths, scenario transitions, arithmetic, and external requests.

[Design notes](DESIGN.md) · [References](REFERENCES.md)
