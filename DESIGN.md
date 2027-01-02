---
version: alpha
name: DualBook
description: 用一顆 1,000 塊的立方體講完雙盤
colors:
  red: "#e8311f"
  ink: "#0b0f16"
  blue: "#1e3cff"
  gold: "#ffb21a"
  green: "#00795a"
  bone: "#f6f1e6"
typography:
  word: { fontFamily: "Glow Sans TC Compressed ExtraBold", fontSize: 200px, fontWeight: 400, lineHeight: 1 }
  number: { fontFamily: "Glow Sans TC Compressed ExtraBold", fontSize: 64px, fontWeight: 400, lineHeight: 1.12 }
  body: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 16px, fontWeight: 500, lineHeight: 1.6 }
---
# 雙盤展示設計

一張股票是 1,000 股，所以整站只有一顆由 1,000 個方塊組成的立方體。每滑一格，同一批方塊重新排成下一件事：炸成零股、兩盤翻面、排隊、切成 22 組、疊成每天的收益。共 16 格。

## 三層

1. 最底是會捲動的色頁，每頁一個撐滿畫面的大字。
2. 中間是固定的 3D 舞台，方塊壓在大字前面。
3. 最上面是一個數字和一兩句話。手機上大字的高度會自動讓給最長的那段文字。

## 方塊的數量是真的

- 價差頁：每股賺同樣的錢，灰色方塊的比例就是費稅占的比例。
- 拆單頁：每一堆的方塊數就是那筆委託的股數，拉價格會即時重算。
- 成績頁：最近十二週，方塊按每天賺賠的金額比例分配，每天至少一塊。
- 累積頁：一階是一天，高度是當天的累計。

## 互動

一次滑一格。左右撥動可以轉方塊，點一柱看那天，底部那排小方塊可以拖。減少動態偏好開啟時，方塊直接換成下一個樣子。沒有 3D 功能的瀏覽器仍看得到大字與文字。

## 不要（本人 2027-01-02）

- 第一版：漸層、大圓球、整塊色塊的介面元件，不精細。
- 第二版：標題、說明、下面一張圖，每頁同一個版型，「你在做 PPT」。
- 把交易台的畫面整個搬上來。只講概念。
