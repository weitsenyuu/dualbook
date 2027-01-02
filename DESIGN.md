---
version: alpha
name: DualBook
description: 給面試官看的雙市場交易案例，用細線講概念
colors:
  bg: "#f3f5f9"
  panel: "#ffffff"
  ink: "#152237"
  sub: "#4e6076"
  primary: "#174bc2"
  on-primary: "#ffffff"
  bid: "#ba213e"
  ask: "#006b53"
  ahead: "#874600"
typography:
  body: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 15px, fontWeight: 400, lineHeight: 1.65 }
  small: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 1.5 }
  title: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 22px, fontWeight: 600, lineHeight: 1.4 }
  h1: { fontFamily: "system-ui, PingFang TC, sans-serif", fontSize: 28px, fontWeight: 600, lineHeight: 1.35 }
rounded: { s: 2px, m: 8px }
---
# 雙盤展示設計

一次滑動換一整頁，每頁只講一件事，共 18 步。畫面高度不到 540px 時，改成一般往下捲的網頁。

## 畫法

- 全站只用細線。數股數的頁面，一條線代表 10 股。買是紅、賣是綠、自己的和可以點的是藍、排在前面的是琥珀，和交易台本體同一套顏色。
- 只講概念，不把交易台畫面搬上來。沒有五檔表格、委託列、下單區，每張圖最多留一兩個關鍵數字。
- 標題和圖在每一頁的同一個位置，換頁不跳。換頁只有一種動法，舊頁先退場，新頁再進來，文字不重疊。
- 底部是一把尺，長刻度是一個主題，短刻度是一步，可以拖曳、點選、用方向鍵。

## 不要

本人 2027-01-02 退回：大面積漸層與色塊、大圓球、斜放的卡片、每頁換一種底色和特效，以及把整個介面照搬出來。

## 數字

每日淨收益與成交額用同一種週曆，一格一天，右側是整週合計，點一格看那天。費稅與拆單在頁面上即時計算。示例標明是示例。公開頁不放固定的費稅比例。主要可點區高度至少 44px，週曆格子和底部的尺除外。
