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

一次滑動換一整頁，每頁只講一件事，剛好放進一個畫面。共 18 步，換頁的動法各不相同。畫面高度不到 540px 時，改成一般往下捲的網頁。

底部的長條可以拖曳，拖的時候顯示頁碼與頁名，放手停在最近的一頁；點一下直接跳過去。右側圓點、方向鍵、空白鍵、Home 與 End 也能換頁。支援減少動態偏好。

每日淨收益與成交額用同一種週曆熱力圖，一格一天，右側是整週合計。收益用紅色加號與綠色減號，深淺代表多寡；成交額用水位高低。點選或移到格子上，顯示那天的數字。累計是獨立的一頁，由每天的長條往上疊成線。

功能頁先說結果，再用圖解釋。費稅與自動拆單的數字在頁面上即時計算，可以拉價差與價格。公開頁不放固定的費稅比例，因為費稅跟成交金額走，跟賺多少無關。

示例標明是示例。無模擬下單、回放或連線下單。主要可點區高度至少 44px，底部長條與熱力圖格子除外。
