---
version: alpha
name: DualBook
description: 給面試官操作的雙市場交易案例
colors:
  bg: "#ffffff"
  surface: "#f6f4fc"
  ink: "#211d2e"
  ink-2: "#5c586b"
  primary: "#6432cd"
  on-primary: "#ffffff"
  bad: "#a13120"
typography:
  body: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 1rem, fontWeight: 400, lineHeight: 1.7 }
  small: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 0.875rem, fontWeight: 400, lineHeight: 1.6 }
  title: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 1.25rem, fontWeight: 600, lineHeight: 1.4 }
  h1: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 2rem, fontWeight: 700, lineHeight: 1.3 }
rounded: { s: 4px, m: 8px, l: 12px }
---
# 雙盤展示設計

交易者先解釋切換市場的問題。首屏以兩片錯位的玻璃報價表示時間差，往下滑依序呈現真實交易、兩盤比價、分批賣出、成本試算與設計驗收。

白底以紫色折線指示收益，橘色柱形指示每日買賣成交額，以萬元顯示。每日資料可拖動、點選、鍵盤瀏覽或查表。原始精度和每日取整分別說明。手機直向單欄，主要可點區高度至少 44px。

功能採圖解敘事，讀者可以直接比較數字。股票去向圖每格十股，標示已成交、已撤回與未掛數量。比較排隊順位與接續單時，先交代需求，再顯示狀態差異。無模擬下單、回放或逐步切換。支援減少動態與透明度偏好。
